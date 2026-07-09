import { AnalyticsData, AnalyticsKey, QuizScoreItem } from "../types/analytics";

const STORAGE_KEY = "studygen_analytics";

const DEFAULT_METRICS: AnalyticsData = {
  documentsOpened: [],
  documentsCompleted: [],
  studySessions: 0,
  studyTime: 0,
  sessionDurations: [],
  summariesRead: [],
  teachingSessions: 0,
  quizAttempts: 0,
  quizScores: [],
  flashcardsReviewed: 0,
  cardsMastered: [],
  studyPlansCompleted: [],
  knowledgeNodesVisited: [],
  pinnedConcepts: [],
  favorites: [],
  currentStreak: 0,
  longestStreak: 0,
  lastActivityDate: null,
  dailyStudyTime: {},
  weeklyStudyTime: {},
  monthlyStudyTime: {},
};

type Subscriber = (data: AnalyticsData) => void;

class AnalyticsStoreClass {
  private data: AnalyticsData | null = null;
  private subscribers: Set<Subscriber> = new Set();
  private batchTimeout: NodeJS.Timeout | null = null;
  private lastSessionActiveTime: number = Date.now();

  constructor() {
    // Lazy initialization will happen on first access
  }

  /**
   * Lazy initialisation of state from LocalStorage
   */
  private getStore(): AnalyticsData {
    if (this.data) return this.data;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.data = {
          ...DEFAULT_METRICS,
          ...parsed,
          // Ensure arrays and records are valid
          documentsOpened: Array.isArray(parsed.documentsOpened) ? parsed.documentsOpened : [],
          documentsCompleted: Array.isArray(parsed.documentsCompleted) ? parsed.documentsCompleted : [],
          summariesRead: Array.isArray(parsed.summariesRead) ? parsed.summariesRead : [],
          quizScores: Array.isArray(parsed.quizScores) ? parsed.quizScores : [],
          cardsMastered: Array.isArray(parsed.cardsMastered) ? parsed.cardsMastered : [],
          studyPlansCompleted: Array.isArray(parsed.studyPlansCompleted) ? parsed.studyPlansCompleted : [],
          knowledgeNodesVisited: Array.isArray(parsed.knowledgeNodesVisited) ? parsed.knowledgeNodesVisited : [],
          pinnedConcepts: Array.isArray(parsed.pinnedConcepts) ? parsed.pinnedConcepts : [],
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          sessionDurations: Array.isArray(parsed.sessionDurations) ? parsed.sessionDurations : [],
          dailyStudyTime: parsed.dailyStudyTime && typeof parsed.dailyStudyTime === "object" ? parsed.dailyStudyTime : {},
          weeklyStudyTime: parsed.weeklyStudyTime && typeof parsed.weeklyStudyTime === "object" ? parsed.weeklyStudyTime : {},
          monthlyStudyTime: parsed.monthlyStudyTime && typeof parsed.monthlyStudyTime === "object" ? parsed.monthlyStudyTime : {},
        };
      } else {
        this.data = { ...DEFAULT_METRICS };
      }
    } catch (e) {
      console.error("Failed to load analytics from localStorage", e);
      this.data = { ...DEFAULT_METRICS };
    }

    // Check streak & start a new session on launch
    this.initSession();
    return this.data;
  }

  /**
   * Initializes a new session and updates streak if appropriate
   */
  private initSession() {
    if (!this.data) return;
    
    const now = new Date();
    const todayStr = this.getLocalDateString(now);
    
    // Increment studySessions count if the session is new (e.g. first of the day, or after long inactivity)
    const lastActivity = this.data.lastActivityDate;
    
    if (!lastActivity) {
      this.data.studySessions = 1;
      this.data.currentStreak = 1;
      this.data.longestStreak = 1;
      this.data.lastActivityDate = todayStr;
    } else {
      const lastDate = new Date(lastActivity);
      const diffTime = now.getTime() - lastDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // consecutive day
        this.data.currentStreak += 1;
        this.data.longestStreak = Math.max(this.data.longestStreak, this.data.currentStreak);
        this.data.studySessions += 1;
        this.data.lastActivityDate = todayStr;
      } else if (diffDays > 1) {
        // streak broken
        this.data.currentStreak = 1;
        this.data.studySessions += 1;
        this.data.lastActivityDate = todayStr;
      } else if (lastActivity !== todayStr) {
        // Edge case for same-day different sessions, or timezone overlaps
        this.data.studySessions += 1;
        this.data.lastActivityDate = todayStr;
      } else {
        // Same day, check session gap (e.g., if inactive for > 30 minutes, treat as new session)
        const timeSinceLastActive = Date.now() - this.lastSessionActiveTime;
        if (timeSinceLastActive > 30 * 60 * 1000) {
          this.data.studySessions += 1;
        }
      }
    }
    
    this.lastSessionActiveTime = Date.now();
    this.triggerSave();
  }

  /**
   * Helper to format Date as Local YYYY-MM-DD
   */
  private getLocalDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * Helper to format Week index (e.g., YYYY-W28)
   */
  private getLocalWeekString(date: Date): string {
    const year = date.getFullYear();
    // Simple ISO week calculation
    const tempDate = new Date(date.getTime());
    tempDate.setHours(0, 0, 0, 0);
    tempDate.setDate(tempDate.getDate() + 3 - ((tempDate.getDay() + 6) % 7));
    const week1 = new Date(tempDate.getFullYear(), 0, 4);
    const weekNumber = 1 + Math.round(((tempDate.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
    return `${year}-W${weekNumber}`;
  }

  /**
   * Helper to format Month (e.g., YYYY-MM)
   */
  private getLocalMonthString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  }

  /**
   * Schedules a batched save to local storage and alerts subscribers
   */
  private triggerSave() {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
    }

    this.batchTimeout = setTimeout(() => {
      this.batchTimeout = null;
      if (!this.data) return;

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        this.notifySubscribers();
      } catch (e) {
        console.error("Failed to save analytics to localStorage", e);
      }
    }, 100); // 100ms debouncing / batching
  }

  private notifySubscribers() {
    if (!this.data) return;
    const currentData = { ...this.data };
    this.subscribers.forEach((callback) => {
      try {
        callback(currentData);
      } catch (err) {
        console.error("Error in analytics subscriber callback", err);
      }
    });
  }

  // --- PUBLIC STORE API ---

  /**
   * Returns a specific metric value (Memoized/fast from cache)
   */
  public getMetric<K extends AnalyticsKey>(key: K): AnalyticsData[K] {
    return this.getStore()[key];
  }

  /**
   * Updates a metric with a direct value
   */
  public updateMetric<K extends AnalyticsKey>(key: K, value: AnalyticsData[K]): void {
    const store = this.getStore();
    store[key] = value;
    this.triggerSave();
  }

  /**
   * Increments a numeric metric
   */
  public incrementMetric(key: keyof AnalyticsData, amount: number = 1): void {
    const store = this.getStore();
    const currentValue = store[key];
    if (typeof currentValue === "number") {
      (store as any)[key] = currentValue + amount;
      this.triggerSave();
    }
  }

  /**
   * Resets all analytics data to default values
   */
  public resetMetrics(): void {
    this.data = { ...DEFAULT_METRICS };
    this.triggerSave();
  }

  /**
   * Exports the entire analytics payload as a JSON string
   */
  public exportMetrics(): string {
    return JSON.stringify(this.getStore(), null, 2);
  }

  // --- SPECIALIZED METRICS LOGGING API ---

  /**
   * Adds an item to a set metric (array of unique strings)
   */
  public addToSet(
    key: "documentsOpened" | "documentsCompleted" | "summariesRead" | "cardsMastered" | "studyPlansCompleted" | "knowledgeNodesVisited" | "pinnedConcepts" | "favorites",
    item: string
  ): void {
    const store = this.getStore();
    const arr = store[key] as string[];
    if (!arr.includes(item)) {
      store[key] = [...arr, item] as any;
      this.updateStreak();
      this.triggerSave();
    }
  }

  /**
   * Removes an item from a set metric
   */
  public removeFromSet(
    key: "pinnedConcepts" | "favorites",
    item: string
  ): void {
    const store = this.getStore();
    const arr = store[key] as string[];
    if (arr.includes(item)) {
      store[key] = arr.filter((i) => i !== item) as any;
      this.triggerSave();
    }
  }

  /**
   * Adds study time in seconds and distributes to daily/weekly/monthly charts
   */
  public addStudyTime(seconds: number): void {
    if (seconds <= 0) return;
    const store = this.getStore();
    store.studyTime += seconds;

    const now = new Date();
    const dayStr = this.getLocalDateString(now);
    const weekStr = this.getLocalWeekString(now);
    const monthStr = this.getLocalMonthString(now);

    store.dailyStudyTime[dayStr] = (store.dailyStudyTime[dayStr] || 0) + seconds;
    store.weeklyStudyTime[weekStr] = (store.weeklyStudyTime[weekStr] || 0) + seconds;
    store.monthlyStudyTime[monthStr] = (store.monthlyStudyTime[monthStr] || 0) + seconds;

    // Track active session duration increment
    this.lastSessionActiveTime = Date.now();
    
    // Also track streaks
    this.updateStreak();
    this.triggerSave();
  }

  /**
   * Appends a quiz attempt score, updating attempts and quiz accuracy
   */
  public addQuizAttempt(quizId: string, score: number, total: number): void {
    const store = this.getStore();
    store.quizAttempts += 1;

    const percentage = Math.round((score / (total || 1)) * 100);
    const newAttempt: QuizScoreItem = {
      quizId,
      score,
      total,
      percentage,
      timestamp: new Date().toISOString(),
    };

    store.quizScores = [...store.quizScores, newAttempt];
    this.updateStreak();
    this.triggerSave();
  }

  /**
   * Triggers streak verification and update
   */
  public updateStreak(): void {
    const store = this.getStore();
    const now = new Date();
    const todayStr = this.getLocalDateString(now);
    
    if (store.lastActivityDate !== todayStr) {
      if (store.lastActivityDate) {
        const lastDate = new Date(store.lastActivityDate);
        const diffTime = now.getTime() - lastDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          store.currentStreak += 1;
          store.longestStreak = Math.max(store.longestStreak, store.currentStreak);
        } else if (diffDays > 1) {
          store.currentStreak = 1;
        }
      } else {
        store.currentStreak = 1;
        store.longestStreak = 1;
      }
      store.lastActivityDate = todayStr;
    }
  }

  // --- REACT SUBSCRIPTION ---

  public subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);
    // Notify immediately with current values
    callback({ ...this.getStore() });
    return () => {
      this.subscribers.delete(callback);
    };
  }
}

export const analyticsStore = new AnalyticsStoreClass();
