import React, { useState, useEffect, useRef } from "react";
import {
  Award,
  Sparkles,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Play,
  FileText,
  AlertCircle,
  HelpCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Compass,
  ArrowRight,
  TrendingUp,
  Sliders,
  Check,
  Brain,
  ListOrdered,
  Upload,
  Loader2
} from "lucide-react";
import { QuizItem, QuizQuestion, Language, Translations, DocumentItem } from "../types";
import { UPLOAD_CONFIG, validateFile, formatSize } from "../config";
import { useToast } from "../providers/ToastProvider";
import { SharedUploadZone } from "./shared/SharedUploadZone";

interface QuizzesViewProps {
  quizzes: QuizItem[];
  saveQuiz: (
    title: string,
    sourceText: string,
    questions: any[],
    documentId?: string,
    assessmentType?: string,
    assessmentMode?: string,
    difficulty?: string,
    extraFields?: Partial<QuizItem>
  ) => QuizItem;
  updateQuizScore: (
    id: string,
    correct: number,
    total: number,
    extraScoreFields?: Partial<NonNullable<QuizItem["score"]>> & {
      timeSpent?: number;
      weakTopics?: string[];
      strongTopics?: string[];
      studyRecommendations?: string[];
      suggestedNextAction?: string;
    }
  ) => void;
  deleteQuiz: (id: string) => void;
  language: Language;
  t: Translations;
  documents: DocumentItem[];
  createChatSession: (title: string, firstMsg?: string, attachedDocIds?: string[]) => any;
  addChatMessage: (sessionId: string, content: string, role: "user" | "assistant", extra?: any) => any;
  navigateTo: (view: any) => void;
  addDocument: (name: string, size: string, rawContent?: string, fileType?: string) => void;
  deleteDocument: (id: string) => void;
}

function sanitizeQuizQuestions(questions: any[]): QuizQuestion[] {
  if (!Array.isArray(questions)) return [];
  return questions
    .map((q: any) => {
      if (!q || typeof q !== "object") return null;
      
      const question = typeof q.question === "string" ? q.question : "Untitled Question";
      
      let options: string[] = [];
      if (Array.isArray(q.options)) {
        options = q.options.map((opt: any) => opt !== null && opt !== undefined ? String(opt) : "");
      } else if (q.options && typeof q.options === "object") {
        try {
          options = Object.values(q.options).map((opt: any) => String(opt));
        } catch (_) {
          options = [];
        }
      }
      
      const correctAnswer = q.correctAnswer !== null && q.correctAnswer !== undefined ? String(q.correctAnswer) : "";
      const explanation = q.explanation !== null && q.explanation !== undefined ? String(q.explanation) : "";
      const questionType = q.questionType || "multiple-choice";
      const difficulty = q.difficulty || "intermediate";
      const sectionReference = q.sectionReference || "";
      
      return {
        ...q,
        question,
        options,
        correctAnswer,
        explanation,
        questionType,
        difficulty,
        sectionReference
      } as QuizQuestion;
    })
    .filter((q): q is QuizQuestion => q !== null);
}

