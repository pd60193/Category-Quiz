import { motion } from "framer-motion";
import type { Category, Session } from "../../../shared/types";
import { BrassPanel } from "./BrassPanel";
import { GasLampGlow } from "./GasLampGlow";
import { InkStamp } from "./InkStamp";
import { CategoryGlyph } from "../assets/CategoryGlyph";
import "./CategoryTile.css";

type Props = {
  category: Category;
  session: Session;
  index?: number;
  onOpen?: (categoryId: string) => void;
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 + i * 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function CategoryTile({ category, session, index = 0, onOpen }: Props) {
  const asked = new Set(session.asked);
  const remaining = category.questions.filter((q) => !asked.has(q.id)).length;
  const total = category.questions.length;
  const exhausted = remaining === 0;

  return (
    <motion.button
      type="button"
      className={`category-tile ${exhausted ? "is-exhausted" : ""}`}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      custom={index}
      onClick={() => onOpen?.(category.id)}
      aria-label={`Open ${category.name} — ${remaining} of ${total} questions remaining`}
    >
      <GasLampGlow intensity="medium">
        <BrassPanel variant="default" filigreeSize={42}>
          <div className="category-tile__inner">
            <div className="category-tile__glyph">
              <CategoryGlyph id={category.id} size={68} />
            </div>
            <div className="category-tile__meta">
              <p className="category-tile__kicker">{category.id.toUpperCase()}</p>
              <h2 className="category-tile__name">{category.name}</h2>
              {category.blurb && (
                <p className="category-tile__blurb">{category.blurb}</p>
              )}
            </div>
            <div className="category-tile__counter">
              <span className="category-tile__remaining">{remaining}</span>
              <span className="category-tile__total">of {total}</span>
              <span className="category-tile__label">remaining</span>
            </div>
            <div className="category-tile__pips" aria-hidden="true">
              {category.questions.map((q) => (
                <span
                  key={q.id}
                  className={`category-tile__pip ${asked.has(q.id) ? "is-done" : ""}`}
                  title={`${q.points} pts`}
                />
              ))}
            </div>
            {exhausted && (
              <div className="category-tile__stamp">
                <InkStamp tone="sepia" size="sm">
                  case closed
                </InkStamp>
              </div>
            )}
          </div>
        </BrassPanel>
      </GasLampGlow>
    </motion.button>
  );
}
