import React, { useState, useEffect, useRef } from "react";
import {
  Calendar,
  Sparkles,
  Trash2,
  ArrowLeft,
  BookOpen,
  Lightbulb,
  Clock,
  ChevronRight,
  Plus,
  CheckCircle,
  AlertCircle,
  Award,
  TrendingUp,
  User,
  Download,
  RefreshCw,
  FileText,
  LayoutGrid,
  ListTodo,
  Check,
  RotateCcw,
  CalendarDays,
  Layers,
  Activity,
  ChevronLeft,
  BrainCircuit,
  X,
  Flame,
  HelpCircle
} from "lucide-react";
import { StudyPlan, StudyPlanTask, Language, Translations, DocumentItem, QuizItem, FlashcardDeck, View } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface StudyPlansViewProps {
  studyPlans: StudyPlan[];
  saveStudyPlan: (topic: string, timeline: string, hoursPerDay: string, schedule: any[], tips: string[], extraFields?: Partial<StudyPlan>) => StudyPlan;
  updateStudyPlan: (id: string, updatedFields: Partial<StudyPlan>) => void;
  toggleTaskCompletion: (planId: string, taskId: string) => void;
  deleteStudyPlan: (id: string) => void;
  language: Language;
  t: Translations;
  documents: DocumentItem[];
  summaries: any[];
  quizzes: QuizItem[];
  flashcardDecks: FlashcardDeck[];
  createChatSession: (title: string, welcomeMsg?: string, extraFields?: any) => any;
  addChatMessage: (sessionId: string, content: string, role: "user" | "assistant", extraFields?: any) => void;
  navigateTo: (view: View) => void;
}

type WizardStep = "topic" | "pace" | "materials" | "strategy" | "confirm";

