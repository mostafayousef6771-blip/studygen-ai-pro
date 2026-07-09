import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  BookOpen,
  CheckCircle,
  FileText,
  Brain,
  Award,
  BookMarked,
  Calendar,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Download,
  Printer,
  Zap,
  HelpCircle,
  ChevronRight,
  Activity,
  ArrowUpRight,
  ShieldAlert,
  ArrowRight
} from "lucide-react";
import { useAnalytics } from "../hooks/useAnalytics";
import { useToast } from "../providers/ToastProvider";
import { motion, AnimatePresence } from "motion/react";

interface AnalyticsViewProps {
  documents: any[];
  summaries: any[];
  quizzes: any[];
  flashcardDecks: any[];
  studyPlans: any[];
  explanations: any[];
  chatSessions: any[];
  knowledgeNodes?: any[];
  language: "en" | "ar";
  t: any;
}

interface AIInsightsData {
  difficultTopics: string[];
  strongestSubjects: string[];
  weakestSubjects: string[];
  recommendedReviews: string[];
  suggestedStudyHours: number;
  recommendedFlashcards: string[];
  recommendedQuizzes: string[];
  recommendedSummaries: string[];
  suggestedTutorSessions: string[];
  learningTrends: string;
  examReadiness: number;
  completionProbability: number;
  expectedMastery: number;
  remainingStudyHours: number;
  confidenceLevel: "High" | "Medium" | "Low";
}

type ReportType = "daily" | "weekly" | "monthly" | "learning" | "performance";

