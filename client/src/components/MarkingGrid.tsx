import { useMemo } from "react";
import type { Mark, Question, Team } from "../../../shared/types";
import "./MarkingGrid.css";

type ResolvedQuestion = { question: Question; categoryName: string };

type Props = {
  questions: ResolvedQuestion[];
  teams: Team[];
  marks: Record<string, Record<string, Mark>>;
  onMarkChange: (teamId: string, questionId: string, mark: Mark) => void;
};

export function MarkingGrid({ questions, teams, marks, onMarkChange }: Props) {
  const cellFor = (teamId: string, qid: string): Mark =>
    marks[teamId]?.[qid] ?? null;

  const toggle = (teamId: string, qid: string, target: boolean) => {
    const current = cellFor(teamId, qid);
    const next: Mark = current === target ? null : target;
    onMarkChange(teamId, qid, next);
  };

  const columnWidth = useMemo(() => `minmax(140px, 1fr)`, []);
  const gridStyle = {
    gridTemplateColumns: `minmax(240px, 2fr) repeat(${teams.length}, ${columnWidth})`,
  } as const;

  return (
    <div className="marking-grid" role="grid" style={gridStyle}>
      <div className="marking-grid__corner" role="columnheader" aria-label="Question" />
      {teams.map((team) => (
        <div
          key={team.id}
          className="marking-grid__team-head"
          role="columnheader"
          style={{ ["--team-color" as string]: team.color ?? "var(--brass)" }}
        >
          <span className="marking-grid__team-name">{team.name}</span>
          {team.members.length > 0 && (
            <span className="marking-grid__team-members">
              {team.members.join(" · ")}
            </span>
          )}
        </div>
      ))}

      {questions.map(({ question: q, categoryName }) => (
        <Row
          key={q.id}
          q={q}
          categoryName={categoryName}
          teams={teams}
          cellFor={cellFor}
          toggle={toggle}
        />
      ))}
    </div>
  );
}

function Row({
  q,
  categoryName,
  teams,
  cellFor,
  toggle,
}: {
  q: Question;
  categoryName: string;
  teams: Team[];
  cellFor: (teamId: string, qid: string) => Mark;
  toggle: (teamId: string, qid: string, target: boolean) => void;
}) {
  return (
    <>
      <div className="marking-grid__q" role="rowheader">
        <div className="marking-grid__q-label">
          <span className="marking-grid__q-cat">{categoryName}</span>
          <span className="marking-grid__q-id">Exhibit {q.id}</span>
        </div>
        <div className="marking-grid__q-points">
          <span className="marking-grid__q-points-val">{q.points}</span>
          <span className="marking-grid__q-points-unit">pts</span>
          {q.negativePoints ? (
            <span className="marking-grid__q-neg">
              −{q.negativePoints} if wrong
            </span>
          ) : null}
        </div>
      </div>

      {teams.map((team) => {
        const value = cellFor(team.id, q.id);
        return (
          <div key={team.id} className="marking-grid__cell" role="gridcell">
            <button
              type="button"
              className={`marking-grid__btn marking-grid__btn--yes ${
                value === true ? "is-active" : ""
              }`}
              onClick={() => toggle(team.id, q.id, true)}
              aria-pressed={value === true}
              aria-label={`${team.name} got question ${q.id} correct`}
            >
              <Tick />
            </button>
            <button
              type="button"
              className={`marking-grid__btn marking-grid__btn--no ${
                value === false ? "is-active" : ""
              }`}
              onClick={() => toggle(team.id, q.id, false)}
              aria-pressed={value === false}
              aria-label={`${team.name} got question ${q.id} wrong`}
            >
              <Cross />
            </button>
          </div>
        );
      })}
    </>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M4 12.5 L10 18.5 L20 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M6 6 L18 18 M18 6 L6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function computeDelta(
  questions: ResolvedQuestion[],
  teams: Team[],
  marks: Record<string, Record<string, Mark>>,
): Record<string, number> {
  const delta: Record<string, number> = {};
  for (const team of teams) {
    let sum = 0;
    for (const { question: q } of questions) {
      const m = marks[team.id]?.[q.id];
      if (m === true) sum += q.points;
      else if (m === false) sum -= q.negativePoints ?? 0;
    }
    delta[team.id] = sum;
  }
  return delta;
}
