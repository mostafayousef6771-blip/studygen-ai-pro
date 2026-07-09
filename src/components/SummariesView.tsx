import React, { useState, useRef, useEffect, useMemo } from "react";
import { analyticsStore } from "../services/analyticsStore";
import {
  FileText,
  Sparkles,
  Trash2,
  ArrowLeft,
  ChevronRight,
  Copy,
  Check,
  Download,
  Printer,
  MessageSquare,
  AlertCircle,
  X,
  RefreshCw,
  CheckCircle,
  Languages,
  BookOpen,
  Info,
  Clock,
  BookMarked
} from "lucide-react";
import { SummaryItem, DocumentItem, Language, Translations } from "../types";
import { SharedUploadZone } from "./shared/SharedUploadZone";

interface SummariesViewProps {
  summaries: SummaryItem[];
  saveSummary: (
    title: string,
    sourceText: string,
    summaryText: string,
    length: "short" | "medium" | "detailed" | "long",
    summaryType: string,
    language: string,
    documentId?: string,
    promptVersion?: string
  ) => SummaryItem;
  deleteSummary: (id: string) => void;
  language: Language;
  t: Translations;
  documents: DocumentItem[];
  createChatSession: (title: string) => any;
  addChatMessage: (sessionId: string, role: "user" | "assistant", content: string) => string;
  navigateTo: (view: any) => void;
  addDocument: (name: string, formattedSize: string, content?: string, fileType?: string) => void;
  deleteDocument: (id: string) => void;
}

const SUMMARY_TYPES = [
  {
    id: "executive",
    label_en: "Executive Summary",
    label_ar: "ملخص تنفيذي",
    desc_en: "A concise outline highlighting primary findings, objectives, and conclusions.",
    desc_ar: "مخطط موجز يسلط الضوء على النتائج والأهداف والاستنتاجات الرئيسية.",
  },
  {
    id: "chapter",
    label_en: "Chapter Summary",
    label_ar: "ملخص الفصول",
    desc_en: "Breakdown of major segments or chapters sequentially.",
    desc_ar: "تفصيل لأهم الأجزاء أو الفصول بالتتابع التاريخي أو الدراسي.",
  },
  {
    id: "bullet",
    label_en: "Bullet Summary",
    label_ar: "ملخص نقاط",
    desc_en: "High-yield, direct bullet points and key educational lists.",
    desc_ar: "نقاط مباشرة عالية الفائدة وقوائم تعليمية أساسية لتسهيل المراجعة.",
  },
  {
    id: "detailed",
    label_en: "Detailed Study Notes",
    label_ar: "ملاحظات دراسية مفصلة",
    desc_en: "Comprehensive structured study guide with headings and in-depth concepts.",
    desc_ar: "دليل دراسي شامل ومنظم يحتوي على عناوين تفصيلية وتفسير عميق.",
  },
  {
    id: "concepts",
    label_en: "Key Concepts",
    label_ar: "المفاهيم الأساسية",
    desc_en: "Glossary format explaining crucial terms, core ideas, and theories.",
    desc_ar: "تنسيق مسرد يشرح المصطلحات الهامة والأفكار والنظريات الأساسية.",
  },
  {
    id: "revision",
    label_en: "Exam Revision Notes",
    label_ar: "ملخصات مراجعة الامتحان",
    desc_en: "Active recall triggers, formulas, cheat-sheet guides, and quiz cues.",
    desc_ar: "ملاحظات للاسترجاع النشط، الصيغ، والملخصات السريعة لليلة الامتحان.",
  },
];

