import { ModelPrediction, TeamInfo } from "@/types/prediction";
import {
  BrainCircuit,
  CheckCircle2,
  GitCompareArrows,
  Sparkles,
  Trophy,
  AlertTriangle,
} from "lucide-react";

interface PredictionCardProps {
  prediction: ModelPrediction;
  teamA: TeamInfo;
  teamB: TeamInfo;
  isMeta?: boolean;
}

export function PredictionCard({
  prediction,
  teamA,
  teamB,
  isMeta = false,
}: PredictionCardProps) {
  const badgeColors = {
    high: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    medium: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    low: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  };

  const accentGradient =
    prediction.modelName === "Gemini"
      ? "from-blue-500 to-cyan-400"
      : prediction.modelName === "Claude"
      ? "from-orange-500 to-amber-400"
      : "from-indigo-500 via-purple-500 to-pink-500";

  return (
    <div
      className={`relative rounded-2xl glass-card p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
        isMeta
          ? "ring-2 ring-indigo-500/60 dark:ring-indigo-400/50 shadow-2xl shadow-indigo-500/10"
          : ""
      }`}
    >
      {/* Top Gradient Accent Bar */}
      <div
        className={`absolute top-0 left-6 right-6 h-1 rounded-b-full bg-gradient-to-r ${accentGradient}`}
      />

      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-5 pt-1">
          <div className="flex items-center gap-2.5">
            {prediction.modelName === "Gemini" && (
              <Sparkles className="w-5 h-5 text-cyan-400" />
            )}
            {prediction.modelName === "Claude" && (
              <BrainCircuit className="w-5 h-5 text-amber-400" />
            )}
            {prediction.modelName === "Meta" && (
              <Trophy className="w-5 h-5 text-indigo-400" />
            )}
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {prediction.modelName} Prediction
            </h3>
          </div>

          <span
            className={`px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded-full border ${
              badgeColors[prediction.confidence]
            }`}
          >
            {prediction.confidence} conf.
          </span>
        </div>

        {/* Predicted Outcome & Scoreline Box */}
        <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/80 mb-6 text-center">
          <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
            Projected Outcome
          </p>
          <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
            {prediction.predictedOutcome}
          </p>
          <div className="mt-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Scoreline:
            </span>
            <span className="text-base font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {prediction.predictedScore}
            </span>
          </div>
        </div>

        {/* Probability Bars */}
        <div className="space-y-3.5 mb-6">
          <ProbabilityRow
            label={teamA.name}
            percentage={prediction.teamAWinProb}
            barClass="bg-indigo-500"
          />
          {prediction.drawProb > 0 && (
            <ProbabilityRow
              label="Draw"
              percentage={prediction.drawProb}
              barClass="bg-slate-400 dark:bg-slate-500"
            />
          )}
          <ProbabilityRow
            label={teamB.name}
            percentage={prediction.teamBWinProb}
            barClass="bg-emerald-500"
          />
        </div>

        {/* Reasoning */}
        <div className="mb-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Analysis
          </h4>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {prediction.reasoning}
          </p>
        </div>

        {/* Key Factors */}
        <div className="mb-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Key Factors
          </h4>
          <ul className="space-y-2">
            {prediction.keyFactors.map((factor, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Meta Model Agreement / Disagreement Breakdown */}
        {isMeta && (
          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <GitCompareArrows className="w-4 h-4" />
              <span>Model Consensus & Divergence</span>
            </div>

            {prediction.agreements && prediction.agreements.length > 0 && (
              <div className="space-y-1.5">
                {prediction.agreements.map((item, idx) => (
                  <p
                    key={idx}
                    className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2.5 py-1.5 rounded-lg"
                  >
                    ✓ {item}
                  </p>
                ))}
              </div>
            )}

            {prediction.disagreements && prediction.disagreements.length > 0 && (
              <div className="space-y-1.5">
                {prediction.disagreements.map((item, idx) => (
                  <p
                    key={idx}
                    className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ProbabilityRow({
  label,
  percentage,
  barClass,
}: {
  label: string;
  percentage: number;
  barClass: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold mb-1">
        <span className="text-slate-700 dark:text-slate-200 truncate pr-2">
          {label}
        </span>
        <span className="font-mono text-slate-900 dark:text-white">
          {percentage}%
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
    </div>
  );
}