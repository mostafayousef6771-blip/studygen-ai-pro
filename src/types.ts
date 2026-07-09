export type Language = "en" | "ar";
export type Theme = "light" | "dark";

export type View = "dashboard" | "chat" | "summaries" | "quizzes" | "flashcards" | "study-plans" | "ai-explain" | "knowledge-base";

export interface ExplanationItem {
  id: string;
  conversationId?: string;
  documentId?: string;
  targetSection: string; // The text fragment or scope being explained
  promptVersion: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  language: string;
  createdAt: string;
  generatedText: string;
  explanationMode: string;
  title: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  attachments?: { name: string; size: string; isImage?: boolean; content?: string }[];
  status?: "sending" | "sent" | "error";
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  archived: boolean;
  attachedDocIds?: string[];
  pinnedDocIds?: string[];
  activeDocId?: string | null;
}

export interface SummaryItem {
  id: string;
  documentId?: string;
  title: string;
  sourceText: string;
  summaryText: string;
  summaryType: string;
  language: string;
  length: "short" | "medium" | "detailed" | "long";
  promptVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  id?: string;
  questionType?: "multiple-choice" | "true-false" | "fill-blank" | "short-answer" | "long-answer" | "matching" | "ordering" | "active-recall";
  difficulty?: "beginner" | "intermediate" | "advanced";
  sectionReference?: string;
  tags?: string[];
}

export interface QuizItem {
  id: string;
  title: string;
  sourceText: string;
  questions: QuizQuestion[];
  score?: {
    correct: number;
    total: number;
    skipped?: number;
    wrong?: number;
    percentage?: number;
    grade?: string;
    estimatedMastery?: string;
  };
  documentId?: string;
  assessmentType?: string;
  assessmentMode?: "practice" | "study" | "exam" | "revision" | "adaptive";
  difficulty?: "beginner" | "intermediate" | "advanced" | "mixed";
  createdAt: string;
  timeSpent?: number;
  weakTopics?: string[];
  strongTopics?: string[];
  studyRecommendations?: string[];
  suggestedNextAction?: string;
}

export interface Flashcard {
  id: string;
  deckId: string;
  documentId?: string;
  front: string; // for compatibility
  back: string;  // for compatibility
  question: string;
  answer: string;
  explanation?: string;
  difficulty?: "beginner" | "intermediate" | "advanced" | "mixed";
  tags?: string[];
  sectionReference?: string;
  createdAt: string;
  updatedAt: string;

  // Spaced Repetition Fields
  reviewCount: number;
  easeFactor: number;
  interval: number;
  nextReviewDate: string;
  lastReviewDate?: string;
}

export interface FlashcardDeck {
  id: string;
  documentId?: string;
  title: string;
  sourceText: string;
  cards: Flashcard[];
  cardCount: number;
  progress: number; // e.g., learning/mastery or reviewed percentage
  averageMastery: number; // calculated from card levels
  lastReviewDate?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface StudyPlanItem {
  phase: string;
  topics: string[];
  objective: string;
}

export interface StudyPlanTask {
  id: string;
  type: "daily_task" | "weekly_goal" | "revision" | "quiz" | "flashcards" | "summary_review" | "ai_tutor" | "recovery";
  title: string;
  description: string;
  estimatedDuration: number; // in minutes
  priority: "low" | "medium" | "high";
  completed: boolean;
  date: string; // YYYY-MM-DD
  relatedDocumentId?: string;
  relatedDocumentTitle?: string;
  relatedSummaryId?: string;
  relatedQuizId?: string;
  relatedFlashcardsDeckId?: string;
}

export interface StudyPlan {
  id: string;
  topic: string;
  timeline: string;
  hoursPerDay: string;
  schedule: StudyPlanItem[];
  tips: string[];
  createdAt: string;

  // Prompt 30 enhanced properties
  title?: string;
  startDate?: string;
  endDate?: string;
  goal?: string;
  difficulty?: "beginner" | "intermediate" | "advanced" | "mixed";
  documents?: string[]; // list of doc IDs
  tasks?: StudyPlanTask[];
  estimatedHours?: number;
  progress?: number; // completion %
  completionPercentage?: number;
  updatedAt?: string;
  examDate?: string;
  targetGrade?: string;
  learningPace?: "slow" | "normal" | "fast";
  preferredStudyTime?: "morning" | "afternoon" | "evening" | "night";
  breakLength?: number;
  weekendAvailability?: boolean;
}

// Translations Contract
export interface Translations {
  appName: string;
  tagline: string;
  dashboard: string;
  chat: string;
  summaries: string;
  quizzes: string;
  flashcards: string;
  studyPlans: string;
  emptyStateTitle: string;
  emptyStateDesc: string;
  createFirst: string;
  createNew: string;
  titleLabel: string;
  contentLabel: string;
  topicLabel: string;
  generate: string;
  generating: string;
  delete: string;
  save: string;
  backToSessions: string;
  chatPlaceholder: string;
  summaryLength: string;
  short: string;
  medium: string;
  detailed: string;
  quizResult: string;
  correct: string;
  wrong: string;
  score: string;
  next: string;
  prev: string;
  flip: string;
  timelineLabel: string;
  hoursLabel: string;
  tipsTitle: string;
  objective: string;
  topics: string[];
  errorOccurred: string;
  enterTextPrompt: string;
  noDataText: string;
  activeRecall: string;
  selectOption: string;
  explanation: string;
  startQuiz: string;
  submitQuiz: string;
  viewDetails: string;
}

export interface DocumentSection {
  id: string;
  heading?: string;
  text: string;
  order: number;
}

export interface KnowledgeNode {
  id: string;
  documentId: string;
  sectionId?: string | null;
  title: string;
  summary: string;
  keywords: string[];
  tags: string[];
  difficulty: "beginner" | "intermediate" | "advanced" | "mixed" | string;
  relatedNodeIds: string[];
  sourceType: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  favorite?: boolean;
  content?: string; // Data URL or base64 raw representation
  fileType?: string;
  extractedText?: string;
  sections?: DocumentSection[];
  paragraphCount?: number;
  wordCount?: number;
  characterCount?: number;
  estimatedReadingTime?: number; // in minutes
  processingStatus?: "queued" | "processing" | "completed" | "failed";
  errorMessage?: string;
}

export interface ActivityItem {
  id: string;
  type: "upload" | "chat" | "summary" | "quiz" | "flashcard" | "studyplan";
  title: string;
  timestamp: string;
}
