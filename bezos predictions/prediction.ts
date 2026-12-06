export type ConfidenceLevel = "low" | "medium" | "high";

export interface TeamInfo {
  name: string;
  logo?: string;
  league?: string;
}

export interface ModelPrediction {
  modelName: "Gemini" | "Claude" | "Meta";
  teamAWinProb: number; // 0 - 100
  drawProb: number; // 0 - 100 (0 for non-draw sports like Basketball/Tennis)
  teamBWinProb: number; // 0 - 100
  predictedScore: string;
  predictedOutcome: string;
  confidence: ConfidenceLevel;
  reasoning: string;
  keyFactors: string[];
  agreements?: string[];
  disagreements?: string[];
}

export interface PredictionResponse {
  teamA: TeamInfo;
  teamB: TeamInfo;
  sport: string;
  gemini: ModelPrediction;
  claude: ModelPrediction;
  meta: ModelPrediction;
  dataSources: string[];
  lastUpdated: string;
  cached?: boolean;
}