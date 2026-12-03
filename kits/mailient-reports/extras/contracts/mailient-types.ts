// Contracts transcribed from the Mailient screenshots supplied for this template pack.
// Confirm against Mailient's live source before using as production types.

export interface Movement {
  key: string; // URL or query
  clicks: number;
  prevClicks: number;
  impressions: number;
  prevImpressions: number;
  position: number;
  prevPosition: number;
  clickDelta: number; // Positive = gained clicks
  impressionDelta: number;
  positionDelta: number; // Positive = rank improved
}

export interface Opportunity {
  query: string;
  page?: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
}

export interface SeoReport {
  window: { start: string; end: string };
  previousWindow: { start: string; end: string };
  totals: {
    clicks: number;
    prevClicks: number;
    impressions: number;
    prevImpressions: number;
    avgPosition: number;
    prevAvgPosition: number;
  };
  grew: Movement[];
  dropped: Movement[];
  strikingDistance: Opportunity[];
  ctrProblems: Opportunity[];
  invisiblePages: string[];
}

export interface CanvasData {
  type: 'report' | 'analysis' | 'notes' | 'action_plan' | 'email_draft';
  title: string;
  markdown: string;
  draftMeta?: {
    to?: string;
    subject?: string;
    threadId?: string;
  };
}

// Arcus builder inputs documented in the screenshots:
export interface ArcusEmailInput {
  agentName: string;
  date: string;
  reportMarkdown: string;
  hasPending?: boolean;
}
