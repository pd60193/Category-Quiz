import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { Mark } from "../../../shared/types";
import { BrassPanel } from "../components/BrassPanel";
import { OrnamentalDivider } from "../assets/OrnamentalDivider";
import { MarkingGrid, computeDelta } from "../components/MarkingGrid";
import { useConfigStore } from "../store/configStore";
import { useSessionStore } from "../store/sessionStore";
import { chime } from "../lib/sfx";
import "./MarkPage.css";

export function MarkPage() {
  const navigate = useNavigate();
  const config = useConfigStore((s) => s.config);
  const session = useSessionStore((s) => s.session);
  const commitMark = useSessionStore((s) => s.mark);

  const [marks, setMarks] = useState<Record<string, Record<string, Mark>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const batchIds = session?.currentBatch ?? [];

  const resolved = useMemo(() => {
    if (!config) return [];
    const out: { question: typeof config.quiz.categories[number]["questions"][number]; categoryName: string }[] = [];
    for (const id of batchIds) {
      for (const cat of config.quiz.categories) {
        const q = cat.questions.find((x) => x.id === id);
        if (q) {
          out.push({ question: q, categoryName: cat.name });
          break;
        }
      }
    }
    return out;
  }, [config, batchIds]);

  const teams = config?.teams ?? [];

  const delta = useMemo(
    () => computeDelta(resolved, teams, marks),
    [resolved, teams, marks],
  );

  if (!config || !session) return null;

  if (batchIds.length === 0) {
    return (
      <div className="mark mark--empty">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <BrassPanel variant="case-file" filigreeSize={56}>
            <p className="mark__kicker">— the ledger stands empty —</p>
            <h1 className="mark__title">No round in play</h1>
            <OrnamentalDivider width={360} />
            <p className="mark__empty-msg">
              Select questions from the case files before marking the teams.
            </p>
            <button
              type="button"
              className="mark__btn mark__btn--primary"
              onClick={() => navigate("/")}
            >
              return to the case files
            </button>
          </BrassPanel>
        </motion.div>
      </div>
    );
  }

  const onMarkChange = (teamId: string, qid: string, mark: Mark) => {
    setMarks((prev) => {
      const next = { ...prev, [teamId]: { ...(prev[teamId] ?? {}) } };
      if (mark === null) {
        delete next[teamId][qid];
      } else {
        next[teamId][qid] = mark;
      }
      return next;
    });
  };

  const totalCells = resolved.length * teams.length;
  const filledCells = teams.reduce(
    (acc, t) =>
      acc +
      resolved.reduce(
        (a, { question }) => a + (marks[t.id]?.[question.id] != null ? 1 : 0),
        0,
      ),
    0,
  );
  const allMarked = totalCells > 0 && filledCells === totalCells;

  const onCommit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const batchId = await commitMark(marks);
      chime("commit");
      navigate(`/review/${batchId}`);
    } catch (err) {
      setError(String(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="mark">
      <motion.header
        className="mark__head"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="mark__back" onClick={() => navigate("/")}>
          ← return to the case files
        </button>
        <p className="mark__kicker">— the marker's ledger —</p>
        <h1 className="mark__title">Score the round</h1>
        <OrnamentalDivider width={440} />
        <p className="mark__subtitle">
          {resolved.length} exhibits · {teams.length} teams ·{" "}
          <span className="mark__progress">
            {filledCells}/{totalCells} marked
          </span>
        </p>
      </motion.header>

      <motion.section
        className="mark__stage"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <BrassPanel variant="ledger" filigreeSize={50} className="mark__panel">
          <MarkingGrid
            questions={resolved}
            teams={teams}
            marks={marks}
            onMarkChange={onMarkChange}
          />

          <div className="mark__preview" aria-live="polite">
            <p className="mark__preview-kicker">— tally of the round —</p>
            <ul className="mark__delta-list">
              {teams.map((team) => {
                const current = session.scores[team.id] ?? 0;
                const d = delta[team.id] ?? 0;
                const next = current + d;
                const sign = d > 0 ? "+" : d < 0 ? "−" : "±";
                const magnitude = Math.abs(d);
                return (
                  <li
                    key={team.id}
                    className="mark__delta-row"
                    style={{ ["--team-color" as string]: team.color ?? "var(--brass)" }}
                  >
                    <span className="mark__delta-team">{team.name}</span>
                    <span className="mark__delta-scores">
                      <span className="mark__delta-current">{current}</span>
                      <span
                        className={`mark__delta-change ${
                          d > 0 ? "is-gain" : d < 0 ? "is-loss" : ""
                        }`}
                      >
                        {sign}
                        {magnitude}
                      </span>
                      <span className="mark__delta-arrow">→</span>
                      <span className="mark__delta-next">{next}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mark__actions">
            {!allMarked && (
              <p className="mark__hint">
                mark every cell to commit, or commit now to record the rest as unset
              </p>
            )}
            {error && <p className="mark__error">{error}</p>}
            <div className="mark__actions-row">
              <button
                type="button"
                className="mark__btn mark__btn--ghost"
                onClick={() => navigate("/")}
                disabled={submitting}
              >
                postpone
              </button>
              <button
                type="button"
                className="mark__btn mark__btn--primary"
                onClick={onCommit}
                disabled={submitting}
              >
                {submitting ? "sealing the verdict…" : "commit the verdict"}
              </button>
            </div>
          </div>
        </BrassPanel>
      </motion.section>
    </div>
  );
}
