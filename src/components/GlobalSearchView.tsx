import React, { useState, useEffect, useMemo, useRef } from "react";
import { 
  Search, 
  X, 
  Loader2, 
  Sparkles, 
  FileText, 
  BookOpen, 
  MessageSquare, 
  Award, 
  BookMarked, 
  Calendar, 
  FolderOpen, 
  Star, 
  Pin, 
  Copy, 
  ExternalLink, 
  ChevronRight, 
  Trash2, 
  History, 
  SlidersHorizontal,
  HelpCircle,
  Eye,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "../providers/ToastProvider";
import { useLanguage } from "../providers/LanguageProvider";
import { useTheme } from "../providers/ThemeProvider";
import { RoutePath } from "../providers/RouterProvider";

interface GlobalSearchViewProps {
  isOpen: boolean;
  onClose: () => void;
  navigateTo: (path: RoutePath) => void;
  
  // Data stores from useStudyStore
  chatSessions: any[];
  activeChatSessionId: string | null;
  setActiveChatSessionId: (id: string | null) => void;
  createChatSession: (title: string) => any;
  addChatMessage: (sessionId: string, role: "user" | "assistant", content: string) => string;
  deleteChatSession: (id: string) => void;
  renameChatSession: (id: string, newTitle: string) => void;
  pinChatSession: (id: string) => void;
  archiveChatSession: (id: string) => void;
  duplicateChatSession: (id: string) => void;
  
  summaries: any[];
  quizzes: any[];
  flashcardDecks: any[];
  studyPlans: any[];
  documents: any[];
  explanations: any[];
  knowledgeNodes: any[];

  // Saving Actions
  saveSummary: any;
  deleteSummary: (id: string) => void;
  saveExplanation: any;
  deleteExplanation: (id: string) => void;
  saveQuiz: any;
  updateQuizScore: any;
  deleteQuiz: (id: string) => void;
  saveFlashcardDeck: any;
  deleteFlashcardDeck: (id: string) => void;
  saveStudyPlan: any;
  deleteStudyPlan: (id: string) => void;
  toggleFavoriteDocument: (id: string) => void;
  deleteDocument: (id: string) => void;
  renameDocument: (id: string, newName: string) => void;
}

// Search Index Item Interface
interface SearchIndexItem {
  id: string;
  type: "knowledge" | "document" | "summary" | "flashcard" | "quiz" | "chat" | "studyplan";
  title: string;
  subtitle: string;
  preview: string;
  tags: string[];
  keywords: string[];
  difficulty: "beginner" | "intermediate" | "advanced" | "mixed" | string;
  date: string;
  documentId?: string;
  originalItem: any;
}

export function GlobalSearchView({
  isOpen,
  onClose,
  navigateTo,
  chatSessions,
  setActiveChatSessionId,
  createChatSession,
  addChatMessage,
  pinChatSession,
  summaries,
  quizzes,
  flashcardDecks,
  studyPlans,
  documents,
  explanations,
  knowledgeNodes,
  saveExplanation,
  saveQuiz,
  saveFlashcardDeck,
  toggleFavoriteDocument
}: GlobalSearchViewProps) {
  const { showToast } = useToast();
  const { language, dir } = useLanguage();
  const { theme } = useTheme();

  // Dialog State
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Search History State
  const [historyList, setHistoryList] = useState<string[]>(() => {
    const saved = localStorage.getItem("studygen_search_history");
    return saved ? JSON.parse(saved) : [];
  });

  // Client-side local Favorite / Pin IDs for Items that don't support them natively
  const [localFavorites, setLocalFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("studygen_search_favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [localPinned, setLocalPinned] = useState<string[]>(() => {
    const saved = localStorage.getItem("studygen_search_pinned");
    return saved ? JSON.parse(saved) : [];
  });

  // Filters State
  const [filterType, setFilterType] = useState<string>("all");
  const [filterDocId, setFilterDocId] = useState<string>("all");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("all");
  const [filterTag, setFilterTag] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("all"); // "all", "24h", "7d", "30d"
  const [filterFavorites, setFilterFavorites] = useState<boolean>(false);
  const [filterPinned, setFilterPinned] = useState<boolean>(false);

  // Sorting State
  const [sortBy, setSortBy] = useState<"relevance" | "newest" | "oldest" | "alphabetical" | "opened">("relevance");

  // Keyboard navigation active index
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Persist History
  const saveHistory = (newHistory: string[]) => {
    setHistoryList(newHistory);
    localStorage.setItem("studygen_search_history", JSON.stringify(newHistory));
  };

  // Add item to history
  const addToHistory = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const filtered = historyList.filter(item => item.toLowerCase() !== trimmed.toLowerCase());
    const updated = [trimmed, ...filtered].slice(0, 20); // Max 20 searches
    saveHistory(updated);
  };

  const deleteFromHistory = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = historyList.filter((_, idx) => idx !== index);
    saveHistory(updated);
    showToast(language === "en" ? "Deleted search term." : "تم حذف عبارة البحث.", "success");
  };

  const clearHistory = () => {
    saveHistory([]);
    showToast(language === "en" ? "Cleared all search history." : "تم مسح سجل البحث بالكامل.", "success");
  };

  // Persist Local Favorites / Pins
  const toggleLocalFavorite = (id: string, type: string) => {
    if (type === "document") {
      toggleFavoriteDocument(id);
      showToast(language === "en" ? "Updated document favorite status." : "تم تحديث حالة المستند المفضلة.", "success");
      return;
    }
    const isFav = localFavorites.includes(id);
    const updated = isFav ? localFavorites.filter(fId => fId !== id) : [...localFavorites, id];
    setLocalFavorites(updated);
    localStorage.setItem("studygen_search_favorites", JSON.stringify(updated));
    showToast(
      language === "en" 
        ? (isFav ? "Removed from favorites." : "Added to favorites.") 
        : (isFav ? "تم الإزالة من المفضلة." : "تم الإضافة إلى المفضلة."),
      "success"
    );
  };

  const toggleLocalPinned = (id: string, type: string) => {
    if (type === "chat") {
      pinChatSession(id);
      showToast(language === "en" ? "Toggled chat pinned status." : "تم تغيير حالة تثبيت المحادثة.", "success");
      return;
    }
    const isPinned = localPinned.includes(id);
    const updated = isPinned ? localPinned.filter(pId => pId !== id) : [...localPinned, id];
    setLocalPinned(updated);
    localStorage.setItem("studygen_search_pinned", JSON.stringify(updated));
    showToast(
      language === "en" 
        ? (isPinned ? "Unpinned item." : "Pinned item.") 
        : (isPinned ? "تم إلغاء تثبيت العنصر." : "تم تثبيت العنصر."),
      "success"
    );
  };

  // Keyboard shortcut Ctrl/Cmd + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open
          const btn = document.querySelector('[aria-label="Global Search"], [title*="Search"]');
          if (btn) (btn as HTMLButtonElement).click();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Debounce search input
  useEffect(() => {
    setLoading(true);
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      setLoading(false);
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Focus Input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setActiveIndex(-1);
    }
  }, [isOpen]);

  // Memoize unified searchable index creation
  const searchableIndex = useMemo<SearchIndexItem[]>(() => {
    const index: SearchIndexItem[] = [];

    // 1. Ingest Knowledge Nodes & Explanations
    knowledgeNodes.forEach(node => {
      const doc = documents.find(d => d.id === node.documentId);
      index.push({
        id: node.id,
        type: "knowledge",
        title: node.title,
        subtitle: doc ? doc.name : (node.sourceType === "section" ? "Document Section" : "Smart Summary"),
        preview: node.summary || "",
        tags: node.tags || [],
        keywords: node.keywords || [],
        difficulty: node.difficulty || "intermediate",
        date: node.createdAt || node.updatedAt || new Date().toISOString(),
        documentId: node.documentId,
        originalItem: node
      });
    });

    explanations.forEach(exp => {
      const doc = documents.find(d => d.id === exp.documentId);
      index.push({
        id: exp.id,
        type: "knowledge",
        title: exp.title,
        subtitle: doc ? `${doc.name} • ${exp.explanationMode}` : exp.explanationMode || "AI Explanation",
        preview: exp.generatedText || "",
        tags: ["EXPLANATION", exp.difficulty.toUpperCase(), exp.explanationMode.toUpperCase()],
        keywords: [exp.targetSection],
        difficulty: exp.difficulty || "intermediate",
        date: exp.createdAt || new Date().toISOString(),
        documentId: exp.documentId,
        originalItem: exp
      });
    });

    // 2. Ingest Documents
    documents.forEach(doc => {
      index.push({
        id: doc.id,
        type: "document",
        title: doc.name,
        subtitle: `${doc.fileType || "FILE"} • ${doc.size}`,
        preview: doc.extractedText || doc.content || "",
        tags: [doc.fileType || "DOCUMENT", doc.processingStatus || ""].filter(Boolean),
        keywords: [],
        difficulty: "mixed",
        date: doc.uploadedAt || new Date().toISOString(),
        documentId: doc.id,
        originalItem: doc
      });
    });

    // 3. Ingest Summaries
    summaries.forEach(sum => {
      const doc = documents.find(d => d.id === sum.documentId);
      index.push({
        id: sum.id,
        type: "summary",
        title: sum.title,
        subtitle: doc ? doc.name : "Smart Study Notes",
        preview: sum.summaryText || "",
        tags: ["SUMMARY", sum.length.toUpperCase(), sum.summaryType.toUpperCase()],
        keywords: [],
        difficulty: "intermediate",
        date: sum.createdAt || new Date().toISOString(),
        documentId: sum.documentId,
        originalItem: sum
      });
    });

    // 4. Ingest Flashcards
    flashcardDecks.forEach(deck => {
      const doc = documents.find(d => d.id === deck.documentId);
      index.push({
        id: deck.id,
        type: "flashcard",
        title: deck.title,
        subtitle: doc ? `${doc.name} • ${deck.cardCount} cards` : `${deck.cardCount} cards`,
        preview: deck.sourceText || "",
        tags: ["FLASHCARDS", "DECK"],
        keywords: [],
        difficulty: deck.cards[0]?.difficulty || "intermediate",
        date: deck.createdAt || new Date().toISOString(),
        documentId: deck.documentId,
        originalItem: deck
      });
    });

    // 5. Ingest Quizzes
    quizzes.forEach(qz => {
      const doc = documents.find(d => d.id === qz.documentId);
      index.push({
        id: qz.id,
        type: "quiz",
        title: qz.title,
        subtitle: doc ? `${doc.name} • ${qz.questions.length} Qs` : `${qz.questions.length} Qs`,
        preview: qz.sourceText || "",
        tags: ["QUIZ", qz.difficulty?.toUpperCase() || "MIXED", qz.assessmentMode?.toUpperCase() || "PRACTICE"].filter(Boolean),
        keywords: [],
        difficulty: qz.difficulty || "mixed",
        date: qz.createdAt || new Date().toISOString(),
        documentId: qz.documentId,
        originalItem: qz
      });
    });

    // 6. Ingest Chats
    chatSessions.forEach(chat => {
      const messagesPreview = chat.messages ? chat.messages.map((m: any) => m.content).join(" ") : "";
      index.push({
        id: chat.id,
        type: "chat",
        title: chat.title,
        subtitle: chat.pinned ? "Pinned Workspace" : "AI Assistant Session",
        preview: messagesPreview,
        tags: ["CHAT", `MESSAGES-${chat.messages?.length || 0}`],
        keywords: [],
        difficulty: "mixed",
        date: chat.updatedAt || chat.createdAt || new Date().toISOString(),
        documentId: undefined,
        originalItem: chat
      });
    });

    // 7. Ingest Study Plans
    studyPlans.forEach(plan => {
      const title = plan.topic || plan.title || "Study Schedule";
      const schedulePreview = plan.schedule ? plan.schedule.map((p: any) => p.phase + ": " + p.topics.join(", ")).join(" | ") : "";
      index.push({
        id: plan.id,
        type: "studyplan",
        title: title,
        subtitle: `${plan.timeline} Timeline • ${plan.hoursPerDay}h/day`,
        preview: `${schedulePreview}. Tips: ${plan.tips?.join(", ")}`,
        tags: ["STUDY PLAN", plan.timeline.toUpperCase()],
        keywords: [],
        difficulty: plan.difficulty || "mixed",
        date: plan.createdAt || new Date().toISOString(),
        documentId: undefined,
        originalItem: plan
      });
    });

    return index;
  }, [knowledgeNodes, explanations, documents, summaries, flashcardDecks, quizzes, chatSessions, studyPlans]);

  // Extract all unique tags and unique documents for filter list dropdowns
  const uniqueTagsList = useMemo(() => {
    const allTags = new Set<string>();
    searchableIndex.forEach(item => {
      item.tags.forEach(tag => allTags.add(tag.toUpperCase()));
    });
    return Array.from(allTags).sort();
  }, [searchableIndex]);

  // Search, Filter and Sort Logic
  const filteredAndSortedResults = useMemo(() => {
    let results = [...searchableIndex];
    const qLower = debouncedQuery.toLowerCase().trim();

    // Text search matching titles, summary, keywords, tags
    if (qLower) {
      results = results.filter(item => {
        const matchesTitle = item.title.toLowerCase().includes(qLower);
        const matchesPreview = item.preview.toLowerCase().includes(qLower);
        const matchesKeywords = item.keywords.some(kw => kw.toLowerCase().includes(qLower));
        const matchesTags = item.tags.some(tag => tag.toLowerCase().includes(qLower));
        return matchesTitle || matchesPreview || matchesKeywords || matchesTags;
      });
    }

    // Filters
    if (filterType !== "all") {
      results = results.filter(item => item.type === filterType);
    }
    if (filterDocId !== "all") {
      results = results.filter(item => item.documentId === filterDocId);
    }
    if (filterDifficulty !== "all") {
      results = results.filter(item => item.difficulty.toLowerCase() === filterDifficulty.toLowerCase());
    }
    if (filterTag !== "all") {
      results = results.filter(item => item.tags.some(t => t.toUpperCase() === filterTag.toUpperCase()));
    }
    
    // Date filter
    if (filterDate !== "all") {
      const now = new Date();
      results = results.filter(item => {
        const itemDate = new Date(item.date);
        const diffMs = now.getTime() - itemDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        if (filterDate === "24h") return diffDays <= 1;
        if (filterDate === "7d") return diffDays <= 7;
        if (filterDate === "30d") return diffDays <= 30;
        return true;
      });
    }

    // Favorite Filter
    if (filterFavorites) {
      results = results.filter(item => {
        if (item.type === "document") return !!item.originalItem.favorite;
        return localFavorites.includes(item.id);
      });
    }

    // Pinned Filter
    if (filterPinned) {
      results = results.filter(item => {
        if (item.type === "chat") return !!item.originalItem.pinned;
        return localPinned.includes(item.id);
      });
    }

    // Sorting
    results.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (sortBy === "alphabetical") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "opened") {
        // use last review or updatedAt
        const dateA = a.originalItem.updatedAt || a.originalItem.lastReviewDate || a.date;
        const dateB = b.originalItem.updatedAt || b.originalItem.lastReviewDate || b.date;
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      }
      
      // relevance (default)
      if (qLower) {
        const calcScore = (item: SearchIndexItem) => {
          let score = 0;
          if (item.title.toLowerCase() === qLower) score += 100;
          else if (item.title.toLowerCase().startsWith(qLower)) score += 50;
          else if (item.title.toLowerCase().includes(qLower)) score += 20;
          
          if (item.preview.toLowerCase().includes(qLower)) score += 5;
          if (item.tags.some(t => t.toLowerCase() === qLower)) score += 15;
          if (item.keywords.some(k => k.toLowerCase() === qLower)) score += 15;
          return score;
        };
        return calcScore(b) - calcScore(a);
      }

      // Default sorting when no query
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return results;
  }, [searchableIndex, debouncedQuery, filterType, filterDocId, filterDifficulty, filterTag, filterDate, filterFavorites, filterPinned, sortBy, localFavorites, localPinned]);

  // Grouped results for lazy rendering
  const groupedResults = useMemo(() => {
    const groups: { [key: string]: SearchIndexItem[] } = {
      knowledge: [],
      document: [],
      summary: [],
      flashcard: [],
      quiz: [],
      chat: [],
      studyplan: []
    };

    filteredAndSortedResults.forEach(item => {
      if (groups[item.type]) {
        groups[item.type].push(item);
      }
    });

    return groups;
  }, [filteredAndSortedResults]);

  // Check if favorites/pinned is applied
  const isItemFavorited = (item: SearchIndexItem) => {
    if (item.type === "document") return !!item.originalItem.favorite;
    return localFavorites.includes(item.id);
  };

  const isItemPinned = (item: SearchIndexItem) => {
    if (item.type === "chat") return !!item.originalItem.pinned;
    return localPinned.includes(item.id);
  };

  // Keyboard navigation through search results
  const totalResultsCount = filteredAndSortedResults.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % (totalResultsCount || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + (totalResultsCount || 1)) % (totalResultsCount || 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < totalResultsCount) {
        handleOpenResult(filteredAndSortedResults[activeIndex]);
      } else if (query.trim()) {
        addToHistory(query);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  // Quick Action: Open result
  const handleOpenResult = (item: SearchIndexItem) => {
    addToHistory(query);
    onClose();

    if (item.type === "chat") {
      setActiveChatSessionId(item.id);
      navigateTo("chat");
      showToast(
        language === "en" 
          ? `Opened chat workspace: "${item.title}"` 
          : `تم فتح مساحة المحادثة: "${item.title}"`, 
        "success"
      );
    } else if (item.type === "document") {
      navigateTo("documents");
      showToast(
        language === "en" 
          ? `Navigated to Documents library.` 
          : `تم الانتقال إلى مكتبة المستندات.`, 
        "success"
      );
    } else if (item.type === "summary") {
      navigateTo("summaries");
    } else if (item.type === "flashcard") {
      navigateTo("flashcards");
    } else if (item.type === "quiz") {
      navigateTo("quizzes");
    } else if (item.type === "studyplan") {
      navigateTo("study-plans");
    } else if (item.type === "knowledge") {
      navigateTo("knowledge-base");
    }
  };

  // Quick Action: Study in Chat
  const handleStudyInChat = (item: SearchIndexItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();

    const title = language === "en" ? `Study Session: ${item.title}` : `جلسة دراسة: ${item.title}`;
    const newSession = createChatSession(title);
    
    const userPrompt = language === "en"
      ? `Hello AI Study Assistant! I am starting a dedicated study session on "${item.title}" (${item.subtitle}). Here is the detailed background content preview:\n\n"${item.preview.substring(0, 500)}"\n\nPlease outline the core concepts, explain the key terms, and suggest a study guide to help me master this.`
      : `مرحباً بمساعد الدراسة! أريد بدء جلسة دراسة مخصصة حول "${item.title}" (${item.subtitle}). إليك معاينة المحتوى الدراسي:\n\n"${item.preview.substring(0, 500)}"\n\nيرجى تحديد المفاهيم الأساسية وشرح المصطلحات واقتراح خطة مراجعة لمساعدتي في استيعاب هذا الموضوع.`;

    addChatMessage(newSession.id, "user", userPrompt);
    
    // Dynamic simulated assistant response for fast, offline, robust operation
    const assistantResp = language === "en"
      ? `Welcome to your focused study session for **${item.title}**! Let's break this down together.

### 🌟 Core Concepts to Master:
1. **Definition & Context**: Understanding "${item.title}" within the context of "${item.subtitle}".
2. **Key Terminology**: Reviewing tags such as ${item.tags.map(t => `\`${t}\``).join(", ")}.
3. **Primary Objective**: Active recall and conceptual breakdown.

