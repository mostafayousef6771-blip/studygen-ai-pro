import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  BookOpen,
  Sparkles,
  Cpu,
  Layers,
  Settings,
  HelpCircle,
  Send,
  Trash2,
  Copy,
  Check,
  Download,
  Printer,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Pin,
  Share2,
  MessageSquare,
  AlertCircle,
  X,
  RefreshCw,
  Play,
  CheckCircle,
  Bookmark,
  Compass,
  BookMarked,
  Award,
  Terminal,
  Languages,
  Book,
  FileText
} from "lucide-react";
import { ExplanationItem, DocumentItem, Language, Translations } from "../types";
import { SharedUploadZone } from "./shared/SharedUploadZone";

interface AiExplainViewProps {
  explanations: ExplanationItem[];
  saveExplanation: (
    title: string,
    targetSection: string,
    generatedText: string,
    difficulty: "beginner" | "intermediate" | "advanced",
    explanationMode: string,
    language: string,
    documentId?: string,
    conversationId?: string,
    promptVersion?: string
  ) => ExplanationItem;
  deleteExplanation: (id: string) => void;
  language: Language;
  t: Translations;
  documents: DocumentItem[];
  createChatSession: (title: string) => any;
  addChatMessage: (sessionId: string, role: "user" | "assistant", content: string) => string;
  navigateTo: (view: any) => void;
  addDocument: (name: string, formattedSize: string, content?: string, fileType?: string) => void;
  deleteDocument: (id: string) => void;
}

const EXPLANATION_MODES = [
  {
    id: "standard",
    label_en: "Standard Explanation",
    label_ar: "شرح قياسي",
    desc_en: "Balanced educational overview of the target concept.",
    desc_ar: "نظرة عامة تعليمية متوازنة وشاملة للمفهوم المحدد.",
    icon: Compass,
    color: "indigo"
  },
  {
    id: "beginner",
    label_en: "Beginner Friendly",
    label_ar: "مبسط للمبتدئين",
    desc_en: "Clear, simple terms with zero jargon or prior knowledge needed.",
    desc_ar: "شرح بمصطلحات واضحة وبسيطة دون الحاجة لخبرة مسبقة.",
    icon: HelpCircle,
    color: "green"
  },
  {
    id: "technical",
    label_en: "Technical Explanation",
    label_ar: "تفسير تقني عميق",
    desc_en: "Mechanics, architectures, precise terminology, or system concepts.",
    desc_ar: "يركز على التفاصيل الميكانيكية، البرمجية، أو الهندسية بدقة.",
    icon: Cpu,
    color: "blue"
  },
  {
    id: "academic",
    label_en: "Academic Rigorous",
    label_ar: "منهج أكاديمي رصين",
    desc_en: "Scholarly, formal vocabulary, theorizing context, and analysis.",
    desc_ar: "صياغة منهجية رسمية ومناسبة للأبحاث والمراجعات الدراسية.",
    icon: Book,
    color: "amber"
  },
  {
    id: "step-by-step",
    label_en: "Step-by-Step",
    label_ar: "خطوة بخطوة",
    desc_en: "Sequenced process guide breaking concepts down chronologically.",
    desc_ar: "مرتب في خطوات متسلسلة لتبسيط تدفق المعلومات والعمليات.",
    icon: Layers,
    color: "emerald"
  },
  {
    id: "example",
    label_en: "Example Based",
    label_ar: "مدعوم بالأمثلة العملية",
    desc_en: "Centered around concrete, high-utility, real-world case studies.",
    desc_ar: "توضيح الأفكار وتطبيقها من خلال دراسات حالة وسيناريوهات واقعية.",
    icon: Award,
    color: "violet"
  },
  {
    id: "analogy",
    label_en: "Analogy Based",
    label_ar: "شرح بالتشبيه والقياس",
    desc_en: "Relatable, creative metaphors mapping abstract details to daily life.",
    desc_ar: "استخدام تشبيهات يومية ذكية لتقريب المفاهيم المعقدة والذهنية.",
    icon: RefreshCw,
    color: "rose"
  },
  {
    id: "visual",
    label_en: "Visual Description",
    label_ar: "تخطيط بصري وصفي",
    desc_en: "ASCII diagrams, descriptive flowcharts, and spatial layouts.",
    desc_ar: "عروض ووصف بصري تخطيطي لسهولة رسم الهيكل في الذهن.",
    icon: Terminal,
    color: "cyan"
  },
  {
    id: "formula",
    label_en: "Formula Breakdown",
    label_ar: "تحليل الصيغ والرياضيات",
    desc_en: "Identify equations, variables, constants, and clear calculations.",
    desc_ar: "تفكيك وشرح المعادلات، المتغيرات، والعلاقات الرياضية بالتفصيل.",
    icon: Settings,
    color: "teal"
  },
  {
    id: "interview",
    label_en: "Interview Preparation",
    label_ar: "الاستعداد للمقابلات",
    desc_en: "Active-recall cues, exam questions, high-scoring answers, and traps.",
    desc_ar: "توقع أسئلة الامتحانات والمقابلات، مع الأجوبة النموذجية والمطبات.",
    icon: Sparkles,
    color: "pink"
  }
];

