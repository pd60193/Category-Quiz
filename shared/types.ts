// Shared type contracts between client and server.
// Imported via relative path from both sides; included in both tsconfigs.

export type MediaType = "image" | "audio" | "video";

export type MediaItem = {
  type: MediaType;
  src: string;
  caption?: string;
};

export type Question = {
  id: string;
  prompt: string;
  answer: string;
  points: number;
  negativePoints?: number;
  media?: MediaItem[];
};

export type Category = {
  id: string;
  name: string;
  icon?: string;
  blurb?: string;
  questions: Question[];
};

export type Quiz = {
  title: string;
  batchSize: number;
  categories: Category[];
};

export type Team = {
  id: string;
  name: string;
  members: string[];
  color?: string;
};

export type TeamsConfig = {
  teams: Team[];
};

export type AppConfig = {
  quiz: Quiz;
  teams: Team[];
};

export type Mark = boolean | null;

export type Batch = {
  id: string;
  questionIds: string[];
  marks: Record<string, Record<string, Mark>>;
  delta: Record<string, number>;
  at: number;
};

export type Session = {
  asked: string[];
  scores: Record<string, number>;
  batches: Batch[];
  currentBatch: string[] | null;
};

export type MarkPayload = {
  marks: Record<string, Record<string, Mark>>;
};