export function QuizzesView({
  quizzes,
  saveQuiz,
  updateQuizScore,
  deleteQuiz,
  language,
  t,
  documents,
  createChatSession,
  addChatMessage,
  navigateTo,
  addDocument,
  deleteDocument,
}: QuizzesViewProps) {
  // Config inputs
  const [selectedDocId, setSelectedDocId] = useState("");
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced" | "mixed">("intermediate");
  const [questionType, setQuestionType] = useState<string>("mixed");
  const [count, setCount] = useState<string | number>(5);
  const [customCount, setCustomCount] = useState(15);
  const [assessmentMode, setAssessmentMode] = useState<"practice" | "study" | "exam" | "revision" | "adaptive">("practice");
  const [customPrompt, setCustomPrompt] = useState("");

  // Upload and Drag & Drop state definitions
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeIntervalsRef = useRef<Record<string, any>>({});
  const { showToast } = useToast();

  useEffect(() => {
    return () => {
      // Clean up upload intervals on unmount
      Object.values(activeIntervalsRef.current).forEach((interval: any) => clearInterval(interval));
    };
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFiles(e.target.files);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleUploadFiles = (files: FileList) => {
    if (files.length === 0) return;

    const newItems: any[] = [];

    Array.from(files).forEach((file) => {
      const validation = validateFile(file, documents, language);
      const itemId = Math.random().toString(36).substring(2, 9);

      const newItem = {
        id: itemId,
        name: file.name,
        size: file.size,
        formattedSize: validation.formattedSize,
        progress: validation.status === "uploading" ? 0 : 100,
        status: validation.status,
        errorMsg: validation.errorMsg,
        fileObject: file,
      };

      newItems.push(newItem);

      if (validation.status === "uploading") {
        setTimeout(() => startUploadSim(itemId, file.name, file.size, file), 50);
      } else if (validation.errorMsg) {
        showToast(validation.errorMsg, "error");
      }
    });

    setUploadQueue((prev) => [...newItems, ...prev]);
  };

  const startUploadSim = (itemId: string, name: string, size: number, fileObject?: File) => {
    if (activeIntervalsRef.current[itemId]) {
      clearInterval(activeIntervalsRef.current[itemId]);
    }

    const interval = setInterval(() => {
      setUploadQueue((prev) => {
        return prev.map((item) => {
          if (item.id === itemId) {
            if (item.progress >= 100) {
              clearInterval(interval);
              delete activeIntervalsRef.current[itemId];
              return item;
            }

            const nextProgress = item.progress + Math.floor(Math.random() * 15) + 8;
            if (nextProgress >= 100) {
              clearInterval(interval);
              delete activeIntervalsRef.current[itemId];

              // Add document to main state
              setTimeout(() => {
                if (fileObject) {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const contentResult = e.target?.result as string || "";
                    addDocument(name, item.formattedSize, contentResult, fileObject.type);
                  };
                  reader.readAsDataURL(fileObject);
                } else {
                  addDocument(name, item.formattedSize);
                }
                showToast(
                  language === "en"
                    ? `Successfully uploaded: ${name}`
                    : `تم رفع الملف بنجاح: ${name}`,
                  "success"
                );
              }, 50);

              return {
                ...item,
                progress: 100,
                status: "success",
              };
            }

            return {
              ...item,
              progress: nextProgress,
            };
          }
          return item;
        });
      });
    }, 120);

    activeIntervalsRef.current[itemId] = interval;
  };

  // Streaming and logs
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [rawStreamedText, setRawStreamedText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  // Active Quiz running states
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [selfRecallGrades, setSelfRecallGrades] = useState<Record<number, number>>({}); // for active recall scoring
  const [submitted, setSubmitted] = useState(false);
  const [showDetailedReview, setShowDetailedReview] = useState(false);

  // Timer states
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(true);

  // Tactile ordering list state
  const [activeOrder, setActiveOrder] = useState<string[]>([]);
  // Visual dropdown matching state
  const [matchingPairs, setMatchingPairs] = useState<Record<string, string>>({});

  const activeQuiz = quizzes.find((q) => q.id === activeQuizId);
  const currentQuestion = activeQuiz?.questions?.[currentQuestionIndex];
  const selectedDoc = documents.find((d) => d.id === selectedDocId);

  // Filter completed, processed documents
  const processedDocs = documents.filter((d) => d.processingStatus === "completed" && d.extractedText);

  // Set default document if available
  useEffect(() => {
    if (processedDocs.length > 0 && !selectedDocId) {
      setSelectedDocId(processedDocs[0].id);
    }
  }, [processedDocs, selectedDocId]);

  // Load question options state if Ordering type
  useEffect(() => {
    if (activeQuiz && Array.isArray(activeQuiz.questions) && activeQuiz.questions[currentQuestionIndex]) {
      const q = activeQuiz.questions[currentQuestionIndex];
      if (q && q.questionType === "ordering" && Array.isArray(q.options)) {
        // Shuffle options slightly if not already answered
        if (!selectedAnswers[currentQuestionIndex]) {
          setActiveOrder([...q.options]);
        } else {
          setActiveOrder(String(selectedAnswers[currentQuestionIndex] || "").split(", "));
        }
      } else if (q && q.questionType === "matching" && Array.isArray(q.options)) {
        // Initialize matching dropdowns
        const half = Math.floor(q.options.length / 2);
        const lhs = q.options.slice(0, half);
        const initial: Record<string, string> = {};
        lhs.forEach((l) => {
          initial[l] = "";
        });
        if (selectedAnswers[currentQuestionIndex]) {
          const pairs = String(selectedAnswers[currentQuestionIndex] || "").split(", ");
          pairs.forEach((p) => {
            const [l, r] = p.split(" - ");
            if (l && r) initial[l] = r;
          });
        }
        setMatchingPairs(initial);
      }
    }
  }, [currentQuestionIndex, activeQuizId, activeQuiz]);

  // Timer runner
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeQuizId && !submitted && timerActive) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeQuizId, submitted, timerActive]);

  // Cancel generator stream
  const handleCancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
      setGenerationLogs((prev) => [...prev, "❌ Generation cancelled by user."]);
      setErrorMessage(language === "en" ? "Generation cancelled." : "تم إلغاء توليد الاختبار.");
    }
  };

  // Generate Stream Handler
  const handleGenerateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocId) {
      setErrorMessage(language === "en" ? "Please select a processed document first." : "يرجى تحديد مستند معالج أولاً.");
      return;
    }

    const sourceDoc = processedDocs.find((d) => d.id === selectedDocId);
    if (!sourceDoc || !sourceDoc.extractedText) {
      setErrorMessage(language === "en" ? "Selected document contains no text." : "المستند المحدد لا يحتوي على نص.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");
    setRawStreamedText("");
    setGenerationLogs(["🌐 Connecting to Gemini AI Engine...", "🔍 Accessing processed document sections..."]);

    const finalCount = count === "custom" ? customCount : Number(count);

    // Create abort controller for cancel feature
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const signal = controller.signal;

    try {
      setGenerationLogs((prev) => [...prev, `🧠 Designing ${finalCount} adaptive questions...`, "⚡ Streaming response..."]);

      const response = await fetch("/api/generate-assessment-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceDoc.extractedText,
          difficulty,
          questionType,
          count: finalCount,
          mode: assessmentMode,
          customPrompt,
          selectedSections,
          language: language === "ar" ? "arabic" : "english"
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error(language === "en" ? "AI Engine returned an error." : "أرجع محرك الذكاء الاصطناعي خطأ.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) throw new Error("Stream reader unavailable.");

      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") {
              // Handled after loop
            } else {
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) {
                  throw new Error(parsed.error);
                }
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setRawStreamedText(accumulatedText);
                  
                  // Generate visual incremental log updates to simulate thinking progress
                  if (accumulatedText.length % 150 === 0) {
                    setGenerationLogs((prev) => {
                      const updated = [...prev];
                      if (updated.length > 8) updated.shift();
                      return [...updated, `✍️ Formulating question items... (${Math.min(100, Math.floor(accumulatedText.length / 30))}% drafted)`];
                    });
                  }
                }
              } catch (e: any) {
                // Buffer line might be incomplete, skip parse safely
              }
            }
          }
        }
      }

      setGenerationLogs((prev) => [...prev, "✅ Streaming completed. Compiling diagnostics...", "💾 Saving assessment to your library..."]);

      // Complete parsing
      let cleanedJSON = accumulatedText.trim();
      if (cleanedJSON.startsWith("```")) {
        cleanedJSON = cleanedJSON.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "").trim();
      }

      let assessmentData: any;
      try {
        assessmentData = JSON.parse(cleanedJSON);
      } catch (parseErr) {
        const startIdx = cleanedJSON.indexOf("{");
        const endIdx = cleanedJSON.lastIndexOf("}");
        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
          try {
            assessmentData = JSON.parse(cleanedJSON.slice(startIdx, endIdx + 1));
          } catch (innerErr) {
            throw new Error(language === "en" 
              ? "Malformed AI response. The JSON structure could not be parsed." 
              : "أرجع الذكاء الاصطناعي استجابة غير صالحة. فشل تحليل هيكل JSON.");
          }
        } else {
          throw new Error(language === "en" 
            ? "Failed to parse AI response. No JSON object found." 
            : "فشل تحليل استجابة الذكاء الاصطناعي. لم يتم العثور على كائن JSON.");
        }
      }

      if (!assessmentData || !assessmentData.questions) {
        throw new Error(language === "en" ? "Empty quiz questions received from AI." : "تم استلام أسئلة فارغة من الذكاء الاصطناعي.");
      }

      const sanitizedQuestions = sanitizeQuizQuestions(assessmentData.questions);
      if (sanitizedQuestions.length === 0) {
        throw new Error(language === "en" ? "Could not extract any valid questions from the AI response." : "تعذر استخراج أي أسئلة صالحة من استجابة الذكاء الاصطناعي.");
      }

      // Save assessment in central store
      const saved = saveQuiz(
        assessmentData.title || `${sourceDoc.name} - Study Assessment`,
        sourceDoc.extractedText || "",
        sanitizedQuestions,
        sourceDoc.id,
        questionType,
        assessmentMode,
        difficulty,
        {
          weakTopics: Array.isArray(assessmentData.weakTopics) ? assessmentData.weakTopics : [],
          strongTopics: Array.isArray(assessmentData.strongTopics) ? assessmentData.strongTopics : [],
          studyRecommendations: Array.isArray(assessmentData.studyRecommendations) ? assessmentData.studyRecommendations : [],
          suggestedNextAction: typeof assessmentData.suggestedNextAction === "string" ? assessmentData.suggestedNextAction : ""
        }
      );

      // Open quiz immediately
      setActiveQuizId(saved.id);
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setSelfRecallGrades({});
      setSubmitted(false);
      setTimer(0);
      setTimerActive(true);
      setShowDetailedReview(false);

    } catch (err: any) {
      console.error(err);
      if (err.name === "AbortError") return;
      setErrorMessage(err.message || (language === "en" ? "Failed to compile assessment. Please retry." : "فشل تجميع التقييم. يرجى المحاولة مجدداً."));
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // Select Option Helper for MCQ/True-False
  const handleSelectOption = (option: string) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: option,
    }));
  };

  // Reorder list for sequence question type
  const handleOrderChange = (idx: number, direction: "up" | "down") => {
    if (submitted) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeOrder.length) return;

    const updated = [...activeOrder];
    const temp = updated[idx];
    updated[idx] = updated[targetIdx];
    updated[targetIdx] = temp;

    setActiveOrder(updated);
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: updated.join(", ")
    }));
  };

  // Handle dropdown selection for matching questions
  const handleMatchingSelect = (lhsKey: string, rhsVal: string) => {
    if (submitted) return;
    const updated = { ...matchingPairs, [lhsKey]: rhsVal };
    setMatchingPairs(updated);

    // Format answer as list of pairs "LHSKey - RHSVal, LHSKey2 - RHSVal2"
    const answerStr = Object.entries(updated)
      .filter(([_, v]) => v !== "")
      .map(([k, v]) => `${k} - ${v}`)
      .join(", ");
    
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: answerStr
    }));
  };

  // Active recall grade selection (Self-grading)
  const handleRecallGrade = (score: number) => {
    setSelfRecallGrades((prev) => ({
      ...prev,
      [currentQuestionIndex]: score
    }));
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: score === 1 ? "Fully Recalled" : score === 0.5 ? "Partially Recalled" : "Forgot"
    }));
  };

  // Submit active quiz
  const handleSubmitAssessment = () => {
    if (!activeQuiz) return;

    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    (activeQuiz.questions || []).forEach((q, idx) => {
      const userAns = selectedAnswers[idx];
      if (!userAns || String(userAns).trim() === "") {
        skipped++;
      } else if (q.questionType === "active-recall") {
        const score = selfRecallGrades[idx] || 0;
        correct += score;
        if (score === 0) wrong++;
      } else {
        // Compare values safely
        const normalizedUser = String(userAns || "").trim().toLowerCase();
        const normalizedCorrect = String(q.correctAnswer || "").trim().toLowerCase();
        if (normalizedUser === normalizedCorrect) {
          correct++;
        } else {
          wrong++;
        }
      }
    });

    const total = (activeQuiz.questions || []).length || 1;
    const percentage = Math.round((correct / total) * 100);

    // Grade letters
    const grade = percentage >= 90 ? "A" : percentage >= 80 ? "B" : percentage >= 70 ? "C" : percentage >= 60 ? "D" : "F";
    const estimatedMastery = `${percentage}% - ${percentage >= 80 ? (language === "en" ? "Proficient Expert" : "خبير متمكن") : percentage >= 60 ? (language === "en" ? "Intermediate Practitioner" : "ممارس متوسط") : (language === "en" ? "Novice Learner" : "متعلم مبتدئ")}`;

    // Update state in store
    updateQuizScore(activeQuiz.id, Math.floor(correct), total, {
      skipped,
      wrong,
      percentage,
      grade,
      estimatedMastery,
      timeSpent: timer
    });

    setSubmitted(true);
    setTimerActive(false);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remaining.toString().padStart(2, "0")}`;
  };

  // Quick Chat Actions integration
  const triggerChatAction = (actionType: "explain" | "similar" | "study", questionObj: QuizQuestion) => {
    let title = "";
    let prompt = "";

    if (actionType === "explain") {
      title = `Explain: ${questionObj.question.slice(0, 30)}...`;
      prompt = `I am reviewing my study assessment and need help understanding this question:
