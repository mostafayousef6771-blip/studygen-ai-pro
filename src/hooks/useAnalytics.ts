import { useState, useEffect, useMemo, useCallback } from "react";
import { analyticsStore } from "../services/analyticsStore";
import { AnalyticsData, AnalyticsKey } from "../types/analytics";

export function useAnalytics() {
  const [data, setData] = useState<AnalyticsData>(() => {
    // Initial fetch from store (lazy loaded)
    return {
      documentsOpened: analyticsStore.getMetric("documentsOpened"),
      documentsCompleted: analyticsStore.getMetric("documentsCompleted"),
      studySessions: analyticsStore.getMetric("studySessions"),
      studyTime: analyticsStore.getMetric("studyTime"),
      sessionDurations: analyticsStore.getMetric("sessionDurations"),
      summariesRead: analyticsStore.getMetric("summariesRead"),
      teachingSessions: analyticsStore.getMetric("teachingSessions"),
      quizAttempts: analyticsStore.getMetric("quizAttempts"),
      quizScores: analyticsStore.getMetric("quizScores"),
      flashcardsReviewed: analyticsStore.getMetric("flashcardsReviewed"),
      cardsMastered: analyticsStore.getMetric("cardsMastered"),
      studyPlansCompleted: analyticsStore.getMetric("studyPlansCompleted"),
      knowledgeNodesVisited: analyticsStore.getMetric("knowledgeNodesVisited"),
      pinnedConcepts: analyticsStore.getMetric("pinnedConcepts"),
      favorites: analyticsStore.getMetric("favorites"),
      currentStreak: analyticsStore.getMetric("currentStreak"),
      longestStreak: analyticsStore.getMetric("longestStreak"),
      lastActivityDate: analyticsStore.getMetric("lastActivityDate"),
      dailyStudyTime: analyticsStore.getMetric("dailyStudyTime"),
      weeklyStudyTime: analyticsStore.getMetric("weeklyStudyTime"),
      monthlyStudyTime: analyticsStore.getMetric("monthlyStudyTime"),
    };
  });

  // Subscribe to changes in the vanilla store
  useEffect(() => {
    const unsubscribe = analyticsStore.subscribe((newData) => {
      setData(newData);
    });
    return unsubscribe;
  }, []);

  // --- API Methods (Wrapped with useCallback for stability) ---

  const updateMetric = useCallback(<K extends AnalyticsKey>(key: K, value: AnalyticsData[K]) => {
    analyticsStore.updateMetric(key, value);
  }, []);

  const incrementMetric = useCallback((key: keyof AnalyticsData, amount: number = 1) => {
    analyticsStore.incrementMetric(key, amount);
  }, []);

  const getMetric = useCallback(<K extends AnalyticsKey>(key: K): AnalyticsData[K] => {
    return analyticsStore.getMetric(key);
  }, []);

  const resetMetrics = useCallback(() => {
    analyticsStore.resetMetrics();
  }, []);

  const exportMetrics = useCallback(() => {
    return analyticsStore.exportMetrics();
  }, []);

  const addToSet = useCallback((
    key: "documentsOpened" | "documentsCompleted" | "summariesRead" | "cardsMastered" | "studyPlansCompleted" | "knowledgeNodesVisited" | "pinnedConcepts" | "favorites",
    item: string
  ) => {
    analyticsStore.addToSet(key, item);
  }, []);

  const removeFromSet = useCallback((
    key: "pinnedConcepts" | "favorites",
    item: string
  ) => {
    analyticsStore.removeFromSet(key, item);
  }, []);

  const addStudyTime = useCallback((seconds: number) => {
    analyticsStore.addStudyTime(seconds);
  }, []);

  const addQuizAttempt = useCallback((quizId: string, score: number, total: number) => {
    analyticsStore.addQuizAttempt(quizId, score, total);
  }, []);

  // --- Memoized Derived Metrics ---

  // Quiz accuracy (average percentage of all attempts)
  const quizAccuracy = useMemo(() => {
    if (data.quizScores.length === 0) return 0;
    const sum = data.quizScores.reduce((acc, item) => acc + item.percentage, 0);
    return Math.round(sum / data.quizScores.length);
  }, [data.quizScores]);

  // Average quiz score across attempts
  const averageQuizScore = useMemo(() => {
    if (data.quizScores.length === 0) return { score: 0, total: 0 };
    const totalScore = data.quizScores.reduce((acc, item) => acc + item.score, 0);
    const totalPossible = data.quizScores.reduce((acc, item) => acc + item.total, 0);
    return {
      score: Number((totalScore / data.quizScores.length).toFixed(1)),
      total: Number((totalPossible / data.quizScores.length).toFixed(1)),
    };
  }, [data.quizScores]);

  // Total Study Hours
  const studyHours = useMemo(() => {
    return Number((data.studyTime / 3600).toFixed(2));
  }, [data.studyTime]);

  // Average Session Duration in minutes
  const averageSessionDuration = useMemo(() => {
    if (data.studySessions === 0) return 0;
    // Calculated as total study time / study sessions
    return Math.round((data.studyTime / 60) / data.studySessions);
  }, [data.studyTime, data.studySessions]);

  // Mastery percentage (composite indicator of overall progress)
  const masteryPercentage = useMemo(() => {
    // Calculated based on: Quiz Accuracy (40%), Flashcards Mastered vs Reviewed (40%), Documents Completed (20%)
    const quizFactor = quizAccuracy * 0.4;
    
    // Flashcard factor
    const totalCardsReviewed = data.flashcardsReviewed;
    const cardsMasteredCount = data.cardsMastered.length;
    const flashcardFactor = totalCardsReviewed > 0 
      ? Math.min(100, Math.round((cardsMasteredCount / Math.max(1, totalCardsReviewed * 0.1)) * 100)) * 0.4
      : 0;

    // Documents completed factor
    const totalOpened = data.documentsOpened.length;
    const totalCompleted = data.documentsCompleted.length;
    const docFactor = totalOpened > 0 
      ? Math.round((totalCompleted / totalOpened) * 100) * 0.2
      : 0;

    const composite = Math.round(quizFactor + flashcardFactor + docFactor);
    return Math.min(100, Math.max(0, composite));
  }, [quizAccuracy, data.flashcardsReviewed, data.cardsMastered, data.documentsOpened, data.documentsCompleted]);

  return {
    // State data
    data,
    metrics: data, // Alias for ease of use

    // Derived memoized calculations
    quizAccuracy,
    averageQuizScore,
    studyHours,
    averageSessionDuration,
    masteryPercentage,

    // Store APIs
    updateMetric,
    incrementMetric,
    getMetric,
    resetMetrics,
    exportMetrics,
    addToSet,
    removeFromSet,
    addStudyTime,
    addQuizAttempt,
  };
}
export type AnalyticsHook = ReturnType<typeof useAnalytics>;
