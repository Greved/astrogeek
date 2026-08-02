export type InterpretationStatus = "draft" | "approved" | "rejected";

export type InterpretationUnit = {
  id: string;
  status: InterpretationStatus;
  tradition: "western-tropical";
  locale: "en";
  factPattern: Record<string, string>;
  themes: string[];
  supports: string[];
  prohibitedClaims: string[];
  copy: {
    insight: string;
    reflectionQuestion: string;
  };
  editor: {
    role: string;
  };
  sources: Array<{
    type: string;
    reference: string;
  }>;
  reviewedAt: string;
};

export type KnowledgeCatalog = {
  version: string;
  approvedUnits: InterpretationUnit[];
  getApproved(ids: string[]): InterpretationUnit[];
};