export function AiExplainView({
  explanations,
  saveExplanation,
  deleteExplanation,
  language,
  t,
  documents,
  createChatSession,
  addChatMessage,
  navigateTo,
  addDocument,
  deleteDocument,
}: AiExplainViewProps) {
  // Configuration States
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [explanationMode, setExplanationMode] = useState<string>("standard");
  const [length, setLength] = useState<"brief" | "standard" | "detailed">("standard");
  const [explanationLang, setExplanationLang] = useState<"same" | "english" | "arabic">("same");

  // Selection Targeting States
  const [customQuestion, setCustomQuestion] = useState<string>("");
  const [selectedTargetText, setSelectedTargetText] = useState<string>("");
  const [selectedTargetScope, setSelectedTargetScope] = useState<string>("entire"); // "entire", "section", "paragraph", "sentence", "manual", "custom-selection"
  
  // Navigation & Library list
  const [selectedExplanationId, setSelectedExplanationId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("studygen_pinned_explanations");
    return saved ? JSON.parse(saved) : [];
  });

  // Streaming State managers
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [thinkingPhrase, setThinkingPhrase] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCompletionAnim, setShowCompletionAnim] = useState(false);

  // Chat conversation for Interactive Learning follow-ups
  const [interactiveChatMessages, setInteractiveChatMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [followUpInputValue, setFollowUpInputValue] = useState("");

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Active Loaded Selected Document
  const activeDocument = useMemo(() => {
    return documents.find(d => d.id === selectedDocId);
  }, [documents, selectedDocId]);

  // Computed processed documents
  const processedDocs = useMemo(() => {
    return documents.filter(d => d.processingStatus === "completed" && d.extractedText);
  }, [documents]);

  // Set default preloaded document
  useEffect(() => {
    if (processedDocs.length > 0 && !selectedDocId) {
      setSelectedDocId(processedDocs[0].id);
    }
  }, [processedDocs, selectedDocId]);

  // Pin / Unpin explanations helper
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedIds(prev => {
      const next = prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id];
      localStorage.setItem("studygen_pinned_explanations", JSON.stringify(next));
      return next;
    });
  };

  // Cyclical Educational Tutor thinking phase simulator
  useEffect(() => {
    if (!isGenerating) return;

    const enPhrases = [
      "Consulting pedagogical knowledge graphs...",
      "Mapping document semantic hierarchies...",
      "Drafting conceptual analogies for high-yield retention...",
      "Preparing active-recall cues and warnings...",
      "Structuring markdown formatting, tables, and tips...",
      "Validating factual accuracy against processed context..."
    ];

    const arPhrases = [
      "جاري استدعاء البنية الدلالية للمفاهيم الأكاديمية...",
      "جاري فحص العلاقات والروابط بين الأفكار المطروحة...",
      "جاري صياغة قياسات وتشبيهات لتبسيط المادة...",
      "جاري ترتيب تلميحات تذكر نشطة وتحذيرات...",
      "جاري تنسيق الملاحظات وإدراج جداول المقارنة...",
      "جاري التحقق من دقة المعلومات ومطابقتها للمستند المصدر..."
    ];

    const phrases = language === "ar" ? arPhrases : enPhrases;
    let idx = 0;
    setThinkingPhrase(phrases[0]);

    const interval = setInterval(() => {
      idx = (idx + 1) % phrases.length;
      setThinkingPhrase(phrases[idx]);
    }, 4000);

    return () => clearInterval(interval);
  }, [isGenerating, language]);

  // Scroll to bottom during stream
  useEffect(() => {
    if (isGenerating && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamedText, isGenerating]);

  // Active loaded explanation helper
  const activeExplanation = useMemo(() => {
    return explanations.find(e => e.id === selectedExplanationId);
  }, [explanations, selectedExplanationId]);

  // Parse custom follow-up suggestions from AI streamed text
  // format: [SUGGESTIONS] Sug 1 | Sug 2 | Sug 3 | Sug 4 [/SUGGESTIONS]
  const parsedSuggestionsAndMarkdown = (text: string) => {
    const regex = /\[SUGGESTIONS\]([\s\S]*?)\[\/SUGGESTIONS\]/i;
    const match = text.match(regex);
    let suggestions: string[] = [];
    let cleanMarkdown = text;

    if (match) {
      suggestions = match[1]
        .split("|")
        .map(s => s.trim())
        .filter(Boolean);
      cleanMarkdown = text.replace(regex, "").trim();
    }

    return { suggestions, cleanMarkdown };
  };

  // Split selected text of document helper if user clicks specific paragraph/sentence
  const docParagraphs = useMemo(() => {
    if (!activeDocument || !activeDocument.extractedText) return [];
    return activeDocument.extractedText
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 5);
  }, [activeDocument]);

  const docSentences = useMemo(() => {
    if (!activeDocument || !activeDocument.extractedText) return [];
    // simple sentence parser
    return activeDocument.extractedText
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 10);
  }, [activeDocument]);

  // Highlight Text Handler on document text canvas
  const handleTextSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 5) {
      setSelectedTargetText(sel.toString().trim());
      setSelectedTargetScope("custom-selection");
    }
  };

  // Start Generation stream
  const handleExplain = async (e?: React.FormEvent, forcePrompt?: string, forceHistory?: typeof interactiveChatMessages) => {
    if (e) e.preventDefault();

    const parentDoc = activeDocument;
    const isManual = selectedTargetScope === "manual";
    
    if (!isManual && (!parentDoc || !parentDoc.extractedText)) {
      setErrorMessage(
        language === "en"
          ? "Please select a valid processed document to begin teaching."
          : "يرجى تحديد مستند صالح معالج مسبقاً لبدء التدريس."
      );
      return;
    }

    // Determine what target chunk to explain
    let target = "";
    if (selectedTargetScope === "entire") {
      target = parentDoc?.extractedText?.slice(0, 3000) || ""; // first 3000 chars as reference
    } else if (selectedTargetScope === "custom-selection" || selectedTargetScope === "sentence" || selectedTargetScope === "paragraph") {
      target = selectedTargetText || docParagraphs[0] || "";
    } else if (isManual) {
      target = customQuestion || "General academic query";
    }

    if (!target.trim() && !forcePrompt) {
      setErrorMessage(
        language === "en"
          ? "Target text segment or manual question is empty. Please select context."
          : "المقطع المستهدف أو السؤال المكتوب فارغ. يرجى تحديد سياق للشرح."
      );
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");
    setStreamedText("");
    setShowCompletionAnim(false);

    // If it's a completely new explanation session, clear interactive chat
    if (!forceHistory) {
      setInteractiveChatMessages([]);
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const historyToSend = forceHistory || [];
      const userInquiry = forcePrompt || (isManual ? customQuestion : "");

      const response = await fetch("/api/generate-explanation-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortController.signal,
        body: JSON.stringify({
          text: parentDoc?.extractedText || "",
          targetSection: isManual ? "" : target,
          difficulty,
          explanationMode,
          length,
          language: explanationLang,
          chatHistory: historyToSend,
          userQuestion: userInquiry
        }),
      });

      if (!response.ok) {
        throw new Error("Server failed to respond to the explanation stream request.");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Readable stream is unavailable.");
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
              if (err.message) throw err;
            }
          }
        }
      }

      if (!accumulatedText.trim()) {
        throw new Error("Received empty response from academic tutor.");
      }

      // Successful completion!
      const currentModeLabel = EXPLANATION_MODES.find(m => m.id === explanationMode)?.[language === "en" ? "label_en" : "label_ar"] || "Explanation";
      const docName = parentDoc ? parentDoc.name : "Academic Query";
      const finalTitle = `${docName} (${currentModeLabel})`;

      if (!forceHistory) {
        // Create saved item
        const saved = saveExplanation(
          finalTitle,
          isManual ? customQuestion : target,
          accumulatedText,
          difficulty,
          explanationMode,
          explanationLang === "same" ? parentDoc?.fileType || "Document language" : explanationLang,
          parentDoc?.id,
          undefined, // auto conversation id
          "v1.0-explain"
        );

        setShowCompletionAnim(true);
        setTimeout(() => {
          setShowCompletionAnim(false);
          setSelectedExplanationId(saved.id);
          setIsGenerating(false);
        }, 1500);
      } else {
        // Interactive conversation update
        setInteractiveChatMessages(prev => [
          ...prev,
          { role: "assistant", content: accumulatedText }
        ]);
        setIsGenerating(false);
      }

    } catch (err: any) {
      if (err.name === "AbortError" || abortController.signal.aborted) {
        setErrorMessage(language === "en" ? "Explanation stream aborted." : "تم إلغاء عملية توليد الشرح.");
      } else {
        console.error("Explanation Error:", err);
        setErrorMessage(err.message || t.errorOccurred);
      }
      setIsGenerating(false);
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Cancel generation
  const handleCancelStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // interactive follow-up question submittal
  const handleFollowUpSubmit = (e: React.FormEvent, prebuiltQuestion?: string) => {
    if (e) e.preventDefault();
    const query = prebuiltQuestion || followUpInputValue;
    if (!query.trim()) return;

    const baseExplanationText = activeExplanation ? activeExplanation.generatedText : streamedText;
    const docText = activeDocument?.extractedText || "";

    const cleanBaseText = parsedSuggestionsAndMarkdown(baseExplanationText).cleanMarkdown;

    // construct interactive chat context history
    const conversation = [...interactiveChatMessages];
    if (conversation.length === 0) {
      // seed original turn
      conversation.push({ role: "user", content: `Explain target segment: ${activeExplanation ? activeExplanation.targetSection : "Selection"}` });
      conversation.push({ role: "assistant", content: cleanBaseText });
    }

    const nextHistory = [...conversation, { role: "user" as const, content: query }];
    setInteractiveChatMessages(nextHistory);
    setFollowUpInputValue("");

    // Trigger API call passing the history
    handleExplain(undefined, query, nextHistory);
  };

  // Copy to clipboard helper
  const handleCopyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export Markdown File
  const handleExportMarkdownFile = (item: ExplanationItem) => {
    const { cleanMarkdown } = parsedSuggestionsAndMarkdown(item.generatedText);
    const content = `# ${item.title}\n\n**Mode:** ${item.explanationMode} | **Difficulty:** ${item.difficulty}\n\n---\n\n## Target Segment\n> ${item.targetSection}\n\n---\n\n## Explanation\n${cleanMarkdown}`;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Explanation_${item.id}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Open Saved Explanation Context in main chat Assistant
  const handleOpenInsideMainChat = (item: ExplanationItem) => {
    const sessionTitle = language === "en" ? `Explain: ${item.title}` : `شرح: ${item.title}`;
    const session = createChatSession(sessionTitle);
    
    const { cleanMarkdown } = parsedSuggestionsAndMarkdown(item.generatedText);

    addChatMessage(
      session.id,
      "user",
      language === "en"
        ? `I am studying "${item.title}". Please assist as my personalized tutor for this segment:\n"${item.targetSection}"`
        : `أدرس حالياً "${item.title}". يرجى مساعدتي كمعلم خصوصي ذكي في مراجعة هذا الجزء:\n"${item.targetSection}"`
    );

    addChatMessage(
      session.id,
      "assistant",
      language === "en"
        ? `I've preloaded the AI Tutor Explanation (${item.explanationMode}) to our current chat context!\n\nHere is the material:\n\n---\n\n${cleanMarkdown}\n\n---\n\nWhat other questions do you have about this concept? I can clarify formulas, simplify terms further, or run an active recall test.`
        : `لقد قمت بتحميل شرح المعلم الذكي (${item.explanationMode}) إلى سياق المحادثة المباشر!\n\nإليك المادة العلمية:\n\n---\n\n${cleanMarkdown}\n\n---\n\nما هي الأسئلة الأخرى التي تدور في ذهنك حول هذا المفهوم؟ يمكنني توضيح الصيغ الحسابية، تبسيط العبارات، أو اختبارك سريعاً.`
    );

    navigateTo("chat");
  };

  // Simple custom Markdown visual elements parser to render nice HTML
  const customRenderMarkdown = (rawText: string) => {
    const { cleanMarkdown } = parsedSuggestionsAndMarkdown(rawText);
    const lines = cleanMarkdown.split("\n");
    let inList = false;
    let listItems: React.ReactNode[] = [];
    let inTable = false;
    let tableRows: string[][] = [];

    const elements: React.ReactNode[] = [];

    // Helper to flush list items
    const flushList = (key: number) => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${key}`} className="list-disc pl-5 my-3 space-y-1.5 text-slate-700 dark:text-slate-300">
            {listItems}
          </ul>
        );
        listItems = [];
        inList = false;
      }
    };

    // Helper to flush table items
    const flushTable = (key: number) => {
      if (tableRows.length > 0) {
        // filter table separator lines e.g. |---|
        const cleanRows = tableRows.filter(r => !r.every(cell => cell.trim().startsWith("-") || cell.trim() === ""));
        if (cleanRows.length > 0) {
          const headers = cleanRows[0];
          const bodyRows = cleanRows.slice(1);
          elements.push(
            <div key={`table-wrapper-${key}`} className="my-4 overflow-x-auto rounded-xl border border-slate-200/60 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900 font-bold text-slate-700 dark:text-slate-200">
                  <tr>
                    {headers.map((cell, idx) => (
                      <th key={`th-${idx}`} className="px-4 py-3 text-left rtl:text-right font-black uppercase tracking-wider">
                        {cell.trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 bg-white dark:bg-slate-950/40">
                  {bodyRows.map((row, rowIdx) => (
                    <tr key={`tr-${rowIdx}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors odd:bg-slate-50/20 dark:odd:bg-slate-900/10">
                      {row.map((cell, idx) => (
                        <td key={`td-${idx}`} className="px-4 py-2.5 text-slate-650 dark:text-slate-300 whitespace-nowrap">
                          {cell.trim()}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        tableRows = [];
        inTable = false;
      }
    };

    lines.forEach((line, lineIdx) => {
      const trimmed = line.trim();

      // Table Row Handler e.g. | col 1 | col 2 |
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        flushList(lineIdx);
        inTable = true;
        const cells = trimmed.split("|").slice(1, -1);
        tableRows.push(cells);
        return;
      } else if (inTable) {
        flushTable(lineIdx);
      }

      // Headings Handler
      if (trimmed.startsWith("### ")) {
        flushList(lineIdx);
        elements.push(
          <h4 key={`h3-${lineIdx}`} className="font-display font-black text-slate-900 dark:text-white text-sm md:text-base tracking-tight mt-5 mb-2 flex items-center gap-1.5 border-l-2 border-indigo-500 pl-2.5 rtl:border-l-0 rtl:border-r-2 rtl:pr-2.5">
            {trimmed.slice(4)}
          </h4>
        );
        return;
      } else if (trimmed.startsWith("## ")) {
        flushList(lineIdx);
        elements.push(
          <h3 key={`h2-${lineIdx}`} className="font-display font-black text-slate-900 dark:text-white text-base md:text-lg tracking-tight mt-6 mb-3 border-b border-slate-100 dark:border-slate-850 pb-1.5">
            {trimmed.slice(3)}
          </h3>
        );
        return;
      } else if (trimmed.startsWith("# ")) {
        flushList(lineIdx);
        elements.push(
          <h2 key={`h1-${lineIdx}`} className="font-display font-black text-slate-900 dark:text-white text-lg md:text-xl tracking-tight mt-7 mb-4">
            {trimmed.slice(2)}
          </h2>
        );
        return;
      }

      // Blockquotes Callouts Handler (Tips, Warnings, Quotes)
      if (trimmed.startsWith(">")) {
        flushList(lineIdx);
        const quoteContent = trimmed.slice(1).trim();
        const isTip = quoteContent.toLowerCase().includes("tip") || quoteContent.toLowerCase().includes("تلميح");
        const isWarning = quoteContent.toLowerCase().includes("warning") || quoteContent.toLowerCase().includes("تحذير");

        let style = "bg-slate-50 dark:bg-slate-900 border-slate-300";
        let icon = <HelpCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />;
        
        if (isTip) {
          style = "bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500 text-slate-700 dark:text-slate-350";
          icon = <Compass className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />;
        } else if (isWarning) {
          style = "bg-rose-500/5 dark:bg-rose-500/10 border-rose-500 text-slate-700 dark:text-slate-350";
          icon = <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />;
        }

        elements.push(
          <div key={`quote-${lineIdx}`} className={`p-4 rounded-xl border-l-4 rtl:border-l-0 rtl:border-r-4 my-4 flex items-start gap-3 text-xs leading-relaxed ${style}`}>
            {icon}
            <span>{quoteContent}</span>
          </div>
        );
        return;
      }

      // Bullet List Handler
      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        inList = true;
        const listText = trimmed.slice(2);
        // Inline code highlight formatting replacement
        const bulletKey = `li-${lineIdx}`;
        listItems.push(
          <li key={bulletKey} className="list-disc leading-relaxed">
            {parseInlineMarkdown(listText)}
          </li>
        );
        return;
      } else {
        flushList(lineIdx);
      }

      // Paragraph Handler (Blank line yields break, text yields paragraph)
      if (trimmed === "") {
        elements.push(<div key={`br-${lineIdx}`} className="h-2.5" />);
      } else {
        elements.push(
          <p key={`p-${lineIdx}`} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed my-2.5">
            {parseInlineMarkdown(trimmed)}
          </p>
        );
      }
    });

    // Final cleanups
    flushList(lines.length);
    flushTable(lines.length);

    return elements;
  };

  // Helper helper to parse inline items e.g. **bold**, `code`
  const parseInlineMarkdown = (text: string) => {
    const parts: React.ReactNode[] = [];
    let currentText = text;
    let idx = 0;

    // Bold regex check **bold**
    const boldRegex = /\*\*([^*]+)\*\*/;
    // Inline code check `code`
    const codeRegex = /`([^`]+)`/;

    while (currentText.length > 0) {
      const boldMatch = currentText.match(boldRegex);
      const codeMatch = currentText.match(codeRegex);

      if (!boldMatch && !codeMatch) {
        parts.push(<span key={idx++}>{currentText}</span>);
        break;
      }

      // Compare which comes first
      const boldIndex = boldMatch ? boldMatch.index ?? 10000 : 10000;
      const codeIndex = codeMatch ? codeMatch.index ?? 10000 : 10000;

      if (boldIndex < codeIndex) {
        // bold comes first
        if (boldIndex > 0) {
          parts.push(<span key={idx++}>{currentText.slice(0, boldIndex)}</span>);
        }
        parts.push(
          <strong key={idx++} className="font-extrabold text-slate-900 dark:text-white">
            {boldMatch![1]}
          </strong>
        );
        currentText = currentText.slice(boldIndex + boldMatch![0].length);
      } else {
        // code comes first
        if (codeIndex > 0) {
          parts.push(<span key={idx++}>{currentText.slice(0, codeIndex)}</span>);
        }
        parts.push(
          <code key={idx++} className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 text-[11px] font-mono text-indigo-650 dark:text-indigo-400 font-bold">
            {codeMatch![1]}
          </code>
        );
        currentText = currentText.slice(codeIndex + codeMatch![0].length);
      }
    }

    return parts;
  };

  // Interactive follow-up pills derived from current active stream suggestions
  const activeSuggestions = useMemo(() => {
    const textToParse = activeExplanation ? activeExplanation.generatedText : streamedText;
    return parsedSuggestionsAndMarkdown(textToParse).suggestions;
  }, [activeExplanation, streamedText]);

  // Labels for rendering based on active workspace language
  const labels = {
    title: language === "en" ? "AI Teaching Workspace" : "مساحة التدريس الذكي",
    tagline: language === "en" ? "Transform any material into interactive lessons with a private AI tutor" : "حوّل أي مادة دراسية إلى دروس ومفاهيم تفاعلية مع معلمك الخصوصي",
    docSelector: language === "en" ? "Select Academic Material" : "اختر المادة الأكاديمية",
    targetSetup: language === "en" ? "Configure Target Segment" : "تحديد المقطع المستهدف",
    optionsTitle: language === "en" ? "Tutor Personalization" : "تخصيص نمط المعلم الذكي",
    explainEntire: language === "en" ? "Explain Entire Material" : "شرح المستند كاملاً",
    modesGrid: language === "en" ? "Select Explanation Strategy" : "اختر استراتيجية الشرح والتدريس",
    difficulty: language === "en" ? "Target Student Level" : "مستوى استيعاب الطالب",
    lengthLabel: language === "en" ? "Explanation Level of Detail" : "مستوى تفصيل الشرح",
    outputLang: language === "en" ? "Tutor Voice Language" : "لغة شرح المعلم",
    triggerBtn: language === "en" ? "Commence Interactive Lesson" : "بدء الدرس التفاعلي",
    cancelBtn: language === "en" ? "Abort Stream" : "إيقاف الشرح المباشر",
    activeThinking: language === "en" ? "Tutor Synthesizing Lesson..." : "المعلم يحلل المادة لتبسيطها...",
    revisionLibrary: language === "en" ? "Saved Interactive Lessons" : "الدروس المشروحة المحفوظة",
    noExplanations: language === "en" ? "Your lesson history is empty." : "لا توجد أي شروح محفوظة في سجل دراستك بعد.",
    noExplanationsDesc: language === "en" 
      ? "Select a text segment, choose a teaching mode like 'Analogy Based' or 'Step-by-Step', and prompt the tutor. Each parsed study session is cached here."
      : "حدد مقطعاً نصياً، واختر وضعاً مثل 'الشرح بالتنبيه' أو 'خطوة بخطوة' لبدء الدرس التفاعلي وحفظه هنا.",
    targetPhrase: language === "en" ? "Target Concept Context" : "المفهوم المستهدف للشرح",
    interactiveTutorChat: language === "en" ? "Interactive Teacher Follow-up" : "دردشة ومتابعة تفاعلية مع المعلم",
    askTutorPlaceholder: language === "en" ? "Ask follow-up question or simplify further..." : "اطرح سؤالاً للمتابعة أو اطلب تبسيطاً أكثر...",
    openMainChat: language === "en" ? "Study in Chat screen" : "متابعة الدراسة بصفحة الدردشة",
    downloadMD: language === "en" ? "Export Markdown" : "تصدير بصيغة ماركداون",
    copyCode: language === "en" ? "Copy Text" : "نسخ نص الشرح",
    deleteLesson: language === "en" ? "Delete Lesson" : "حذف الدرس",
    copiedLabel: language === "en" ? "Copied!" : "تم النسخ!",
    backToSelection: language === "en" ? "New Lesson Selection" : "تحديد درس جديد",
    textCanvasHelp: language === "en" ? "Select text to explain, click paragraph, or ask a manual question below." : "انقر فوق فقرة محددة، أو حدد نصاً بالفأرة لتلخيصه، أو اكتب سؤالاً يدوياً.",
    noDocsAlert: language === "en" ? "No Processed Documents Found." : "لم يتم العثور على مستندات معالجة.",
    noDocsAlertDesc: language === "en"
      ? "Upload your syllabus chapters, PDFs, or articles in the Dashboard upload center. Once the background pipeline completes, they will appear here as textbook reference material."
      : "قم برفع فصول كتابك أو مستنداتك في لوحة التحكم أولاً لتظهر هنا كمرجع للتعليم وتفكيك المفاهيم.",
    suggestedFollowUps: language === "en" ? "Tailored Study Actions" : "إجراءات دراسة مقترحة لتثبيت المعلومة"
  };

  return (
    <div className="space-y-6 animate-fade-in relative font-sans">
      
      {/* Header and overview block */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="font-display font-black text-slate-900 dark:text-white text-lg md:text-xl">
              {labels.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {labels.tagline}
            </p>
          </div>
        </div>
      </div>

      {activeExplanation ? (
        /* 1. COMPLETED ACTIVE PREMIUM LESSON VIEW WITH SPLIT STUDY CHAT CANVAS */
        <div className="space-y-6 animate-fade-in">
          
          {/* Back button to return to setup */}
          <div className="flex items-center justify-between no-print">
            <button
              onClick={() => setSelectedExplanationId(null)}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 transform flip-x-rtl" />
              <span>{labels.backToSelection}</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-black uppercase px-2 py-0.5 rounded">
                MODE: {activeExplanation.explanationMode.toUpperCase()}
              </span>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black uppercase px-2 py-0.5 rounded">
                LVL: {activeExplanation.difficulty.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left side: Premium structured markdown lesson canvas */}
            <div className="lg:col-span-7 space-y-4">
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-950/60 shadow-xs space-y-5">
                
                {/* Title and date row */}
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-850 pb-4 gap-4">
                  <div>
                    <h3 className="font-display font-black text-slate-900 dark:text-white text-base md:text-lg">
                      {activeExplanation.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(activeExplanation.createdAt).toLocaleString(language === "ar" ? "ar-EG" : "en-US", {
                        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                  </div>
                  
                  {/* Pin action toggle */}
                  <button
                    onClick={(e) => handleTogglePin(activeExplanation.id, e)}
                    className={`p-1.5 rounded-lg transition-all ${pinnedIds.includes(activeExplanation.id) ? "text-amber-500 bg-amber-500/10" : "text-slate-400 hover:text-slate-650"}`}
                    title="Pin Explanation"
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                </div>

                {/* Selected Segment Context collapse block */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-150 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-450 leading-relaxed">
                  <p className="font-bold text-[10px] text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{labels.targetPhrase}</span>
                  </p>
                  <p className="italic">"{activeExplanation.targetSection}"</p>
                </div>

                {/* The main tutor output markdown rendering box */}
                <div 
                  className="space-y-3 font-sans select-text leading-relaxed text-slate-800 dark:text-slate-200"
                  dir={activeExplanation.language === "arabic" || (activeExplanation.language === "same" && language === "ar") ? "rtl" : "ltr"}
                >
                  {customRenderMarkdown(activeExplanation.generatedText)}
                </div>

                {/* Interactive tailored follow-up study suggestions pills */}
                {activeSuggestions.length > 0 && (
                  <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-2">
                    <p className="text-[10px] uppercase font-black text-indigo-500 tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>{labels.suggestedFollowUps}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeSuggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => handleFollowUpSubmit(e, sug)}
                          disabled={isGenerating}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 hover:bg-indigo-100 border border-indigo-100/40 text-[11px] font-bold transition-all text-left rtl:text-right flex items-center gap-1.5 cursor-pointer"
                        >
                          <ChevronRight className="w-3 h-3 text-indigo-500 transform flip-x-rtl" />
                          <span>{sug}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lower Toolbar with Export Actions */}
                <div className="flex flex-wrap items-center justify-between border-t border-slate-100 dark:border-slate-850 pt-4 mt-6 gap-3 no-print">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyToClipboard(activeExplanation.id, parsedSuggestionsAndMarkdown(activeExplanation.generatedText).cleanMarkdown)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === activeExplanation.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">{labels.copiedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{labels.copyCode}</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleExportMarkdownFile(activeExplanation)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{labels.downloadMD}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenInsideMainChat(activeExplanation)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] text-slate-800 dark:text-white font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{labels.openMainChat}</span>
                    </button>

                    <button
                      onClick={() => {
                        deleteExplanation(activeExplanation.id);
                        setSelectedExplanationId(null);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
                      title={labels.deleteLesson}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Right side: Interactive follow-up conversational study chat with Tutor */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-900/30 backdrop-blur-md flex flex-col h-[38rem]">
                
                {/* Tutor Chat Head */}
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 mb-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                  <span className="text-xs font-black text-slate-800 dark:text-white">
                    {labels.interactiveTutorChat}
                  </span>
                </div>

                {/* Conversational timeline scroll block */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-3 text-xs custom-scrollbar">
                  
                  {/* First system seed turn helper representation */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 italic">
                    {language === "en"
                      ? "Interactive conversation started. Ask clarification questions about specific formulas, request analogies, or tell the tutor to translate portions."
                      : "بدأت المتابعة التفاعلية مع المعلم الذكي. يمكنك طرح أسئلة توضيحية حول أجزاء الشرح، طلب تشبيهات إضافية، أو الترجمة."}
                  </div>

                  {/* Render dynamic chat messages */}
                  {interactiveChatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-indigo-600 text-white ml-auto rtl:mr-auto rtl:ml-0 shadow-xs"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-250 border border-slate-100 dark:border-slate-850 shadow-xs"
                      }`}
                    >
                      {msg.role === "assistant" ? customRenderMarkdown(msg.content) : msg.content}
                    </div>
                  ))}

                  {/* Running Streamed explanation response turn representation if currently computing */}
                  {isGenerating && streamedText && interactiveChatMessages.length > 0 && interactiveChatMessages[interactiveChatMessages.length - 1].role === "user" && (
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-250 border border-slate-100 dark:border-slate-850 shadow-xs">
                      {customRenderMarkdown(streamedText)}
                    </div>
                  )}

                  {/* Live loader if processing */}
                  {isGenerating && !streamedText && (
                    <div className="flex items-center gap-2 p-3 text-slate-400">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                      <span>{labels.activeThinking}</span>
                    </div>
                  )}

                  <div ref={scrollRef} />
                </div>

                {/* Cancel Trigger during live run */}
                {isGenerating && (
                  <div className="my-2 text-center">
                    <button
                      type="button"
                      onClick={handleCancelStream}
                      className="px-2.5 py-1 rounded bg-rose-500/15 border border-rose-500/20 text-rose-500 hover:bg-rose-500/25 transition-all text-[10px] font-black uppercase cursor-pointer"
                    >
                      {labels.cancelBtn}
                    </button>
                  </div>
                )}

                {/* Input Text Form */}
                <form onSubmit={(e) => handleFollowUpSubmit(e)} className="border-t border-slate-100 dark:border-slate-850 pt-3 mt-3 flex items-center gap-2">
                  <input
                    value={followUpInputValue}
                    onChange={(e) => setFollowUpInputValue(e.target.value)}
                    disabled={isGenerating}
                    placeholder={labels.askTutorPlaceholder}
                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={isGenerating || !followUpInputValue.trim()}
                    className="p-2 rounded-xl bg-indigo-650 hover:bg-indigo-600 text-white disabled:opacity-40 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            </div>

          </div>

        </div>
      ) : (
        /* 2. REGULAR DEFAULT BUILD LESSON EXPLANATION CONFIGURATION SCREEN */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
          
          {/* Left panel: Tutor Parameters & Target Canvas selection */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md">
              
              <SharedUploadZone
                language={language}
                documents={documents}
                addDocument={addDocument}
                deleteDocument={deleteDocument}
                selectedDocId={selectedDocId}
                setSelectedDocId={(docId) => {
                  setSelectedDocId(docId);
                  setSelectedTargetText("");
                }}
              />

              <form onSubmit={handleExplain} className="space-y-5 pt-4 border-t border-slate-150/40 dark:border-slate-800">

                  {/* Target Select Area */}
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {labels.targetSetup}
                    </label>
                    
                    {/* Targeting scopes segment selector buttons */}
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                      {([
                        { id: "entire", label_en: "Entire Doc", label_ar: "المستند كاملاً" },
                        { id: "paragraph", label_en: "Paragraph", label_ar: "الفقرة" },
                        { id: "sentence", label_en: "Sentence", label_ar: "الجملة" },
                        { id: "custom-selection", label_en: "Text Selection", label_ar: "نص محدد" },
                        { id: "manual", label_en: "Custom Ask", label_ar: "سؤال مخصص" }
                      ] as const).map((s) => {
                        const isSelected = selectedTargetScope === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setSelectedTargetScope(s.id);
                              if (s.id === "entire") setSelectedTargetText("");
                              if (s.id === "paragraph" && docParagraphs.length > 0) setSelectedTargetText(docParagraphs[0]);
                              if (s.id === "sentence" && docSentences.length > 0) setSelectedTargetText(docSentences[0]);
                            }}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all truncate text-center cursor-pointer
                              ${isSelected ? "bg-white dark:bg-slate-850 text-indigo-600 dark:text-white shadow-xs" : "text-slate-500 dark:text-slate-400"}`}
                          >
                            {language === "en" ? s.label_en : s.label_ar}
                          </button>
                        );
                      })}
                    </div>

                    {/* Interactive Text Canvas helper based on target option */}
                    {selectedTargetScope !== "manual" && selectedTargetScope !== "entire" && (
                      <div className="space-y-2">
                        <p className="text-[10px] text-slate-450 dark:text-slate-500 flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{labels.textCanvasHelp}</span>
                        </p>

                        {selectedTargetScope === "paragraph" && docParagraphs.length > 0 && (
                          <div className="border border-slate-150 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 p-3 max-h-52 overflow-y-auto space-y-2 custom-scrollbar">
                            {docParagraphs.map((par, pIdx) => {
                              const isThisSelected = selectedTargetText === par;
                              return (
                                <div
                                  key={pIdx}
                                  onClick={() => setSelectedTargetText(par)}
                                  className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all leading-normal
                                    ${isThisSelected ? "border-indigo-500 bg-indigo-500/10 text-slate-800 dark:text-white" : "border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-950 text-slate-500 hover:border-slate-200"}`}
                                >
                                  {par}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {selectedTargetScope === "sentence" && docSentences.length > 0 && (
                          <div className="border border-slate-150 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 p-3 max-h-52 overflow-y-auto space-y-2 custom-scrollbar">
                            {docSentences.map((sen, sIdx) => {
                              const isThisSelected = selectedTargetText === sen;
                              return (
                                <div
                                  key={sIdx}
                                  onClick={() => setSelectedTargetText(sen)}
                                  className={`p-2 rounded-lg border text-xs cursor-pointer transition-all leading-normal
                                    ${isThisSelected ? "border-indigo-500 bg-indigo-500/10 text-slate-800 dark:text-white" : "border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-950 text-slate-500 hover:border-slate-200"}`}
                                >
                                  {sen}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {selectedTargetScope === "custom-selection" && (
                          <div
                            onMouseUp={handleTextSelection}
                            className="p-4 rounded-xl border border-dashed border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-300 max-h-52 overflow-y-auto selection:bg-indigo-500/30 select-text leading-relaxed cursor-text custom-scrollbar"
                          >
                            {activeDocument?.extractedText || "No text available."}
                          </div>
                        )}

                        {selectedTargetText && (
                          <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-150 dark:border-indigo-900 text-xs text-indigo-750 dark:text-indigo-300 italic">
                            <span className="font-extrabold uppercase text-[9px] text-indigo-600 dark:text-indigo-400 block not-italic mb-1">
                              {language === "en" ? "Selected context ready:" : "السياق المحدد جاهز للشرح:"}
                            </span>
                            "{selectedTargetText.slice(0, 300)}{selectedTargetText.length > 300 ? "..." : ""}"
                          </div>
                        )}

                      </div>
                    )}

                    {/* Manual Custom Ask Question Box */}
                    {selectedTargetScope === "manual" && (
                      <div className="space-y-1.5">
                        <textarea
                          value={customQuestion}
                          onChange={(e) => setCustomQuestion(e.target.value)}
                          disabled={isGenerating}
                          placeholder={language === "en" ? "Type your detailed academic question, formula, or concept explanation request here..." : "اكتب سؤالك الأكاديمي، المعادلة، أو المفهوم المطلوب شرحه وتفكيكه بالتفصيل هنا..."}
                          rows={4}
                          className="w-full px-4 py-3 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    )}

                  </div>

                  {/* Mode Grid Card Selector */}
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {labels.modesGrid}
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1 border border-slate-100 dark:border-slate-850 bg-slate-50/40 dark:bg-slate-950/20 rounded-2xl custom-scrollbar">
                      {EXPLANATION_MODES.map((mode) => {
                        const isSelected = explanationMode === mode.id;
                        const ModeIcon = mode.icon;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setExplanationMode(mode.id)}
                            className={`p-3.5 rounded-xl border text-left rtl:text-right transition-all flex gap-3 cursor-pointer
                              ${
                                isSelected
                                  ? "bg-indigo-600/10 border-indigo-600 dark:border-indigo-500 text-slate-900 dark:text-white"
                                  : "bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800 text-slate-650 dark:text-slate-400 hover:border-slate-250 dark:hover:border-slate-700"
                              }`}
                          >
                            <div className={`p-2 rounded-lg shrink-0 ${isSelected ? "bg-indigo-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"}`}>
                              <ModeIcon className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="font-extrabold text-xs">
                                {language === "en" ? mode.label_en : mode.label_ar}
                              </p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-tight">
                                {language === "en" ? mode.desc_en : mode.desc_ar}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Personalization Options segmenters */}
                  <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/25 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wide text-slate-600 dark:text-slate-450 border-b border-slate-150 dark:border-slate-800 pb-2 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-indigo-500" />
                      <span>{labels.optionsTitle}</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      
                      {/* Difficulty Selection */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-black text-slate-550 dark:text-slate-450 block">
                          {labels.difficulty}
                        </span>
                        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                          {([
                            { id: "beginner", l_en: "Beginner", l_ar: "مبتدئ" },
                            { id: "intermediate", l_en: "Inter.", l_ar: "متوسط" },
                            { id: "advanced", l_en: "Advanced", l_ar: "متقدم" }
                          ] as const).map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setDifficulty(d.id)}
                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all
                                ${difficulty === d.id ? "bg-white dark:bg-slate-800 text-indigo-650 dark:text-white shadow-xs" : "text-slate-500 hover:text-slate-700"}`}
                            >
                              {language === "en" ? d.l_en : d.l_ar}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Length Selection */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-black text-slate-550 dark:text-slate-450 block">
                          {labels.lengthLabel}
                        </span>
                        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                          {([
                            { id: "brief", l_en: "Brief", l_ar: "موجز" },
                            { id: "standard", l_en: "Standard", l_ar: "متوسط" },
                            { id: "detailed", l_en: "Detailed", l_ar: "مفصل" }
                          ] as const).map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => setLength(l.id)}
                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all
                                ${length === l.id ? "bg-white dark:bg-slate-800 text-indigo-650 dark:text-white shadow-xs" : "text-slate-500 hover:text-slate-700"}`}
                            >
                              {language === "en" ? l.l_en : l.l_ar}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Language Selection */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-black text-slate-550 dark:text-slate-450 block">
                          {labels.outputLang}
                        </span>
                        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                          {([
                            { id: "same", l_en: "Native", l_ar: "الأصلية" },
                            { id: "english", l_en: "English", l_ar: "إنجليزية" },
                            { id: "arabic", l_en: "Arabic", l_ar: "عربية" }
                          ] as const).map((langObj) => (
                            <button
                              key={langObj.id}
                              type="button"
                              onClick={() => setExplanationLang(langObj.id)}
                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold text-center cursor-pointer transition-all
                                ${explanationLang === langObj.id ? "bg-white dark:bg-slate-800 text-indigo-650 dark:text-white shadow-xs" : "text-slate-500 hover:text-slate-700"}`}
                            >
                              {language === "en" ? langObj.l_en : langObj.l_ar}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Error Card panel */}
                  {errorMessage && (
                    <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2.5 animate-pulse">
                      <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-extrabold">{language === "en" ? "Tutor Interruption" : "توقف المعلم"}</p>
                        <p className="text-[11px] leading-relaxed">{errorMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* Live Stream progress drawer */}
                  <div className="space-y-3">
                    {isGenerating ? (
                      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-slate-950 border border-indigo-100 dark:border-indigo-900/40 space-y-3 animate-fade-in">
                        {showCompletionAnim ? (
                          <div className="py-2 flex flex-col items-center justify-center text-center space-y-2 animate-bounce">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                              <CheckCircle className="w-6 h-6 animate-pulse" />
                            </div>
                            <p className="text-xs font-black text-slate-800 dark:text-white">
                              {language === "en" ? "Lesson cached successfully!" : "تم حفظ الدرس وتأكيده بنجاح!"}
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin" />
                                <span className="text-xs font-black text-slate-800 dark:text-white">{labels.activeThinking}</span>
                              </div>
                              <button
                                type="button"
                                onClick={handleCancelStream}
                                className="px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all text-[10px] font-black uppercase cursor-pointer"
                              >
                                {labels.cancelBtn}
                              </button>
                            </div>
                            
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal font-mono select-none">
                              {thinkingPhrase}
                            </p>

                            {/* Stream progress */}
                            {streamedText && (
                              <div className="p-3.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/40 max-h-40 overflow-y-auto text-[11px] text-slate-700 dark:text-slate-350 font-sans leading-relaxed whitespace-pre-wrap select-text custom-scrollbar">
                                {customRenderMarkdown(streamedText)}
                                <div ref={scrollRef} />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <button
                        type="submit"
                        className="w-full py-4 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-450 text-white font-black text-xs sm:text-sm tracking-wide uppercase transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                        <span>{labels.triggerBtn}</span>
                      </button>
                    )}
                  </div>

                </form>

            </div>
          </div>

          {/* Right panel: Revision lists library saved explanations drawer */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md">
              
              <h3 className="font-display font-black text-slate-800 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
                <span>{labels.revisionLibrary}</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {explanations.length}
                </span>
              </h3>

              {explanations.length === 0 ? (
                <div className="py-16 text-center">
                  <BookMarked className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-[11px] text-slate-500 dark:text-slate-450 leading-relaxed max-w-xs mx-auto">
                    {labels.noExplanationsDesc}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1 custom-scrollbar">
                  {explanations.map((item) => {
                    const isPinned = pinnedIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedExplanationId(item.id)}
                        className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 hover:border-indigo-500 dark:hover:border-indigo-550/50 flex items-center justify-between gap-4 group transition-all cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-xs text-slate-850 dark:text-slate-250 truncate group-hover:text-indigo-600 transition-colors">
                            {item.title}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[8px] uppercase font-black px-1 rounded-sm bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                              {item.explanationMode}
                            </span>
                            <span className="text-[8px] uppercase font-black px-1 rounded-sm bg-amber-500/10 text-amber-600 dark:text-amber-400">
                              {item.difficulty}
                            </span>
                            {isPinned && <Pin className="w-3 h-3 text-amber-500 fill-amber-500" />}
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteExplanation(item.id);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded opacity-0 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          </div>

        </div>
      )}

    </div>
  );
}

export default AiExplainView;
