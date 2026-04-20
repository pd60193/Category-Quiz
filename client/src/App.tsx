import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useConfigStore } from "./store/configStore";
import { useSessionStore } from "./store/sessionStore";
import { HomePage } from "./pages/HomePage";
import { QuestionPage } from "./pages/QuestionPage";
import { CategoryPage } from "./pages/CategoryPage";
import { MarkPage } from "./pages/MarkPage";
import { ReviewPage } from "./pages/ReviewPage";
import { pickTransition, variantsByKind } from "./lib/transitions";
import "./App.css";

function BootGate({ children }: { children: React.ReactNode }) {
  const configStatus = useConfigStore((s) => s.status);
  const configError = useConfigStore((s) => s.error);
  const loadConfig = useConfigStore((s) => s.load);

  const sessionStatus = useSessionStore((s) => s.status);
  const sessionError = useSessionStore((s) => s.error);
  const loadSession = useSessionStore((s) => s.load);

  useEffect(() => {
    void loadConfig();
    void loadSession();
  }, [loadConfig, loadSession]);

  const error = configError ?? sessionError;
  if (error) {
    return (
      <div className="app-shell app-shell--error">
        <p className="mono">error loading quiz data</p>
        <pre>{error}</pre>
        <p className="mono">is the server running? `npm run dev`</p>
      </div>
    );
  }

  if (configStatus !== "ready" || sessionStatus !== "ready") {
    return (
      <div className="app-shell app-shell--loading">
        <p className="mono">opening the case files…</p>
      </div>
    );
  }

  return <>{children}</>;
}

function RoutedView() {
  const config = useConfigStore((s) => s.config);
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (!config || !session) return null;

  const kind = pickTransition(location.pathname);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={variantsByKind[kind]}
        initial="initial"
        animate="animate"
        exit="exit"
        className="app-view"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage config={config} session={session} />} />
          <Route path="/category/:id" element={<CategoryPage />} />
          <Route path="/q/:id" element={<QuestionPage />} />
          <Route path="/mark" element={<MarkPage />} />
          <Route path="/review/:batchId" element={<ReviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <BootGate>
          <RoutedView />
        </BootGate>
      </div>
    </BrowserRouter>
  );
}
