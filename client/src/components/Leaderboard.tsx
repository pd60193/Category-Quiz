import { motion } from "framer-motion";
import type { Session, Team } from "../../../shared/types";
import { BrassPanel } from "./BrassPanel";
import { WaxSeal } from "./WaxSeal";
import "./Leaderboard.css";

type Props = {
  teams: Team[];
  session: Session;
  batchSize?: number;
};

export function Leaderboard({ teams, session, batchSize }: Props) {
  const ranked = [...teams]
    .map((t) => ({ ...t, score: session.scores[t.id] ?? 0 }))
    .sort((a, b) => b.score - a.score);

  const batchLabel = session.currentBatch?.length
    ? `Batch in progress · ${session.currentBatch.length} question${session.currentBatch.length === 1 ? "" : "s"}`
    : batchSize
      ? `Awaiting next batch · ${batchSize} per round`
      : "Awaiting next batch";

  return (
    <motion.aside
      className="leaderboard"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Leaderboard"
    >
      <BrassPanel variant="ledger" filigreeSize={44}>
        <header className="leaderboard__head">
          <p className="leaderboard__kicker">— Ledger of —</p>
          <h2 className="leaderboard__title">Scores</h2>
        </header>

        <ol className="leaderboard__list">
          {ranked.map((team, i) => {
            const rank = i + 1;
            // Top-3 get a brass medallion; rest get the team's own colour.
            const sealColor = rank <= 3 ? "var(--brass)" : team.color ?? "var(--burgundy)";
            return (
              <li key={team.id} className={`leaderboard__row rank-${Math.min(rank, 4)}`}>
                <div className="leaderboard__rank">
                  <WaxSeal label={String(rank)} color={sealColor} size={52} />
                </div>
                <div className="leaderboard__body">
                  <p className="leaderboard__team">{team.name}</p>
                  {team.members.length > 0 && (
                    <p className="leaderboard__members">{team.members.join(" · ")}</p>
                  )}
                </div>
                <div className="leaderboard__score">
                  <span className="leaderboard__score-val">{team.score}</span>
                  <span className="leaderboard__score-unit">pts</span>
                </div>
              </li>
            );
          })}
        </ol>

        <footer className="leaderboard__foot">
          <span className="leaderboard__batch-indicator">{batchLabel}</span>
        </footer>
      </BrassPanel>
    </motion.aside>
  );
}
