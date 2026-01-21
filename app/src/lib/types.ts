export type ReasonLintOutputV0 = {
  claims: string[];
  premises: string[];
  assumptions: string[];
  value_judgments: string[];
  evidence_used: string[];
  uncertainties: string[];
  inference_gaps: string[];
  meta: {
    model?: string;
    timestamp: string;
    strict: boolean;
  };
};