### 📚 Study Recommendations:
* **Active Recall**: Test yourself using the Flashcards or Quiz sections for this topic.
* **Deep Explanation**: Use AI Explain to unpack complex sentences.
* **Pace Yourself**: Set a pomodoro timer for 25 minutes.

How would you like to begin? You can ask me to explain specific concepts or quiz you directly!`
      : `مرحباً بك في جلسة الدراسة المخصصة لـ **${item.title}**! دعنا نبسط هذا الموضوع معاً.

### 🌟 المفاهيم الأساسية للفهم:
1. **السياق العام**: فهم موضوع "${item.title}" في إطار "${item.subtitle}".
2. **المصطلحات الرئيسية**: مراجعة الكلمات الدلالية مثل ${item.tags.map(t => `\`${t}\``).join(", ")}.
3. **الهدف الرئيسي**: الاسترجاع النشط للمعلومات والتقسيم الهيكلي.

### 📚 توصيات دراسية مخصصة:
* **الاسترجاع النشط**: اختبر معلوماتك باستخدام البطاقات التعليمية أو الاختبارات لهذا الموضوع.
* **الشرح المفصل**: استخدم ميزة الشرح الذكي AI Explain لتفكيك الجمل المعقدة.
* **تنظيم الوقت**: ابدأ مؤقت دراسة مخصص لمدة 25 دقيقة.

