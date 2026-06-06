import { SCORE_CATEGORIES } from "@/lib/constants";
import { getScoreBarClass } from "@/lib/score";
import { cn } from "@/lib/utils";
import type { Locale, ScoreCategory } from "@/types/evaluation";

interface CategoryBreakdownProps {
  categories: ScoreCategory[];
  locale: Locale;
  title: string;
}

const categoryLabel = (id: ScoreCategory["id"], locale: Locale): string =>
  SCORE_CATEGORIES.find((category) => category.id === id)?.label[locale] ?? id;

export const CategoryBreakdown = ({ categories, locale, title }: CategoryBreakdownProps) => {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      <ul className="space-y-5">
        {categories.map((category) => (
          <li key={category.id} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">{categoryLabel(category.id, locale)}</span>
              <span className="text-sm font-semibold tabular-nums">
                {category.score}
                <span className="text-muted-foreground">/100</span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  getScoreBarClass(category.score),
                )}
                style={{ width: `${Math.max(0, Math.min(100, category.score))}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground">{category.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};
