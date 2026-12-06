import { ConfidenceLevel, ModelPrediction } from "@/types/prediction";

const CONFIDENCE_WEIGHTS: Record<ConfidenceLevel, number> = {
  low: 1.0,
  medium: 1.35,
  high: 1.75,
};

export function computeMetaPrediction(
  teamAName: string,
  teamBName: string,
  sport: string,
  gemini: ModelPrediction,
  claude: ModelPrediction
): ModelPrediction {
  const wG = CONFIDENCE_WEIGHTS[gemini.confidence] || 1.35;
  const wC = CONFIDENCE_WEIGHTS[claude.confidence] || 1.35;
  const totalWeight = wG + wC;

  // Weighted average probabilities
  let rawA = (gemini.teamAWinProb * wG + claude.teamAWinProb * wC) / totalWeight;
  let rawDraw = (gemini.drawProb * wG + claude.drawProb * wC) / totalWeight;
  let rawB = (gemini.teamBWinProb * wG + claude.teamBWinProb * wC) / totalWeight;

  // Normalize so sum equals exactly 100
  const sum = rawA + rawDraw + rawB || 100;
  const teamAWinProb = Math.round((rawA / sum) * 100);
  const drawProb = Math.round((rawDraw / sum) * 100);
  const teamBWinProb = Math.max(0, 100 - teamAWinProb - drawProb);

  // Determine Meta Predicted Outcome
  let predictedOutcome = `Draw`;
  if (teamAWinProb >= teamBWinProb && teamAWinProb >= drawProb) {
    predictedOutcome = `${teamAName} Win`;
  } else if (teamBWinProb > teamAWinProb && teamBWinProb >= drawProb) {
    predictedOutcome = `${teamBName} Win`;
  }

  // Blend predicted scorelines if numeric (e.g. "2-1" and "1-1" -> "2-1")
  const predictedScore = blendScores(
    gemini.predictedScore,
    claude.predictedScore,
    wG,
    wC,
    teamAWinProb,
    drawProb,
    teamBWinProb
  );

  // Determine Meta Confidence
  const geminiFav = getFavorite(gemini, teamAName, teamBName);
  const claudeFav = getFavorite(claude, teamAName, teamBName);
  const modelsAgreeOnWinner = geminiFav === claudeFav;

  let confidence: ConfidenceLevel = "medium";
  if (
    modelsAgreeOnWinner &&
    gemini.confidence === "high" &&
    claude.confidence === "high"
  ) {
    confidence = "high";
  } else if (
    !modelsAgreeOnWinner ||
    (gemini.confidence === "low" && claude.confidence === "low")
  ) {
    confidence = "low";
  }

  // Build Agreements & Disagreements
  const agreements: string[] = [];
  const disagreements: string[] = [];

  if (modelsAgreeOnWinner) {
    agreements.push(`Both models favor ${geminiFav} as the primary outcome.`);
  } else {
    disagreements.push(
      `Split verdict: Gemini favors ${geminiFav}, while Claude leans toward ${claudeFav}.`
    );
  }

  const probSpreadA = Math.abs(gemini.teamAWinProb - claude.teamAWinProb);
  if (probSpreadA <= 10) {
    agreements.push(
      `Tight consensus on ${teamAName}'s win probability (within ${probSpreadA}% spread).`
    );
  } else {
    disagreements.push(
      `${probSpreadA}% probability divergence on ${teamAName} (Gemini ${gemini.teamAWinProb}% vs Claude ${claude.teamAWinProb}%).`
    );
  }

  if (gemini.predictedScore === claude.predictedScore) {
    agreements.push(
      `Exact scoreline consensus: both project ${gemini.predictedScore}.`
    );
  } else {
    disagreements.push(
      `Different projected scorelines: Gemini predicts ${gemini.predictedScore} vs Claude's ${claude.predictedScore}.`
    );
  }

  if (gemini.confidence === claude.confidence) {
    agreements.push(
      `Aligned conviction level: both rated confidence as ${gemini.confidence.toUpperCase()}.`
    );
  } else {
    disagreements.push(
      `Conviction gap: Gemini is ${gemini.confidence} confidence while Claude is ${claude.confidence}.`
    );
  }

  const reasoning = modelsAgreeOnWinner
    ? `Meta consensus backs ${predictedOutcome} (${predictedScore}) after weighting Gemini (${gemini.confidence}) and Claude (${claude.confidence}). Both engines converge on key form and matchup indicators.`
    : `Weighted synthesis leans toward ${predictedOutcome} (${predictedScore}), balancing Gemini's ${geminiFav} projection against Claude's ${claudeFav} outlook.`;

  // Combine top distinct factors from both models
  const keyFactors = Array.from(
    new Set([
      ...(gemini.keyFactors?.slice(0, 2) || []),
      ...(claude.keyFactors?.slice(0, 2) || []),
    ])
  ).slice(0, 4);

  return {
    modelName: "Meta",
    teamAWinProb,
    drawProb,
    teamBWinProb,
    predictedScore,
    predictedOutcome,
    confidence,
    reasoning,
    keyFactors,
    agreements,
    disagreements,
  };
}

function getFavorite(
  pred: ModelPrediction,
  teamA: string,
  teamB: string
): string {
  if (pred.teamAWinProb >= pred.teamBWinProb && pred.teamAWinProb >= pred.drawProb) {
    return `${teamA} Win`;
  }
  if (pred.teamBWinProb > pred.teamAWinProb && pred.teamBWinProb >= pred.drawProb) {
    return `${teamB} Win`;
  }
  return "Draw";
}

function blendScores(
  scoreG: string,
  scoreC: string,
  wG: number,
  wC: number,
  probA: number,
  probDraw: number,
  probB: number
): string {
  const matchG = scoreG.match(/(\d+)\s*[-:]\s*(\d+)/);
  const matchC = scoreC.match(/(\d+)\s*[-:]\s*(\d+)/);

  if (!matchG || !matchC) {
    return wG >= wC ? scoreG : scoreC;
  }

  const gA = parseInt(matchG[1], 10);
  const gB = parseInt(matchG[2], 10);
  const cA = parseInt(matchC[1], 10);
  const cB = parseInt(matchC[2], 10);

  let avgA = Math.round((gA * wG + cA * wC) / (wG + wC));
  let avgB = Math.round((gB * wG + cB * wC) / (wG + wC));

  // Ensure blended score aligns logically with highest probability outcome
  if (probA > probB && probA > probDraw && avgA <= avgB) {
    avgA = avgB + 1;
  } else if (probB > probA && probB > probDraw && avgB <= avgA) {
    avgB = avgA + 1;
  } else if (probDraw > probA && probDraw > probB && avgA !== avgB) {
    avgB = avgA;
  }

  return `${avgA}-${avgB}`;
}