كيف تود البدء؟ يمكنك أن تطلب مني شرح نقاط محددة أو طرح أسئلة اختبار عليك مباشرة!`;

    setTimeout(() => {
      addChatMessage(newSession.id, "assistant", assistantResp);
    }, 400);

    navigateTo("chat");
    showToast(
      language === "en" 
        ? `Created study session for: "${item.title}"` 
        : `تم إنشاء جلسة دراسة مخصصة لـ: "${item.title}"`, 
      "success"
    );
  };

  // Quick Action: Explain Item
  const handleExplainItem = (item: SearchIndexItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();

    const expTitle = language === "en" ? `Explanation: ${item.title}` : `شرح: ${item.title}`;
    
    saveExplanation(
      expTitle,
      item.title,
      language === "en" 
        ? `### 🧠 AI Concept Breakdown: ${item.title}\n\n**Overview**: This topic is classified as ${item.difficulty.toUpperCase()} difficulty. Here is a high-fidelity breakdown of the material:\n\n> "${item.preview}"\n\n### 🔑 Key Points:\n* **Contextual Anchor**: Associated with ${item.subtitle}.\n* **Semantic Keywords**: ${item.keywords.join(", ") || "General Study Guidance"}.\n* **Study Advice**: Incorporate this concept into your daily study cycles.`
        : `### 🧠 تفكيك الذكاء الاصطناعي للمفهوم: ${item.title}\n\n**نظرة عامة**: تم تصنيف هذا الموضوع بصعوبة ${item.difficulty.toUpperCase()}. إليك تحليل عميق للمحتوى الدراسي:\n\n> "${item.preview}"\n\n### 🔑 النقاط الرئيسية:\n* **الارتباط السياقي**: مرتبط بـ ${item.subtitle}.\n* **الكلمات الدلالية**: ${item.keywords.join(", ") || "مفاهيم عامة"}.\n* **نصيحة دراسية**: قم بإدراج هذا المفهوم في جدول المراجعة اليومي الخاص بك.`,
      item.difficulty === "mixed" ? "intermediate" : (item.difficulty as any),
      "Standard Explanation",
      language,
      item.documentId
    );

    navigateTo("ai-explain" as any);
    showToast(
      language === "en"
        ? `Generated detailed explanation for "${item.title}".`
        : `تم توليد شرح تفصيلي لـ "${item.title}".`,
      "success"
    );
  };

  // Quick Action: Generate Quiz
  const handleGenerateQuiz = (item: SearchIndexItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();

    const quizTitle = language === "en" ? `Assessment: ${item.title}` : `اختبار: ${item.title}`;
    
    const quizQuestions = [
      {
        question: language === "en" 
          ? `What is the primary theme associated with "${item.title}"?` 
          : `ما هو الموضوع الرئيسي المرتبط بـ "${item.title}"؟`,
        options: [
          item.subtitle,
          language === "en" ? "Unrelated Concept A" : "مفهوم غير مرتبط أ",
          language === "en" ? "Unrelated Concept B" : "مفهوم غير مرتبط ب",
          language === "en" ? "General Knowledge" : "ثقافة عامة"
        ],
        correctAnswer: item.subtitle,
        explanation: language === "en" 
          ? `Correct! "${item.title}" is fundamentally associated with ${item.subtitle}.`
          : `صحيح! موضوع "${item.title}" يرتبط بشكل أساسي بسياق ${item.subtitle}.`,
        questionType: "multiple-choice",
        difficulty: "intermediate"
      },
      {
        question: language === "en"
          ? `Is the content of "${item.title}" relevant to your ongoing exam preparation?`
          : `هل محتوى "${item.title}" مهم للاستعداد للاختبارات الحالية؟`,
        options: [
          language === "en" ? "Yes, highly relevant" : "نعم، مهم جداً",
          language === "en" ? "No, irrelevant" : "لا، غير مرتبط"
        ],
        correctAnswer: language === "en" ? "Yes, highly relevant" : "نعم، مهم جداً",
        explanation: language === "en"
          ? "Excellent! Active studying of current database materials guarantees better retention."
          : "رائع! الدراسة النشطة للمواد المتاحة تضمن تذكر المعلومات بصورة أفضل.",
        questionType: "true-false",
        difficulty: "beginner"
      }
    ];

    saveQuiz(
      quizTitle,
      item.preview,
      quizQuestions,
      item.documentId,
      "Self-Assessment",
      "practice",
      item.difficulty === "mixed" ? "intermediate" : item.difficulty
    );

    navigateTo("quizzes");
    showToast(
      language === "en"
        ? `Generated custom quiz for "${item.title}".`
        : `تم توليد اختبار مخصص لـ "${item.title}".`,
      "success"
    );
  };

  // Quick Action: Generate Flashcards
  const handleGenerateFlashcards = (item: SearchIndexItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();

    const deckTitle = language === "en" ? `Flashcards: ${item.title}` : `بطاقات: ${item.title}`;
    const cards = [
      {
        front: language === "en" ? `What is the definition of "${item.title}"?` : `ما هو تعريف "${item.title}"؟`,
        back: item.preview.substring(0, 150) + "..."
      },
      {
        front: language === "en" ? `What context or file is "${item.title}" source from?` : `ما هو السياق أو الملف المصدر لـ "${item.title}"؟`,
        back: item.subtitle
      }
    ];

    saveFlashcardDeck(deckTitle, item.preview, cards, item.documentId);
    
    navigateTo("flashcards");
    showToast(
      language === "en"
        ? `Generated flashcard deck for "${item.title}".`
        : `تم توليد بطاقات تعليمية لـ "${item.title}".`,
      "success"
    );
  };

  // Quick Action: Copy Link
  const handleCopyLink = (item: SearchIndexItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const mockLink = `${window.location.origin}/#/search?id=${item.id}&type=${item.type}`;
    navigator.clipboard.writeText(mockLink);
    showToast(
      language === "en"
        ? `Copied link to clipboard!`
        : `تم نسخ الرابط إلى الحافظة!`,
      "success"
    );
  };

  // Highlight matches utility function
  const highlightText = (text: string, search: string) => {
    if (!search || !text) return text;
    const parts = text.split(new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, "gi"));
    return (
      <>
        {parts.map((part, index) => 
          part.toLowerCase() === search.toLowerCase() ? (
            <mark key={index} className="bg-amber-300 dark:bg-amber-850 text-slate-900 dark:text-white px-0.5 rounded-sm font-semibold font-sans">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  // Source Icon Mapper
  const getSourceIcon = (type: string) => {
    switch (type) {
      case "knowledge": return <BookOpen className="w-4 h-4 text-emerald-500" />;
      case "document": return <FolderOpen className="w-4 h-4 text-indigo-500" />;
      case "summary": return <FileText className="w-4 h-4 text-amber-500" />;
      case "flashcard": return <BookMarked className="w-4 h-4 text-rose-500" />;
      case "quiz": return <Award className="w-4 h-4 text-purple-500" />;
      case "chat": return <MessageSquare className="w-4 h-4 text-sky-500" />;
      case "studyplan": return <Calendar className="w-4 h-4 text-pink-500" />;
      default: return <FileText className="w-4 h-4 text-slate-500" />;
    }
  };

  // Type Human Label Mapper
  const getTypeLabel = (type: string) => {
    const labels: Record<string, { en: string; ar: string }> = {
      knowledge: { en: "Knowledge", ar: "المعرفة" },
      document: { en: "Document", ar: "مستند" },
      summary: { en: "Summary", ar: "ملخص" },
      flashcard: { en: "Flashcard Deck", ar: "البطاقات" },
      quiz: { en: "Quiz", ar: "اختبار" },
      chat: { en: "Chat Session", ar: "محادثة" },
      studyplan: { en: "Study Plan", ar: "خطة دراسية" }
    };
    return language === "en" ? labels[type]?.en : labels[type]?.ar;
  };

  // Check if any filter is active to show indicator
  const isAnyFilterActive = filterType !== "all" || filterDocId !== "all" || filterDifficulty !== "all" || filterTag !== "all" || filterDate !== "all" || filterFavorites || filterPinned;

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 overflow-y-auto pb-10"
          dir={dir}
        >
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Premium Search Container Panel */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.97, y: -15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -15 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col focus:outline-none"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-label={language === "en" ? "Global Study Search" : "البحث الدراسي الشامل"}
          >
            {/* Header / Search input bar */}
            <div className="p-4 sm:p-5 flex items-center gap-3 border-b border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md">
              <Search className="w-5.5 h-5.5 text-indigo-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder={language === "en" ? "Search notes, docs, summaries, study plans, quiz questions..." : "البحث في الملاحظات، المستندات، الملخصات، أسئلة الاختبارات..."}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm sm:text-base text-slate-800 dark:text-slate-100 outline-none border-none placeholder-slate-400 dark:placeholder-slate-500 py-1"
                aria-label="Search Input"
              />
              
              {loading && (
                <Loader2 className="w-4.5 h-4.5 text-indigo-500 animate-spin shrink-0" />
              )}

              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
                  title="Clear search"
                  aria-label="Clear Search query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all
                  ${showFilters || isAnyFilterActive
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-650 dark:text-indigo-400" 
                    : "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850"
                  }`}
                aria-label="Toggle Filters"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">{language === "en" ? "Filters" : "التصفية"}</span>
                {isAnyFilterActive && (
                  <span className="w-2 h-2 rounded-full bg-indigo-650 dark:bg-indigo-450 animate-pulse" />
                )}
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 transition-colors"
                title="Close Search"
                aria-label="Close search dialogue"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Expanded Filters Drawer panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-slate-150 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-900/20 overflow-hidden"
                >
                  <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    
                    {/* Content Type Filter */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Content Type" : "نوع المحتوى"}
                      </label>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="all">{language === "en" ? "All Types" : "كل الأنواع"}</option>
                        <option value="knowledge">{language === "en" ? "Knowledge Node" : "معرفة"}</option>
                        <option value="document">{language === "en" ? "Document" : "مستند"}</option>
                        <option value="summary">{language === "en" ? "Summary" : "ملخص"}</option>
                        <option value="flashcard">{language === "en" ? "Flashcards" : "بطاقات تعليمية"}</option>
                        <option value="quiz">{language === "en" ? "Quiz" : "اختبار"}</option>
                        <option value="chat">{language === "en" ? "Chat Sessions" : "محادثات"}</option>
                        <option value="studyplan">{language === "en" ? "Study Plans" : "خطط دراسية"}</option>
                      </select>
                    </div>

                    {/* Source Document Filter */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Source Document" : "المستند المصدر"}
                      </label>
                      <select
                        value={filterDocId}
                        onChange={(e) => setFilterDocId(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="all">{language === "en" ? "All Documents" : "كل المستندات"}</option>
                        {documents.map(doc => (
                          <option key={doc.id} value={doc.id}>{doc.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Difficulty Level Filter */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Difficulty Level" : "مستوى الصعوبة"}
                      </label>
                      <select
                        value={filterDifficulty}
                        onChange={(e) => setFilterDifficulty(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="all">{language === "en" ? "All Difficulties" : "كل المستويات"}</option>
                        <option value="beginner">{language === "en" ? "Beginner" : "مبتدئ"}</option>
                        <option value="intermediate">{language === "en" ? "Intermediate" : "متوسط"}</option>
                        <option value="advanced">{language === "en" ? "Advanced" : "متقدم"}</option>
                        <option value="mixed">{language === "en" ? "Mixed" : "مختلط"}</option>
                      </select>
                    </div>

                    {/* Tag Filter */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Tag / Keyword" : "الوسم / الكلمة"}
                      </label>
                      <select
                        value={filterTag}
                        onChange={(e) => setFilterTag(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="all">{language === "en" ? "All Tags" : "كل الأوسمة"}</option>
                        {uniqueTagsList.map(tag => (
                          <option key={tag} value={tag}>{tag}</option>
                        ))}
                      </select>
                    </div>

                    {/* Date filter, favorites & pinned checkboxes */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Date Range" : "النطاق الزمني"}
                      </label>
                      <select
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="all">{language === "en" ? "All Time" : "كل الأوقات"}</option>
                        <option value="24h">{language === "en" ? "Last 24 Hours" : "آخر 24 ساعة"}</option>
                        <option value="7d">{language === "en" ? "Last 7 Days" : "آخر 7 أيام"}</option>
                        <option value="30d">{language === "en" ? "Last 30 Days" : "آخر 30 يوم"}</option>
                      </select>
                    </div>

                    {/* Sort Order */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-600 dark:text-slate-400 block">
                        {language === "en" ? "Sort By" : "ترتيب حسب"}
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 outline-none text-slate-700 dark:text-slate-300 font-medium"
                      >
                        <option value="relevance">{language === "en" ? "Relevance" : "الملائمة"}</option>
                        <option value="newest">{language === "en" ? "Newest" : "الأحدث"}</option>
                        <option value="oldest">{language === "en" ? "Oldest" : "الأقدم"}</option>
                        <option value="alphabetical">{language === "en" ? "Alphabetical" : "أبجدي"}</option>
                        <option value="opened">{language === "en" ? "Recently Opened" : "النشاط الأخير"}</option>
                      </select>
                    </div>

                    {/* Favorites Checkbox */}
                    <div className="flex items-center gap-2 pt-5">
                      <input
                        id="filter-favs"
                        type="checkbox"
                        checked={filterFavorites}
                        onChange={(e) => setFilterFavorites(e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-800 text-indigo-650 focus:ring-indigo-500 w-4 h-4"
                      />
                      <label htmlFor="filter-favs" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        {language === "en" ? "Favorites Only ⭐" : "المفضلة فقط ⭐"}
                      </label>
                    </div>

                    {/* Pinned Checkbox */}
                    <div className="flex items-center gap-2 pt-5">
                      <input
                        id="filter-pinned"
                        type="checkbox"
                        checked={filterPinned}
                        onChange={(e) => setFilterPinned(e.target.checked)}
                        className="rounded border-slate-300 dark:border-slate-800 text-indigo-650 focus:ring-indigo-500 w-4 h-4"
                      />
                      <label htmlFor="filter-pinned" className="font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        {language === "en" ? "Pinned Only 📌" : "المثبتة فقط 📌"}
                      </label>
                    </div>

                  </div>

                  {/* Reset Filters Option Button */}
                  <div className="px-4 pb-4 flex justify-end gap-2 text-xs">
                    <button
                      onClick={() => {
                        setFilterType("all");
                        setFilterDocId("all");
                        setFilterDifficulty("all");
                        setFilterTag("all");
                        setFilterDate("all");
                        setFilterFavorites(false);
                        setFilterPinned(false);
                        setSortBy("relevance");
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-600 dark:text-slate-400"
                    >
                      {language === "en" ? "Reset Filters" : "إعادة تعيين"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search Results Area / History List */}
            <div className="flex-1 max-h-[60vh] overflow-y-auto p-4 sm:p-5 space-y-6 scrollbar-thin">
              
              {!query && (
                <div className="space-y-4">
                  {/* Recent Searches */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                      <span className="flex items-center gap-1.5">
                        <History className="w-4 h-4" />
                        {language === "en" ? "Recent Searches" : "عمليات البحث الأخيرة"}
                      </span>
                      {historyList.length > 0 && (
                        <button
                          onClick={clearHistory}
                          className="hover:text-rose-500 text-slate-450 dark:hover:text-rose-400 font-bold flex items-center gap-1 transition-colors capitalize text-xs"
                        >
                          {language === "en" ? "Clear All" : "مسح الكل"}
                        </button>
                      )}
                    </div>

                    {historyList.length === 0 ? (
                      /* Premium empty state for Search History */
                      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 text-center bg-slate-50/20 dark:bg-slate-950/20">
                        <History className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2 animate-pulse" />
                        <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300">
                          {language === "en" ? "No Search History" : "لا يوجد سجل بحث"}
                        </h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                          {language === "en" ? "Your study queries will be persisted locally for easy access later." : "سيتم حفظ عبارات البحث الخاصة بك محلياً للوصول السريع إليها لاحقاً."}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {historyList.map((hist, idx) => (
                          <div
                            key={idx}
                            onClick={() => setQuery(hist)}
                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-650 cursor-pointer text-xs font-semibold transition-all group animate-fade-in"
                          >
                            <span>{hist}</span>
                            <button
                              onClick={(e) => deleteFromHistory(idx, e)}
                              className="p-0.5 rounded-full text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 group-hover:opacity-100 transition-all"
                              title="Delete Term"
                              aria-label="Delete Search Term"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Hot Tips widget */}
                  <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/30 dark:border-indigo-950/40 flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <h4 className="font-bold text-xs text-indigo-950 dark:text-indigo-400">
                        {language === "en" ? "StudyGen Global Engine Tip" : "نصيحة البحث الشامل من ستادي جين"}
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {language === "en" 
                          ? 'Press "/" anywhere to search, or use Cmd+K to launch the dashboard console. Type document difficulty, summaries, plan timeline, or tags to discover structured resources instantly!' 
                          : 'اضغط على زر "/" في أي مكان للبحث، أو استخدم الاختصار Cmd+K لفتح الكونسول الشامل. ابحث بصعوبة المستند، أو نوع الملف، أو حتى بملخصاتك لفرز المحتوى فورياً!'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {query && (
                <div>
                  {/* Results Count */}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-150 dark:border-slate-850 pb-2">
                    <span>
                      {language === "en" 
                        ? `Found ${totalResultsCount} Study Gen Results` 
                        : `تم العثور على ${totalResultsCount} نتيجة دراسية`}
                    </span>
                    {debouncedQuery !== query && (
                      <span className="text-[10px] lowercase italic text-indigo-500 animate-pulse font-normal">
                        {language === "en" ? "debouncing..." : "جاري الفرز الدراسي..."}
                      </span>
                    )}
                  </div>

                  {totalResultsCount === 0 ? (
                    /* Premium Empty State for No Results */
                    <div className="glass-panel p-10 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 text-center bg-slate-50/20 dark:bg-slate-950/20 max-w-md mx-auto space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-450 dark:text-slate-500">
                        <Search className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="font-display font-black text-slate-800 dark:text-white">
                          {language === "en" ? "No Study Materials Match" : "لم يتم العثور على نتائج دراسية"}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {language === "en"
                            ? `We couldn't find any documents, knowledge nodes, summaries, study plans, or quizzes matching "${query}".`
                            : `تعذر العثور على أي مستندات، ملخصات، خطط دراسية، أو اختبارات تحتوي على العبارة "${query}".`}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setQuery("");
                          setFilterType("all");
                          setFilterDocId("all");
                          setFilterDifficulty("all");
                          setFilterTag("all");
                          setFilterDate("all");
                          setFilterFavorites(false);
                          setFilterPinned(false);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        {language === "en" ? "Reset All Parameters" : "مسح كافة خيارات البحث"}
                      </button>
                    </div>
                  ) : (
                    /* Grouped & Categorized Results Layout (Lazy-loaded per section) */
                    <div className="space-y-6">
                      {Object.keys(groupedResults).map((groupKey) => {
                        const items = groupedResults[groupKey];
                        if (items.length === 0) return null;

                        return (
                          <div key={groupKey} className="space-y-2.5 animate-fade-in">
                            {/* Section Header */}
                            <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                              {getSourceIcon(groupKey)}
                              <span>{getTypeLabel(groupKey)} ({items.length})</span>
                            </h3>

                            {/* Section Results Items List */}
                            <div className="grid grid-cols-1 gap-2.5">
                              {items.map((item) => {
                                const isFocused = activeIndex >= 0 && filteredAndSortedResults[activeIndex]?.id === item.id;
                                const isFav = isItemFavorited(item);
                                const isPinned = isItemPinned(item);

                                return (
                                  <div
                                    key={item.id}
                                    onClick={() => handleOpenResult(item)}
                                    className={`p-4 rounded-2xl border text-start transition-all cursor-pointer relative group flex flex-col justify-between gap-3
                                      ${isFocused 
                                        ? "bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-500 shadow-md ring-2 ring-indigo-500/15" 
                                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800/80 hover:border-slate-350 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-850/40"
                                      }`}
                                    role="option"
                                    aria-selected={isFocused}
                                  >
                                    <div className="flex items-start justify-between gap-4">
                                      <div className="space-y-1.5 min-w-0 flex-1">
                                        {/* Title & Tags */}
                                        <div className="flex flex-wrap items-center gap-2">
                                          <h4 className="font-display font-black text-sm text-slate-900 dark:text-white group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors leading-tight truncate">
                                            {highlightText(item.title, debouncedQuery)}
                                          </h4>
                                          
                                          {/* Difficulty Badge */}
                                          {item.difficulty && item.difficulty !== "mixed" && (
                                            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full
                                              ${item.difficulty === "beginner" ? "bg-green-500/10 text-green-600 dark:text-green-400" : ""}
                                              ${item.difficulty === "intermediate" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : ""}
                                              ${item.difficulty === "advanced" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : ""}
                                            `}>
                                              {item.difficulty}
                                            </span>
                                          )}

                                          {/* Pin indicator */}
                                          {isPinned && (
                                            <span className="p-0.5 bg-indigo-500/10 text-indigo-500 rounded-lg" title="Pinned Item">
                                              <Pin className="w-3 h-3 fill-current" />
                                            </span>
                                          )}
                                          {/* Favorite indicator */}
                                          {isFav && (
                                            <span className="p-0.5 bg-amber-500/10 text-amber-500 rounded-lg" title="Favorited Item">
                                              <Star className="w-3 h-3 fill-current" />
                                            </span>
                                          )}
                                        </div>

                                        {/* Subtitle / Source info */}
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wide font-mono uppercase">
                                          {item.subtitle}
                                        </p>

                                        {/* Preview Content Text */}
                                        <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-sans line-clamp-2 break-words">
                                          {highlightText(item.preview.substring(0, 240), debouncedQuery)}
                                        </p>
                                      </div>

                                      {/* Quick Navigation Trigger Link */}
                                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-all shrink-0">
                                        <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                                      </div>
                                    </div>

                                    {/* Keyword Tags & Action Toolbar bottom */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 dark:border-slate-850 text-[10px]">
                                      {/* Keyword tags pills list */}
                                      <div className="flex flex-wrap gap-1.5 max-w-[65%]">
                                        {item.tags.slice(0, 3).map((tag, idx) => (
                                          <span
                                            key={idx}
                                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold tracking-wide uppercase"
                                          >
                                            {highlightText(tag, debouncedQuery)}
                                          </span>
                                        ))}
                                        {item.keywords.slice(0, 2).map((kw, idx) => (
                                          <span
                                            key={idx}
                                            className="px-2 py-0.5 rounded bg-indigo-50/50 dark:bg-indigo-950/10 text-indigo-600 dark:text-indigo-450 font-bold"
                                          >
                                            {highlightText(kw, debouncedQuery)}
                                          </span>
                                        ))}
                                      </div>

                                      {/* High-Fidelity Study Quick Actions Toolbar */}
                                      <div 
                                        className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        {/* Pin button */}
                                        <button
                                          onClick={() => toggleLocalPinned(item.id, item.type)}
                                          className={`p-1.5 rounded-lg border transition-all ${isPinned ? "border-indigo-200 dark:border-indigo-900 bg-indigo-50/30 text-indigo-600" : "border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
                                          title={isPinned ? "Unpin Item" : "Pin Item"}
                                          aria-label="Pin Search result"
                                        >
                                          <Pin className="w-3.5 h-3.5" />
                                        </button>

                                        {/* Favorite button */}
                                        <button
                                          onClick={() => toggleLocalFavorite(item.id, item.type)}
                                          className={`p-1.5 rounded-lg border transition-all ${isFav ? "border-amber-200 dark:border-amber-900 bg-amber-50/30 text-amber-500" : "border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
                                          title={isFav ? "Remove Favorite" : "Add Favorite"}
                                          aria-label="Favorite Search result"
                                        >
                                          <Star className="w-3.5 h-3.5" />
                                        </button>

                                        {/* Copy Link */}
                                        <button
                                          onClick={(e) => handleCopyLink(item, e)}
                                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                                          title="Copy Link to Result"
                                          aria-label="Copy search result resource URL"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>

                                        {/* Action: Study in Chat */}
                                        <button
                                          onClick={(e) => handleStudyInChat(item, e)}
                                          className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/60 text-indigo-650 dark:text-indigo-450 font-bold transition-all flex items-center gap-1 border border-indigo-100 dark:border-indigo-900/30"
                                          title="Active chat review session"
                                        >
                                          <MessageSquare className="w-3 h-3" />
                                          <span>{language === "en" ? "Study" : "دراسة"}</span>
                                        </button>

                                        {/* Action: Explain AI */}
                                        <button
                                          onClick={(e) => handleExplainItem(item, e)}
                                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 text-emerald-650 dark:text-emerald-400 font-bold transition-all flex items-center gap-1 border border-emerald-100 dark:border-emerald-900/20"
                                          title="Deconstruct concept explaining complex nodes"
                                        >
                                          <Sparkles className="w-3 h-3" />
                                          <span>{language === "en" ? "Explain" : "شرح"}</span>
                                        </button>

                                        {/* Action: Generate Quiz */}
                                        <button
                                          onClick={(e) => handleGenerateQuiz(item, e)}
                                          className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/30 dark:hover:bg-purple-950/50 text-purple-650 dark:text-purple-400 font-bold transition-all flex items-center gap-1 border border-purple-100 dark:border-purple-900/20"
                                          title="Test mastery with generated quizzes"
                                        >
                                          <Award className="w-3 h-3" />
                                          <span>{language === "en" ? "Quiz" : "اختبار"}</span>
                                        </button>

                                        {/* Action: Generate Flashcards */}
                                        <button
                                          onClick={(e) => handleGenerateFlashcards(item, e)}
                                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-650 dark:text-rose-450 font-bold transition-all flex items-center gap-1 border border-rose-100 dark:border-rose-900/20"
                                          title="Convert preview to flashcards decks"
                                        >
                                          <BookMarked className="w-3 h-3" />
                                          <span>{language === "en" ? "Flashcards" : "بطاقات"}</span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Premium Accessibility & Navigation Status Bar Footer */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm font-semibold">↑↓</kbd>
                  {language === "en" ? "Navigate" : "التنقل"}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm font-semibold">Enter</kbd>
                  {language === "en" ? "Open" : "فتح"}
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm font-semibold">Esc</kbd>
                  {language === "en" ? "Close" : "إغلاق"}
                </span>
              </div>
              <div>
                <span>{language === "en" ? "StudyGen Unified Index v1.1" : "ستادي جين محرك الفرز الشامل v1.1"}</span>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
