import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { QuestionMockup } from "./QuestionMockup";
import { useConfigStore } from "../store/configStore";
import { useSessionStore } from "../store/sessionStore";

export function QuestionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromParam = searchParams.get("from");
  const backTarget = fromParam && fromParam.startsWith("/") ? fromParam : "/";
  const backLabel = backTarget.startsWith("/review/")
    ? "← back to the round verdict"
    : "← return to the case files";
  const config = useConfigStore((s) => s.config);
  const session = useSessionStore((s) => s.session);
  const addToBatch = useSessionStore((s) => s.addToBatch);
  const ask = useSessionStore((s) => s.ask);

  const batchSize = config?.quiz.batchSize ?? 5;
  const currentBatch = session?.currentBatch ?? [];
  const currentBatchCount = currentBatch.length;
  const alreadyAsked = id ? session?.asked.includes(id) ?? false : false;
  const alreadyInBatch = id ? currentBatch.includes(id) : false;
  const batchFull = currentBatchCount >= batchSize;

  useEffect(() => {
    if (!id || !session) return;
    if (alreadyAsked) return;
    if (alreadyInBatch) {
      void ask(id);
      return;
    }
    if (batchFull) {
      navigate("/", { replace: true });
      return;
    }
    void addToBatch(id);
  }, [id, session, alreadyAsked, alreadyInBatch, batchFull, addToBatch, ask, navigate]);

  if (!config || !id) return null;

  const inBatch = alreadyInBatch || (!alreadyAsked && !batchFull);
  const idx = currentBatch.indexOf(id);
  const showNav = inBatch && currentBatch.length > 1 && idx >= 0;

  const next = () => {
    if (!showNav) return;
    navigate(`/q/${currentBatch[(idx + 1) % currentBatch.length]}`);
  };
  const prev = () => {
    if (!showNav) return;
    const len = currentBatch.length;
    navigate(`/q/${currentBatch[(idx - 1 + len) % len]}`);
  };

  return (
    <QuestionMockup
      config={config}
      questionId={id}
      onBack={() => navigate(backTarget)}
      backLabel={backLabel}
      onNext={next}
      onPrev={prev}
      showNav={showNav}
    />
  );
}