export function StudyPlansView({
  studyPlans,
  saveStudyPlan,
  updateStudyPlan,
  toggleTaskCompletion,
  deleteStudyPlan,
  language,
  t,
  documents,
  summaries,
  quizzes,
  flashcardDecks,
  createChatSession,
  addChatMessage,
  navigateTo
}: StudyPlansViewProps) {
  // Wizard Setup State
  const [currentStep, setCurrentStep] = useState<WizardStep>("topic");
  
  // Setup inputs
  const [topic, setTopic] = useState("");
  const [examDate, setExamDate] = useState("");
  const [targetGrade, setTargetGrade] = useState("A");
  const [dailyHours, setDailyHours] = useState("2");
  const [learningPace, setLearningPace] = useState<"slow" | "normal" | "fast">("normal");
  const [preferredStudyTime, setPreferredStudyTime] = useState<"morning" | "afternoon" | "evening" | "night">("evening");
  const [breakLength, setBreakLength] = useState("15");
  const [weekendAvailability, setWeekendAvailability] = useState(true);
  
  // Connected Materials State
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [selectedQuizIds, setSelectedQuizIds] = useState<string[]>([]);
  const [selectedDeckIds, setSelectedDeckIds] = useState<string[]>([]);
  
  // Strategy Choice State
  const [planType, setPlanType] = useState<"balanced" | "quick_revision" | "deep_learning" | "exam_prep" | "catch_up" | "adaptive">("balanced");
  
  // Streaming State
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  // Active Plan View States
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [calendarSubView, setCalendarSubView] = useState<"daily" | "weekly" | "monthly" | "timeline" | "agenda">("agenda");
  
  // Selected Date for Daily View
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>("");
  
  // Agenda Filters
  const [agendaSearch, setAgendaSearch] = useState("");
  const [agendaFilterType, setAgendaFilterType] = useState<string>("all");
  
  // Streak tracker
  const [studyStreak, setStudyStreak] = useState<number>(() => {
    const saved = localStorage.getItem("studygen_planner_streak");
    return saved ? parseInt(saved, 10) : 3; // default aesthetic start
  });

  const activePlan = studyPlans.find((p) => p.id === activePlanId);

  // Handle setting default date for Daily View when activePlan changes
  useEffect(() => {
    if (activePlan && activePlan.tasks && activePlan.tasks.length > 0) {
      // Find closest date
      const dates = Array.from(new Set(activePlan.tasks.map(t => t.date))).sort();
      const todayStr = new Date().toISOString().split("T")[0];
      const foundToday = dates.find(d => d === todayStr);
      setSelectedDailyDate(foundToday || dates[0]);
    }
  }, [activePlanId]);

  // Update study streak in storage
  const incrementStreak = () => {
    const nextStreak = studyStreak + 1;
    setStudyStreak(nextStreak);
    localStorage.setItem("studygen_planner_streak", nextStreak.toString());
  };

  // Helper: Calculate available days from today until exam date
  const calculateDaysUntilExam = (): number => {
    if (!examDate) return 14; // Default standard window
    const today = new Date();
    today.setHours(0,0,0,0);
    const exam = new Date(examDate);
    exam.setHours(0,0,0,0);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const daysCount = calculateDaysUntilExam();
  const timelineString = examDate 
    ? (language === "en" ? `${daysCount} study days until exam` : `${daysCount} أيام متبقية للامتحان`)
    : (language === "en" ? "2-week standard review" : "مراجعة قياسية لمدة أسبوعين");

  // Stream-generate Study Plan
  const handleGenerateStream = async () => {
    if (!topic.trim()) {
      setErrorMessage(language === "en" ? "Please enter a subject or topic." : "الرجاء إدخال موضوع أو مادة الدراسة.");
      setCurrentStep("topic");
      return;
    }

    setIsGenerating(true);
    setStreamText("");
    setErrorMessage("");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Compile active integrations context
    const selectedDocs = documents.filter(d => selectedDocIds.includes(d.id));
    const selectedQuizzes = quizzes.filter(q => selectedQuizIds.includes(q.id));
    const selectedDecks = flashcardDecks.filter(f => selectedDeckIds.includes(f.id));

    try {
      const response = await fetch("/api/generate-study-plan-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          timeline: timelineString,
          hoursPerDay: `${dailyHours} hours`,
          examDate,
          availableStudyDays: daysCount,
          preferredBreakDuration: breakLength,
          preferredStudySessions: preferredStudyTime,
          planType,
          difficulty: "intermediate",
          documents: selectedDocs,
          quizzes: selectedQuizzes,
          flashcardDecks: selectedDecks,
          language: language === "ar" ? "arabic" : "english"
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(language === "en" ? "Failed to start study plan stream." : "فشل بدء تدفق خطة الدراسة.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) throw new Error("Readable stream is missing from connection.");

      let rawBuffer = "";
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        rawBuffer += chunk;

        const lines = rawBuffer.split("\n");
        rawBuffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine || !cleanLine.startsWith("data: ")) continue;

          const dataStr = cleanLine.substring(6).trim();
          if (dataStr === "[DONE]") {
            break;
          }

          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulatedText += parsed.text;
              setStreamText(accumulatedText);
            }
          } catch (e) {
            // suppress parsing noise
          }
        }
      }

      // Generation complete. Parse JSON
      let resultJSON: any = null;
      try {
        const firstBracket = accumulatedText.indexOf("{");
        const lastBracket = accumulatedText.lastIndexOf("}");
        if (firstBracket !== -1 && lastBracket !== -1) {
          const trimmedJSON = accumulatedText.substring(firstBracket, lastBracket + 1);
          resultJSON = JSON.parse(trimmedJSON);
        } else {
          resultJSON = JSON.parse(accumulatedText);
        }
      } catch (err) {
        console.error("JSON parse error:", err, accumulatedText);
        throw new Error(language === "en" ? "Failed to parse generated study plan structure." : "فشل تحليل هيكل خطة الدراسة المستلم.");
      }

      if (!resultJSON || !resultJSON.schedule) {
        throw new Error("Invalid format received from Study Planner.");
      }

      // Add extra prompt 30 state values to the store object
      const extra: Partial<StudyPlan> = {
        title: resultJSON.title || topic,
        startDate: new Date().toISOString().split("T")[0],
        endDate: examDate || new Date(Date.now() + 14*24*60*60*1000).toISOString().split("T")[0],
        goal: resultJSON.goal || `Mastery of ${topic}`,
        difficulty: resultJSON.difficulty || "intermediate",
        documents: selectedDocIds,
        tasks: resultJSON.tasks || [],
        estimatedHours: resultJSON.estimatedHours || (daysCount * parseInt(dailyHours, 10)),
        progress: 0,
        completionPercentage: 0,
        examDate,
        targetGrade,
        learningPace,
        preferredStudyTime,
        breakLength: parseInt(breakLength, 10),
        weekendAvailability
      };

      const saved = saveStudyPlan(
        topic.trim(),
        timelineString,
        `${dailyHours} hours`,
        resultJSON.schedule,
        resultJSON.tips || [],
        extra
      );

      setActivePlanId(saved.id);
      
      // Reset setup state
      setTopic("");
      setExamDate("");
      setSelectedDocIds([]);
      setSelectedQuizIds([]);
      setSelectedDeckIds([]);
      setCurrentStep("topic");
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Generation aborted by user.");
      } else {
        console.error(err);
        setErrorMessage(err.message || (language === "en" ? "Failed to generate study plan." : "فشل إنشاء خطة الدراسة."));
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
      setErrorMessage(language === "en" ? "Generation canceled by user." : "تم إلغاء الإنشاء بواسطة المستخدم.");
    }
  };

  // Smart Adaptation: Reschedule Missed Tasks
  const handleSmartReschedule = () => {
    if (!activePlan || !activePlan.tasks) return;
    
    const todayStr = new Date().toISOString().split("T")[0];
    const missedTasks = activePlan.tasks.filter(t => t.date < todayStr && !t.completed);
    
    if (missedTasks.length === 0) {
      alert(language === "en" ? "Great job! You have no missed tasks to reschedule." : "عمل رائع! ليس لديك أي مهام فائتة لإعادة جدولتها.");
      return;
    }

    // Shift missed tasks to start from today, spread over available dates
    const otherTasksInFuture = activePlan.tasks.filter(t => t.date >= todayStr);
    
    // We will redistribute ALL incomplete tasks starting from today
    const incompleteTasks = activePlan.tasks.filter(t => !t.completed);
    const completedTasks = activePlan.tasks.filter(t => t.completed);

    // Let's spread the incomplete tasks chronologically starting today, 2-3 per day depending on hours
    let currentDate = new Date();
    let tasksPerDay = Math.max(1, Math.round(parseInt(activePlan.hoursPerDay || "2", 10) / 1.5));
    
    let taskCounter = 0;
    const recalculatedIncomplete = incompleteTasks.map((task) => {
      // If we hit tasksPerDay limit, advance to next day
      if (taskCounter > 0 && taskCounter % tasksPerDay === 0) {
        currentDate.setDate(currentDate.getDate() + 1);
        // If weekend and user is not available on weekend, skip to Monday
        if (!activePlan.weekendAvailability) {
          const day = currentDate.getDay();
          if (day === 6) currentDate.setDate(currentDate.getDate() + 2); // Saturday -> Monday
          else if (day === 0) currentDate.setDate(currentDate.getDate() + 1); // Sunday -> Monday
        }
      }
      taskCounter++;
      return {
        ...task,
        date: currentDate.toISOString().split("T")[0]
      };
    });

    const newlyMergedTasks = [...completedTasks, ...recalculatedIncomplete].sort((a,b) => a.date.localeCompare(b.date));
    
    updateStudyPlan(activePlan.id, {
      tasks: newlyMergedTasks,
      updatedAt: new Date().toISOString()
    });

    alert(language === "en" 
      ? `Rescheduling successful! ${missedTasks.length} missed tasks redistributed smoothly starting today.` 
      : `تمت إعادة الجدولة بنجاح! تم توزيع ${missedTasks.length} من المهام الفائتة بسلاسة بدءًا من اليوم.`);
  };

  // Interactive AI Tutoring integration
  const handleAskAIAboutTask = (task: StudyPlanTask) => {
    // 1. Create a dynamic academic chat session
    const sessionTitle = `${language === "en" ? "Tutor" : "معلم"}: ${task.title}`;
    const welcomeMsg = language === "en"
      ? `Hello! I am your AI Study Coach. Let's study today's task together:\n\n**${task.title}**\n*${task.description}* (Est. ${task.estimatedDuration} mins)\n\nWhat would you like to focus on first? I can explain the core mechanics, summarize the required reading, or ask you active recall questions.`
      : `مرحباً بك! أنا معلمك الذكي لمساعدتك في إنجاز هذه المهمة:\n\n**${task.title}**\n*${task.description}*\n\nما الذي تود التركيز عليه أولاً؟ يمكنني شرح النقاط الرئيسية أو اختبار معلوماتك.`;
    
    const session = createChatSession(sessionTitle, welcomeMsg, {
      attachedDocIds: activePlan?.documents || []
    });

    // 2. Insert user message to trigger instant tutor explanation
    const promptMessage = language === "en"
      ? `Can you explain the key concepts and walk me through step-by-step instructions for my study task: "${task.title} - ${task.description}"? Please use helpful examples.`
      : `هل يمكنك شرح المفاهيم الأساسية وإعطائي دليلاً خطوة بخطوة لمهمتي الدراسية: "${task.title} - ${task.description}"؟ يرجى استخدام أمثلة توضيحية.`;

    addChatMessage(session.id, promptMessage, "user");
    
    // 3. Navigate user to chat session
    navigateTo("chat");
  };

  // Quick Quiz Generator for active task
  const handleGenerateQuizForTask = (task: StudyPlanTask) => {
    // Navigate to quizzes tab and pre-fill task title to create immediate focus
    alert(language === "en"
      ? `Starting active practice quiz for: ${task.title}. Navigating to assessments...`
      : `بدء اختبار ممارسة نشط لـ: ${task.title}. جاري الانتقال إلى الاختبارات...`);
    navigateTo("quizzes");
  };

  // Exports: 1. Markdown
  const handleExportMarkdown = () => {
    if (!activePlan) return;
    const tCount = activePlan.tasks?.length || 0;
    const completedCount = activePlan.tasks?.filter(t => t.completed).length || 0;
    
    let md = `# STUDY PLAN: ${activePlan.title || activePlan.topic}\n`;
    md += `**Goal:** ${activePlan.goal || "Mastery"}\n`;
    md += `**Difficulty:** ${activePlan.difficulty || "Intermediate"}\n`;
    md += `**Timeline:** ${activePlan.timeline}\n`;
    md += `**Estimated Study Time:** ${activePlan.estimatedHours || 0} Hours\n`;
    md += `**Progress:** ${completedCount}/${tCount} Tasks Completed (${activePlan.completionPercentage || 0}%)\n\n`;
    
    md += `## 📅 Roadmap Milestones\n`;
    activePlan.schedule.forEach((phase) => {
      md += `### ${phase.phase}\n`;
      md += `* **Objective:** ${phase.objective}\n`;
      md += `* **Topics:** ${phase.topics.join(", ")}\n\n`;
    });

    md += `## 📝 Daily & Weekly Tasks\n`;
    const tasksByDate: Record<string, StudyPlanTask[]> = {};
    (activePlan.tasks || []).forEach(t => {
      if (!tasksByDate[t.date]) tasksByDate[t.date] = [];
      tasksByDate[t.date].push(t);
    });

    Object.keys(tasksByDate).sort().forEach(date => {
      md += `### 📅 ${date}\n`;
      tasksByDate[date].forEach(task => {
        const check = task.completed ? "[x]" : "[ ]";
        md += `* ${check} **${task.title}** (${task.estimatedDuration}m) - *Priority: ${task.priority.toUpperCase()}*\n  _${task.description}_\n`;
      });
      md += `\n`;
    });

    md += `## 💡 AI Study Tips\n`;
    activePlan.tips.forEach(tip => {
      md += `* ${tip}\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activePlan.topic.replace(/\s+/g, "_")}_Study_Plan.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Exports: 2. iCalendar (.ics)
  const handleExportICS = () => {
    if (!activePlan || !activePlan.tasks) return;

    let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//StudyGen AI//Planner//EN\n";
    
    activePlan.tasks.forEach((task) => {
      const cleanDate = task.date.replace(/-/g, ""); // YYYYMMDD
      ics += "BEGIN:VEVENT\n";
      ics += `UID:${task.id}@studygen.ai\n`;
      ics += `DTSTART;VALUE=DATE:${cleanDate}\n`;
      ics += `DTEND;VALUE=DATE:${cleanDate}\n`;
      ics += `SUMMARY:[Study] ${task.title.replace(/,/g, "\\,")}\n`;
      ics += `DESCRIPTION:${task.description.replace(/,/g, "\\,")} \\nDuration: ${task.estimatedDuration} mins\\nPriority: ${task.priority}\\nGoal: ${activePlan.topic}\n`;
      ics += "STATUS:CONFIRMED\n";
      ics += "END:VEVENT\n";
    });

    ics += "END:VCALENDAR";

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${activePlan.topic.replace(/\s+/g, "_")}_Calendar.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Overdue / missed count
  const todayStr = new Date().toISOString().split("T")[0];
  const overdueCount = activePlan?.tasks?.filter(t => t.date < todayStr && !t.completed).length || 0;

  // Render Strategy cards
  const strategies = [
    {
      id: "balanced" as const,
      title: language === "en" ? "Balanced Study" : "الدراسة المتوازنة",
      desc: language === "en" ? "Spreads effort evenly across learning materials, summaries, spaced-repetition cards, and review quizzes." : "يوزع الجهد بالتساوي بين القراءة، المراجعة، الفلاش كاردز والامتحانات.",
      color: "from-blue-500/10 to-indigo-500/10 border-blue-200/50 text-blue-500"
    },
    {
      id: "quick_revision" as const,
      title: language === "en" ? "Quick Revision" : "المراجعة السريعة",
      desc: language === "en" ? "High-yield rapid review. Squeezes key formulas, terms, and core concepts into a compact cramming layout." : "تركيز مكثف للمفاهيم الأساسية، القوانين والمصطلحات للامتحانات العاجلة.",
      color: "from-amber-500/10 to-orange-500/10 border-amber-200/50 text-amber-500"
    },
    {
      id: "deep_learning" as const,
      title: language === "en" ? "Deep Learning" : "التعلم العميق",
      desc: language === "en" ? "Comprehensive, immersive pacing. Dedicated reading notes reviews, semantic mapping, and extensive AI tutorials." : "وتيرة متأنية ومكثفة مع قراءات عميقة وشروحات تفصيلية من المعلم الذكي.",
      color: "from-emerald-500/10 to-teal-500/10 border-emerald-200/50 text-emerald-500"
    },
    {
      id: "exam_prep" as const,
      title: language === "en" ? "Exam Preparation" : "التحضير للامتحان",
      desc: language === "en" ? "Heavily prioritizes active recall, simulated mock quizzes, and targeted remediation on weak subjects." : "يركز بشكل أساسي على الاستدعاء النشط، الامتحانات التجريبية، وحل نقاط الضعف.",
      color: "from-rose-500/10 to-pink-500/10 border-rose-200/50 text-rose-500"
    },
    {
      id: "catch_up" as const,
      title: language === "en" ? "Catch-Up Plan" : "خطة الاستدراك",
      desc: language === "en" ? "Tailored to quickly salvage schedules. Focuses strictly on high-priority skipped chapters or failed test topics." : "مصممة لإنقاذ الجدول الدراسي من خلال تدارك أهم الفصول التي تم تفويتها.",
      color: "from-violet-500/10 to-purple-500/10 border-violet-200/50 text-violet-500"
    },
    {
      id: "adaptive" as const,
      title: language === "en" ? "Adaptive Plan" : "الخطة التكيفية",
      desc: language === "en" ? "Highly flexible workload. Protects key reviews with integrated recovery days and adaptive checkpoints." : "مرونة تامة في توزيع المهام مع إدراج أيام للراحة ومراجعات دورية مرنة.",
      color: "from-cyan-500/10 to-sky-500/10 border-cyan-200/50 text-cyan-500"
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* Top Brand Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <Calendar className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-black text-xl md:text-2xl text-slate-900 dark:text-white tracking-tight">
              {language === "en" ? "AI Study Planner" : "مخطط الدراسة الذكي"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
              {language === "en"
                ? "Generate hyper-personalized learning schedules, milestone timelines, and calendar tasks integrated directly with your notes and quiz progress."
                : "أنشئ جداول دراسية وخرائط طريق مخصصة مدمجة مباشرة مع ملفاتك ومستوى أدائك في الاختبارات."}
            </p>
          </div>
        </div>

        {/* Dynamic Streak Badge */}
        <div className="flex items-center gap-2 self-start md:self-auto px-4 py-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-2xl">
          <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider leading-none">
              {language === "en" ? "STUDY STREAK" : "سلسلة المذاكرة"}
            </div>
            <div className="text-sm font-black tracking-tight">{studyStreak} {language === "en" ? "Days" : "أيام"}</div>
          </div>
        </div>
      </div>

      {isGenerating ? (
        /* Streaming/Thinking Loading State */
        <div className="glass-panel p-8 rounded-3xl text-center space-y-6 max-w-2xl mx-auto border border-violet-500/20 shadow-xl shadow-violet-500/5 animate-fade-in">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-violet-500/20 animate-ping"></div>
            <div className="w-16 h-16 rounded-full border-4 border-violet-500 border-t-transparent animate-spin flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-violet-500 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {language === "en" ? "AI Planning Engine Structuring Plan..." : "يقوم الذكاء الاصطناعي بتنظيم خطتك..."}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              {language === "en"
                ? "Calculating pacing based on your available daily hours, connected files, and past quiz results to ensure success."
                : "يتم احتساب السرعة وعدد الساعات بناءً على ملفاتك المرفقة ونتائج اختباراتك السابقة لضمان نجاحك."}
            </p>
          </div>

          {/* Real-time Streaming Output Preview Card */}
          <div className="text-left bg-slate-900 text-slate-300 p-5 rounded-2xl max-h-60 overflow-y-auto text-xs font-mono border border-slate-800 leading-relaxed scrollbar-thin">
            {streamText ? (
              <pre className="whitespace-pre-wrap">{streamText}</pre>
            ) : (
              <span className="text-slate-500 animate-pulse">Initializing streaming connection...</span>
            )}
          </div>

          <button
            onClick={handleCancel}
            className="px-6 py-2.5 rounded-xl border border-rose-200/50 hover:bg-rose-50 text-rose-500 text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-2 mx-auto dark:hover:bg-rose-950/30"
          >
            <X className="w-4 h-4" />
            <span>{language === "en" ? "Cancel Generation" : "إلغاء الإنشاء"}</span>
          </button>
        </div>
      ) : activePlan ? (
        /* ==================== ACTIVE PLAN VIEW ==================== */
        <div className="space-y-6 animate-fade-in">
          
          {/* Active Plan Header Cards */}
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <button
                  onClick={() => setActivePlanId(null)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-violet-500 transition-colors mb-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{language === "en" ? "Back to Planner Library" : "العودة لمكتبة الخطط"}</span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase font-black tracking-wider px-2.5 py-0.5 rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    {activePlan.timeline}
                  </span>
                  <span className="text-[10px] uppercase font-black tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {activePlan.hoursPerDay}/day
                  </span>
                  {activePlan.targetGrade && (
                    <span className="text-[10px] uppercase font-black tracking-wider px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      Grade Target: {activePlan.targetGrade}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-black text-xl text-slate-900 dark:text-white mt-1">
                  {activePlan.title || activePlan.topic}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>{language === "en" ? "Core Goal:" : "الهدف الرئيسي:"}</strong> {activePlan.goal}
                </p>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                
                {/* Missed Tasks Smart Reschedule */}
                {overdueCount > 0 && (
                  <button
                    onClick={handleSmartReschedule}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-md shadow-amber-500/10"
                    title={language === "en" ? "Automatically reschedule missed tasks" : "إعادة جدولة المهام المتأخرة تلقائياً"}
                  >
                    <RefreshCw className="w-4 h-4 animate-spin-slow" />
                    <span>{language === "en" ? "Smart Reschedule" : "إعادة جدولة ذكية"} ({overdueCount})</span>
                  </button>
                )}

                {/* Export Dropdown */}
                <button
                  onClick={handleExportMarkdown}
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all"
                  title="Export Plan as Markdown File"
                >
                  <Download className="w-4 h-4" />
                </button>

                <button
                  onClick={handleExportICS}
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all"
                  title="Export and Sync to Google/Apple Calendar (.ics)"
                >
                  <CalendarDays className="w-4 h-4" />
                </button>

                <button
                  onClick={() => window.print()}
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all"
                  title="Print Study Plan"
                >
                  <FileText className="w-4 h-4" />
                </button>

                <button
                  onClick={() => deleteStudyPlan(activePlan.id)}
                  className="p-2 hover:bg-rose-50 text-rose-500 rounded-xl transition-all"
                  title="Delete Plan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dynamic Progress Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Progress Ring / Percentage card */}
              <div className="p-4 rounded-2xl bg-violet-500/5 border border-violet-500/10 flex items-center gap-4">
                <div className="relative w-14 h-14 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="transparent"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-violet-500"
                      strokeWidth="3.5"
                      strokeDasharray={`${activePlan.completionPercentage || 0}, 100`}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-black">
                    {activePlan.completionPercentage || 0}%
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500">{language === "en" ? "Task Completion" : "إتمام المهام"}</h4>
                  <p className="text-sm font-black">
                    {activePlan.tasks?.filter(t => t.completed).length || 0} / {activePlan.tasks?.length || 0} Tasks
                  </p>
                </div>
              </div>

              {/* Study hours card */}
              <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Clock className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500">{language === "en" ? "Estimated Time" : "الوقت التقديري"}</h4>
                  <p className="text-sm font-black">
                    {activePlan.estimatedHours || 0} {language === "en" ? "Total Hours" : "ساعة دراسة"}
                  </p>
                </div>
              </div>

              {/* Countdown Card */}
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Calendar className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500">{language === "en" ? "Exam Countdown" : "العد التنازلي للامتحان"}</h4>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-100">
                    {activePlan.examDate ? (
                      <>
                        {Math.ceil((new Date(activePlan.examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} {language === "en" ? "Days Left" : "أيام متبقية"}
                      </>
                    ) : (
                      language === "en" ? "Flexible pacing" : "سرعة مرنة"
                    )}
                  </p>
                </div>
              </div>

              {/* Overdue Card */}
              <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex items-center gap-4">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500">{language === "en" ? "Workload Health" : "حالة جدول المهام"}</h4>
                  <p className="text-sm font-black">
                    {overdueCount === 0 
                      ? (language === "en" ? "100% On Track" : "على المسار الصحيح")
                      : (language === "en" ? `${overdueCount} Overdue Tasks` : `${overdueCount} مهام متأخرة`)}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Sub-navigation views switcher */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 overflow-x-auto gap-4 scrollbar-none">
            {[
              { id: "agenda", label: language === "en" ? "Agenda List" : "قائمة المهام" },
              { id: "daily", label: language === "en" ? "Daily View" : "المنظور اليومي" },
              { id: "weekly", label: language === "en" ? "Weekly Grid" : "المنظور الأسبوعي" },
              { id: "timeline", label: language === "en" ? "Roadmap Phases" : "مراحل الخطة" }
            ].map((view) => (
              <button
                key={view.id}
                onClick={() => setCalendarSubView(view.id as any)}
                className={`pb-2.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-all shrink-0 ${
                  calendarSubView === view.id
                    ? "border-violet-500 text-violet-500"
                    : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Main view panel */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* SUBVIEW: AGENDA LIST */}
              {calendarSubView === "agenda" && (
                <div className="space-y-4">
                  {/* Filters bar */}
                  <div className="flex flex-col sm:flex-row gap-2.5 justify-between">
                    <input
                      type="text"
                      placeholder={language === "en" ? "Search plan tasks..." : "البحث في المهام الدراسية..."}
                      value={agendaSearch}
                      onChange={(e) => setAgendaSearch(e.target.value)}
                      className="px-4 py-2 text-xs rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 w-full sm:max-w-xs focus:ring-1 focus:ring-violet-500 focus:outline-hidden"
                    />

                    <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                      {[
                        { id: "all", label: language === "en" ? "All" : "الكل" },
                        { id: "incomplete", label: language === "en" ? "Incomplete" : "غير مكتمل" },
                        { id: "complete", label: language === "en" ? "Completed" : "مكتمل" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setAgendaFilterType(item.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            agendaFilterType === item.id
                              ? "bg-violet-500 text-white"
                              : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tasks list */}
                  <div className="space-y-3.5">
                    {(() => {
                      let list = activePlan.tasks || [];
                      if (agendaSearch.trim()) {
                        list = list.filter(t => t.title.toLowerCase().includes(agendaSearch.toLowerCase()) || t.description.toLowerCase().includes(agendaSearch.toLowerCase()));
                      }
                      if (agendaFilterType === "incomplete") {
                        list = list.filter(t => !t.completed);
                      } else if (agendaFilterType === "complete") {
                        list = list.filter(t => t.completed);
                      }

                      if (list.length === 0) {
                        return (
                          <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                            <ListTodo className="w-8 h-8 mx-auto text-slate-350 mb-2" />
                            <p className="text-xs font-semibold text-slate-400">No tasks found matching current filters.</p>
                          </div>
                        );
                      }

                      // Group tasks by date
                      const grouped: Record<string, StudyPlanTask[]> = {};
                      list.forEach(t => {
                        if (!grouped[t.date]) grouped[t.date] = [];
                        grouped[t.date].push(t);
                      });

                      return Object.keys(grouped).sort().map((date) => (
                        <div key={date} className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 font-mono">
                            <CalendarDays className="w-3.5 h-3.5 text-slate-450" />
                            <span>{new Date(date).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                          </h4>
                          <div className="space-y-2.5">
                            {grouped[date].map((task) => (
                              <div
                                key={task.id}
                                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                                  task.completed
                                    ? "bg-slate-50/60 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/40 opacity-70"
                                    : "bg-white dark:bg-slate-900 border-slate-100 hover:border-slate-200 dark:border-slate-800 dark:hover:border-slate-750"
                                }`}
                              >
                                <div className="flex items-start gap-3.5">
                                  {/* Custom Checkbox */}
                                  <button
                                    onClick={() => {
                                      toggleTaskCompletion(activePlan.id, task.id);
                                      if (!task.completed) incrementStreak();
                                    }}
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                                      task.completed
                                        ? "bg-violet-500 border-violet-500 text-white"
                                        : "border-slate-200 hover:border-violet-500 text-transparent hover:text-violet-500 dark:border-slate-700"
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                  </button>

                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                                        task.type === "quiz" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" :
                                        task.type === "flashcards" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                                        task.type === "revision" ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                        task.type === "ai_tutor" ? "bg-violet-500/10 text-violet-600 dark:text-violet-400" :
                                        "bg-slate-500/10 text-slate-600 dark:text-slate-400"
                                      }`}>
                                        {task.type.replace("_", " ")}
                                      </span>
                                      
                                      <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                                        task.priority === "high" ? "bg-red-500/10 text-red-600" : "bg-slate-500/10 text-slate-500"
                                      }`}>
                                        {task.priority}
                                      </span>

                                      {task.relatedDocumentTitle && (
                                        <span className="text-[9px] flex items-center gap-0.5 text-slate-400 truncate max-w-[120px]">
                                          <BookOpen className="w-2.5 h-2.5" />
                                          {task.relatedDocumentTitle}
                                        </span>
                                      )}
                                    </div>

                                    <h5 className={`font-semibold text-sm ${task.completed ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-900 dark:text-white"}`}>
                                      {task.title}
                                    </h5>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                                      {task.description}
                                    </p>
                                  </div>
                                </div>

                                {/* Active study buttons */}
                                <div className="flex items-center gap-2 self-end md:self-auto shrink-0 pt-2 md:pt-0">
                                  <button
                                    onClick={() => handleAskAIAboutTask(task)}
                                    className="p-1.5 bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 hover:bg-violet-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                                    title="Explain with AI Tutor"
                                  >
                                    <BrainCircuit className="w-3.5 h-3.5" />
                                    <span>Tutor</span>
                                  </button>

                                  {task.type === "quiz" && (
                                    <button
                                      onClick={() => handleGenerateQuizForTask(task)}
                                      className="p-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                                      title="Generate Practice Test"
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>Practice</span>
                                    </button>
                                  )}
                                  
                                  <span className="text-[10px] font-mono text-slate-400 font-semibold px-2">
                                    {task.estimatedDuration}m
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {/* SUBVIEW: DAILY VIEW */}
              {calendarSubView === "daily" && (
                <div className="space-y-4">
                  {/* Day Picker row */}
                  <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
                    {Array.from(new Set((activePlan.tasks || []).map(t => t.date))).sort().map((dateStr) => {
                      const isActive = selectedDailyDate === dateStr;
                      const dateObj = new Date(dateStr);
                      const tCount = activePlan.tasks?.filter(t => t.date === dateStr).length || 0;
                      const cCount = activePlan.tasks?.filter(t => t.date === dateStr && t.completed).length || 0;

                      return (
                        <button
                          key={dateStr}
                          onClick={() => setSelectedDailyDate(dateStr)}
                          className={`p-3 rounded-2xl border transition-all text-center min-w-[75px] shrink-0 ${
                            isActive
                              ? "bg-violet-500 border-violet-500 text-white shadow-md shadow-violet-500/10"
                              : "bg-white dark:bg-slate-900 border-slate-100 hover:border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <div className={`text-[10px] uppercase font-bold tracking-wider ${isActive ? "text-violet-200" : "text-slate-400"}`}>
                            {dateObj.toLocaleDateString(undefined, { weekday: 'short' })}
                          </div>
                          <div className="text-base font-black tracking-tight">{dateObj.getDate()}</div>
                          
                          {/* Task count indicators */}
                          <div className="flex justify-center gap-1 mt-1.5">
                            <span className={`text-[9px] font-bold ${isActive ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"} px-1 py-0.5 rounded`}>
                              {cCount}/{tCount}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tasks for the selected day */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{language === "en" ? "Focus Agenda for Date" : "جدول تركيز اليوم"} : {selectedDailyDate}</span>
                    </h4>

                    {(() => {
                      const dayTasks = (activePlan.tasks || []).filter(t => t.date === selectedDailyDate);
                      if (dayTasks.length === 0) {
                        return (
                          <div className="py-12 text-center bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                            <Award className="w-8 h-8 text-emerald-500 mx-auto mb-2 animate-bounce" />
                            <p className="text-xs font-semibold text-slate-400">{language === "en" ? "No study tasks scheduled for this day!" : "لا توجد أي مهام مذاكرة مجدولة لهذا اليوم!"}</p>
                          </div>
                        );
                      }

                      return dayTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${
                            task.completed
                              ? "bg-slate-50/60 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800/40 opacity-70"
                              : "bg-white dark:bg-slate-900 border-slate-100 hover:border-slate-200 dark:border-slate-800 dark:hover:border-slate-750"
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <button
                              onClick={() => {
                                toggleTaskCompletion(activePlan.id, task.id);
                                if (!task.completed) incrementStreak();
                              }}
                              className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                                task.completed
                                  ? "bg-violet-500 border-violet-500 text-white"
                                  : "border-slate-200 hover:border-violet-500 text-transparent hover:text-violet-500 dark:border-slate-700"
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                            </button>

                            <div className="space-y-1">
                              <h5 className={`font-semibold text-sm ${task.completed ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-900 dark:text-white"}`}>
                                {task.title}
                              </h5>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                {task.description}
                              </p>
                              
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <span className="text-[10px] font-mono font-bold text-slate-400 px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800/60 rounded">
                                  {task.estimatedDuration} mins duration
                                </span>
                                {task.relatedDocumentTitle && (
                                  <span className="text-[10px] text-violet-500 font-semibold bg-violet-50/60 dark:bg-violet-950/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                    <BookOpen className="w-3 h-3" />
                                    {task.relatedDocumentTitle}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <button
                              onClick={() => handleAskAIAboutTask(task)}
                              className="px-3.5 py-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold transition-all shadow-md shadow-violet-500/10 flex items-center gap-1.5"
                            >
                              <BrainCircuit className="w-3.5 h-3.5" />
                              <span>{language === "en" ? "Study with AI" : "ذاكر بالذكاء الاصطناعي"}</span>
                            </button>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {/* SUBVIEW: WEEKLY GRID */}
              {calendarSubView === "weekly" && (
                <div className="space-y-4">
                  {/* Standard 7-day layout mapping out tasks in horizontal/vertical cards */}
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((dayName, idx) => {
                      // Filter tasks for corresponding days
                      const dates = Array.from(new Set((activePlan.tasks || []).map(t => t.date))).sort();
                      const targetDate = dates[idx % Math.max(1, dates.length)];
                      const dayTasks = (activePlan.tasks || []).filter(t => t.date === targetDate);

                      return (
                        <div key={dayName} className="p-3 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60 rounded-2xl space-y-2">
                          <div className="text-center pb-2 border-b border-slate-100 dark:border-slate-850">
                            <h5 className="text-[11px] font-bold text-slate-500 uppercase">{dayName}</h5>
                            <span className="text-[10px] font-mono text-slate-400">{targetDate || "N/A"}</span>
                          </div>

                          <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5 scrollbar-thin">
                            {dayTasks.length === 0 ? (
                              <div className="text-center py-4 text-[10px] text-slate-400">Rest Day</div>
                            ) : (
                              dayTasks.map(t => (
                                <div
                                  key={t.id}
                                  onClick={() => {
                                    toggleTaskCompletion(activePlan.id, t.id);
                                    if (!t.completed) incrementStreak();
                                  }}
                                  className={`p-2 rounded-xl text-[10px] font-sans border transition-all cursor-pointer ${
                                    t.completed
                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 line-through"
                                      : "bg-white dark:bg-slate-900 border-slate-100 hover:border-violet-500/40 text-slate-700 dark:text-slate-300 font-medium"
                                  }`}
                                  title={`${t.title} - Click to toggle completion`}
                                >
                                  <div className="font-semibold truncate">{t.title}</div>
                                  <div className="text-[9px] text-slate-400 truncate mt-0.5">{t.estimatedDuration}m • {t.type}</div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SUBVIEW: ROADMAP TIMELINE */}
              {calendarSubView === "timeline" && (
                <div className="space-y-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-violet-500 flex items-center gap-1.5 font-mono">
                    <Layers className="w-4 h-4" />
                    <span>{language === "en" ? "Structured Milestone Roadmap" : "خارطة الطريق والمراحل الهيكلية"}</span>
                  </h4>

                  <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 pl-6 space-y-8 animate-fade-in">
                    {activePlan.schedule.map((item, index) => (
                      <div key={index} className="relative">
                        {/* Circle timeline marker */}
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-violet-500 border-4 border-white dark:border-slate-900"></div>

                        <div className="space-y-2">
                          <span className="text-xs font-black text-violet-500 font-display uppercase tracking-wider">
                            {item.phase}
                          </span>
                          <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                            {item.objective}
                          </h5>
                          
                          <div className="flex flex-wrap gap-2 pt-1">
                            {item.topics.map((top, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 font-bold"
                              >
                                {top}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Sidebar Right side: tips, resources, countdown, quick help */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Reminders & Alerts Box */}
              <div className="p-5 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/15 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>{language === "en" ? "Daily Reminders" : "التذكير اليومي"}</span>
                </h4>

                <div className="space-y-3">
                  {overdueCount > 0 ? (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs flex gap-2">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                      <div>
                        <strong>{overdueCount} Overdue Tasks</strong>
                        <p className="text-[10px] text-rose-500 dark:text-rose-300 leading-snug mt-0.5">
                          You missed some tasks. Click "Smart Reschedule" to reorganize your pacing seamlessly!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex gap-2">
                      <CheckCircle className="w-4.5 h-4.5 shrink-0" />
                      <div>
                        <strong>100% On Track!</strong>
                        <p className="text-[10px] text-emerald-500 leading-snug mt-0.5">
                          Excellent work! You are pacing perfectly with no missed deadlines.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-1 text-xs">
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>{language === "en" ? "Today's Agenda" : "أجندة اليوم"} :</span>
                      <span className="font-bold font-mono">{(activePlan.tasks || []).filter(t => t.date === todayStr).length} {language === "en" ? "Tasks" : "مهام"}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                      <span>{language === "en" ? "Tomorrow Preview" : "معاينة الغد"} :</span>
                      <span className="font-bold font-mono">
                        {(() => {
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          const tomorrowStr = tomorrow.toISOString().split("T")[0];
                          return (activePlan.tasks || []).filter(t => t.date === tomorrowStr).length;
                        })()}{" "}
                        {language === "en" ? "Tasks" : "مهام"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cognitive Science Strategies / Tips */}
              <div className="p-5 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/15 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 animate-pulse" />
                  <span>{t.tipsTitle}</span>
                </h4>

                <ul className="space-y-3">
                  {activePlan.tips.map((tip, index) => (
                    <li key={index} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans flex gap-2">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* ==================== PLANNER CREATOR / SETUP FLOW ==================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: STEP CONFIGURATOR */}
          <div className="lg:col-span-8 glass-panel p-6 md:p-8 rounded-3xl space-y-6">
            
            {/* Step Indicators */}
            <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-4">
              {[
                { id: "topic", num: 1, label: language === "en" ? "Topic & Exam" : "الموضوع" },
                { id: "pace", num: 2, label: language === "en" ? "Pace & Availability" : "الأداء" },
                { id: "materials", num: 3, label: language === "en" ? "Data Integration" : "المواد" },
                { id: "strategy", num: 4, label: language === "en" ? "Select Strategy" : "الخطة" }
              ].map((step, idx) => {
                const isActive = currentStep === step.id;
                const isPassed = ["pace", "materials", "strategy", "confirm"].indexOf(currentStep) > idx;

                return (
                  <div key={step.id} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive ? "bg-violet-500 text-white" :
                      isPassed ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-850 text-slate-400"
                    }`}>
                      {isPassed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.num}
                    </div>
                    <span className={`text-xs font-bold hidden md:inline ${isActive ? "text-violet-500" : "text-slate-400"}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* ERROR ALERT */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex gap-2">
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* STEP 1: TOPIC & EXAM */}
            {currentStep === "topic" && (
              <div className="space-y-5 animate-fade-in">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <span>{language === "en" ? "What are you studying for?" : "ما الذي تدرسه حالياً؟"}</span>
                    <span className="text-rose-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={language === "en" ? "e.g., Organic Chemistry Core Foundations" : "مثال: أساسيات الكيمياء العضوية"}
                    className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Exam Date (Optional)" : "تاريخ الامتحان (اختياري)"}
                    </label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Target Grade / Goal" : "الدرجة المستهدفة / الهدف"}
                    </label>
                    <select
                      value={targetGrade}
                      onChange={(e) => setTargetGrade(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="A">Grade A / 90%+</option>
                      <option value="B">Grade B / 80%+</option>
                      <option value="Pass">{language === "en" ? "Competency / Pass" : "اجتياز"}</option>
                      <option value="Mastery">{language === "en" ? "Deep Scholarly Mastery" : "إتقان بحثي عميق"}</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => {
                      if (!topic.trim()) {
                        setErrorMessage(language === "en" ? "Subject/Topic is required." : "يرجى إدخال الموضوع أولاً.");
                        return;
                      }
                      setErrorMessage("");
                      setCurrentStep("pace");
                    }}
                    className="px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-500 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <span>{language === "en" ? "Continue" : "متابعة"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: PACE & AVAILABILITY */}
            {currentStep === "pace" && (
              <div className="space-y-5 animate-fade-in">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Daily Study Hours" : "ساعات الدراسة اليومية"}
                    </label>
                    <select
                      value={dailyHours}
                      onChange={(e) => setDailyHours(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden"
                    >
                      <option value="1">1 Hour</option>
                      <option value="2">2 Hours (Balanced)</option>
                      <option value="3">3 Hours (Heavy)</option>
                      <option value="4">4 Hours (Intensive)</option>
                      <option value="6">6 Hours (Cramming)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Learning Pace" : "سرعة الفهم والتعلم"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "slow", label: language === "en" ? "Slow" : "متأنٍ" },
                        { id: "normal", label: language === "en" ? "Normal" : "عادي" },
                        { id: "fast", label: language === "en" ? "Fast" : "سريع" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLearningPace(item.id as any)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                            learningPace === item.id
                              ? "bg-violet-500 border-violet-500 text-white"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Preferred Study Time" : "وقت الدراسة المفضل"}
                    </label>
                    <select
                      value={preferredStudyTime}
                      onChange={(e) => setPreferredStudyTime(e.target.value as any)}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value="morning">Morning (6 AM - 12 PM)</option>
                      <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
                      <option value="evening">Evening (5 PM - 10 PM)</option>
                      <option value="night">Night (10 PM - 2 AM)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {language === "en" ? "Preferred Break Interval" : "فترة الراحة بعد كل جلسة"}
                    </label>
                    <select
                      value={breakLength}
                      onChange={(e) => setBreakLength(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value="5">5 Minutes</option>
                      <option value="10">10 Minutes</option>
                      <option value="15">15 Minutes (Recommended)</option>
                      <option value="20">20 Minutes</option>
                      <option value="30">30 Minutes</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-100 dark:border-slate-800">
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-bold">{language === "en" ? "Study on Weekends?" : "الدراسة في عطلات نهاية الأسبوع؟"}</h5>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      If turned on, schedules review tasks on Saturdays and Sundays.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWeekendAvailability(!weekendAvailability)}
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      weekendAvailability ? "bg-violet-500" : "bg-slate-300 dark:bg-slate-800"
                    }`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ${
                      weekendAvailability ? "translate-x-5" : ""
                    }`}></span>
                  </button>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setCurrentStep("topic")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={() => setCurrentStep("materials")}
                    className="px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-500 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <span>{language === "en" ? "Continue" : "متابعة"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: MATERIALS INTEGRATION */}
            {currentStep === "materials" && (
              <div className="space-y-5 animate-fade-in">
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {language === "en" ? "Connect Your Study Materials & Performance Logs" : "ربط ملفات الدراسة وسجلات الأداء"}
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    AI will automatically analyze text content and check past quiz mistakes to tailor focus sessions specifically for your weaknesses.
                  </p>
                </div>

                {/* Documents List */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <span>Select Documents ({documents.length} available)</span>
                  </h5>
                  {documents.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed text-center text-slate-400 text-xs">
                      No documents uploaded yet. (We will use general AI knowledge for the plan, but you can upload notes first in Dashboard).
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {documents.map(doc => {
                        const isSelected = selectedDocIds.includes(doc.id);
                        return (
                          <div
                            key={doc.id}
                            onClick={() => {
                              setSelectedDocIds(prev => 
                                isSelected ? prev.filter(id => id !== doc.id) : [...prev, doc.id]
                              );
                            }}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                              isSelected
                                ? "bg-violet-500/5 border-violet-500 text-violet-600 dark:text-violet-400"
                                : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 text-slate-600"
                            }`}
                          >
                            <span className="font-semibold truncate">{doc.name}</span>
                            <div className={`w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center ${isSelected ? "bg-violet-500 border-violet-500 text-white" : "border-slate-200"}`}>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quizzes List */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-slate-400" />
                    <span>Integrate Quiz Results ({quizzes.length} available)</span>
                  </h5>
                  {quizzes.length === 0 ? (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 text-[10px] text-center">
                      No quiz performances logged yet. Perform practice quizzes to help the planner find weaknesses.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                      {quizzes.map(quiz => {
                        const isSelected = selectedQuizIds.includes(quiz.id);
                        return (
                          <div
                            key={quiz.id}
                            onClick={() => {
                              setSelectedQuizIds(prev => 
                                isSelected ? prev.filter(id => id !== quiz.id) : [...prev, quiz.id]
                              );
                            }}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                              isSelected
                                ? "bg-violet-500/5 border-violet-500 text-violet-600 dark:text-violet-400"
                                : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 text-slate-600"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{quiz.title}</p>
                              <span className="text-[9px] text-slate-400 font-bold">Score: {quiz.score ? `${quiz.score.correct}/${quiz.score.total}` : `${quiz.questions?.length || 5} questions`}</span>
                            </div>
                            <div className={`w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center ${isSelected ? "bg-violet-500 border-violet-500 text-white" : "border-slate-200"}`}>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Flashcards List */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-slate-400" />
                    <span>Integrate Flashcard Mastery ({flashcardDecks.length} available)</span>
                  </h5>
                  {flashcardDecks.length === 0 ? (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-400 text-[10px] text-center">
                      No flashcard decks logged yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                      {flashcardDecks.map(deck => {
                        const isSelected = selectedDeckIds.includes(deck.id);
                        return (
                          <div
                            key={deck.id}
                            onClick={() => {
                              setSelectedDeckIds(prev => 
                                isSelected ? prev.filter(id => id !== deck.id) : [...prev, deck.id]
                              );
                            }}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                              isSelected
                                ? "bg-violet-500/5 border-violet-500 text-violet-600 dark:text-violet-400"
                                : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200 text-slate-600"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{deck.title}</p>
                              <span className="text-[9px] text-slate-400 font-bold">Progress: {deck.progress}%</span>
                            </div>
                            <div className={`w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center ${isSelected ? "bg-violet-500 border-violet-500 text-white" : "border-slate-200"}`}>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setCurrentStep("pace")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={() => setCurrentStep("strategy")}
                    className="px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-500 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <span>{language === "en" ? "Continue" : "متابعة"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: STRATEGY CONFIGURATION */}
            {currentStep === "strategy" && (
              <div className="space-y-5 animate-fade-in">
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {language === "en" ? "Choose Your Academic Learning Strategy" : "اختر استراتيجية المذاكرة المنهجية"}
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Strategy modifies the frequency of quizzes, rest days, reading notes, and Spaced-Repetition active-recalls.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {strategies.map((strat) => (
                    <div
                      key={strat.id}
                      onClick={() => setPlanType(strat.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between gap-3 text-left ${
                        planType === strat.id
                          ? "bg-violet-500/5 border-violet-500 shadow-md shadow-violet-500/5"
                          : "bg-white dark:bg-slate-900 border-slate-100 hover:border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                            {strat.title}
                          </h5>
                          {planType === strat.id && (
                            <div className="w-4.5 h-4.5 rounded-full bg-violet-500 flex items-center justify-center text-white">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed mt-1.5">
                          {strat.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setCurrentStep("materials")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={() => {
                      // Final trigger
                      handleGenerateStream();
                    }}
                    className="px-6 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-500 text-xs font-black flex items-center gap-1.5 shadow-md shadow-violet-500/10 transition-all animate-pulse"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{language === "en" ? "Generate Study Plan" : "إنشاء خطة الدراسة"}</span>
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT SIDE: SIDEBAR LIBRARY */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Saved Plans Container */}
            <div className="glass-panel p-6 rounded-3xl">
              <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                {language === "en" ? "Saved Calendars & Timelines" : "مخططات الدراسة المحفوظة"}
              </h3>

              {studyPlans.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-slate-400 dark:text-slate-650 mx-auto" />
                  <p className="text-xs text-slate-400 max-w-[200px] mx-auto leading-relaxed">
                    {language === "en"
                      ? "Create your first plan on the left to organize your milestone tasks."
                      : "أنشئ خطتك الأولى على اليسار لتنظيم جدول مهامك المنهجية."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[22rem] overflow-y-auto pr-1">
                  {studyPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 hover:border-slate-200 dark:hover:border-slate-750 flex items-center justify-between gap-4 group transition-all"
                    >
                      <div
                        className="min-w-0 flex-1 cursor-pointer"
                        onClick={() => setActivePlanId(plan.id)}
                      >
                        <p className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-violet-500 transition-colors">
                          {plan.title || plan.topic}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase bg-violet-500/10 text-violet-600 dark:text-violet-400 px-1.5 py-0.5 rounded-sm">
                            {plan.timeline}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {plan.completionPercentage || 0}% Done
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteStudyPlan(plan.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all opacity-0 group-hover:opacity-100"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cognitive Science Help Guide */}
            <div className="p-5 rounded-3xl bg-violet-500/5 border border-violet-500/10 space-y-3">
              <h4 className="text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                <span>Cognitive Science Backing</span>
              </h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-400 leading-relaxed">
                This planner is modeled on **Spaced Repetition** and **Active Recall** principles. We automatically space review intervals, interleaved practice tests, and summaries reading tasks to maximize retention.
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
export default StudyPlansView;
