import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { AppConfig, Session } from "../../../shared/types";
import { CategoryTile } from "../components/CategoryTile";
import { Leaderboard } from "../components/Leaderboard";
import { SoundToggle } from "../components/SoundToggle";
import { OrnamentalDivider } from "../assets/OrnamentalDivider";
import { useSessionStore } from "../store/sessionStore";
import { startAmbient, stopAmbient } from "../lib/sfx";
import "./HomePage.css";

type Props = {
  config: AppConfig;
  session: Session;
};

export function HomePage({ config, session }: Props) {
  const navigate = useNavigate();
  const { quiz, teams } = config;
  const resetSession = useSessionStore((s) => s.reset);

  useEffect(() => {
    startAmbient();
    return () => stopAmbient();
  }, []);

  const onReset = () => {
    const confirmed = window.confirm(
      "Reset the game? This clears all scores, asked questions, and the current batch.",
    );
    if (confirmed) void resetSession();
  };

  const batchCount = session.currentBatch?.length ?? 0;
  const batchFull = batchCount >= quiz.batchSize;
  const lastBatch = session.batches.length > 0 ? session.batches[session.batches.length - 1] : null;

  const openCategory = (categoryId: string) => {
    navigate(`/category/${categoryId}`);
  };

  return (
    <div className="home">
      <motion.header
        className="home__masthead"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="home__kicker">— Being a compendium of —</p>
        <h1 className="home__title">{quiz.title}</h1>
        <OrnamentalDivider />
        <p className="home__subtitle">
          <span className="home__subtitle-mono">221B BAKER ST ·</span> the game is afoot
        </p>
      </motion.header>

      <AnimatePresence>
        {batchFull && (
          <motion.div
            className="home__round-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="status"
          >
            <div className="home__round-banner-body">
              <p className="home__round-banner-kicker">Round complete</p>
              <p className="home__round-banner-msg">
                {batchCount} of {quiz.batchSize} questions asked. Close this round to
                begin the next.
              </p>
            </div>
            <button
              type="button"
              className="home__round-banner-btn"
              onClick={() => navigate("/mark")}
            >
              mark the round
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {!batchFull && lastBatch && (
        <motion.div
          className="home__last-round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <button
            type="button"
            className="home__last-round-btn"
            onClick={() => navigate(`/review/${lastBatch.id}`)}
          >
            ↩ revisit last round's verdict
          </button>
        </motion.div>
      )}

      <main className="home__stage">
        <section className="home__categories" aria-label="Categories">
          {quiz.categories.map((cat, i) => (
            <CategoryTile
              key={cat.id}
              category={cat}
              session={session}
              index={i}
              onOpen={openCategory}
            />
          ))}
        </section>

        <Leaderboard teams={teams} session={session} batchSize={quiz.batchSize} />
      </main>

      <footer className="home__foot">
        <span className="home__foot-mark">❦</span>
        <span>A Case for the Trivia Irregulars</span>
        <span className="home__foot-mark">❦</span>
        <SoundToggle />
        <button type="button" className="home__reset" onClick={onReset}>
          reset the case
        </button>
      </footer>
    </div>
  );
}
