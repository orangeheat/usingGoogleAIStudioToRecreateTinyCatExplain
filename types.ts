
export interface StoryPart {
  text: string;
  imageUrl?: string;
}

export interface ExplanationResult {
  topic: string;
  parts: StoryPart[];
}

export enum AppState {
  IDLE = 'IDLE',
  THINKING = 'THINKING',
  EXPLAINING = 'EXPLAINING',
  ERROR = 'ERROR'
}
