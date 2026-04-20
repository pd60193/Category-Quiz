import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import type { Batch, Question } from "../../../shared/types";
import { BrassPanel } from "../components/BrassPanel";
import { InkStamp } from "../components/InkStamp";
import { OrnamentalDivider } from "../assets/OrnamentalDivider";
import { useConfigStore } from "../store/configStore";
import { useSessionStore } from "../store/sessionStore";
import "./ReviewPage.css";

type ResolvedRow = {
  question: Question;
  categoryName: string;
  categoryId: string;
};

export function ReviewPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();
  const config = useConfigStore((s) => s.config);
  const session = useSessionStore((s) => s.session);

  const batch: Batch | undefined = useMemo(
    () => session?.batches.find((b) => b.id === batchId),
    [session, batchId],
  );

  const rows: ResolvedRow[] = useMemo(() => {
    if (!config || !batch) return [];
    const out: ResolvedRow[] = [];
    for (const qid of batch.questionIds) {
      for (const cat of config.quiz.categories) {
        const q = cat.questions.find((x) => x.id === qid);
        if (q) {
          out.push({ question: q, categoryName: cat.name, categoryId: cat.id });
          break;
        }
      }
    }
    return out;
  }, [config, batch]);

  if (!config || !session) return null;

  if (!batch) {
    return (
      <div className="review review--empty">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <BrassPanel variant="case-file" filigreeSize={56}>
            <p className="review__kicker">— no such ledger entry —</p>
            <h1 className="review__title">Round not found</h1>
            <OrnamentalDivider width={360} />
            <p className="review__empty-msg">
              The round you sought has been misfiled. Return to the case files to resume the evening.
            </p>
            <button
              type="button"
              className="review__btn review__btn--primary"
              onClick={() => navigate("/")}
            >
              return to the case files
            </button>
          </BrassPanel>
        </motion.div>
      </div>
    );
  }

  const { teams } = config;

  // Scores *before* this batch's delta: current − delta.
  const priorScores: Record<string, number> = {};
  for (const team of teams) {
    priorScores[team.id] = (session.scores[team.id] ?? 0) - (batch.delta[team.id] ?? 0);
  }

  const openQuestion = (qid: string) => {
    const from = encodeURIComponent(`/review/${batch.id}`);
    navigate(`/q/${qid}?from=${from}`);
  };

  const batchDate = new Date(batch.at);
  const dateLabel = batchDate.toLocaleString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="review">
      <motion.header
        className="review__head"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="review__back" onClick={() => navigate("/")}>
          ← return to the case files
        </button>
        <p className="review__kicker">— the marker's verdict —</p>
        <h1 className="review__title">Round {batchIndex(session, batch)} closed</h1>
        <OrnamentalDivider width={440} />
        <p className="review__subtitle">
          {rows.length} exhibits examined ·{" "}
          <span className="review__timestamp">{dateLabel}</span>
        </p>
      </motion.header>

      <motion.section
        className="review__stage"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <BrassPanel variant="ledger" filigreeSize={52} className="review__panel">
          <div className="review__tally" aria-live="polite">
            <p className="review__section-kicker">— tally of the round —</p>
            <ul className="review__delta-list">
              {teams.map((team) => {
                const prior = priorScores[team.id] ?? 0;
                const d = batch.delta[team.id] ?? 0;
                const next = prior + d;
                const sign = d > 0 ? "+" : d < 0 ? "−" : "±";
                const magnitude = Math.abs(d);
                return (
                  <li
                    key={team.id}
                    className="review__delta-row"
                    style={{ ["--team-color" as string]: team.color ?? "var(--brass)" }}
                  >
                    <span className="review__delta-team">{team.name}</span>
                    <span className="review__delta-scores">
                      <span className="review__delta-current">{prior}</span>
                      <span
                        className={`review__delta-change ${
                          d > 0 ? "is-gain" : d < 0 ? "is-loss" : ""
                        }`}
                      >
                        {sign}
                        {magnitude}
                      </span>
                      <span className="review__delta-arrow">→</span>
                      <span className="review__delta-next">{next}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="review__exhibits">
            <p className="review__section-kicker">— exhibits &amp; marks —</p>
            <div
              className="review__grid"
              role="grid"
              style={{
                gridTemplateColumns: `minmax(260px, 2fr) repeat(${teams.length}, minmax(120px, 1fr))`,
              }}
            >
              <div className="review__corner" role="columnheader" aria-label="Exhibit" />
              {teams.map((team) => (
                <div
                  key={team.id}
                  className="review__team-head"
                  role="columnheader"
                  style={{ ["--team-color" as string]: team.color ?? "var(--brass)" }}
                >
                  {team.name}
                </div>
              ))}

              {rows.map(({ question, categoryName }) => (
                <ExhibitRow
                  key={question.id}
                  question={question}
                  categoryName={categoryName}
                  teams={teams}
                  marks={batch.marks}
                  onOpen={openQuestion}
                />
              ))}
            </div>
          </div>

          <div className="review__actions">
            <button
              type="button"
              className="review__btn review__btn--primary"
              onClick={() => navigate("/")}
            >
              return to the case files
            </button>
          </div>
        </BrassPanel>
      </motion.section>
    </div>
  );
}

function batchIndex(session: NonNullable<ReturnType<typeof useSessionStore.getState>["session"]>, batch: Batch): number {
  const idx = session.batches.findIndex((b) => b.id === batch.id);
  return idx >= 0 ? idx + 1 : session.batches.length;
}

function ExhibitRow({
  question,
  categoryName,
  teams,
  marks,
  onOpen,
}: {
  question: Question;
  categoryName: string;
  teams: { id: string; name: string; color?: string }[];
  marks: Batch["marks"];
  onOpen: (qid: string) => void;
}) {
  return (
    <>
      <button
        type="button"
        className="review__q"
        onClick={() => onOpen(question.id)}
        role="rowheader"
        aria-label={`Revisit exhibit ${question.id}`}
      >
        <span className="review__q-label">
          <span className="review__q-cat">{categoryName}</span>
          <span className="review__q-id">Exhibit {question.id}</span>
        </span>
        <span className="review__q-points">
          <span className="review__q-points-val">{question.points}</span>
          <span className="review__q-points-unit">pts</span>
          {question.negativePoints ? (
            <span className="review__q-neg">−{question.negativePoints} if wrong</span>
          ) : null}
        </span>
        <span className="review__q-hint">revisit →</span>
      </button>

      {teams.map((team) => {
        const m = marks[team.id]?.[question.id];
        return (
          <div key={team.id} className="review__cell" role="gridcell">
            {m === true ? (
              <InkStamp tone="absinthe" size="sm">correct</InkStamp>
            ) : m === false ? (
              <InkStamp tone="burgundy" size="sm">wrong</InkStamp>
            ) : (
              <span className="review__cell-empty">— unset —</span>
            )}
          </div>
        );
      })}
    </>
  );
}
