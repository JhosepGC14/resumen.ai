import { ImageResponse } from "next/og";
import { SCORE_CATEGORIES } from "@/lib/constants";
import { getEvaluationBySlug } from "@/lib/evaluations";
import { getDictionary } from "@/lib/i18n";
import { getReadinessLevel, type ReadinessLevel } from "@/lib/score";

export const alt = "resumen.ai resume evaluation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LEVEL_COLOR: Record<ReadinessLevel, string> = {
  excellent: "#10b981",
  good: "#0ea5e9",
  fair: "#f59e0b",
  poor: "#ef4444",
};

interface OgImageProps {
  params: Promise<{ id: string }>;
}

const OpengraphImage = async ({ params }: OgImageProps) => {
  const { id } = await params;
  const evaluation = await getEvaluationBySlug(id);

  const score = evaluation?.overallScore ?? null;
  const locale = evaluation?.locale ?? "en";
  const dict = getDictionary(locale).dashboard;
  const level = score === null ? null : getReadinessLevel(score);
  const accent = level ? LEVEL_COLOR[level] : "#0ea5e9";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#0b0b0c",
        color: "#fafafa",
        padding: "72px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", fontSize: 36, fontWeight: 700 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: accent,
            marginRight: 16,
          }}
        />
        resumen.ai
      </div>

      {score === null ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 800 }}>AI Resume Evaluator</div>
          <div style={{ fontSize: 32, color: "#a1a1aa", marginTop: 16 }}>
            ATS + Harvard formatting score in seconds
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: 280,
              height: 280,
              borderRadius: 280,
              border: `18px solid ${accent}`,
              marginRight: 64,
            }}
          >
            <span style={{ fontSize: 120, fontWeight: 800, lineHeight: 1 }}>{score}</span>
            <span style={{ fontSize: 28, color: "#a1a1aa" }}>/ 100</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 32, color: "#a1a1aa" }}>{dict.scoreTitle}</div>
            <div style={{ fontSize: 72, fontWeight: 800, color: accent }}>
              {level ? dict.levels[level] : ""}
            </div>
            <div style={{ display: "flex", marginTop: 24 }}>
              {(evaluation?.result.categories ?? []).map((category) => (
                <div
                  key={category.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    marginRight: 36,
                  }}
                >
                  <span style={{ fontSize: 40, fontWeight: 700 }}>{category.score}</span>
                  <span style={{ fontSize: 22, color: "#a1a1aa" }}>
                    {SCORE_CATEGORIES.find((c) => c.id === category.id)?.label[locale] ??
                      category.id}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{ fontSize: 26, color: "#71717a" }}>
        Get past the bots and land the interview.
      </div>
    </div>,
    size,
  );
};

export default OpengraphImage;
