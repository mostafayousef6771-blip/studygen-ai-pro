import React, { useState, useMemo, useEffect } from "react";
import {
  BookOpen,
  Pin,
  Star,
  Folder,
  FolderPlus,
  FileText,
  ChevronRight,
  ChevronLeft,
  Plus,
  ArrowRight,
  Copy,
  Check,
  MessageSquare,
  HelpCircle,
  Activity,
  Info,
  Layers,
  Tag,
  Cpu,
  Clock,
  Share2,
  Compass,
  Network,
  ArrowUpRight,
  CheckSquare,
  Sparkles,
  Bookmark,
  Trash2,
  ListFilter,
  LayoutGrid
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { KnowledgeNode, DocumentItem, Language } from "../types";
import { useToast } from "../providers/ToastProvider";
import { analyticsStore } from "../services/analyticsStore";
import { ModuleUploader } from "./ModuleUploader";

interface KnowledgeBaseViewProps {
  knowledgeNodes: KnowledgeNode[];
  documents: DocumentItem[];
  summaries: any[];
  quizzes: any[];
  flashcardDecks: any[];
  language: Language;
  t: any;
  navigateTo: (view: any) => void;
  createChatSession?: (title: string) => any;
  addChatMessage?: (sessionId: string, role: "user" | "assistant", content: string) => string;
  addDocument: (name: string, size: string, content?: string, fileType?: string) => any;
  deleteDocument: (id: string) => void;
}

export function KnowledgeBaseView({
  knowledgeNodes = [],
  documents = [],
  summaries = [],
  quizzes = [],
  flashcardDecks = [],
  language,
  t,
  navigateTo,
  createChatSession,
  addChatMessage,
  addDocument,
  deleteDocument
}: KnowledgeBaseViewProps) {
  const { showToast } = useToast();

  // Active Document Selector state
  const [activeDocId, setActiveDocId] = useState<string | null>(() => {
    return documents[0]?.id || null;
  });

  // Selected Node State
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Persistent States (Pinned, Favorites, Collections)
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("studygen_kb_pinned");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("studygen_kb_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [collections, setCollections] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("studygen_kb_collections");
      return saved ? JSON.parse(saved) : [
        language === "en" ? "Core Definitions" : "المصطلحات الأساسية",
        language === "en" ? "Formulas & Rules" : "القوانين والقواعد",
        language === "en" ? "Exam Preparation" : "الاستعداد للامتحان"
      ];
    } catch {
      return ["Core Definitions", "Formulas & Rules", "Exam Preparation"];
    }
  });

  const [nodeCollections, setNodeCollections] = useState<{ [nodeId: string]: string[] }>(() => {
    try {
      const saved = localStorage.getItem("studygen_kb_node_collections");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Sidebar Filter Selection
  // "all" | "pinned" | "favorites" | "source-[type]" | "doc-[id]" | "collection-[name]" | "difficulty-[type]"
  const [activeFilter, setActiveFilter] = useState<string>("all");

  // Sorting Mode
  // "newest" | "oldest" | "title-asc" | "title-desc" | "difficulty"
  const [sortMode, setSortMode] = useState<string>("newest");

  // View Mode
  const [viewMode, setViewMode] = useState<"grid" | "graph">("grid");

  // New Collection Dialog State
  const [newCollectionName, setNewCollectionName] = useState("");
  const [showNewCollectionModal, setShowNewCollectionModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Persist Lists
  useEffect(() => {
    localStorage.setItem("studygen_kb_pinned", JSON.stringify(pinnedIds));
  }, [pinnedIds]);

  useEffect(() => {
    localStorage.setItem("studygen_kb_favorites", JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem("studygen_kb_collections", JSON.stringify(collections));
  }, [collections]);

  useEffect(() => {
    localStorage.setItem("studygen_kb_node_collections", JSON.stringify(nodeCollections));
  }, [nodeCollections]);

  // Track node visits in analytics
  useEffect(() => {
    if (selectedNodeId) {
      analyticsStore.addToSet("knowledgeNodesVisited", selectedNodeId);
    }
  }, [selectedNodeId]);

  // Sync pinned nodes with analytics
  useEffect(() => {
    analyticsStore.updateMetric("pinnedConcepts", pinnedIds);
  }, [pinnedIds]);

  // Sync favorite nodes with analytics
  useEffect(() => {
    analyticsStore.updateMetric("favorites", favoriteIds);
  }, [favoriteIds]);

  // Helpers for Document names
  const getDocumentName = (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    return doc ? doc.name : language === "en" ? "External Resource" : "مصدر خارجي";
  };

  // Helper for difficulty labels
  const getDifficultyColor = (diff: string) => {
    switch (diff?.toLowerCase()) {
      case "beginner":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/20";
      case "intermediate":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/20";
      case "advanced":
        return "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-100 dark:border-rose-900/20";
      default:
        return "bg-slate-50 text-slate-700 dark:bg-slate-950/30 dark:text-slate-400 border-slate-100 dark:border-slate-900/20";
    }
  };

  const getDifficultyText = (diff: string) => {
    if (language === "ar") {
      switch (diff?.toLowerCase()) {
        case "beginner": return "مبتدئ";
        case "intermediate": return "متوسط";
        case "advanced": return "متقدم";
        default: return "متنوع";
      }
    }
    return diff ? diff.charAt(0).toUpperCase() + diff.slice(1) : "Mixed";
  };

  // Filtered and Sorted Nodes
  const filteredNodes = useMemo(() => {
    return knowledgeNodes.filter((node) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "pinned") return pinnedIds.includes(node.id);
      if (activeFilter === "favorites") return favoriteIds.includes(node.id);
      
      if (activeFilter.startsWith("source-")) {
        const type = activeFilter.replace("source-", "");
        return node.sourceType === type;
      }
      
      if (activeFilter.startsWith("doc-")) {
        const docId = activeFilter.replace("doc-", "");
        return node.documentId === docId;
      }

      if (activeFilter.startsWith("collection-")) {
        const colName = activeFilter.replace("collection-", "");
        return nodeCollections[node.id]?.includes(colName);
      }

      if (activeFilter.startsWith("difficulty-")) {
        const diff = activeFilter.replace("difficulty-", "");
        return node.difficulty?.toLowerCase() === diff;
      }

      return true;
    });
  }, [knowledgeNodes, activeFilter, pinnedIds, favoriteIds, nodeCollections]);

  const sortedNodes = useMemo(() => {
    const list = [...filteredNodes];
    return list.sort((a, b) => {
      if (sortMode === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortMode === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortMode === "title-asc") {
        return a.title.localeCompare(b.title);
      }
      if (sortMode === "title-desc") {
        return b.title.localeCompare(a.title);
      }
      if (sortMode === "difficulty") {
        const priority: { [key: string]: number } = { beginner: 1, intermediate: 2, advanced: 3, mixed: 4 };
        const pA = priority[a.difficulty?.toLowerCase()] || 5;
        const pB = priority[b.difficulty?.toLowerCase()] || 5;
        return pA - pB;
      }
      return 0;
    });
  }, [filteredNodes, sortMode]);

  // Active Selected Node Info
  const activeNode = useMemo(() => {
    return knowledgeNodes.find((n) => n.id === selectedNodeId) || null;
  }, [knowledgeNodes, selectedNodeId]);

  // Related nodes list
  const relatedNodes = useMemo(() => {
    if (!activeNode) return [];
    return knowledgeNodes.filter((n) => activeNode.relatedNodeIds?.includes(n.id));
  }, [knowledgeNodes, activeNode]);

  // Previous and Next nodes of the same document for sequential study
  const sequentialNodes = useMemo(() => {
    if (!activeNode) return { prev: null, next: null };
    const sameDocNodes = knowledgeNodes
      .filter((n) => n.documentId === activeNode.documentId && n.sourceType === "section")
      .sort((a, b) => a.id.localeCompare(b.id)); // sequential sorting by id/ordering

    const currentIndex = sameDocNodes.findIndex((n) => n.id === activeNode.id);
    if (currentIndex === -1) return { prev: null, next: null };

    return {
      prev: currentIndex > 0 ? sameDocNodes[currentIndex - 1] : null,
      next: currentIndex < sameDocNodes.length - 1 ? sameDocNodes[currentIndex + 1] : null
    };
  }, [knowledgeNodes, activeNode]);

  // Pin / Favorite Toggles
  const handleTogglePin = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
    showToast(
      language === "en" ? "Updated pinned state" : "تم تحديث حالة التثبيت",
      "success"
    );
  };

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
    showToast(
      language === "en" ? "Updated favorites" : "تم التحديث في المفضلة",
      "success"
    );
  };

  // Add / Remove from custom collections
  const handleToggleCollection = (nodeId: string, colName: string) => {
    setNodeCollections((prev) => {
      const list = prev[nodeId] || [];
      const updated = list.includes(colName)
        ? list.filter((c) => c !== colName)
        : [...list, colName];
      return { ...prev, [nodeId]: updated };
    });
    showToast(
      language === "en" ? "Collection membership updated" : "تم تحديث المجموعة",
      "success"
    );
  };

  // Create Collection
  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCollectionName.trim();
    if (!clean) return;
    if (collections.includes(clean)) {
      showToast(
        language === "en" ? "Collection already exists" : "المجموعة موجودة بالفعل",
        "error"
      );
      return;
    }
    setCollections((prev) => [...prev, clean]);
    setNewCollectionName("");
    setShowNewCollectionModal(false);
    showToast(
      language === "en" ? `Created collection: ${clean}` : `تم إنشاء المجموعة: ${clean}`,
      "success"
    );
  };

  const handleDeleteCollection = (colName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollections((prev) => prev.filter((c) => c !== colName));
    if (activeFilter === `collection-${colName}`) {
      setActiveFilter("all");
    }
    showToast(
      language === "en" ? "Collection deleted" : "تم حذف المجموعة",
      "success"
    );
  };

  // Copy simulated link
  const handleCopyLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const link = `${window.location.origin}/kb/node/${id}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedId(id);
      showToast(
        language === "en" ? "Node shareable link copied to clipboard!" : "تم نسخ رابط مشاركة المفهوم!",
        "success"
      );
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Study in Chat action
  const handleStudyInChat = (node: KnowledgeNode, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!createChatSession || !addChatMessage) {
      showToast(language === "en" ? "Chat service not ready" : "خدمة المحادثة غير جاهزة", "error");
      return;
    }
    const sessionTitle = `${language === "en" ? "Study" : "دراسة"}: ${node.title}`;
    const session = createChatSession(sessionTitle);
    if (session) {
      const prompt = language === "en" 
        ? `I want to study the topic "${node.title}" from "${getDocumentName(node.documentId)}". Here is the summary context:\n\n${node.summary}\n\nPlease explain this topic deeper, provide practical examples, and ask me 2 understanding questions.`
        : `أريد دراسة موضوع "${node.title}" من مستند "${getDocumentName(node.documentId)}". إليك ملخص السياق:\n\n${node.summary}\n\nيرجى شرح هذا الموضوع بشكل أعمق، وتقديم أمثلة عملية، وطرح سؤالين لفهم مدى استيعابي.`;
      
      addChatMessage(session.id, "user", prompt);
      navigateTo("chat");
      showToast(
        language === "en" ? "Started deep topic study in AI Assistant!" : "تم بدء جلسة دراسة عميقة في المساعد الذكي!",
        "success"
      );
    }
  };

  // Auto select first node if available
  useEffect(() => {
    if (sortedNodes.length > 0 && !selectedNodeId) {
      setSelectedNodeId(sortedNodes[0].id);
    }
  }, [sortedNodes, selectedNodeId]);

  return (
    <div className="flex flex-col h-full min-h-[80vh] w-full bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden animate-fade-in font-sans">
      
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/20">
            <Network className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-slate-950 dark:text-white flex items-center gap-2">
              {language === "en" ? "Knowledge Base Engine" : "محرك قاعدة المعرفة"}
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/30">
                {language === "en" ? "Foundational Graph" : "الرسم البياني للتأسيس"}
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {language === "en"
                ? "Unified visual and semantic learning architecture of all processed documents."
                : "بنية تعليمية مرئية ودلالية موحدة لجميع المستندات التي تمت معالجتها."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 sm:mt-0">
          <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800/50 flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span>
              {language === "en" ? "Knowledge Nodes" : "عقد المعرفة"}:{" "}
              <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{knowledgeNodes.length}</strong>
            </span>
          </div>

          <button
            onClick={() => {
              if (documents.length === 0) {
                showToast(
                  language === "en" ? "Please upload documents in Dashboard first." : "يرجى رفع المستندات من لوحة التحكم أولاً.",
                  "info"
                );
                navigateTo("dashboard");
              } else {
                navigateTo("dashboard");
              }
            }}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white font-bold text-xs transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === "en" ? "Ingest Materials" : "استيراد مواد دراسية"}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 flex-col lg:flex-row min-h-0 overflow-hidden">
        
        {/* LEFT PANEL: Sidebar Filters */}
        <div className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-900 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md p-4 flex flex-col gap-5 overflow-y-auto max-h-64 lg:max-h-none custom-scrollbar">
          
          {/* Quick Collections */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center justify-between">
              <span>{language === "en" ? "Collections" : "المجموعات"}</span>
              <button
                onClick={() => setShowNewCollectionModal(true)}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                title={language === "en" ? "Add Folder" : "إضافة مجلد"}
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </h3>

            <div className="space-y-1">
              <button
                onClick={() => setActiveFilter("all")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  activeFilter === "all"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{language === "en" ? "All Concepts" : "جميع المفاهيم"}</span>
                </div>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500">
                  {knowledgeNodes.length}
                </span>
              </button>

              <button
                onClick={() => setActiveFilter("pinned")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  activeFilter === "pinned"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Pin className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === "en" ? "Pinned Items" : "العناصر المثبتة"}</span>
                </div>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500">
                  {pinnedIds.length}
                </span>
              </button>

              <button
                onClick={() => setActiveFilter("favorites")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  activeFilter === "favorites"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                  <span>{language === "en" ? "Favorites" : "المفضلة"}</span>
                </div>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500">
                  {favoriteIds.length}
                </span>
              </button>
            </div>
          </div>

          {/* User Custom folders/bookmarks */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              {language === "en" ? "Study Folders" : "مجلدات الدراسة"}
            </h3>
            <div className="space-y-1">
              {collections.map((col) => {
                const count = knowledgeNodes.filter((n) => nodeCollections[n.id]?.includes(col)).length;
                return (
                  <button
                    key={col}
                    onClick={() => setActiveFilter(`collection-${col}`)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition group ${
                      activeFilter === `collection-${col}`
                        ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden truncate">
                      <Folder className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                      <span className="truncate">{col}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500">
                        {count}
                      </span>
                      {col !== "Core Definitions" && col !== "Formulas & Rules" && col !== "Exam Preparation" && (
                        <button
                          onClick={(e) => handleDeleteCollection(col, e)}
                          className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 p-0.5 transition"
                          title="Delete folder"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sources Filter */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              {language === "en" ? "Filter by Source Type" : "تصفية حسب نوع المصدر"}
            </h3>
            <div className="space-y-1">
              {[
                { id: "section", label: language === "en" ? "Document Sections" : "أقسام المستند", icon: FileText, color: "text-indigo-500" },
                { id: "summary", label: language === "en" ? "Summaries" : "الملخصات", icon: Sparkles, color: "text-purple-500" },
                { id: "flashcards", label: language === "en" ? "Flashcards" : "البطاقات التعليمية", icon: Bookmark, color: "text-pink-500" },
                { id: "quiz", label: language === "en" ? "Assessments" : "التقييمات والاختبارات", icon: HelpCircle, color: "text-amber-500" },
              ].map((src) => {
                const count = knowledgeNodes.filter((n) => n.sourceType === src.id).length;
                const Icon = src.icon;
                return (
                  <button
                    key={src.id}
                    onClick={() => setActiveFilter(`source-${src.id}`)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      activeFilter === `source-${src.id}`
                        ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`w-3.5 h-3.5 ${src.color}`} />
                      <span>{src.label}</span>
                    </div>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Documents filter list */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              {language === "en" ? "Filter by Document" : "تصفية حسب المستند"}
            </h3>
            <div className="space-y-1 max-h-48 overflow-y-auto custom-scrollbar">
              {documents.map((doc) => {
                const count = knowledgeNodes.filter((n) => n.documentId === doc.id).length;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setActiveFilter(`doc-${doc.id}`)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left ${
                      activeFilter === `doc-${doc.id}`
                        ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/10"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                    }`}
                  >
                    <span className="truncate max-w-[140px]">{doc.name}</span>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded-full text-slate-500 flex-shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              {language === "en" ? "Filter by Difficulty" : "تصفية حسب الصعوبة"}
            </h3>
            <div className="flex flex-wrap gap-1">
              {[
                { id: "beginner", label: language === "en" ? "Beginner" : "مبتدئ", style: "border-emerald-200 dark:border-emerald-900/30 text-emerald-600 hover:bg-emerald-50" },
                { id: "intermediate", label: language === "en" ? "Intermediate" : "متوسط", style: "border-amber-200 dark:border-amber-900/30 text-amber-600 hover:bg-amber-50" },
                { id: "advanced", label: language === "en" ? "Advanced" : "متقدم", style: "border-rose-200 dark:border-rose-900/30 text-rose-600 hover:bg-rose-50" }
              ].map((diff) => {
                const count = knowledgeNodes.filter((n) => n.difficulty?.toLowerCase() === diff.id).length;
                return (
                  <button
                    key={diff.id}
                    onClick={() => setActiveFilter(`difficulty-${diff.id}`)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition ${
                      activeFilter === `difficulty-${diff.id}`
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : `bg-white dark:bg-slate-900 ${diff.style}`
                    }`}
                  >
                    {diff.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* CENTER PANEL: Node list grid/workspace */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50 dark:bg-slate-950/50 p-6 overflow-y-auto custom-scrollbar">
          
          {/* Filtering bar details */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {language === "en" 
                  ? `Showing ${sortedNodes.length} of ${knowledgeNodes.length} nodes` 
                  : `عرض ${sortedNodes.length} من أصل ${knowledgeNodes.length} عقدة معرفية`}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 dark:text-slate-500">{language === "en" ? "Sort By:" : "ترتيب حسب:"}</span>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl px-2.5 py-1 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="newest">{language === "en" ? "Newest Ingested" : "الأحدث تاريخاً"}</option>
                <option value="oldest">{language === "en" ? "Oldest Ingested" : "الأقدم تاريخاً"}</option>
                <option value="title-asc">{language === "en" ? "Title (A-Z)" : "العنوان تصاعدياً"}</option>
                <option value="title-desc">{language === "en" ? "Title (Z-A)" : "العنوان تنازلياً"}</option>
                <option value="difficulty">{language === "en" ? "Difficulty Level" : "مستوى الصعوبة"}</option>
              </select>

              {/* Grid / Graph Layout Toggler */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 ml-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1 rounded-lg transition ${viewMode === "grid" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-slate-400 dark:text-slate-500 hover:text-slate-700"}`}
                  title={language === "en" ? "Grid View" : "عرض الشبكة"}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("graph")}
                  className={`p-1 rounded-lg transition ${viewMode === "graph" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-slate-400 dark:text-slate-500 hover:text-slate-700"}`}
                  title={language === "en" ? "Interactive Relationship Graph" : "مخطط العلاقات التفاعلي"}
                >
                  <Network className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Node cards layout */}
          {sortedNodes.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/60 max-w-lg mx-auto my-auto shadow-sm">
              <Layers className="w-12 h-12 text-slate-300 dark:text-slate-700 animate-bounce mb-4" />
              <h3 className="font-display text-lg font-black text-slate-800 dark:text-white">
                {language === "en" ? "No Knowledge Nodes Match" : "لا توجد عقد معرفية مطابقة"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs leading-relaxed">
                {language === "en" 
                  ? "Upload and process document files in the Dashboard to automatically ingest and generate semantic Knowledge Nodes."
                  : "ارفع مستنداتك الدراسية وعالجها من لوحة التحكم لتوليد عقد معرفية بشكل تلقائي ودلالي."}
              </p>
              <button
                onClick={() => navigateTo("dashboard")}
                className="mt-5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-550 transition shadow-sm"
              >
                {language === "en" ? "Go to Dashboard" : "الانتقال إلى لوحة التحكم"}
              </button>
            </div>
          ) : viewMode === "graph" ? (
            <div className="flex-1 min-h-[500px] relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between overflow-hidden">
              <div className="absolute top-4 left-4 z-10 bg-indigo-50/80 dark:bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {language === "en" ? "💡 Pro Tip: Click any node to focus and explore its local relationship graph." : "💡 تلميح: انقر على أي عقدة لتركيز الرسم البياني واستكشاف علاقاتها المحلية."}
              </div>
              
              <div className="flex-1 flex items-center justify-center min-h-[420px] select-none">
                {(() => {
                  const activeNode = sortedNodes.find(n => n.id === selectedNodeId) || sortedNodes[0];
                  if (!activeNode) return null;

                  const cx = 380;
                  const cy = 250;
                  
                  const relatedNodes = sortedNodes.filter(other => 
                    other.id !== activeNode.id && 
                    (activeNode.relatedNodeIds?.includes(other.id) || other.documentId === activeNode.documentId)
                  ).slice(0, 8);

                  const otherNodes = sortedNodes.filter(other => 
                    other.id !== activeNode.id && 
                    !relatedNodes.some(r => r.id === other.id)
                  ).slice(0, 10);

                  const nodesWithCoords = [
                    { node: activeNode, x: cx, y: cy, isCenter: true, isRelated: false }
                  ];

                  relatedNodes.forEach((other, index) => {
                    const angle = (index / relatedNodes.length) * 2 * Math.PI;
                    nodesWithCoords.push({
                      node: other,
                      x: cx + 150 * Math.cos(angle),
                      y: cy + 150 * Math.sin(angle),
                      isCenter: false,
                      isRelated: true
                    });
                  });

                  otherNodes.forEach((other, index) => {
                    const angle = (index / otherNodes.length) * 2 * Math.PI + (Math.PI / 8);
                    nodesWithCoords.push({
                      node: other,
                      x: cx + 260 * Math.cos(angle),
                      y: cy + 260 * Math.sin(angle),
                      isCenter: false,
                      isRelated: false
                    });
                  });

                  return (
                    <svg className="w-full h-[500px]" viewBox="0 0 760 500">
                      <defs>
                        <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
                          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>

                      <circle cx={cx} cy={cy} r="180" fill="url(#centerGlow)" />

                      {nodesWithCoords.map((item) => {
                        if (item.isCenter) return null;
                        const isDirectEdge = item.isRelated;
                        return (
                          <g key={`edge-${item.node.id}`}>
                            <line
                              x1={cx}
                              y1={cy}
                              x2={item.x}
                              y2={item.y}
                              stroke={isDirectEdge ? "url(#edgeGrad)" : "#e2e8f0"}
                              strokeWidth={isDirectEdge ? 2 : 1}
                              strokeDasharray={isDirectEdge ? "none" : "3 3"}
                              className="dark:stroke-slate-800"
                            />
                            {isDirectEdge && (
                              <circle r="3" fill="#818cf8">
                                <animateMotion
                                  dur={`${2 + Math.random() * 2}s`}
                                  repeatCount="indefinite"
                                  path={`M ${cx} ${cy} L ${item.x} ${item.y}`}
                                />
                              </circle>
                            )}
                          </g>
                        );
                      })}

                      {nodesWithCoords.map((item) => {
                        const isSelected = item.node.id === selectedNodeId;
                        const isCenter = item.isCenter;
                        const isPinned = pinnedIds.includes(item.node.id);
                        
                        let circleColor = "fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700";
                        let textColor = "fill-slate-600 dark:fill-slate-300";
                        let radius = 18;

                        if (isCenter) {
                          circleColor = "fill-indigo-600 stroke-indigo-400 dark:fill-indigo-500 dark:stroke-indigo-300";
                          textColor = "fill-indigo-900 dark:fill-indigo-200 font-bold";
                          radius = 28;
                        } else if (item.isRelated) {
                          circleColor = "fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950/40 dark:stroke-indigo-500";
                          textColor = "fill-slate-800 dark:fill-slate-200 font-semibold";
                          radius = 22;
                        }

                        if (isSelected && !isCenter) {
                          circleColor = "fill-amber-50 stroke-amber-500 dark:fill-amber-950/40 dark:stroke-amber-400";
                          radius = 24;
                        }

                        return (
                          <g
                            key={`node-${item.node.id}`}
                            className="cursor-pointer group select-none transition duration-150"
                            onClick={() => {
                              setSelectedNodeId(item.node.id);
                            }}
                          >
                            {isCenter && (
                              <circle
                                cx={cx}
                                cy={cy}
                                r={radius + 12}
                                fill="none"
                                stroke="#6366f1"
                                strokeWidth="1.5"
                                className="animate-pulse"
                              />
                            )}

                            <circle
                              cx={item.x}
                              cy={item.y}
                              r={radius}
                              className={`${circleColor} shadow-md transition-all group-hover:scale-110`}
                              strokeWidth={isSelected || isCenter ? 3 : 1.5}
                            />

                            {isPinned && (
                              <circle
                                cx={item.x + radius - 4}
                                cy={item.y - radius + 4}
                                r="5"
                                fill="#f59e0b"
                              />
                            )}

                            <text
                              x={item.x}
                              y={item.y + 4}
                              className="text-[10px] text-center font-mono font-black"
                              textAnchor="middle"
                              fill={isCenter ? "#ffffff" : isSelected ? "#f59e0b" : "#4f46e5"}
                            >
                              {item.node.sourceType === "quiz" ? "❓" : item.node.sourceType === "flashcards" ? "🗂️" : "📄"}
                            </text>

                            <text
                              x={item.x}
                              y={item.y + radius + 15}
                              className={`text-[10px] text-center ${textColor} pointer-events-none`}
                              textAnchor="middle"
                            >
                              {item.node.title.length > 20
                                ? `${item.node.title.substring(0, 18)}...`
                                : item.node.title}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  );
                })()}
              </div>

              {(() => {
                const activeNode = sortedNodes.find(n => n.id === selectedNodeId) || sortedNodes[0];
                return activeNode ? (
                  <div className="bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
                    <div className="flex-1 min-w-0 pr-4">
                      <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{activeNode.sourceType}</span>
                      <h5 className="text-xs font-black text-slate-800 dark:text-white truncate">{activeNode.title}</h5>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1">{activeNode.summary}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleStudyInChat(activeNode)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-[10px] hover:bg-indigo-550 transition flex items-center gap-1 shadow-xs"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>{language === "en" ? "Study Topic" : "دراسة الموضوع"}</span>
                      </button>
                    </div>
                  </div>
                ) : null;
              })()}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {sortedNodes.map((node) => {
                  const isPinned = pinnedIds.includes(node.id);
                  const isFav = favoriteIds.includes(node.id);
                  const isSelected = node.id === selectedNodeId;

                  return (
                    <motion.div
                      layout
                      key={node.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`group relative flex flex-col justify-between p-5 rounded-2xl border text-left cursor-pointer transition bg-white dark:bg-slate-900 ${
                        isSelected
                          ? "ring-2 ring-indigo-500 border-indigo-200 dark:border-indigo-800 shadow-md"
                          : "border-slate-200/50 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-950 shadow-sm hover:shadow-md"
                      }`}
                    >
                      {/* Badge indicator on type */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {node.sourceType}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getDifficultyColor(node.difficulty)}`}>
                            {getDifficultyText(node.difficulty)}
                          </span>
                        </div>

                        {/* Top quick pin/favorite triggers */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => handleTogglePin(node.id, e)}
                            className={`p-1.5 rounded-lg transition ${
                              isPinned ? "text-amber-500 bg-amber-50 dark:bg-amber-950/20" : "text-slate-400 hover:text-amber-500"
                            }`}
                            title={language === "en" ? "Pin Concept" : "تثبيت المفهوم"}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleToggleFavorite(node.id, e)}
                            className={`p-1.5 rounded-lg transition ${
                              isFav ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20" : "text-slate-400 hover:text-yellow-500"
                            }`}
                            title={language === "en" ? "Add to Favorites" : "إضافة إلى المفضلة"}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? "fill-yellow-500" : ""}`} />
                          </button>
                        </div>
                      </div>

                      {/* Content block */}
                      <div className="flex-1 mb-4">
                        <h4 className="font-display font-black text-sm text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition mb-1.5 line-clamp-2">
                          {node.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {node.summary}
                        </p>
                      </div>

                      {/* Keywords & Stats footer */}
                      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {node.keywords && node.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {node.keywords.slice(0, 4).map((kw) => (
                              <span
                                key={kw}
                                className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400"
                              >
                                #{kw}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
                          <span className="truncate max-w-[140px] font-semibold text-slate-500 dark:text-slate-400">
                            {getDocumentName(node.documentId)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Network className="w-3 h-3 text-indigo-400" />
                            <strong>{node.relatedNodeIds?.length || 0}</strong> {language === "en" ? "Relations" : "علاقات"}
                          </span>
                        </div>
                      </div>

                      {/* Action hover card overlay for extreme premium accessibility */}
                      <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition duration-150 flex items-center gap-1.5 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-sm p-1 rounded-xl shadow-lg border border-slate-200/50 dark:border-slate-800/50">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStudyInChat(node);
                          }}
                          className="p-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400"
                          title={language === "en" ? "Study in Chat" : "دراسة في الدردشة"}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleCopyLink(node.id, e)}
                          className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                          title={language === "en" ? "Copy Link" : "نسخ الرابط"}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

        </div>

        {/* RIGHT PANEL: Node Details and Semantic Relations */}
        <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950/90 p-6 flex flex-col justify-between overflow-y-auto max-h-96 lg:max-h-none custom-scrollbar">
          
          {activeNode ? (
            <div className="space-y-6 flex-1 flex flex-col">
              
              {/* Heading card details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 border border-indigo-150 dark:border-indigo-900/30">
                    {activeNode.sourceType.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleTogglePin(activeNode.id)}
                      className={`p-1.5 rounded-xl border transition ${
                        pinnedIds.includes(activeNode.id)
                          ? "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30"
                          : "text-slate-400 border-slate-200 dark:border-slate-800 hover:text-amber-500"
                      }`}
                      title="Pin Concept"
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleToggleFavorite(activeNode.id)}
                      className={`p-1.5 rounded-xl border transition ${
                        favoriteIds.includes(activeNode.id)
                          ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900/30"
                          : "text-slate-400 border-slate-200 dark:border-slate-800 hover:text-yellow-500"
                      }`}
                      title="Favorite"
                    >
                      <Star className={`w-4 h-4 ${favoriteIds.includes(activeNode.id) ? "fill-yellow-500" : ""}`} />
                    </button>
                  </div>
                </div>

                <h2 className="font-display font-black text-lg text-slate-900 dark:text-white leading-tight">
                  {activeNode.title}
                </h2>
                
                {/* Meta properties */}
                <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                  <span className={`px-2 py-0.5 rounded-lg border font-bold ${getDifficultyColor(activeNode.difficulty)}`}>
                    {getDifficultyText(activeNode.difficulty)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(activeNode.createdAt).toLocaleDateString(language === "en" ? "en" : "ar-EG")}
                  </span>
                </div>
              </div>

              {/* Node Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {language === "en" ? "Knowledge Abstract" : "ملخص المفهوم"}
                </h4>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-h-60 overflow-y-auto selection:bg-indigo-500/30 select-text font-sans">
                  {activeNode.summary}
                </div>
              </div>

              {/* Study Folders selector */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {language === "en" ? "Organize into Folders" : "تنظيم في مجلدات"}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {collections.map((col) => {
                    const isMember = nodeCollections[activeNode.id]?.includes(col);
                    return (
                      <button
                        key={col}
                        onClick={() => handleToggleCollection(activeNode.id, col)}
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-xl border transition flex items-center gap-1.5 ${
                          isMember
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "bg-transparent border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                        }`}
                      >
                        <Folder className="w-3 h-3 flex-shrink-0" />
                        <span>{col}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Source Details */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {language === "en" ? "Resource Origin" : "أصل ومصدر المعرفة"}
                </h4>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40 bg-white dark:bg-slate-900">
                  <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {getDocumentName(activeNode.documentId)}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {activeNode.sectionId ? `${language === "en" ? "Structured Segment" : "قسم منظم"}: #${activeNode.sectionId}` : language === "en" ? "Processed Attachment" : "ملحق تمت معالجته"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Previous / Next Node Controls (Sequential Study Flow) */}
              {(sequentialNodes.prev || sequentialNodes.next) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {language === "en" ? "Sequential Curriculum" : "منهج دراسي متسلسل"}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {sequentialNodes.prev ? (
                      <button
                        onClick={() => setSelectedNodeId(sequentialNodes.prev!.id)}
                        className="flex flex-col p-2.5 text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-900 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition text-slate-700 dark:text-slate-300"
                      >
                        <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider mb-0.5">{language === "en" ? "Previous" : "السابق"}</span>
                        <span className="text-[10px] font-semibold truncate leading-snug w-full">{sequentialNodes.prev.title}</span>
                      </button>
                    ) : (
                      <div className="p-2.5 text-left rounded-xl border border-dashed border-slate-150 dark:border-slate-850 opacity-40 text-slate-400 text-[10px] flex items-center justify-center">
                        {language === "en" ? "Beginning of study" : "بداية المسار"}
                      </div>
                    )}

                    {sequentialNodes.next ? (
                      <button
                        onClick={() => setSelectedNodeId(sequentialNodes.next!.id)}
                        className="flex flex-col p-2.5 text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-900 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition text-slate-700 dark:text-slate-300"
                      >
                        <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider mb-0.5">{language === "en" ? "Next Topic" : "الموضوع التالي"}</span>
                        <span className="text-[10px] font-semibold truncate leading-snug w-full">{sequentialNodes.next.title}</span>
                      </button>
                    ) : (
                      <div className="p-2.5 text-left rounded-xl border border-dashed border-slate-150 dark:border-slate-850 opacity-40 text-slate-400 text-[10px] flex items-center justify-center">
                        {language === "en" ? "End of study" : "نهاية المسار"}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Semantic Relations & Connected Topics (Knowledge Graph Relations) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                  <Network className="w-4 h-4 text-indigo-500" />
                  <span>{language === "en" ? "Connected Topics & Graph Edges" : "المواضيع المتصلة وحواف الرسم البياني"}</span>
                </h4>

                {relatedNodes.length === 0 ? (
                  <div className="p-4 text-center rounded-2xl border border-dashed border-slate-100 dark:border-slate-800/80 text-xs text-slate-400 dark:text-slate-500">
                    {language === "en" ? "No connected conceptual relations mapped." : "لا توجد علاقات مفاهيمية متصلة حالياً."}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {relatedNodes.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={() => setSelectedNodeId(rel.id)}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/40 bg-slate-50/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 hover:border-indigo-200 dark:hover:border-indigo-900/40 cursor-pointer transition text-left"
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {rel.title}
                          </p>
                          <p className="text-[9px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            {rel.sourceType} • {getDifficultyText(rel.difficulty)}
                          </p>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Launch Action Suite */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                <button
                  onClick={() => handleStudyInChat(activeNode)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-bold transition shadow-sm"
                >
                  <MessageSquare className="w-4 h-4 text-indigo-200" />
                  <span>{language === "en" ? "Study This Topic in Chat" : "دراسة هذا الموضوع بالدردشة"}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => navigateTo("summaries")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    <span>{language === "en" ? "Summarize" : "ملخص"}</span>
                  </button>

                  <button
                    onClick={() => navigateTo("flashcards")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-pink-500" />
                    <span>{language === "en" ? "Flashcards" : "بطاقات"}</span>
                  </button>

                  <button
                    onClick={() => navigateTo("quizzes")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{language === "en" ? "Quiz" : "اختبار"}</span>
                  </button>

                  <button
                    onClick={() => navigateTo("ai-explain")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                  >
                    <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{language === "en" ? "Explain" : "شرح"}</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[300px]">
              <Compass className="w-10 h-10 text-slate-300 dark:text-slate-700 animate-spin mb-3" />
              <h4 className="font-display text-sm font-bold text-slate-800 dark:text-slate-200">
                {language === "en" ? "Explore Knowledge Base" : "استكشف قاعدة المعرفة"}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                {language === "en" 
                  ? "Select any card on the left grid to open deep metadata, connected nodes, sequentially mapped syllabus, and instant study actions."
                  : "اختر أي بطاقة معرفية من الجدول الأيمن لعرض خصائصها، العقد المرتبطة بها، والمنهج المتسلسل."}
              </p>
            </div>
          )}

        </div>

      </div>

      {/* New Collection Modal Popup */}
      {showNewCollectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 p-6 w-full max-w-md shadow-2xl animate-fade-in text-left">
            <h3 className="font-display font-black text-lg text-slate-900 dark:text-white mb-2">
              {language === "en" ? "Create Study Folder" : "إنشاء مجلد دراسي جديد"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              {language === "en" 
                ? "Organize semantic knowledge nodes together inside personalized bookmark collections."
                : "قم بتجميع وتنظيم عقد المعرفة الدلالية داخل مجموعات مفضلة مخصصة لك."}
            </p>

            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {language === "en" ? "Folder Name" : "اسم المجلد"}
                </label>
                <input
                  type="text"
                  required
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder={language === "en" ? "e.g., Core Theories" : "مثال: النظريات الأساسية"}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewCollectionName("");
                    setShowNewCollectionModal(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-250 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400 transition"
                >
                  {language === "en" ? "Cancel" : "إلغاء"}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition shadow-md"
                >
                  {language === "en" ? "Create Folder" : "إنشاء المجلد"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
