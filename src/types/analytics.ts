export interface QuizScoreItem {
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  timestamp: string;
}

export interface AnalyticsData {
  documentsOpened: string[]; // unique document IDs opened
  documentsCompleted: string[]; // unique document IDs completed
  studySessions: number; // count of study sessions
  studyTime: number; // in seconds
  sessionDurations: number[]; // durations of completed sessions in seconds
  summariesRead: string[]; // unique summary IDs opened/read
  teachingSessions: number; // count of teaching/explanation sessions
  quizAttempts: number; // total number of quiz attempts
  quizScores: QuizScoreItem[]; // history of quiz scores for accuracy calculation
  flashcardsReviewed: number; // total count of reviews
  cardsMastered: string[]; // unique card IDs marked as mastered
  studyPlansCompleted: string[]; // unique study plan IDs completed
  knowledgeNodesVisited: string[]; // unique knowledge base nodes visited
  pinnedConcepts: string[]; // unique pinned concept IDs
  favorites: string[]; // unique favorite document/concept IDs
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null; // "YYYY-MM-DD"
  dailyStudyTime: Record<string, number>; // "YYYY-MM-DD" -> seconds
  weeklyStudyTime: Record<string, number>; // "YYYY-[week]" -> seconds
  monthlyStudyTime: Record<string, number>; // "YYYY-MM" -> seconds
}

export type AnalyticsKey = keyof AnalyticsData;