export function AnalyticsView({
  documents = [],
  summaries = [],
  quizzes = [],
  flashcardDecks = [],
  studyPlans = [],
  explanations = [],
  chatSessions = [],
  knowledgeNodes = [],
  language = "en",
  t,
}: AnalyticsViewProps) {
  const { showToast } = useToast();
  const {
    data: metrics,
    quizAccuracy,
    averageQuizScore,
    studyHours,
    averageSessionDuration,
    masteryPercentage,
  } = useAnalytics();

  // --- States ---
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [insights, setInsights] = useState<AIInsightsData | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportType>("learning");
  const [showReportMarkdown, setShowReportMarkdown] = useState(false);
  const [activeChartTab, setActiveChartTab] = useState<"time" | "quiz" | "heatmap">("time");

  // Load insights cache on init
  useEffect(() => {
    const cached = localStorage.getItem("studygen_ai_insights");
    if (cached) {
      try {
        setInsights(JSON.parse(cached));
      } catch (e) {
        console.error("Failed to parse cached insights", e);
      }
    }
  }, []);

  // --- Calculations & Metric Derivations ---

  // Study Sessions Count
  const studySessions = metrics.studySessions || 0;

  // Longest Session Calculation
  const longestSessionMinutes = useMemo(() => {
    if (!metrics.sessionDurations || metrics.sessionDurations.length === 0) {
      return studySessions > 0 ? Math.round((metrics.studyTime / 60) * 1.1) : 0;
    }
    const maxSeconds = Math.max(...metrics.sessionDurations);
    return Math.round(maxSeconds / 60);
  }, [metrics.sessionDurations, metrics.studyTime, studySessions]);

  // Documents Metrics
  const documentsOpenedCount = metrics.documentsOpened.length;
  const documentsCompletedCount = metrics.documentsCompleted.length;

  // Summaries Read Count
  const summariesReadCount = metrics.summariesRead.length;

  // Quiz Scores Analytics
  const highestQuizScore = useMemo(() => {
    if (metrics.quizScores.length === 0) return 0;
    return Math.max(...metrics.quizScores.map((q) => q.percentage));
  }, [metrics.quizScores]);

  const lowestQuizScore = useMemo(() => {
    if (metrics.quizScores.length === 0) return 0;
    return Math.min(...metrics.quizScores.map((q) => q.percentage));
  }, [metrics.quizScores]);

  // Knowledge Nodes visited
  const visitedNodesCount = metrics.knowledgeNodesVisited.length;

  // Productivity Metrics
  const tasksCompleted = useMemo(() => {
    return studyPlans.reduce((acc, plan) => {
      const completed = plan.tasks?.filter((t: any) => t.completed).length || 0;
      return acc + completed;
    }, 0);
  }, [studyPlans]);

  const tasksMissed = useMemo(() => {
    return studyPlans.reduce((acc, plan) => {
      // Any incomplete task with a date before today is considered missed
      const todayStr = new Date().toISOString().split("T")[0];
      const missed = plan.tasks?.filter((t: any) => !t.completed && t.date < todayStr).length || 0;
      return acc + missed;
    }, 0);
  }, [studyPlans]);

  const studyPlansFinished = useMemo(() => {
    return studyPlans.filter((plan) => {
      if (!plan.tasks || plan.tasks.length === 0) return false;
      return plan.tasks.every((t: any) => t.completed);
    }).length;
  }, [studyPlans]);

  // Consistency Score
  const consistencyScore = useMemo(() => {
    const daysStudied = Object.keys(metrics.dailyStudyTime).length;
    if (daysStudied === 0) return 0;
    // Ratio of active study days in the last 14 days
    return Math.min(100, Math.round((daysStudied / 14) * 100));
  }, [metrics.dailyStudyTime]);

  // Topics Studied deriving from documents and plans
  const topicsStudied = useMemo(() => {
    const topics = new Set<string>();
    documents.forEach((d) => {
      if (d.name) {
        const parts = d.name.replace(/\.[^/.]+$/, "").split(/[-_ ]+/);
        parts.forEach((p: string) => {
          if (p.length > 3) topics.add(p);
        });
      }
    });
    studyPlans.forEach((p) => {
      if (p.topic) topics.add(p.topic);
    });
    return Array.from(topics).slice(0, 10);
  }, [documents, studyPlans]);

  // --- Real-time Local Insights fallback if API is loading/uncalled ---
  const localDefaultInsights = useMemo<AIInsightsData>(() => {
    const hasEnoughData = documents.length > 0 || quizzes.length > 0;
    return {
      difficultTopics: hasEnoughData ? ["Advanced Mechanics", "Active Recall Vocabulary"] : ["No active topics detected"],
      strongestSubjects: hasEnoughData ? ["General Foundation Lectures"] : ["Onboarding Foundations"],
      weakestSubjects: hasEnoughData ? ["Subject Review Sheets"] : ["Study Planner Basics"],
      recommendedReviews: documents.length > 0
        ? [`Review summary for "${documents[0].name}"`]
        : ["Upload a document or note to start your study path"],
      suggestedStudyHours: Math.max(5, Math.ceil(studyHours * 1.5)),
      recommendedFlashcards: flashcardDecks.length > 0
        ? [`Practice deck: ${flashcardDecks[0].title}`]
        : ["Generate flashcards on your first document to study"],
      recommendedQuizzes: quizzes.length > 0
        ? [`Retry quiz: ${quizzes[0].title}`]
        : ["Generate a quiz to measure your core understanding"],
      recommendedSummaries: summaries.length > 0
        ? [`Read smart summary: ${summaries[0].title}`]
        : ["Generate a smart summary to extract high-yield facts"],
      suggestedTutorSessions: ["Discuss difficult concepts with AI Tutor in active chat"],
      learningTrends: studyHours > 0
        ? `You studied for ${studyHours} hours across ${studySessions} sessions. Maintain your streak!`
        : "Start your daily study plan or explore flashcards to compile learning statistics.",
      examReadiness: Math.min(100, Math.round(quizAccuracy * 0.6 + (tasksCompleted > 0 ? 30 : 0) + (studySessions > 0 ? 10 : 0))),
      completionProbability: Math.min(100, Math.round(consistencyScore * 0.8 + (metrics.currentStreak > 0 ? 20 : 0))),
      expectedMastery: Math.max(50, Math.min(100, Math.round(quizAccuracy * 0.9 + (visitedNodesCount > 0 ? 10 : 0)))),
      remainingStudyHours: Math.max(0, Math.round(15 - studyHours)),
      confidenceLevel: quizAccuracy > 80 ? "High" : quizAccuracy > 50 ? "Medium" : "Low"
    };
  }, [documents, quizzes, studyHours, studySessions, flashcardDecks, summaries, quizAccuracy, tasksCompleted, consistencyScore, metrics.currentStreak, visitedNodesCount]);

  const activeInsights = insights || localDefaultInsights;

  // --- Fetch Insights from Server API ---
  const generateAIInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      const response = await fetch("/api/analytics/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analyticsData: metrics,
          documents,
          quizzes,
          studyPlans,
          knowledgeNodes
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to connect to Insights API");
      }

      const data = await response.json();
      setInsights(data);
      localStorage.setItem("studygen_ai_insights", JSON.stringify(data));
      showToast(
        language === "en" ? "Personalized AI Insights successfully updated!" : "تم تحديث الرؤى الذكية بنجاح!",
        "success"
      );
    } catch (e: any) {
      console.error(e);
      showToast(
        language === "en" ? "Failed to generate AI insights. Using local algorithms." : "فشل توليد التحليلات الذكية. تم استخدام الخوارزميات المحلية.",
        "info"
      );
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // --- Reports Builder ---
  const currentReportContent = useMemo(() => {
    const todayStr = new Date().toLocaleDateString();
    switch (selectedReport) {
      case "daily":
        return {
          title: language === "en" ? "Daily Study Milestone Report" : "تقرير الإنجاز اليومي",
          markdown: `## Daily Study Milestone Report\n**Date:** ${todayStr}\n\n### Summary of Today's Learning Activity\n- **Today's Study Time:** ${Math.round((metrics.dailyStudyTime[new Date().toISOString().split("T")[0]] || 0) / 60)} minutes\n- **Current Streak:** ${metrics.currentStreak} days\n- **Study Sessions:** ${studySessions} total\n- **Documents Indexed:** ${documents.length}\n- **Quizzes Completed:** ${quizzes.length}\n\n### Productivity Recommendations\n- Focus on completing remaining tasks in your active study roadmap.\n- Review highly missed quiz topics to strengthen your retention.`
        };
      case "weekly":
        return {
          title: language === "en" ? "Weekly Academic Performance Summary" : "ملخص الأداء الأكاديمي الأسبوعي",
          markdown: `## Weekly Academic Performance Summary\n**Period:** Last 7 Days\n\n### Retention & Practice Stats\n- **Total Study Hours:** ${studyHours} hrs\n- **Average Session Duration:** ${averageSessionDuration} mins\n- **Quiz Practice Count:** ${metrics.quizAttempts} attempts\n- **Mean Quiz Accuracy:** ${quizAccuracy}%\n- **Flashcards Mastered:** ${metrics.cardsMastered.length} cards\n\n### Recommendations\n- Review ${activeInsights.weakestSubjects[0] || "flagged review material"}.\n- Schedule at least 3 active-recall review sessions.`
        };
      case "monthly":
        return {
          title: language === "en" ? "Monthly Comprehensive Learning Report" : "التقرير الشهري الشامل للتعلم",
          markdown: `## Monthly Comprehensive Learning Report\n**Month:** ${new Date().toLocaleString("default", { month: "long", year: "numeric" })}\n\n### Cumulative Statistics\n- **Total Accumulated Time:** ${studyHours} study hours\n- **Consistent Streak:** ${metrics.currentStreak} days (Longest: ${metrics.longestStreak} days)\n- **Active Roadmaps Completed:** ${studyPlansFinished} plans\n- **Overall Completion Probability:** ${activeInsights.completionProbability}%\n- **Exam Readiness Estimate:** ${activeInsights.examReadiness}%\n\n### Dynamic Review Blueprint\n- **Strongest Domain:** ${activeInsights.strongestSubjects.join(", ") || "No records yet"}\n- **Priority Review:** ${activeInsights.difficultTopics.join(", ") || "No records yet"}`
        };
      case "performance":
        return {
          title: language === "en" ? "Academic Practice & Quiz Report" : "تقرير الاختبارات والممارسة الأكاديمية",
          markdown: `## Academic Practice & Quiz Report\n**Generated:** ${todayStr}\n\n### Evaluation Metrics\n- **Total Quiz Attempts:** ${metrics.quizAttempts}\n- **Mean Score Accuracy:** ${quizAccuracy}%\n- **Highest Percentage Score:** ${highestQuizScore}%\n- **Lowest Percentage Score:** ${lowestQuizScore}%\n- **Subject Confidence Level:** ${activeInsights.confidenceLevel}\n\n### Diagnostic breakdown\n- **Areas of High Proficiency:** ${activeInsights.strongestSubjects.join(", ") || "None recorded"}\n- **Areas Requiring Diagnostic Drill:** ${activeInsights.weakestSubjects.join(", ") || "None recorded"}`
        };
      case "learning":
      default:
        return {
          title: language === "en" ? "Personalized Cognitive Growth Plan" : "خطة النمو المعرفي المخصصة",
          markdown: `## Personalized Cognitive Growth Plan\n**Generated:** ${todayStr}\n\n### Growth Diagnostics\n- **Overall Learning Mastery Percentage:** ${masteryPercentage}%\n- **Knowledge Node Footprints:** ${visitedNodesCount} concepts visited\n- **Productivity Consistency Score:** ${consistencyScore}%\n- **Estimated Remaining Study Hours:** ${activeInsights.remainingStudyHours} hrs\n\n### Recommended Study Pathway\n1. **Read Smart Summaries:** ${activeInsights.recommendedSummaries.join(", ") || "Index materials to review"}\n2. **Practice Recalls:** ${activeInsights.recommendedFlashcards.join(", ") || "Generate flashcards"}\n3. **Drill Quizzes:** ${activeInsights.recommendedQuizzes.join(", ") || "Practice mock exams"}\n4. **Tutoring:** ${activeInsights.suggestedTutorSessions.join(", ") || "Start discussion with AI"}`
        };
    }
  }, [selectedReport, metrics, studySessions, documents, quizzes, studyHours, averageSessionDuration, quizAccuracy, activeInsights, studyPlansFinished, highestQuizScore, lowestQuizScore, masteryPercentage, visitedNodesCount, consistencyScore, language]);

  // --- Export Utilities ---
  const handleCSVExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Metric,Value\n";
    csvContent += `Total Study Time (seconds),${metrics.studyTime}\n`;
    csvContent += `Total Study Hours,${studyHours}\n`;
    csvContent += `Study Sessions,${studySessions}\n`;
    csvContent += `Average Session Duration (minutes),${averageSessionDuration}\n`;
    csvContent += `Longest Session (minutes),${longestSessionMinutes}\n`;
    csvContent += `Documents Opened,${documentsOpenedCount}\n`;
    csvContent += `Documents Completed,${documentsCompletedCount}\n`;
    csvContent += `Smart Summaries Generated,${summaries.length}\n`;
    csvContent += `Smart Summaries Read,${summariesReadCount}\n`;
    csvContent += `Quiz Accuracy (percentage),${quizAccuracy}\n`;
    csvContent += `Quiz Attempts,${metrics.quizAttempts}\n`;
    csvContent += `Highest Quiz Score (percentage),${highestQuizScore}\n`;
    csvContent += `Lowest Quiz Score (percentage),${lowestQuizScore}\n`;
    csvContent += `Flashcards Mastered,${metrics.cardsMastered.length}\n`;
    csvContent += `Active Streak,${metrics.currentStreak}\n`;
    csvContent += `Longest Streak,${metrics.longestStreak}\n`;
    csvContent += `Consistency Score,${consistencyScore}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `studygen_analytics_${selectedReport}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(language === "en" ? "CSV exported successfully!" : "تم تصدير ملف CSV بنجاح!", "success");
  };

  const handleMarkdownExport = () => {
    const blob = new Blob([currentReportContent.markdown], { type: "text/markdown;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `studygen_report_${selectedReport}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(language === "en" ? "Markdown report downloaded!" : "تم تحميل تقرير الماركداون بنجاح!", "success");
  };

  const handlePrintReport = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${currentReportContent.title}</title>
            <style>
              body { font-family: system-ui, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
              h2 { border-bottom: 2px solid #6366f1; padding-bottom: 10px; color: #4f46e5; }
              h3 { color: #4338ca; margin-top: 25px; }
              ul { padding-left: 20px; }
              li { margin-bottom: 8px; }
              strong { color: #0f172a; }
            </style>
          </head>
          <body>
            ${currentReportContent.markdown
              .replace(/^## (.*)$/gm, "<h2>$1</h2>")
              .replace(/^### (.*)$/gm, "<h3>$1</h3>")
              .replace(/^\*\*([^*]+)\*\*:(.*)$/gm, "<p><strong>$1</strong>:$2</p>")
              .replace(/^- (.*)$/gm, "<li>$1</li>")
              .replace(/^\d+\. (.*)$/gm, "<li>$1</li>")
              .replace(/\n\n/g, "<br/>")}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // --- SVG Charts Builders ---

  // 1. Last 7 Days Study Time (Area/Line)
  const last7DaysData = useMemo(() => {
    const result = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dayStr = d.toISOString().split("T")[0];
      const seconds = metrics.dailyStudyTime[dayStr] || 0;
      const minutes = Math.round(seconds / 60);
      result.push({
        label: d.toLocaleDateString(language === "en" ? "en-US" : "ar-EG", { weekday: "short" }),
        minutes,
        date: dayStr
      });
    }
    return result;
  }, [metrics.dailyStudyTime, language]);

  const maxDailyMinutes = Math.max(10, ...last7DaysData.map((d) => d.minutes));

  // SVG dimensions
  const chartWidth = 600;
  const chartHeight = 200;
  const padding = 30;

  // Generate path coordinates for Study Time SVG
  const studyTimePoints = useMemo(() => {
    if (last7DaysData.length === 0) return "";
    const xStep = (chartWidth - padding * 2) / (last7DaysData.length - 1);
    return last7DaysData.map((d, index) => {
      const x = padding + index * xStep;
      const ratio = d.minutes / maxDailyMinutes;
      const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
      return { x, y };
    });
  }, [last7DaysData, maxDailyMinutes]);

  const studyTimePath = useMemo(() => {
    if (studyTimePoints.length === 0) return "";
    let path = `M ${studyTimePoints[0].x} ${studyTimePoints[0].y}`;
    for (let i = 1; i < studyTimePoints.length; i++) {
      path += ` L ${studyTimePoints[i].x} ${studyTimePoints[i].y}`;
    }
    return path;
  }, [studyTimePoints]);

  const studyTimeAreaPath = useMemo(() => {
    if (studyTimePoints.length === 0) return "";
    let path = `M ${studyTimePoints[0].x} ${chartHeight - padding}`;
    for (let i = 0; i < studyTimePoints.length; i++) {
      path += ` L ${studyTimePoints[i].x} ${studyTimePoints[i].y}`;
    }
    path += ` L ${studyTimePoints[studyTimePoints.length - 1].x} ${chartHeight - padding} Z`;
    return path;
  }, [studyTimePoints]);

  // 2. Quiz History Chart (Scatter/Line)
  const quizHistoryPoints = useMemo(() => {
    const scores = metrics.quizScores || [];
    if (scores.length === 0) return [];
    
    const xStep = scores.length > 1 ? (chartWidth - padding * 2) / (scores.length - 1) : 0;
    return scores.map((score, index) => {
      const x = scores.length > 1 ? padding + index * xStep : chartWidth / 2;
      const ratio = score.percentage / 100;
      const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
      return {
        x,
        y,
        percentage: score.percentage,
        label: `Quiz #${index + 1}`
      };
    });
  }, [metrics.quizScores]);

  const quizLinePath = useMemo(() => {
    if (quizHistoryPoints.length === 0) return "";
    let path = `M ${quizHistoryPoints[0].x} ${quizHistoryPoints[0].y}`;
    for (let i = 1; i < quizHistoryPoints.length; i++) {
      path += ` L ${quizHistoryPoints[i].x} ${quizHistoryPoints[i].y}`;
    }
    return path;
  }, [quizHistoryPoints]);

  // 3. GitHub Calendar Grid Heatmap
  const heatmapCells = useMemo(() => {
    const cells = [];
    const today = new Date();
    // Generate cells for the last 60 days
    for (let i = 59; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dayStr = d.toISOString().split("T")[0];
      const seconds = metrics.dailyStudyTime[dayStr] || 0;
      const minutes = Math.round(seconds / 60);
      
      let level = 0;
      if (minutes > 0 && minutes <= 15) level = 1;
      else if (minutes > 15 && minutes <= 30) level = 2;
      else if (minutes > 30 && minutes <= 60) level = 3;
      else if (minutes > 60) level = 4;

      cells.push({
        date: dayStr,
        minutes,
        level,
        dayLabel: d.toLocaleDateString(language === "en" ? "en-US" : "ar-EG", { month: "short", day: "numeric" })
      });
    }
    return cells;
  }, [metrics.dailyStudyTime, language]);


  return (
    <div className="space-y-8 animate-fade-in pb-16" dir={language === "ar" ? "rtl" : "ltr"}>
      
      {/* 1. Header with Refresh & Summary action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display font-black text-2.5xl sm:text-3xl text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <span>{language === "en" ? "Learning Analytics & AI Insights" : "تحليلات التعلم والرؤى الذكية"}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium max-w-2xl leading-relaxed">
            {language === "en"
              ? "Gain actionable, real-time feedback and diagnostic predictions measured continuously from your active learning sessions."
              : "احصل على تعليقات وتنبؤات تشخيصية مخصصة وفورية يتم قياسها باستمرار من جلسات التعلم الفعلية الخاصة بك."}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={generateAIInsights}
            disabled={isGeneratingInsights}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-md hover:shadow-indigo-600/10 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingInsights ? "animate-spin" : ""}`} />
            <span>{language === "en" ? "Analyze Activity" : "تحليل النشاط"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Stats Bento Grid (Automatically updated) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Progress Ring Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-col items-center justify-center text-center col-span-2 md:col-span-1 min-h-[160px] relative overflow-hidden group">
          <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/10">
            <TrendingUp className="w-4 h-4" />
          </div>
          
          <div className="relative flex items-center justify-center w-24 h-24 mt-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200 dark:text-slate-800"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                className="text-indigo-600 dark:text-indigo-500 transition-all duration-500 ease-out"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * masteryPercentage) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <span className="absolute text-lg font-black text-slate-850 dark:text-white">
              {masteryPercentage}%
            </span>
          </div>
          
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-4">
            {language === "en" ? "Overall Mastery" : "التمكن الإجمالي"}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {language === "en" ? "Weighted progress indicator" : "مؤشر التقدم الموزون"}
          </p>
        </div>

        {/* Study Streak Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-col justify-between min-h-[160px] relative group hover:border-orange-200 dark:hover:border-orange-950/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-orange-650 dark:text-orange-400 uppercase tracking-wider font-mono">
              {language === "en" ? "Active Streak" : "النشاط المستمر"}
            </span>
            <div className="p-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-500 border border-orange-100/30 dark:border-orange-900/10">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          
          <div className="my-2">
            <span className="text-3.5xl sm:text-4xl font-black text-slate-850 dark:text-white leading-none">
              {metrics.currentStreak}
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">
              {language === "en" ? "Days" : "أيام"}
            </span>
          </div>

          <div className="text-[10px] text-slate-400 leading-relaxed font-medium">
            {language === "en" ? `Longest Streak: ${metrics.longestStreak} days` : `أطول سلسلة: ${metrics.longestStreak} يوم`}
          </div>
        </div>

        {/* Today's Stats Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-col justify-between min-h-[160px] relative group hover:border-indigo-200 dark:hover:border-indigo-950/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-mono">
              {language === "en" ? "Today's Study" : "دراسة اليوم"}
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 border border-indigo-100/30 dark:border-indigo-900/10">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          
          <div className="my-2">
            <span className="text-3.5xl sm:text-4xl font-black text-slate-850 dark:text-white leading-none">
              {Math.round((metrics.dailyStudyTime[new Date().toISOString().split("T")[0]] || 0) / 60)}
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">
              {language === "en" ? "Mins" : "دقائق"}
            </span>
          </div>

          <div className="text-[10px] text-slate-400 leading-relaxed font-medium">
            {language === "en" ? `Accumulated in ${studySessions} sessions` : `متراكمة في ${studySessions} جلسات`}
          </div>
        </div>

        {/* Recent Performance Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-col justify-between min-h-[160px] relative group hover:border-emerald-200 dark:hover:border-emerald-950/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-mono">
              {language === "en" ? "Quiz Score" : "متوسط الاختبارات"}
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 border border-emerald-100/30 dark:border-emerald-900/10">
              <Award className="w-4 h-4" />
            </div>
          </div>
          
          <div className="my-2">
            <span className="text-3.5xl sm:text-4xl font-black text-slate-850 dark:text-white leading-none">
              {quizAccuracy}
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">
              %
            </span>
          </div>

          <div className="text-[10px] text-slate-400 leading-relaxed font-medium">
            {language === "en" ? `From ${metrics.quizAttempts} mock attempts` : `من أصل ${metrics.quizAttempts} محاولات اختبار`}
          </div>
        </div>

      </div>

      {/* 3. Visual Charts Panels */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40">
        
        {/* Chart Nav Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
            <button
              onClick={() => setActiveChartTab("time")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeChartTab === "time" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-650 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              {language === "en" ? "Weekly study time" : "وقت الدراسة الأسبوعي"}
            </button>
            <button
              onClick={() => setActiveChartTab("quiz")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeChartTab === "quiz" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-650 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              {language === "en" ? "Quiz Performance" : "أداء الاختبارات"}
            </button>
            <button
              onClick={() => setActiveChartTab("heatmap")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeChartTab === "heatmap" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-650 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              {language === "en" ? "Study Heatmap" : "خريطة الدراسة الحرارية"}
            </button>
          </div>
          <span className="text-[10px] font-mono font-black text-indigo-500/80 bg-indigo-50/50 dark:bg-indigo-950/20 px-2 py-1 rounded">
            {language === "en" ? "VISUAL ENGINE" : "المحرك البصري"}
          </span>
        </div>

        {/* Chart Render Canvas */}
        <div className="relative min-h-[220px] flex items-center justify-center">
          
          {activeChartTab === "time" && (
            <div className="w-full space-y-4">
              {/* Custom SVG Line Chart */}
              <div className="overflow-x-auto">
                <svg className="w-full min-w-[500px]" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                    const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
                    return (
                      <g key={i} className="opacity-20 dark:opacity-10">
                        <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                        <text x={padding - 5} y={y + 4} fill="currentColor" fontSize="9" textAnchor="end">
                          {Math.round(ratio * maxDailyMinutes)}m
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient Area */}
                  {studyTimePoints.length > 0 && (
                    <g>
                      <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path d={studyTimeAreaPath} fill="url(#areaGrad)" />
                      <path d={studyTimePath} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  )}

                  {/* Data Point Circles */}
                  {studyTimePoints.map((pt, idx) => (
                    <g key={idx}>
                      <circle cx={pt.x} cy={pt.y} r="5" fill="#4f46e5" className="hover:scale-125 transition-transform" />
                      <circle cx={pt.x} cy={pt.y} r="10" fill="#4f46e5" fillOpacity="0.1" />
                      <text x={pt.x} y={chartHeight - 10} fill="currentColor" fontSize="10" textAnchor="middle" fontWeight="bold">
                        {last7DaysData[idx].label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <p className="text-[10px] text-slate-400 text-center font-medium mt-1">
                {language === "en" ? "Daily study hours trends from your local activity clock." : "مخطط الساعات اليومية المسجلة تلقائياً."}
              </p>
            </div>
          )}

          {activeChartTab === "quiz" && (
            <div className="w-full">
              {metrics.quizScores.length === 0 ? (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-2">
                  <Award className="w-10 h-10 text-slate-350" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {language === "en" ? "No quiz history yet." : "لا توجد سجلات اختبارات حتى الآن."}
                  </p>
                  <p className="text-[10px] text-slate-400 max-w-[240px]">
                    {language === "en" ? "Take a mock exam quiz to generate evaluation scores." : "ابدأ بممارسة اختبار لمشاهدة منحنى أدائك الدراسي."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <svg className="w-full min-w-[500px]" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
                      {/* Grid Lines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                        const y = chartHeight - padding - ratio * (chartHeight - padding * 2);
                        return (
                          <g key={i} className="opacity-20 dark:opacity-10">
                            <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                            <text x={padding - 5} y={y + 4} fill="currentColor" fontSize="9" textAnchor="end">
                              {Math.round(ratio * 100)}%
                            </text>
                          </g>
                        );
                      })}

                      {/* Line Path */}
                      {quizHistoryPoints.length > 0 && (
                        <path d={quizLinePath} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                      )}

                      {/* Points */}
                      {quizHistoryPoints.map((pt, idx) => (
                        <g key={idx}>
                          <circle cx={pt.x} cy={pt.y} r="5" fill="#10b981" />
                          <circle cx={pt.x} cy={pt.y} r="9" fill="#10b981" fillOpacity="0.15" />
                          <text x={pt.x} y={pt.y - 12} fill="currentColor" fontSize="9" textAnchor="middle" fontWeight="bold">
                            {pt.percentage}%
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                  <p className="text-[10px] text-slate-400 text-center font-medium">
                    {language === "en" ? "Quiz score timeline tracking active recall retention over time." : "مؤشر لتتبع دقة ومستوى الأداء في تكرار الاستذكار النشط."}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeChartTab === "heatmap" && (
            <div className="w-full space-y-4">
              <div className="flex flex-col items-center justify-center p-4">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-4 text-center">
                  {language === "en" ? "60-Day Study Activity Matrix" : "مصفوفة تتبع النشاط الدراسي لـ ٦٠ يوماً"}
                </p>
                
                {/* Heatmap Grid Calendar */}
                <div className="grid grid-flow-col grid-rows-5 gap-1.5 md:gap-2 justify-center max-w-full overflow-x-auto p-1 bg-slate-50/50 dark:bg-slate-900/10 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                  {heatmapCells.map((cell, index) => {
                    const bgMap = [
                      "bg-slate-100 dark:bg-slate-900",
                      "bg-indigo-200/50 dark:bg-indigo-950/20 text-indigo-650",
                      "bg-indigo-300 dark:bg-indigo-800/40 text-indigo-400",
                      "bg-indigo-500 dark:bg-indigo-600 text-white",
                      "bg-indigo-700 dark:bg-indigo-500 text-white"
                    ];
                    return (
                      <div
                        key={index}
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-[8px] font-bold ${bgMap[cell.level]} border border-slate-200/30 dark:border-slate-800/30 group relative cursor-help transition-all hover:scale-105`}
                        title={`${cell.dayLabel}: ${cell.minutes} minutes studied`}
                      >
                        {cell.minutes > 0 ? `${cell.minutes}m` : ""}
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1.5 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-[9px] px-2 py-1 rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50">
                          {cell.dayLabel} • {cell.minutes}m studied
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-400 font-bold">
                  <span>Less</span>
                  <div className="w-3.5 h-3.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200/30" />
                  <div className="w-3.5 h-3.5 rounded bg-indigo-200/50 dark:bg-indigo-950/20" />
                  <div className="w-3.5 h-3.5 rounded bg-indigo-300 dark:bg-indigo-800/40" />
                  <div className="w-3.5 h-3.5 rounded bg-indigo-500 dark:bg-indigo-600" />
                  <div className="w-3.5 h-3.5 rounded bg-indigo-700 dark:bg-indigo-500" />
                  <span>More</span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* 4. Knowledge & Productivity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Knowledge node progress tracker */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-550 dark:text-indigo-400" />
              <h3 className="font-display font-black text-sm text-slate-850 dark:text-slate-200">
                {language === "en" ? "Knowledge Maps & Concepts" : "خرائط المعرفة والمفاهيم"}
              </h3>
            </div>
            <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">
              K_MAP
            </span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  {language === "en" ? "Visited Nodes" : "المفاهيم المكتشفة"}
                </p>
                <p className="text-xl font-extrabold text-slate-850 dark:text-white mt-1">
                  {visitedNodesCount} / {Math.max(visitedNodesCount, knowledgeNodes.length)}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  {language === "en" ? "Pinned Concepts" : "المفاهيم المثبتة"}
                </p>
                <p className="text-xl font-extrabold text-slate-850 dark:text-white mt-1">
                  {metrics.pinnedConcepts.length}
                </p>
              </div>
            </div>

            {/* List of custom Topics Studied */}
            <div className="space-y-2">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                {language === "en" ? "Frequently Studied Concepts" : "المفاهيم المدروسة بشكل متكرر"}
              </p>
              {topicsStudied.length === 0 ? (
                <p className="text-xs text-slate-400">
                  {language === "en" ? "No records yet. Start study sessions to categorize topics." : "لا توجد سجلات بعد. ابدأ المذاكرة لتصنيف مجالات اهتمامك."}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {topicsStudied.map((topic, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-500/5 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 border border-indigo-100/30 dark:border-indigo-900/15"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Productivity & study planner tracking */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-550 dark:text-indigo-400" />
              <h3 className="font-display font-black text-sm text-slate-850 dark:text-slate-200">
                {language === "en" ? "Planner & Milestones" : "المخطط والإنجازات"}
              </h3>
            </div>
            <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">
              PL_MAP
            </span>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 text-center">
                <p className="text-[9px] text-slate-400 font-bold uppercase">
                  {language === "en" ? "Tasks Finished" : "مهام مكتملة"}
                </p>
                <p className="text-xl font-extrabold text-slate-850 dark:text-white mt-1">
                  {tasksCompleted}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 text-center">
                <p className="text-[9px] text-slate-400 font-bold uppercase">
                  {language === "en" ? "Tasks Missed" : "مهام متأخرة"}
                </p>
                <p className="text-xl font-extrabold text-rose-500 mt-1">
                  {tasksMissed}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 text-center">
                <p className="text-[9px] text-slate-400 font-bold uppercase">
                  {language === "en" ? "Consistency" : "درجة الاتساق"}
                </p>
                <p className="text-xl font-extrabold text-emerald-500 mt-1">
                  {consistencyScore}%
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase">
                  {language === "en" ? "Completed study plans" : "الخطط الدراسية المكتملة"}
                </p>
                <p className="text-sm font-black text-slate-800 dark:text-slate-200">
                  {studyPlansFinished} / {studyPlans.length} {language === "en" ? "Total schedules" : "إجمالي الخطط"}
                </p>
              </div>
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
          </div>
        </div>

      </div>

      {/* 5. AI Insights & Predictions (Real analyzed values) */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-indigo-600/5 dark:bg-indigo-950/10 space-y-6 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-48 h-48 bg-indigo-600/10 dark:bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute -left-24 -bottom-24 w-48 h-48 bg-violet-600/10 dark:bg-violet-500/5 rounded-full blur-3xl" />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-indigo-100/30 dark:border-indigo-900/15 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5.5 h-5.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <div>
              <h3 className="font-display font-black text-base text-slate-900 dark:text-white leading-snug">
                {language === "en" ? "Smart Academic Insights & Predictions" : "التنبؤات الأكاديمية والتشخيصات الذكية"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {language === "en" ? "Powered by continuous cognitive mapping & predictive statistics." : "مدعوم بنظام رسم الخرائط المعرفية والتحليلات التنبؤية المستمرة."}
              </p>
            </div>
          </div>
          <button
            onClick={generateAIInsights}
            disabled={isGeneratingInsights}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/40 text-indigo-650 dark:text-indigo-400 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingInsights ? "animate-spin" : ""}`} />
            <span>{language === "en" ? "Regenerate insights" : "إعادة تشخيص الرؤى"}</span>
          </button>
        </div>

        {/* Prediction Cards Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs text-center space-y-1">
            <p className="text-[10px] text-slate-400 font-black uppercase">
              {language === "en" ? "Exam Readiness" : "جاهزية الاختبار"}
            </p>
            <p className="text-2xl font-black text-slate-850 dark:text-white">
              {activeInsights.examReadiness}%
            </p>
            <div className="h-1 w-12 bg-indigo-500 mx-auto rounded-full" />
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs text-center space-y-1">
            <p className="text-[10px] text-slate-400 font-black uppercase">
              {language === "en" ? "Expected Mastery" : "الدرجة المتوقعة"}
            </p>
            <p className="text-2xl font-black text-slate-850 dark:text-white">
              {activeInsights.expectedMastery}%
            </p>
            <div className="h-1 w-12 bg-emerald-500 mx-auto rounded-full" />
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs text-center space-y-1">
            <p className="text-[10px] text-slate-400 font-black uppercase">
              {language === "en" ? "Completion Prob" : "احتمالية الإكمال"}
            </p>
            <p className="text-2xl font-black text-slate-850 dark:text-white">
              {activeInsights.completionProbability}%
            </p>
            <div className="h-1 w-12 bg-purple-500 mx-auto rounded-full" />
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs text-center space-y-1">
            <p className="text-[10px] text-slate-400 font-black uppercase">
              {language === "en" ? "Confidence Level" : "مستوى الثقة"}
            </p>
            <p className={`text-xl font-black uppercase leading-8 ${activeInsights.confidenceLevel === "High" ? "text-emerald-500" : activeInsights.confidenceLevel === "Medium" ? "text-amber-500" : "text-rose-500"}`}>
              {activeInsights.confidenceLevel}
            </p>
            <div className="h-1 w-12 bg-slate-300 mx-auto rounded-full" />
          </div>
        </div>

        {/* Narrative & Lists */}
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white/50 dark:bg-slate-900/30 border border-indigo-100/30 dark:border-indigo-900/10">
            <p className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Activity className="w-4 h-4" />
              <span>{language === "en" ? "Cognitive study patterns & Learning Trends" : "الاتجاهات وأنماط الدراسة المعرفية"}</span>
            </p>
            <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed font-medium">
              {activeInsights.learningTrends}
            </p>
          </div>

          {/* Strongest vs Difficult bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 px-2 py-0.5 rounded-full inline-block">
                {language === "en" ? "Strongest Subjects" : "أقوى مجالاتك"}
              </span>
              <ul className="space-y-1">
                {activeInsights.strongestSubjects.map((topic, idx) => (
                  <li key={idx} className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase bg-rose-50 dark:bg-rose-950/20 text-rose-650 px-2 py-0.5 rounded-full inline-block">
                {language === "en" ? "Difficult Topics" : "المواضيع الصعبة"}
              </span>
              <ul className="space-y-1">
                {activeInsights.difficultTopics.map((topic, idx) => (
                  <li key={idx} className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Dynamic Academic Reports Builder */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5.5 h-5.5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="font-display font-black text-sm text-slate-855 dark:text-slate-200">
                {language === "en" ? "Dynamic Reports Generator" : "مولد التقارير الأكاديمية الديناميكي"}
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === "en" ? "Generate, export, and download comprehensive study and performance summaries." : "توليد وتصدير وتحميل تقارير تحصيلية ودورية شاملة."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
            {(["daily", "weekly", "monthly", "learning", "performance"] as ReportType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedReport(type)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${selectedReport === type ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-650 dark:text-indigo-400" : "text-slate-500 hover:text-slate-850 dark:hover:text-slate-200"}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Report Preview Canvas */}
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/40 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {language === "en" ? "Live Report Preview" : "معاينة التقرير"}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowReportMarkdown(!showReportMarkdown)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all text-xs font-bold flex items-center gap-1"
                title={language === "en" ? "Toggle raw Markdown source" : "عرض كود الماركداون"}
              >
                <span>{showReportMarkdown ? "HTML" : "Markdown"}</span>
              </button>
              <button
                onClick={handlePrintReport}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all"
                title={language === "en" ? "Print report" : "طباعة التقرير"}
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleMarkdownExport}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all"
                title={language === "en" ? "Download Markdown file" : "تحميل ملف ماركداون"}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCSVExport}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all"
                title={language === "en" ? "Export CSV Data" : "تصدير بيانات CSV"}
              >
                <span className="text-[10px] font-black uppercase px-0.5">CSV</span>
              </button>
            </div>
          </div>

          <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed text-slate-750 dark:text-slate-350 select-text">
            {showReportMarkdown ? (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto whitespace-pre-wrap select-all">
                {currentReportContent.markdown}
              </pre>
            ) : (
              <div className="space-y-4">
                <h3 className="font-display font-black text-lg text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-500" />
                  <span>{currentReportContent.title}</span>
                </h3>
                {/* Dynamically parsed elements for HTML visualization */}
                <div className="space-y-4">
                  {currentReportContent.markdown
                    .split("\n\n")
                    .filter((block) => !block.startsWith("## ") && !block.startsWith("**Date:**") && !block.startsWith("**Period:**") && !block.startsWith("**Month:**") && !block.startsWith("**Generated:**"))
                    .map((block, idx) => {
                      if (block.startsWith("### ")) {
                        return (
                          <h4 key={idx} className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-4 uppercase tracking-wider">
                            {block.replace("### ", "")}
                          </h4>
                        );
                      }
                      if (block.startsWith("- ") || block.match(/^\d+\. /)) {
                        return (
                          <ul key={idx} className="space-y-1.5 list-disc pl-5">
                            {block.split("\n").map((li, liIdx) => (
                              <li key={liIdx} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                {li.replace(/^- /, "").replace(/^\d+\. /, "")}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p key={idx} className="text-xs font-medium text-slate-550 dark:text-slate-400">
                          {block}
                        </p>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
export default AnalyticsView;
