"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const STEPS = [
  {
    title: "Gathering live stats & standings...",
    subtitle: "Querying sports registries, H2H history, and team news",
  },
  {
    title: "Analyzing recent form & injury reports...",
    subtitle: "Evaluating last 5–10 matches, home/away splits, and lineups",
  },
  {
    title: "Generating Gemini & Claude predictions...",
    subtitle: "Running dual-LLM probability modeling and Meta synthesis",
  },
];

export function LoadingStepper() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setActiveStep(1), 2200);
    const t2 = setTimeout(() => setActiveStep(2), 4800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="max-w-xl mx-auto mt-10 p-8 rounded-2xl glass-card animate-fade-in-up">
      <div className="space-y-6">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeStep;
          const isCurrent = index === activeStep;

          return (
            <div key={step.title} className="flex items-start gap-4">
              <div className="mt-0.5">
                {isCompleted ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : isCurrent ? (
                  <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-slate-300 dark:border-slate-700" />
                )}
              </div>
              <div>
                <p
                  className={`font-semibold text-sm sm:text-base ${
                    isCurrent
                      ? "text-slate-900 dark:text-white"
                      : isCompleted
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-400 dark:text-slate-600"
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {step.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}