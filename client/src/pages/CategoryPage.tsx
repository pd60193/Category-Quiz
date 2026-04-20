import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { useConfigStore } from "../store/configStore";
import { useSessionStore } from "../store/sessionStore";
import { OrnamentalDivider } from "../assets/OrnamentalDivider";
import { CategoryGlyph } from "../assets/CategoryGlyph";
import { InkStamp } from "../components/InkStamp";
import "./CategoryPage.css";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const config = useConfigStore((s) => s.config);
  const session = useSessionStore((s) => s.session);

  const category = useMemo(
    () => config?.quiz.categories.find((c) => c.id === id) ?? null,
    [config, id],
  );

  if (!config || !session || !category) return null;

  const asked = new Set(session.asked);
  const batchSize = config.quiz.batchSize;
  const currentBatchCount = session.currentBatch?.length ?? 0;
  const batchFull = currentBatchCount >= batchSize;

  const selected = (questionId: string) => {
    navigate(`/q/${questionId}`);
  };

  return (
    <div className="category">
      <motion.header
        className="category__head"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="category__back" onClick={() => navigate("/")}>
          ← return to the case files
        </button>
        <div className="category__glyph">
          <CategoryGlyph id={category.id} size={56} />
        </div>
        <p className="category__kicker">Chapter {category.id.toUpperCase()}</p>
        <h1 className="category__title">{category.name}</h1>
        <OrnamentalDivider width={420} />
        {category.blurb && <p className="category__blurb">{category.blurb}</p>}
        <p
          className={`category__batch-note ${batchFull ? "is-full" : ""}`}
          aria-live="polite"
        >
          {batchFull
            ? `Round complete — ${currentBatchCount} of ${batchSize} selected.`
            : `Select a question · ${currentBatchCount} of ${batchSize} chosen this round`}
        </p>
        {batchFull && (
          <button
            type="button"
            className="category__mark-cta"
            onClick={() => navigate("/mark")}
          >
            mark the round →
          </button>
        )}
      </motion.header>

      <section className="category__grid" aria-label={`Questions in ${category.name}`}>
        {category.questions.map((q, i) => {
          const done = asked.has(q.id);
          const locked = batchFull && !done;
          return (
            <motion.button
              key={q.id}
              type="button"
              className={`question-card ${done ? "is-done" : ""} ${locked ? "is-disabled" : ""}`}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={i}
              onClick={() => !locked && selected(q.id)}
              disabled={locked}
              aria-label={`Question ${q.id} — ${q.points} points${done ? " (already asked)" : ""}`}
            >
              <div className="question-card__header">
                <span className="question-card__id">Exhibit {q.id}</span>
                {done && <span className="question-card__badge">revisit</span>}
              </div>
              <div>
                <span className="question-card__points">{q.points}</span>
                <span className="question-card__points-unit">pts</span>
              </div>
              {q.negativePoints ? (
                <p className="question-card__neg">−{q.negativePoints} if incorrect</p>
              ) : null}
              {done && (
                <div className="question-card__stamp">
                  <InkStamp tone="sepia" size="sm">
                    asked
                  </InkStamp>
                </div>
              )}
            </motion.button>
          );
        })}
      </section>
    </div>
  );
}