Question: "${questionObj.question}"
Question Type: ${questionObj.questionType}
Correct Answer: "${questionObj.correctAnswer}"
My Provided Answer: "${selectedAnswers[activeQuiz?.questions.indexOf(questionObj) ?? 0] || "None (Skipped)"}"
Provided Explanation: "${questionObj.explanation}"

Please break down the core mechanics of this concept step-by-step, explain why the correct answer is right, and provide some intuitive real-world analogies to help me master this subject.`;
    } else if (actionType === "similar") {
      title = `Practice: ${questionObj.question.slice(0, 30)}...`;
      prompt = `Based on this study question:
Question: "${questionObj.question}"
Core Topic: "${questionObj.tags?.join(", ") || "Subject"}"
Explanation: "${questionObj.explanation}"

Please generate a completely new, similarly formatted practice question (including multiple choice options if applicable, clear correct answer, and explanation) to help me test my active recall on this specific topic again.`;
    } else {
      title = `Study: ${questionObj.tags?.[0] || "Topic"}`;
      prompt = `I want to deeply study the topic of "${questionObj.tags?.[0] || "this question"}" which relates to:
Question: "${questionObj.question}"
Reference Quote: "${questionObj.sectionReference || "None"}"

Please provide a structured, high-yield academic syllabus tutorial on this topic. Explain the foundational definitions, key parameters, major structural processes, and typical traps I should look out for in exams.`;
    }

    // Create chat session and write first user prompt
    const session = createChatSession(title, prompt, activeQuiz?.documentId ? [activeQuiz.documentId] : []);
    navigateTo("chat");
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12" style={{ direction: language === "ar" ? "rtl" : "ltr" }}>
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
            <Award className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-black text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight">
              {language === "en" ? "AI Assessment Engine" : "محرك التقييم الذكي"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {language === "en"
                ? "Generate academic assessments from processed document text and test your cognitive retention"
                : "قم بتوليد تقييمات أكاديمية من نصوص المستندات المعالجة واختبر مستوى استيعابك المعرفي"}
            </p>
          </div>
        </div>

        {activeQuizId && (
          <button
            onClick={() => {
              setActiveQuizId(null);
              setTimer(0);
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800 transition-all shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 transform flip-x-rtl" />
            <span>{language === "en" ? "Exit Assessment" : "الخروج من التقييم"}</span>
          </button>
        )}
      </div>

      {activeQuizId && activeQuiz ? (
        /* ==================== ACTIVE EXAM EXPERIENCE VIEW ==================== */
        <div className="space-y-6 animate-fade-in">
          {/* Diagnostic Metrics bar */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/40 dark:border-indigo-900/30">
                {activeQuiz.assessmentMode || "Practice Mode"}
              </span>
              <span className="text-xs text-slate-450 dark:text-slate-500 font-mono">
                {activeQuiz.title}
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-650 dark:text-slate-350 bg-slate-100 dark:bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-200/30 dark:border-slate-700/30">
                <Clock className="w-4 h-4 text-indigo-500" />
                <span>{formatTime(timer)}</span>
              </div>
              <button
                onClick={() => setTimerActive(!timerActive)}
                disabled={submitted}
                className="text-[10px] font-bold text-slate-455 hover:text-indigo-650 dark:text-slate-500 dark:hover:text-indigo-400"
              >
                {timerActive ? (language === "en" ? "Pause" : "إيقاف مؤقت") : (language === "en" ? "Resume" : "استئناف")}
              </button>
            </div>
          </div>

          {!submitted ? (
            /* ==================== ACTIVE RUNNING QUIZ PANEL ==================== */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Question Screen Card */}
              <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/65 dark:border-slate-800/50 bg-white dark:bg-slate-900/90 shadow-xl shadow-indigo-950/[0.02] space-y-6">
                {/* Visual Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <span>
                      {language === "en"
                        ? `Question ${currentQuestionIndex + 1} of ${(activeQuiz.questions || []).length}`
                        : `السؤال ${currentQuestionIndex + 1} من ${(activeQuiz.questions || []).length}`}
                    </span>
                    <span>
                      {Math.round(((currentQuestionIndex + 1) / Math.max(1, (activeQuiz.questions || []).length)) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                      style={{ width: `${((currentQuestionIndex + 1) / Math.max(1, (activeQuiz.questions || []).length)) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Question Content */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-400 border border-slate-200/30">
                      {currentQuestion?.questionType || "mixed"}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-400 border border-slate-200/30">
                      {currentQuestion?.difficulty || "intermediate"}
                    </span>
                  </div>
                  <h3 className="font-display font-black text-slate-900 dark:text-white text-lg sm:text-xl leading-snug">
                    {currentQuestion?.question || ""}
                  </h3>
                </div>

                {/* Dynamic Question Render Panel */}
                <div className="pt-2">
                  {/* MULTIPLE CHOICE TYPE */}
                  {currentQuestion?.questionType === "multiple-choice" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.isArray(currentQuestion?.options) && currentQuestion.options.map((option) => {
                        const isSelected = selectedAnswers[currentQuestionIndex] === option;
                        return (
                          <button
                            key={option}
                            onClick={() => handleSelectOption(option)}
                            className={`p-4 rounded-2xl text-sm font-semibold border text-start transition-all duration-300 flex items-center justify-between gap-3 shadow-xs
                              ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                  : "border-slate-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-850 text-slate-800 dark:text-slate-200 cursor-pointer"
                              }`}
                          >
                            <span>{option}</span>
                            <div
                              className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center
                                ${isSelected ? "border-white bg-white/20" : "border-slate-350 dark:border-slate-600"}`}
                            >
                              {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* TRUE / FALSE TYPE */}
                  {currentQuestion?.questionType === "true-false" && (
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                      {Array.isArray(currentQuestion?.options) && currentQuestion.options.map((option) => {
                        const isSelected = selectedAnswers[currentQuestionIndex] === option;
                        return (
                          <button
                            key={option}
                            onClick={() => handleSelectOption(option)}
                            className={`p-5 rounded-2xl text-sm font-bold border text-center transition-all duration-300 flex flex-col items-center justify-center gap-2
                              ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/15"
                                  : "border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-800 dark:text-slate-200 cursor-pointer"
                              }`}
                          >
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* FILL IN THE BLANK TYPE */}
                  {currentQuestion?.questionType === "fill-blank" && (
                    <div className="space-y-3 max-w-lg">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 dark:text-slate-500">
                        {language === "en" ? "Type your answer" : "اكتب إجابتك"}
                      </label>
                      <input
                        type="text"
                        value={selectedAnswers[currentQuestionIndex] || ""}
                        onChange={(e) => handleSelectOption(e.target.value)}
                        placeholder={language === "en" ? "Enter missing word/phrase..." : "أدخل الكلمة/العبارة المفقودة..."}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-medium text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden shadow-xs"
                      />
                    </div>
                  )}

                  {/* SHORT & LONG ANSWER TYPES */}
                  {(currentQuestion?.questionType === "short-answer" ||
                    currentQuestion?.questionType === "long-answer") && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 dark:text-slate-500">
                        {language === "en" ? "Your Academic Response" : "إجابتك الأكاديمية"}
                      </label>
                      <textarea
                        rows={6}
                        value={selectedAnswers[currentQuestionIndex] || ""}
                        onChange={(e) => handleSelectOption(e.target.value)}
                        placeholder={
                          language === "en"
                            ? "Draft your detailed text response here based on the document source..."
                            : "اكتب إجابتك النصية المفصلة هنا بناءً على محتوى المستند..."
                        }
                        className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden shadow-xs"
                      />
                    </div>
                  )}

                  {/* MATCHING TYPE */}
                  {currentQuestion?.questionType === "matching" && (
                    <div className="space-y-4 max-w-xl">
                      <p className="text-xs text-slate-450 dark:text-slate-500 font-medium italic">
                        {language === "en"
                          ? "Select the matching option from the dropdown menu for each item on the left."
                          : "اختر الخيار المطابق من القائمة المنسدلة لكل عنصر على اليمين."}
                      </p>

                      <div className="space-y-3 bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850">
                        {Object.keys(matchingPairs).map((lhsKey) => {
                          const half = Array.isArray(currentQuestion?.options) ? Math.floor(currentQuestion.options.length / 2) : 0;
                          const rhsOptions = Array.isArray(currentQuestion?.options) ? currentQuestion.options.slice(half) : [];

                          return (
                            <div key={lhsKey} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-250/20 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                                {lhsKey}
                              </span>
                              <select
                                value={matchingPairs[lhsKey]}
                                onChange={(e) => handleMatchingSelect(lhsKey, e.target.value)}
                                className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-hidden sm:min-w-[200px]"
                              >
                                <option value="">-- {language === "en" ? "Select Match" : "اختر المطابق"} --</option>
                                {rhsOptions.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ORDERING SEQUENCE TYPE */}
                  {currentQuestion?.questionType === "ordering" && (
                    <div className="space-y-4 max-w-xl">
                      <p className="text-xs text-slate-450 dark:text-slate-500 font-medium italic">
                        {language === "en"
                          ? "Arrange the items below in the correct sequence using the Up and Down arrow buttons."
                          : "رتب العناصر أدناه بالتسلسل الصحيح باستخدام أزرار الأسهم للأعلى والأسفل."}
                      </p>

                      <div className="space-y-2 bg-slate-50/50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850">
                        {Array.isArray(activeOrder) && activeOrder.map((item, oIdx) => (
                          <div
                            key={item}
                            className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800/70 flex items-center justify-between gap-4 animate-fade-in"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-650 dark:text-indigo-400 font-mono text-xs flex items-center justify-center font-bold">
                                {oIdx + 1}
                              </div>
                              <span className="text-xs font-semibold text-slate-750 dark:text-slate-250">
                                {item}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOrderChange(oIdx, "up")}
                                disabled={oIdx === 0}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-20 text-slate-600 dark:text-slate-400 transition-all"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOrderChange(oIdx, "down")}
                                disabled={oIdx === activeOrder.length - 1}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-20 text-slate-600 dark:text-slate-400 transition-all"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ACTIVE RECALL TYPE */}
                  {currentQuestion?.questionType === "active-recall" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 dark:text-slate-500 block">
                          {language === "en" ? "Write down everything you can recall:" : "اكتب كل ما يمكنك تذكره:"}
                        </label>
                        <textarea
                          rows={4}
                          value={selectedAnswers[currentQuestionIndex] || ""}
                          onChange={(e) => handleSelectOption(e.target.value)}
                          placeholder={language === "en" ? "Brain dump details here..." : "اكتب تفاصيل استرجاعك المعرفي هنا..."}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden outline-hidden shadow-xs"
                        />
                      </div>

                      {/* Self Grading Panel */}
                      <div className="p-4 rounded-2xl bg-indigo-50/45 dark:bg-indigo-950/20 border border-indigo-200/20 space-y-3">
                        <p className="text-xs font-bold text-indigo-900 dark:text-indigo-250">
                          {language === "en" ? "Self-Evaluation Diagnostic" : "التشخيص الذاتي"}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {language === "en"
                            ? "Active recall requires honest self-grading. Read the question, recall the answer, write what you can, and select how well your brain recalled the details."
                            : "يتطلب التذكر النشط تقييماً ذاتياً صادقاً. اقرأ السؤال، وتذكر الإجابة، واكتب ما تذكره، ثم حدد مدى نجاح دماغك في استرجاع التفاصيل."}
                        </p>

                        <div className="flex flex-wrap gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleRecallGrade(0)}
                            className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1.5
                              ${
                                selfRecallGrades[currentQuestionIndex] === 0
                                  ? "bg-rose-500 border-rose-500 text-white shadow-xs"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 hover:bg-rose-500/10 text-rose-550"
                              }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{language === "en" ? "Forgot / Need Review" : "نسيت / أحتاج مراجعة"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRecallGrade(0.5)}
                            className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1.5
                              ${
                                selfRecallGrades[currentQuestionIndex] === 0.5
                                  ? "bg-amber-500 border-amber-500 text-white shadow-xs"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 hover:bg-amber-500/10 text-amber-550"
                              }`}
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>{language === "en" ? "Partially Recalled" : "تذكرت جزئياً"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRecallGrade(1)}
                            className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1.5
                              ${
                                selfRecallGrades[currentQuestionIndex] === 1
                                  ? "bg-emerald-500 border-emerald-500 text-white shadow-xs"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 hover:bg-emerald-500/10 text-emerald-550"
                              }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{language === "en" ? "Fully Recalled / Mastered" : "تذكرت بالكامل / متمكن"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Instant Feedback for Study/Practice Mode if answered */}
                {(activeQuiz.assessmentMode === "practice" || activeQuiz.assessmentMode === "study") &&
                  selectedAnswers[currentQuestionIndex] && (
                    <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 space-y-2 animate-fade-in">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                          {language === "en" ? "Correct Answer Model" : "نموذج الإجابة الصحيحة"}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800">
                        {currentQuestion?.correctAnswer || ""}
                      </p>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 block">
                          {t.explanation}
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans">
                          {currentQuestion?.explanation || ""}
                        </p>
                      </div>

                      {currentQuestion?.sectionReference && (
                        <div className="pt-1.5 border-t border-slate-200/25 dark:border-slate-800/50 flex items-center gap-1.5 text-[10px] font-mono text-slate-450">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          <span>
                            {language === "en" ? "Reference Source:" : "مرجع المصدر:"}{" "}
                            "{currentQuestion.sectionReference}"
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                {/* Pagination Controls */}
                <div className="flex items-center justify-between pt-5 border-t border-slate-150 dark:border-slate-800/60">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                      disabled={currentQuestionIndex === 0}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                    >
                      <ChevronLeft className="w-4 h-4 transform flip-x-rtl" />
                    </button>

                    <button
                      onClick={() => {
                        // Mark as empty and proceed to next safely
                        setSelectedAnswers((prev) => ({ ...prev, [currentQuestionIndex]: "" }));
                        if (currentQuestionIndex < (activeQuiz.questions || []).length - 1) {
                          setCurrentQuestionIndex((prev) => prev + 1);
                        }
                      }}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    >
                      {language === "en" ? "Skip Question" : "تجاوز السؤال"}
                    </button>
                  </div>

                  <div className="flex gap-2.5">
                    {currentQuestionIndex < (activeQuiz.questions || []).length - 1 ? (
                      <button
                        onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                        className="px-5 py-3 rounded-xl bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/10 flex items-center gap-1"
                      >
                        <span>{language === "en" ? "Next Question" : "السؤال التالي"}</span>
                        <ChevronRight className="w-4 h-4 transform flip-x-rtl" />
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmitAssessment}
                        className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all shadow-md shadow-emerald-600/10 flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>{language === "en" ? "Submit Assessment" : "تسليم التقييم بالكامل"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Side Dashboard Panel (Navigator & Statistics) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 space-y-5">
                  <h4 className="font-display font-bold text-slate-900 dark:text-white text-sm pb-2 border-b border-slate-150 dark:border-slate-800">
                    {language === "en" ? "Question Navigator" : "مستكشف الأسئلة"}
                  </h4>

                  <div className="grid grid-cols-5 gap-2.5">
                    {(activeQuiz.questions || []).map((_, idx) => {
                      const isCurrent = currentQuestionIndex === idx;
                      const hasAnswered = selectedAnswers[idx] !== undefined && selectedAnswers[idx] !== "";

                      let cellStyles = "border-slate-200/70 dark:border-slate-800 text-slate-550 dark:text-slate-450";
                      if (isCurrent) {
                        cellStyles = "bg-indigo-650 text-white border-indigo-650 shadow-xs ring-2 ring-indigo-500/25";
                      } else if (hasAnswered) {
                        cellStyles = "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 border-emerald-250/30 dark:border-emerald-900/30";
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => setCurrentQuestionIndex(idx)}
                          className={`w-10 h-10 rounded-xl text-xs font-mono font-bold border transition-all flex items-center justify-center ${cellStyles}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-200/40 dark:border-slate-800/60 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {language === "en" ? "Legend" : "المصطلحات"}
                    </p>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-md bg-indigo-650" />
                        <span className="text-slate-650 dark:text-slate-350">{language === "en" ? "Current Active" : "النشط حالياً"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-md bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-350/20" />
                        <span className="text-slate-650 dark:text-slate-350">{language === "en" ? "Completed / Answered" : "مكتمل / مجاب"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-md border border-slate-200 dark:border-slate-800" />
                        <span className="text-slate-650 dark:text-slate-350">{language === "en" ? "Unanswered / Skipped" : "غير مجاب / متجاوز"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ==================== SUBMITTED ASSESSMENT RESULTS VIEW ==================== */
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Score Bento Card */}
                <div className="lg:col-span-4 glass-panel p-6 rounded-3xl border border-slate-200/60 dark:border-slate-850 bg-white dark:bg-slate-900 text-center flex flex-col justify-between space-y-6 shadow-md">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-black tracking-widest text-indigo-500">
                      {language === "en" ? "Active Recall Score" : "نقاط التذكر النشط"}
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                      {language === "en" ? "Diagnostic Output" : "مخرجات التشخيص الأكاديمي"}
                    </h3>
                  </div>

                  {/* Circular visual percentage metrics */}
                  <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="68"
                        className="stroke-slate-100 dark:stroke-slate-800"
                        strokeWidth="10"
                        fill="transparent"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r="68"
                        className="stroke-emerald-500"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 68}
                        strokeDashoffset={2 * Math.PI * 68 * (1 - (activeQuiz.score?.percentage || 0) / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-extrabold text-slate-850 dark:text-white">
                        {activeQuiz.score?.percentage}%
                      </span>
                      <span className="text-xs uppercase font-extrabold text-slate-400">
                        {language === "en" ? "Grade" : "تقدير"} {activeQuiz.score?.grade}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-xs font-bold text-slate-650">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 uppercase">{language === "en" ? "Correct" : "صحيح"}</p>
                      <p className="text-sm text-emerald-600">{activeQuiz.score?.correct}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 uppercase">{language === "en" ? "Wrong" : "خطأ"}</p>
                      <p className="text-sm text-rose-500">{activeQuiz.score?.wrong}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 uppercase">{language === "en" ? "Skipped" : "متجاوز"}</p>
                      <p className="text-sm text-slate-500">{activeQuiz.score?.skipped}</p>
                    </div>
                  </div>
                </div>

                {/* Analytical Insights Bento Card */}
                <div className="lg:col-span-8 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/60 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-md flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <Brain className="w-5 h-5 text-indigo-550" />
                      <h4 className="font-display font-black text-sm text-slate-850 dark:text-white">
                        {language === "en" ? "Cognitive Analysis & Feedback" : "التحليل الإدراكي والملاحظات"}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-100/40 dark:bg-emerald-950/20 px-2 py-0.5 rounded">
                          {language === "en" ? "Core Strong Areas" : "مجالات القوة الأساسية"}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activeQuiz.strongTopics && activeQuiz.strongTopics.length > 0 ? (
                            activeQuiz.strongTopics.map((topic) => (
                              <span key={topic} className="px-2.5 py-1 rounded-lg text-xs bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-250/20 text-emerald-700 dark:text-emerald-400 font-medium">
                                {topic}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">{language === "en" ? "No data compiled." : "لا توجد بيانات."}</span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-500 bg-rose-100/40 dark:bg-rose-950/20 px-2 py-0.5 rounded">
                          {language === "en" ? "Under-recalled Weak Topics" : "مواضيع الضعف المعرفي"}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activeQuiz.weakTopics && activeQuiz.weakTopics.length > 0 ? (
                            activeQuiz.weakTopics.map((topic) => (
                              <span key={topic} className="px-2.5 py-1 rounded-lg text-xs bg-rose-50 dark:bg-rose-950/25 border border-rose-250/20 text-rose-700 dark:text-rose-450 font-medium">
                                {topic}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">{language === "en" ? "No topics flag." : "لا توجد علامات ضعف."}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {language === "en" ? "Study Recommendations" : "توصيات دراسية مخصصة"}
                      </p>
                      <ul className="space-y-1 text-xs text-slate-650 dark:text-slate-350 list-disc list-inside">
                        {activeQuiz.studyRecommendations && activeQuiz.studyRecommendations.length > 0 ? (
                          activeQuiz.studyRecommendations.map((rec) => (
                            <li key={rec} className="leading-relaxed">{rec}</li>
                          ))
                        ) : (
                          <li>{language === "en" ? "Continue reviewing high yield syllabus notes regularly." : "استمر في مراجعة الملاحظات الدراسية عالية الإنتاجية بانتظام."}</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 pb-1">
                    <button
                      onClick={() => activeQuiz.questions?.[0] && triggerChatAction("study", activeQuiz.questions[0])}
                      className="px-5 py-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/40 text-indigo-650 dark:text-indigo-400 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{language === "en" ? "Discuss Weak Topics in Chat" : "ناقش مواضيع الضعف في المحادثة"}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedAnswers({});
                        setSelfRecallGrades({});
                        setSubmitted(false);
                        setTimer(0);
                        setTimerActive(true);
                      }}
                      className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{language === "en" ? "Retake Assessment" : "إعادة المحاولة مجدداً"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable detailed answers review list */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-550" />
                    <h4 className="font-display font-black text-sm text-slate-850 dark:text-white">
                      {language === "en" ? "Review Detailed Question Items" : "مراجعة بنود الأسئلة بالتفصيل"}
                    </h4>
                  </div>
                  <button
                    onClick={() => setShowDetailedReview(!showDetailedReview)}
                    className="px-3.5 py-1.5 rounded-xl text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-indigo-600 dark:text-indigo-400 font-bold transition-all"
                  >
                    {showDetailedReview ? (language === "en" ? "Hide List" : "إخفاء القائمة") : (language === "en" ? "Show List" : "عرض القائمة")}
                  </button>
                </div>

                {showDetailedReview && (
                  <div className="space-y-6 max-h-[35rem] overflow-y-auto pr-1">
                    {(activeQuiz.questions || []).map((q, idx) => {
                      const userAns = selectedAnswers[idx] || "None";
                      const isMCQ = q.questionType === "multiple-choice" || q.questionType === "true-false";
                      const isCorrect = isMCQ
                        ? String(userAns || "").trim().toLowerCase() === String(q.correctAnswer || "").trim().toLowerCase()
                        : q.questionType === "active-recall"
                        ? (selfRecallGrades[idx] || 0) >= 0.5
                        : String(userAns || "").trim().toLowerCase() === String(q.correctAnswer || "").trim().toLowerCase();

                      return (
                        <div
                          key={idx}
                          className="p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-850 space-y-4 animate-fade-in"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <span className="text-[9px] font-mono font-bold text-slate-400">
                                QUESTION {idx + 1} • {q.questionType?.toUpperCase()}
                              </span>
                              <p className="font-bold text-slate-900 dark:text-white text-sm">
                                {q.question}
                              </p>
                            </div>

                            <div className="shrink-0">
                              {isCorrect ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100/40 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-450 border border-emerald-200/20">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{language === "en" ? "Pass" : "نجاح"}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-100/40 dark:bg-rose-950/30 text-rose-700 dark:text-rose-450 border border-rose-200/20">
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{language === "en" ? "Review" : "مراجعة"}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium border-t border-b border-slate-150/40 dark:border-slate-800/50 py-3">
                            <div className="space-y-1.5">
                              <p className="text-[10px] uppercase text-slate-450 tracking-wider">
                                {language === "en" ? "Your Input" : "إدخالك"}
                              </p>
                              <p className="text-slate-800 dark:text-slate-200 p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/30">
                                {userAns}
                              </p>
                            </div>
                            <div className="space-y-1.5">
                              <p className="text-[10px] uppercase text-indigo-500 tracking-wider">
                                {language === "en" ? "Correct Response" : "الإجابة الصحيحة"}
                              </p>
                              <p className="text-slate-800 dark:text-slate-200 p-2 bg-indigo-50/10 dark:bg-indigo-950/10 rounded-lg border border-indigo-250/10">
                                {q.correctAnswer}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-xs">
                            <p className="text-[10px] uppercase text-indigo-500 tracking-wider font-extrabold">
                              {t.explanation}
                            </p>
                            <p className="text-slate-650 dark:text-slate-350 leading-relaxed font-sans">
                              {q.explanation}
                            </p>
                          </div>

                          {q.sectionReference && (
                            <p className="text-[10px] font-mono text-slate-450 italic flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{language === "en" ? "Reference source:" : "المصدر المرجعي:"} "{q.sectionReference}"</span>
                            </p>
                          )}

                          {/* Quick Action Chat Shortcuts */}
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/25 dark:border-slate-800/40">
                            <button
                              onClick={() => triggerChatAction("explain", q)}
                              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{language === "en" ? "Explain Question" : "اشرح هذا السؤال"}</span>
                            </button>

                            <button
                              onClick={() => triggerChatAction("similar", q)}
                              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all flex items-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                              <span>{language === "en" ? "Similar Question" : "سؤال مشابه"}</span>
                            </button>

                            <button
                              onClick={() => triggerChatAction("study", q)}
                              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all flex items-center gap-1"
                            >
                              <Brain className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{language === "en" ? "Study This Topic" : "ادرس هذا الموضوع"}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== CONFIGURATION & LAUNCHER PANEL ==================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main config panel */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl space-y-6">
              <SharedUploadZone
                language={language}
                documents={documents}
                addDocument={addDocument}
                deleteDocument={deleteDocument}
                selectedDocId={selectedDocId}
                setSelectedDocId={(docId) => {
                  setSelectedDocId(docId);
                  setSelectedSections([]);
                }}
              />

              {/* Optional Section Selection */}
              {selectedDoc && selectedDoc.sections && selectedDoc.sections.length > 0 && (
                <div className="space-y-2 animate-fade-in">
                  <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
                    {language === "en" ? "3. Select Specific Focus Sections (Optional)" : "3. حدد أقسام تركيز معينة (اختياري)"}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[12rem] overflow-y-auto pr-1">
                    {selectedDoc.sections.map((sect) => {
                      const isChecked = selectedSections.includes(sect.heading || sect.id);
                      return (
                        <button
                          key={sect.id}
                          type="button"
                          onClick={() => {
                            const key = sect.heading || sect.id;
                            if (isChecked) {
                              setSelectedSections((prev) => prev.filter((k) => k !== key));
                            } else {
                              setSelectedSections((prev) => [...prev, key]);
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-start transition-all duration-200 flex items-center gap-3 text-xs font-medium truncate
                            ${
                              isChecked
                                ? "bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300"
                                : "border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-650 dark:text-slate-400 hover:bg-slate-50"
                            }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${isChecked ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300"}`}>
                            {isChecked && <Check className="w-3 h-3" />}
                          </div>
                          <span className="truncate">{sect.heading || `Section ${sect.order + 1}`}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Assessment configuration form */}
              <form onSubmit={handleGenerateAssessment} className="space-y-6">
                {/* Difficulty Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
                    {language === "en" ? "Difficulty Level" : "مستوى الصعوبة"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["beginner", "intermediate", "advanced", "mixed"].map((level) => {
                      const isSelected = difficulty === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setDifficulty(level as any)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200
                            ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-50"
                            }`}
                        >
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Type Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
                    {language === "en" ? "Question Format" : "صيغة الأسئلة"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: "multiple-choice", label: language === "en" ? "MCQ" : "أخبار من متعدد" },
                      { key: "true-false", label: language === "en" ? "True / False" : "صح / خطأ" },
                      { key: "mixed", label: language === "en" ? "Mixed" : "مختلط" }
                    ].map((typeObj) => {
                      const isSelected = questionType === typeObj.key;
                      return (
                        <button
                          key={typeObj.key}
                          type="button"
                          onClick={() => setQuestionType(typeObj.key)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-200
                            ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:bg-slate-50"
                            }`}
                        >
                          {typeObj.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Count Selector (5,10,15,20,30) */}
                <div className="space-y-3">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
                    {language === "en" ? "Question Count" : "عدد الأسئلة المطلوبة"}
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {[5, 10, 15, 20, 30, "custom"].map((num) => {
                      const isSelected = count === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setCount(num)}
                          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all border
                            ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-50"
                            }`}
                        >
                          {num === "custom" ? (language === "en" ? "Custom" : "مخصص") : num}
                        </button>
                      );
                    })}
                  </div>

                  {count === "custom" && (
                    <div className="pt-2 animate-fade-in max-w-xs space-y-1.5">
                      <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">
                        {language === "en" ? "Enter Custom Count (Max 50)" : "أدخل عدداً مخصصاً (الحد الأقصى 50)"}
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={50}
                        value={customCount}
                        onChange={(e) => setCustomCount(Math.min(50, Math.max(2, Number(e.target.value))))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-850 dark:text-white text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Prompt Builder Area */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
                    {language === "en" ? "AI Prompt Builder & Constraints (Optional)" : "موجّه الذكاء الاصطناعي والقيود (اختياري)"}
                  </label>
                  <textarea
                    rows={3}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder={
                      language === "en"
                        ? "Add custom style constraints (e.g., 'Focus heavily on molecular biology, write in French, make multiple choice options highly subtle...')"
                        : "أضف قيوداً مخصصة (مثال: 'ركز بشدة على علم الأحياء الجزيئي، واجعل الخيارات صعبة ومتقاربة...')"
                    }
                    className="w-full px-4 py-3 rounded-2xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden outline-hidden shadow-xs"
                  />
                </div>

                {errorMessage && (
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={processedDocs.length === 0 || !selectedDocId}
                  className={`w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm transition-all shadow-md flex items-center justify-center gap-2
                    ${
                      processedDocs.length === 0 || !selectedDocId
                        ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none"
                        : "bg-indigo-650 hover:bg-indigo-600 text-white shadow-indigo-650/15"
                    }`}
                >
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <span>{language === "en" ? "Generate Quiz" : "توليد التقييم التشخيصي"}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar (Streaming Terminal Console and Saved Quizzes list) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Real-time Streaming Terminal Console when generating */}
            {isGenerating && (
              <div className="glass-panel p-5 rounded-3xl border border-indigo-250/20 bg-slate-950 text-slate-350 font-mono text-xs space-y-4 shadow-lg animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="font-bold text-white text-[11px] uppercase tracking-wider">AI Studio Streaming Console</span>
                  </div>
                  <button
                    onClick={handleCancelGeneration}
                    className="px-2 py-1 rounded bg-rose-950/40 text-rose-400 hover:bg-rose-900/50 text-[10px] font-bold border border-rose-900/40 transition-colors"
                  >
                    Cancel Generation
                  </button>
                </div>

                <div className="space-y-2 max-h-[14rem] overflow-y-auto pr-1">
                  {generationLogs.map((log, lIdx) => (
                    <p key={lIdx} className="leading-relaxed animate-fade-in text-[11px]">
                      {log}
                    </p>
                  ))}
                  {rawStreamedText && (
                    <div className="p-2.5 bg-slate-900/60 rounded border border-slate-800/80 text-[10px] text-slate-500 truncate max-w-full">
                      <p className="font-bold text-slate-450 uppercase text-[9px] mb-1">Incoming Stream Buffer:</p>
                      <code>{rawStreamedText.slice(-100)}</code>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
                  <div className="w-3.5 h-3.5 border border-slate-500 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Gemini LLM pipeline streaming. Keep this screen active.</span>
                </div>
              </div>
            )}

            {/* Saved Assessment library */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl space-y-4">
              <h3 className="font-display font-black text-slate-900 dark:text-white text-md border-b border-slate-100 dark:border-slate-800 pb-3">
                {language === "en" ? "Assessment Library" : "مكتبة التقييمات المحفوظة"}
              </h3>

              {quizzes.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Award className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-[240px] mx-auto font-medium">
                    {language === "en"
                      ? "Empty state. No active recall diagnostic assessments created yet."
                      : "المكتبة فارغة. لم يتم إنشاء أي اختبارات تشخيصية للتذكر النشط بعد."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[25rem] overflow-y-auto pr-1">
                  {quizzes.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-2xl bg-white/40 dark:bg-slate-950/30 border border-slate-200/50 dark:border-slate-850 hover:border-indigo-500/50 dark:hover:border-indigo-900/50 flex items-center justify-between gap-4 group transition-all cursor-pointer"
                      onClick={() => {
                        setActiveQuizId(q.id);
                        setCurrentQuestionIndex(0);
                        setSelectedAnswers({});
                        setSelfRecallGrades({});
                        setSubmitted(q.score !== undefined);
                        setTimer(q.timeSpent || 0);
                        setTimerActive(false);
                        setShowDetailedReview(false);
                      }}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">
                          {q.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {q.questions.length} {language === "en" ? "questions" : "أسئلة"}
                          </span>
                          {q.score && (
                            <span className="text-[9px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 px-2 py-0.5 rounded border border-emerald-500/10">
                              {q.score.correct}/{q.score.total} • {q.score.percentage}%
                            </span>
                          )}
                          {q.difficulty && (
                            <span className="text-[9px] uppercase font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.2 rounded">
                              {q.difficulty}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteQuiz(q.id);
                        }}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-500 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all opacity-0 group-hover:opacity-100"
                        title={t.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuizzesView;
