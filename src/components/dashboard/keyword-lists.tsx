import { Check, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Dictionary } from "@/lib/i18n";

interface KeywordListsProps {
  detected: string[];
  missing: string[];
  dict: Dictionary["dashboard"];
}

export const KeywordLists = ({ detected, missing, dict }: KeywordListsProps) => {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {dict.keywordsTitle}
      </h3>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
          {dict.detected}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {detected.map((keyword) => (
            <Badge key={keyword} variant="secondary" className="font-normal">
              {keyword}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Plus className="size-3.5 text-amber-500" aria-hidden="true" />
          {dict.missing}
        </p>
        {missing.length === 0 ? (
          <p className="text-sm text-muted-foreground">{dict.noMissing}</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {missing.map((keyword) => (
              <Badge
                key={keyword}
                variant="outline"
                className="border-dashed font-normal text-muted-foreground"
              >
                {keyword}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