export function SummariesView({
  summaries,
  saveSummary,
  deleteSummary,
  language,
  t,
  documents,
  createChatSession,
  addChatMessage,
  navigateTo,
  addDocument,
  deleteDocument,
}: SummariesViewProps) {
  // Creator form configuration states
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [summaryType, setSummaryType] = useState<string>("detailed");
  const [length, setLength] = useState<"short" | "medium" | "detailed" | "long">("medium");
  const [tone, setTone] = useState<"academic" | "simple" | "technical">("academic");
  const [summaryLang, setSummaryLang] = useState<"same" | "english" | "arabic">("same");

  // Streaming & Generation states
  const [isGenerating, setIsGenerating] = useState(false);
  const [thinkingState, setThinkingState] = useState<string>("");
  const [streamedText, setStreamedText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCompletionAnim, setShowCompletionAnim] = useState(false);

  // Active detailed view
  const [selectedSummaryId, setSelectedSummaryId] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const contentEndRef = useRef<HTMLDivElement | null>(null);

  // Filter completed documents
  const processedDocuments = useMemo(() => {
    return documents.filter(doc => doc.processingStatus === "completed" && doc.extractedText);
  }, [documents]);

  // If a document is pre-selected, auto-choose the first one
  useEffect(() => {
    if (processedDocuments.length > 0 && !selectedDocId) {
      setSelectedDocId(processedDocuments[0].id);
    }
  }, [processedDocuments, selectedDocId]);

  // Track summary opens in analytics
  useEffect(() => {
    if (selectedSummaryId) {
      analyticsStore.addToSet("summariesRead", selectedSummaryId);
    }
  }, [selectedSummaryId]);

  // Cyclical thinking states simulator
  useEffect(() => {
    if (!isGenerating) return;

    const thinkingPhrases_en = [
      "Analyzing document semantic structure...",
      "Extracting critical facts and sections...",
      "Synthesizing logical key concepts...",
      "Drafting premium study overview with Markdown headings...",
      "Translating to requested language criteria...",
      "Injecting exam revision hints...",
    ];

    const thinkingPhrases_ar = [
      "جاري تحليل البنية اللغوية والدلالية للمستند...",
      "جاري استخراج الأقسام والحقائق الأكثر أهمية...",
      "جاري صياغة ملخص تعليمي عالي الجودة...",
      "جاري ترتيب الملاحظات وتنسيق العناوين...",
      "جاري الترجمة للغة المطلوبة بدقة...",
      "جاري إدراج تلميحات مراجعة الامتحانات الفعالة...",
    ];

    const phrases = language === "ar" ? thinkingPhrases_ar : thinkingPhrases_en;
    let idx = 0;
    setThinkingState(phrases[0]);

    const interval = setInterval(() => {
      idx = (idx + 1) % phrases.length;
      setThinkingState(phrases[idx]);
    }, 4500);

    return () => clearInterval(interval);
  }, [isGenerating, language]);

  // Auto scroll to bottom while streaming
  useEffect(() => {
    if (isGenerating && contentEndRef.current) {
      contentEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamedText, isGenerating]);

  // Active loaded summary helper
  const activeSummary = useMemo(() => {
    return summaries.find((s) => s.id === selectedSummaryId);
  }, [summaries, selectedSummaryId]);

  // Computed properties for selected active summary
  const summaryDetails = useMemo(() => {
    if (!activeSummary) return null;
    const wordCount = activeSummary.summaryText.split(/\s+/).filter(Boolean).length;
    const readingTime = Math.max(1, Math.round(wordCount / 220)); // average 220 words per minute
    const docName = documents.find(d => d.id === activeSummary.documentId)?.name || "External Upload";
    return { wordCount, readingTime, docName };
  }, [activeSummary, documents]);

  // Start generation handler
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = processedDocuments.find(d => d.id === selectedDocId);
    if (!doc || !doc.extractedText) {
      setErrorMessage(
        language === "en"
          ? "Please select a valid processed document to summarize."
          : "يرجى تحديد مستند صالح تمت معالجته لتلخيصه."
      );
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");
    setStreamedText("");
    setShowCompletionAnim(false);

    // Setup abort controller
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await fetch("/api/generate-summary-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortController.signal,
        body: JSON.stringify({
          text: doc.extractedText,
          summaryType,
          length,
          tone,
          language: summaryLang,
        }),
      });

      if (!response.ok) {
        throw new Error(
          language === "en" 
            ? "Server failed to initiate summary generation stream." 
            : "فشل الخادم في بدء بث توليد الملخص."
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error(
          language === "en" 
            ? "Readable stream is unavailable." 
            : "مجرى القراءة غير متوفر."
        );
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") {
              continue;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.text) {
                accumulatedText += parsed.text;
                setStreamedText(accumulatedText);
              }
            } catch (err: any) {
              if (err.message) {
                throw err;
              }
            }
          }
        }
      }

      // Check if text is empty or meaningless
      if (!accumulatedText.trim()) {
        throw new Error(
          language === "en"
            ? "Received an empty summary from the AI. Check if the input document is empty."
            : "تم استلام ملخص فارغ من الذكاء الاصطناعي. تحقق مما إذا كان المستند المدخل فارغاً."
        );
      }

      // Complete generation successfully!
      const finalTitle = `${doc.name} (${
        SUMMARY_TYPES.find(t => t.id === summaryType)?.[language === "en" ? "label_en" : "label_ar"] || "Summary"
      })`;

      const saved = saveSummary(
        finalTitle,
        doc.extractedText,
        accumulatedText,
        length,
        summaryType,
        summaryLang,
        doc.id,
        "v1.0-stream"
      );

      setShowCompletionAnim(true);
      setTimeout(() => {
        setShowCompletionAnim(false);
        setSelectedSummaryId(saved.id);
        setIsGenerating(false);
      }, 2000);

    } catch (err: any) {
      if (err.name === "AbortError" || abortController.signal.aborted) {
        setErrorMessage(
          language === "en"
            ? "Generation cancelled by user."
            : "تم إلغاء عملية التوليد بواسطة المستخدم."
        );
      } else {
        console.error("Stream reader error:", err);
        setErrorMessage(err.message || t.errorOccurred);
      }
      setIsGenerating(false);
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Cancel running stream
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // Clipboard copy
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Download raw markdown file
  const handleDownloadMD = (summary: SummaryItem) => {
    const blob = new Blob([summary.summaryText], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${summary.title.replace(/\s+/g, "_")}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Direct print option specifically for printable card layout
  const handlePrintPDF = () => {
    window.print();
  };

  // Open Saved Summary in Chat Context
  const handleOpenInChat = (summary: SummaryItem) => {
    const sessionTitle = language === "en" 
      ? `Study: ${summary.title}` 
      : `دراسة: ${summary.title}`;
    
    const session = createChatSession(sessionTitle);
    
    // Add custom helper context message
    addChatMessage(
      session.id, 
      "user", 
      language === "en"
        ? `Let's deep dive and study from this summary: "${summary.title}". Please act as my expert academic teacher.`
        : `دعنا نتعمق في دراسة هذا الملخص: "${summary.title}". يرجى التصرف كأستاذ أكاديمي خبير ومساعد لي.`
    );

    addChatMessage(
      session.id,
      "assistant",
      language === "en"
        ? `I have preloaded the complete AI-generated "${summary.summaryType}" summary of **${summary.title}** as our study context!\n\nHere is the material we will discuss:\n\n---\n\n${summary.summaryText}\n\n---\n\nHow would you like to proceed? I can test you with custom questions, explain challenging formulas chapter-by-chapter, or outline a learning plan based on this content.`
        : `لقد قمت بتحميل ملخص الذكاء الاصطناعي الكامل "${summary.summaryType}" لـ **${summary.title}** كمرجع لدراستنا!\n\nإليك المادة العلمية التي سنناقشها:\n\n---\n\n${summary.summaryText}\n\n---\n\nكيف تود أن نبدأ؟ يمكنني اختبارك بأسئلة مخصصة، أو شرح الفصول الصعبة، أو وضع خطة مراجعة شاملة بناءً على هذا المحتوى.`
    );

    navigateTo("chat");
  };

  // Regenerate with exact same options
  const handleRegenerate = () => {
    if (!activeSummary) return;
    const docId = activeSummary.documentId || (processedDocuments.length > 0 ? processedDocuments[0].id : "");
    if (!docId) return;

    setSelectedDocId(docId);
    setSummaryType(activeSummary.summaryType);
    setLength(activeSummary.length);
    setSummaryLang(activeSummary.language as any);
    setSelectedSummaryId(null);

    // Slight delay to trigger form submit
    setTimeout(() => {
      const formEl = document.getElementById("summary-creator-form") as HTMLFormElement;
      if (formEl) formEl.requestSubmit();
    }, 100);
  };

  // Helper labels translations
  const labels = {
    docSelector: language === "en" ? "Select Source Document" : "اختر المستند المصدر",
    summaryType: language === "en" ? "Summary Layout Type" : "نوع تخطيط الملخص",
    configOptions: language === "en" ? "Summary Style Preferences" : "تفضيلات نمط الملخص",
    lengthLabel: language === "en" ? "Summary Target Length" : "طول الملخص المطلوب",
    toneLabel: language === "en" ? "AI Style & Tone" : "الأسلوب والنبرة الصوتية",
    langLabel: language === "en" ? "Output Translation Language" : "لغة الترجمة الناتجة",
    generateBtn: language === "en" ? "Stream Smart Summary" : "بدء بث الملخص الذكي",
    cancelling: language === "en" ? "Abort Stream" : "إلغاء عملية البث",
    savedNotes: language === "en" ? "Saved Revision Library" : "مكتبة المراجعة المحفوظة",
    noDocsAlert: language === "en" 
      ? "No Processed Documents Found."
      : "لم يتم العثور على مستندات معالجة.",
    noDocsAlertDesc: language === "en"
      ? "Upload your textbook chapters, PDFs, or research material in the Upload Center first. Once the Document Pipeline parses the content, it will appear here for full academic summaries."
      : "ارفع فصول كتابك الدراسي أو ملفات PDF في مركز الرفع أولاً. بمجرد معالجة المستند، سيظهر هنا لتوليد ملخصات أكاديمية كاملة.",
    activeThinking: language === "en" ? "Study Engine Thinking..." : "محرك الدراسة يفكر الآن...",
    completionMsg: language === "en" ? "Summary Saved successfully!" : "تم حفظ الملخص بنجاح!",
    wordCount: language === "en" ? "Word Count" : "عدد الكلمات",
    readTime: language === "en" ? "Estimated Reading" : "الوقت المتوقع للقراءة",
    language: language === "en" ? "Summary Language" : "لغة الملخص",
    sourceDoc: language === "en" ? "Source Reference" : "المستند المرجعي",
    openChat: language === "en" ? "Study in Chat Assistant" : "الدراسة في مساعد الدردشة",
    markdown: language === "en" ? "Download Markdown (.md)" : "تحميل ملف ماركداون (.md)",
    pdf: language === "en" ? "Export & Print PDF" : "تصدير وطباعة PDF",
    regenerate: language === "en" ? "Regenerate Summary" : "إعادة توليد الملخص",
    delete: language === "en" ? "Delete Summary" : "حذف الملخص",
    back: language === "en" ? "Back to Library" : "العودة للمكتبة",
    minutes: language === "en" ? "min" : "دقائق",
    words: language === "en" ? "words" : "كلمة",
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {/* Dynamic PDF/Print view hidden helper */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-section-area, #print-section-area * {
            visibility: visible;
          }
          #print-section-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header Row */}
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
            <FileText className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg md:text-xl">
              {t.summaries}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === "en" 
                ? "Condense detailed syllabus chapters, PDFs, or articles into structured summaries" 
                : "اختصر فصول المناهج المفصلة، ملفات PDF، أو المقالات إلى ملخصات منظمة ومراجعة"}
            </p>
          </div>
        </div>
      </div>

      {/* Active Detailed Premium Reading Interface */}
      {activeSummary && summaryDetails ? (
        <div id="print-section-area" className="glass-panel p-6 sm:p-8 rounded-2xl space-y-6 animate-fade-in">
          {/* Back button */}
          <button
            onClick={() => setSelectedSummaryId(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors no-print"
          >
            <ArrowLeft className="w-4 h-4 transform flip-x-rtl" />
            <span>{labels.back}</span>
          </button>

          {/* Title Header Block */}
          <div className="flex flex-col md:flex-row md:items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-5 gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  {SUMMARY_TYPES.find(t => t.id === activeSummary.summaryType)?.[language === "en" ? "label_en" : "label_ar"] || activeSummary.summaryType}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {activeSummary.length.toUpperCase()}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {new Date(activeSummary.createdAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <h3 className="font-display font-black text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight">
                {activeSummary.title}
              </h3>
            </div>

            {/* Quick Actions (Duplicate Action Toolbar placed inline) */}
            <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
              <button
                onClick={() => handleCopy(activeSummary.id, activeSummary.summaryText)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-400 transition-all flex items-center gap-1.5 text-xs font-semibold"
                title={language === "en" ? "Copy to Clipboard" : "نسخ إلى الحافظة"}
              >
                {copiedId === activeSummary.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-500">{language === "en" ? "Copied" : "تم النسخ"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{language === "en" ? "Copy text" : "نسخ النص"}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleOpenInChat(activeSummary)}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{labels.openChat}</span>
              </button>
            </div>
          </div>

          {/* Metadata Grid panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <FileText className="w-3 h-3 text-amber-500" />
                <span>{labels.sourceDoc}</span>
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate" title={summaryDetails.docName}>
                {summaryDetails.docName}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3 text-blue-500" />
                <span>{labels.readTime}</span>
              </p>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {summaryDetails.readingTime} {labels.minutes}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <BookOpen className="w-3 h-3 text-emerald-500" />
                <span>{labels.wordCount}</span>
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {summaryDetails.wordCount} {labels.words}
              </p>
            </div>

            <div className="space-y-0.5">
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <Languages className="w-3 h-3 text-violet-500" />
                <span>{labels.language}</span>
              </p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                {activeSummary.language === "same" ? (language === "en" ? "Document native" : "لغة المستند الأصلية") : activeSummary.language}
              </p>
            </div>
          </div>

          {/* Split Screen Layout: Summary Viewer & Side panel of original source */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* The generated summary reading content */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-500">
                  {language === "en" ? "AI Generated Notes" : "الملاحظات المولدة بالذكاء الاصطناعي"}
                </h4>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                  <span>PROMPT V: {activeSummary.promptVersion || "1.0"}</span>
                </div>
              </div>

              {/* Scrollable, highly structured, beautiful reading canvas */}
              <div 
                className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-950/60 border border-slate-100 dark:border-slate-850 shadow-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed font-sans select-text max-h-[42rem] overflow-y-auto custom-scrollbar"
                dir={activeSummary.language === "arabic" || (activeSummary.language === "same" && language === "ar") ? "rtl" : "ltr"}
              >
                {activeSummary.summaryText}
              </div>
            </div>

            {/* Original source study notes reference panel */}
            <div className="lg:col-span-4 space-y-4 no-print">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                {language === "en" ? "Original Source Context" : "النص المصدر الأصلي"}
              </h4>
              <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 max-h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed custom-scrollbar">
                {activeSummary.sourceText}
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>
                  {language === "en"
                    ? "This summary is cached locally to prevent duplicate tokens consumption and keep your dashboard widgets fast."
                    : "هذا الملخص محفوظ محلياً لتجنب استهلاك الرموز الإضافية وضمان سرعة تحميل البيانات."}
                </span>
              </div>
            </div>
          </div>

          {/* Sticky Action Toolbar (Always accessible at bottom of detailed view) */}
          <div className="border-t border-slate-150 dark:border-slate-800 pt-5 mt-6 flex flex-wrap items-center justify-between gap-4 no-print bg-white/10 dark:bg-slate-950/10 backdrop-blur-md p-3.5 rounded-xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleDownloadMD(activeSummary)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{labels.markdown}</span>
              </button>

              <button
                onClick={handlePrintPDF}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{labels.pdf}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRegenerate}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs text-slate-800 dark:text-white font-bold flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{labels.regenerate}</span>
              </button>

              <button
                onClick={() => {
                  deleteSummary(activeSummary.id);
                  setSelectedSummaryId(null);
                }}
                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all"
                title={labels.delete}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      ) : (
        /* Regular View: Creator Panel & Library List split screen */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 no-print">
          
          {/* Form Creator Panel Side */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md">
              
              <SharedUploadZone
                language={language}
                documents={documents}
                addDocument={addDocument}
                deleteDocument={deleteDocument}
                selectedDocId={selectedDocId}
                setSelectedDocId={setSelectedDocId}
              />

              <form id="summary-creator-form" onSubmit={handleGenerate} className="space-y-5 pt-4 border-t border-slate-150/40 dark:border-slate-800">

                  {/* Select Summary Type layout */}
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-550 dark:text-slate-450 block">
                      {labels.summaryType}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto p-1 border border-slate-100 dark:border-slate-800/60 rounded-xl bg-slate-50/40 dark:bg-slate-950/20 custom-scrollbar">
                      {SUMMARY_TYPES.map((type) => {
                        const isSelected = summaryType === type.id;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setSummaryType(type.id)}
                            disabled={isGenerating}
                            className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-20 group
                              ${
                                isSelected
                                  ? "bg-indigo-600/10 border-indigo-600 dark:border-indigo-500 text-slate-800 dark:text-white"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                              }`}
                          >
                            <span className={`text-xs font-black ${isSelected ? "text-indigo-600 dark:text-indigo-400" : "text-slate-800 dark:text-slate-350"}`}>
                              {language === "en" ? type.label_en : type.label_ar}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-tight">
                              {language === "en" ? type.desc_en : type.desc_ar}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Configure layout options (segmented grids) */}
                  <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-150 dark:border-slate-800 pb-2">
                      <span>{labels.configOptions}</span>
                    </h4>

                    {/* 1. Length Option */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                        {labels.lengthLabel}
                      </span>
                      <div className="grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                        {([
                          { id: "short", label_en: "Short", label_ar: "موجز" },
                          { id: "medium", label_en: "Medium", label_ar: "متوسط" },
                          { id: "detailed", label_en: "Detailed", label_ar: "مفصل" },
                          { id: "long", label_en: "Comprehensive", label_ar: "شامل" }
                        ] as const).map((len) => (
                          <button
                            key={len.id}
                            type="button"
                            onClick={() => setLength(len.id as any)}
                            disabled={isGenerating}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all
                              ${
                                length === len.id
                                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs"
                                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              }`}
                          >
                            {language === "en" ? len.label_en : len.label_ar}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. Tone Option */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                        {labels.toneLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                        {([
                          { id: "academic", label_en: "Academic", label_ar: "أكاديمي" },
                          { id: "simple", label_en: "Simple", label_ar: "مبسط" },
                          { id: "technical", label_en: "Technical", label_ar: "تقني" }
                        ] as const).map((tNode) => (
                          <button
                            key={tNode.id}
                            type="button"
                            onClick={() => setTone(tNode.id as any)}
                            disabled={isGenerating}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all
                              ${
                                tone === tNode.id
                                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs"
                                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              }`}
                          >
                            {language === "en" ? tNode.label_en : tNode.label_ar}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3. Output Language */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                        {labels.langLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                        {([
                          { id: "same", label_en: "Native language", label_ar: "لغة المستند" },
                          { id: "english", label_en: "English", label_ar: "الإنجليزية" },
                          { id: "arabic", label_en: "Arabic", label_ar: "العربية" }
                        ] as const).map((langObj) => (
                          <button
                            key={langObj.id}
                            type="button"
                            onClick={() => setSummaryLang(langObj.id as any)}
                            disabled={isGenerating}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all
                              ${
                                summaryLang === langObj.id
                                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs"
                                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              }`}
                          >
                            {language === "en" ? langObj.label_en : langObj.label_ar}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Error Card panel */}
                  {errorMessage && (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2.5 animate-pulse">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold">{language === "en" ? "Generation Stopped" : "توقف توليد الملخص"}</p>
                        <p className="text-[11px] leading-relaxed">{errorMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Submit streaming trigger */}
                  <div className="space-y-3">
                    {isGenerating ? (
                      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-slate-950 border border-indigo-100 dark:border-indigo-900/40 space-y-3 animate-fade-in">
                        {showCompletionAnim ? (
                          <div className="py-2 flex flex-col items-center justify-center text-center space-y-2">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center scale-up-anim">
                              <CheckCircle className="w-6 h-6" />
                            </div>
                            <p className="text-xs font-bold text-slate-800 dark:text-white">{labels.completionMsg}</p>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin" />
                                <span className="text-xs font-black text-slate-800 dark:text-white">{labels.activeThinking}</span>
                              </div>
                              <button
                                type="button"
                                onClick={handleCancel}
                                className="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-950 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-[10px] font-extrabold"
                              >
                                {labels.cancelling}
                              </button>
                            </div>
                            
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal font-mono select-none">
                              {thinkingState}
                            </p>

                            {/* Live Text streaming content rendering */}
                            {streamedText && (
                              <div className="p-3.5 rounded-xl bg-slate-100/60 dark:bg-slate-900/40 max-h-40 overflow-y-auto text-[11px] text-slate-700 dark:text-slate-350 font-sans leading-relaxed whitespace-pre-wrap select-text custom-scrollbar">
                                {streamedText}
                                <div ref={contentEndRef} />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={isGenerating}
                        className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-450 text-white font-black text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                        <span>{labels.generateBtn}</span>
                      </button>
                    )}
                  </div>

                </form>

            </div>
          </div>

          {/* List Sidebar Library Library Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-250/50 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md">
              <h3 className="font-display font-black text-slate-800 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
                <span>{labels.savedNotes}</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {summaries.length}
                </span>
              </h3>

              {summaries.length === 0 ? (
                <div className="py-16 text-center">
                  <BookMarked className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                    {language === "en"
                      ? "Empty state. No active summaries in your revision library. Choose a processed document to condense academic files instantly."
                      : "المكتبة فارغة. لم يتم حفظ أي ملخصات بعد. حدد فصلاً دراسياً على اليسار لاختصاره في ثوانٍ."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1 custom-scrollbar animate-fade-in">
                  {summaries.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500/50 flex items-center justify-between gap-4 group transition-all"
                    >
                      <div
                        className="min-w-0 flex-1 cursor-pointer"
                        onClick={() => setSelectedSummaryId(s.id)}
                      >
                        <p className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {s.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[9px] uppercase font-black px-1.5 py-0.5 rounded-sm bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            {SUMMARY_TYPES.find(t => t.id === s.summaryType)?.[language === "en" ? "label_en" : "label_ar"] || s.summaryType}
                          </span>
                          <span className="text-[9px] text-slate-450 dark:text-slate-500 font-bold font-mono">
                            {s.length.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {new Date(s.createdAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US")}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteSummary(s.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all opacity-0 group-hover:opacity-100 shrink-0"
                        title={labels.delete}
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

export default SummariesView;
