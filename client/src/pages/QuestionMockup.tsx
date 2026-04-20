import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AppConfig } from "../../../shared/types";
import { BrassPanel } from "../components/BrassPanel";
import { InkStamp } from "../components/InkStamp";
import { MediaGallery } from "../components/MediaGallery";
import { OrnamentalDivider } from "../assets/OrnamentalDivider";
import { CategoryGlyph } from "../assets/CategoryGlyph";
import { renderMarkdown } from "../lib/markdown";
import { chime } from "../lib/sfx";
import "./QuestionMockup.css";

type Props = {
  config: AppConfig;
  questionId: string;
  onBack?: () => void;
  backLabel?: string;
  onNext?: () => void;
  onPrev?: () => void;
  showNav?: boolean;
};

export function QuestionMockup({
  config,
  questionId,
  onBack,
  backLabel = "← return to the case files",
  onNext,
  onPrev,
  showNav = true,
}: Props) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [questionId]);

  const reveal = useCallback(() => {
    setRevealed((r) => {
      if (!r) chime("stamp");
      return true;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" && onNext) {
        e.preventDefault();
        onNext();
      } else if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
      } else if ((e.key === "r" || e.key === "R") && !revealed) {
        e.preventDefault();
        reveal();
      } else if (e.key === "Escape" && onBack) {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext, onPrev, onBack, revealed, reveal]);

  const resolved = useMemo(() => {
    for (const cat of config.quiz.categories) {
      const q = cat.questions.find((x) => x.id === questionId);
      if (q) return { question: q, category: cat };
    }
    return null;
  }, [config, questionId]);

  if (!resolved) {
    return (
      <div className="question">
        <p>Question not found.</p>
      </div>
    );
  }

  const { question, category } = resolved;
  const promptHtml = renderMarkdown(question.prompt);
  const answerHtml = renderMarkdown(question.answer);

  return (
    <div className="question">
      <motion.header
        className="question__head"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="question__back" onClick={onBack}>
          {backLabel}
        </button>
        <div className="question__breadcrumb">
          <span className="question__chapter">Chapter {category.id.toUpperCase()}</span>
          <span className="question__divider" />
          <span className="question__category-name">{category.name}</span>
        </div>
      </motion.header>

      <motion.article
        className="question__stage"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <BrassPanel variant="case-file" filigreeSize={56} className="question__panel">
          <div className="question__header-row">
            <div className="question__glyph">
              <CategoryGlyph id={category.id} size={64} />
            </div>
            <div className="question__meta">
              <p className="question__kicker">Exhibit №</p>
              <h1 className="question__number">{question.id}</h1>
            </div>
            <div className="question__points">
              <span className="question__points-val">{question.points}</span>
              <span className="question__points-unit">points</span>
              {question.negativePoints ? (
                <span className="question__points-neg">
                  −{question.negativePoints} if incorrect
                </span>
              ) : null}
            </div>
          </div>

          <OrnamentalDivider width={520} />

          <div
            className="question__prompt"
            dangerouslySetInnerHTML={{ __html: promptHtml }}
          />

          {question.media && question.media.length > 0 && (
            <MediaGallery items={question.media} />
          )}

          <div className="question__actions">
            <button
              type="button"
              className="question__reveal"
              onClick={reveal}
              disabled={revealed}
            >
              {revealed ? "answer revealed" : "reveal the answer"}
            </button>
          </div>

          <AnimatePresence>
            {revealed && (
              <motion.div
                className="question__answer"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <div className="question__answer-stamp">
                  <InkStamp tone="burgundy" size="lg">
                    solution
                  </InkStamp>
                </div>
                <div
                  className="question__answer-body"
                  dangerouslySetInnerHTML={{ __html: answerHtml }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </BrassPanel>
      </motion.article>

      {showNav && (
        <motion.nav
          className="question__nav"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <button type="button" className="question__nav-btn" onClick={onPrev}>
            ‹ previous exhibit
          </button>
          <span className="question__nav-mark">❦</span>
          <button type="button" className="question__nav-btn" onClick={onNext}>
            next exhibit ›
          </button>
        </motion.nav>
      )}
    </div>
  );
}
