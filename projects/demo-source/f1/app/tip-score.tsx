import { CheckCircle2, Clock3, Minus, Shuffle, XCircle } from "lucide-react";
import { tipFeedback, poleFeedback } from "../lib/tip-feedback.mjs";
export function TipScore({
  points,
  index = 0,
  hasTip = true,
  pole = false,
}: {
  points: number | null | undefined;
  index?: number;
  hasTip?: boolean;
  pole?: boolean;
}) {
  const feedback = pole
      ? poleFeedback(points, hasTip)
      : tipFeedback(points, index, hasTip),
    Icon =
      feedback.kind === "perfect"
        ? CheckCircle2
        : feedback.kind === "partial"
          ? Shuffle
          : feedback.kind === "miss"
            ? XCircle
            : feedback.kind === "empty"
              ? Minus
              : Clock3;
  return (
    <span
      className={"tip-score tip-score-" + feedback.kind}
      aria-label={
        feedback.label +
        (feedback.points === null
          ? ""
          : ", " +
            feedback.points +
            " pont a lehetséges " +
            feedback.max +
            " pontból")
      }
    >
      <Icon size={14} aria-hidden="true" />
      <span className="tip-score-label">{feedback.label}</span>
      <strong>
        {feedback.points === null
          ? "—"
          : feedback.points + " / " + feedback.max}
        <small>
          {feedback.points === null
            ? feedback.kind === "empty"
              ? "HIÁNYZIK"
              : "függőben"
            : feedback.kind === "perfect"
              ? "MAX PONT"
              : "PONT"}
        </small>
      </strong>
    </span>
  );
}
export function ScoreLegend() {
  return (
    <div className="score-legend" aria-label="A tippértékelés jelmagyarázata">
      <span className="legend-perfect">
        <CheckCircle2 size={13} />
        <b>Tökéletes tipp</b>
        <small>Pontos helyezés · 5 / 4 / 3 pont</small>
      </span>
      <span className="legend-partial">
        <Shuffle size={13} />
        <b>Jó versenyző, másik hely</b>
        <small>Dobogós, de más sorrendben · 1 pont</small>
      </span>
      <span className="legend-miss">
        <XCircle size={13} />
        <b>Nincs találat</b>
        <small>A versenyző nincs a dobogón · 0 pont</small>
      </span>
    </div>
  );
}
