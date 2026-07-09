import React, { useState } from "react";
import { analyticsStore } from "../services/analyticsStore";
import { 
  FolderOpen, 
  Search, 
  FileText, 
  File, 
  Eye, 
  Trash2, 
  Edit2, 
  Star, 
  Download, 
  Grid, 
  List, 
  Sparkles, 
  Check, 
  X, 
  AlertCircle,
  FileCode,
  ArrowUpDown,
  Cpu,
  Layers,
  Clock,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  FileSpreadsheet
} from "lucide-react";
import { DocumentItem, Language, Translations } from "../types";
import { useToast } from "../providers/ToastProvider";
import { motion, AnimatePresence } from "motion/react";

interface DocumentsViewProps {
  documents: DocumentItem[];
  deleteDocument: (id: string) => void;
  renameDocument: (id: string, newName: string) => void;
  toggleFavoriteDocument: (id: string) => void;
  language: Language;
  t: Translations;
  setActiveView: (view: any) => void;
  summaries?: any[];
}

export function DocumentsView({
  documents,
  deleteDocument,
  renameDocument,
  toggleFavoriteDocument,
  language,
  t,
  setActiveView,
  summaries = [],
}: DocumentsViewProps) {
  const { showToast } = useToast();

  const getDecodedText = (dataUrl: string): string => {
    try {
      if (!dataUrl.startsWith("data:")) return dataUrl;
      const parts = dataUrl.split(",");
      if (parts.length < 2) return "";
      const meta = parts[0];
      const data = parts[1];
      if (meta.includes("base64")) {
        const binary = atob(data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        return new TextDecoder("utf-8").decode(bytes);
      } else {
        return decodeURIComponent(data);
      }
    } catch (e) {
      console.error("Error decoding file content", e);
      return "Unable to decode file content securely.";
    }
  };

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name-az" | "name-za">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Interaction Modals/Actions State
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [previewTab, setPreviewTab] = useState<"content" | "pipeline">("content");
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(null);
  const [renameDoc, setRenameDoc] = useState<DocumentItem | null>(null);

  const handlePreviewOpen = (doc: DocumentItem) => {
    setPreviewDoc(doc);
    setPreviewTab("content");
    setExpandedSectionId(null);
    analyticsStore.addToSet("documentsOpened", doc.id);
  };
  const [renameValue, setRenameValue] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Translations
  const loc = {
    en: {
      title: "Documents Library",
      subtitle: "Review, organize, and manage your uploaded textbooks, notes, and worksheets",
      searchPlaceholder: "Search document title...",
      filterType: "All Formats",
      gridMode: "Grid View",
      listMode: "List View",
      emptyStateTitle: "Your Library is Empty",
      emptyStateDesc: "You haven't uploaded any study materials yet. Go to the Dashboard to upload and index documents for your AI Assistant.",
      uploadCTA: "Go to Upload Center",
      readyStatus: "Indexed",
      favorite: "Favorite",
      unfavorite: "Unfavorite",
      rename: "Rename Document",
      delete: "Delete Document",
      download: "Download",
      open: "Preview File",
      sortNewest: "Newest Uploads",
      sortOldest: "Oldest Uploads",
      sortNameAZ: "Name (A - Z)",
      sortNameZA: "Name (Z - A)",
      allTypes: "All Files",
      pdfFiles: "PDF Documents",
      wordFiles: "Word (DOCX)",
      textFiles: "Text / Markdown",
      sheetFiles: "Spreadsheets (XLSX/CSV)",
      imageFiles: "Images",
      cancel: "Cancel",
      save: "Save Changes",
      confirmDeleteTitle: "Delete Study Material?",
      confirmDeleteDesc: "Are you sure you want to permanently delete this file? This will remove it from your knowledge base.",
      previewTitle: "Original Document View",
      previewDesc: "Direct secure reader preview of your original uploaded file. No AI summary is processed.",
      downloadToast: "Starting secure local download of your original uploaded file.",
      renameToast: "Document successfully renamed.",
      deleteToast: "Document removed from your knowledge base."
    },
    ar: {
      title: "مكتبة المستندات",
      subtitle: "راجع، نظّم، وأدر الكتب المرفوعة، والملخصات، والملفات الدراسية",
      searchPlaceholder: "ابحث عن اسم المستند...",
      filterType: "جميع الصيغ",
      gridMode: "عرض الشبكة",
      listMode: "عرض القائمة",
      emptyStateTitle: "مكتبتك فارغة حالياً",
      emptyStateDesc: "لم تقم برفع أي مواد دراسية بعد. انتقل إلى لوحة التحكم لرفع وفهرسة مستنداتك لتفعيل المساعد الذكي.",
      uploadCTA: "الذهاب لمركز الرفع",
      readyStatus: "مفهرس",
      favorite: "تفضيل",
      unfavorite: "إلغاء التفضيل",
      rename: "إعادة تسمية المستند",
      delete: "حذف المستند",
      download: "تحميل",
      open: "معاينة الملف",
      sortNewest: "الأحدث رفعاً",
      sortOldest: "الأقدم رفعاً",
      sortNameAZ: "الاسم (أ - ي)",
      sortNameZA: "الاسم (ي - أ)",
      allTypes: "جميع الملفات",
      pdfFiles: "ملفات PDF",
      wordFiles: "ملفات Word",
      textFiles: "ملفات نصية",
      sheetFiles: "جداول البيانات",
      imageFiles: "الصور المرفوعة",
      cancel: "إلغاء",
      save: "حفظ التغييرات",
      confirmDeleteTitle: "هل تريد حذف الملف؟",
      confirmDeleteDesc: "هل أنت متأكد من رغبتك في حذف هذا الملف نهائياً؟ سيؤدي ذلك لإزالته من قاعدة معرفة الذكاء الاصطناعي.",
      previewTitle: "قارئ المستندات ومساحة الذكاء الاصطناعي",
      previewDesc: "عرض النص الكامل للدراسة نشط مع دعم المساعد الذكي المدمج في هذه المساحة.",
      downloadToast: "جاري بدء التحميل الآمن لتمثيل المستند الخاص بك.",
      renameToast: "تم تعديل اسم المستند بنجاح.",
      deleteToast: "تمت إزالة المستند من قاعدة معرفتك."
    }
  }[language];

  // Helper to categorize file icons
  const getFileIconInfo = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    switch (ext) {
      case "pdf":
        return { icon: FileText, colorClass: "text-rose-500 dark:text-rose-400", bgClass: "bg-rose-50 dark:bg-rose-950/25 border-rose-200/40 dark:border-rose-900/10", typeLabel: "PDF" };
      case "docx":
        return { icon: FileText, colorClass: "text-blue-500 dark:text-blue-400", bgClass: "bg-blue-50 dark:bg-blue-950/25 border-blue-200/40 dark:border-blue-900/10", typeLabel: "DOCX" };
      case "csv":
      case "xlsx":
        return { icon: FileCode, colorClass: "text-emerald-500 dark:text-emerald-400", bgClass: "bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200/40 dark:border-emerald-900/10", typeLabel: "Sheet" };
      case "png":
      case "jpg":
      case "jpeg":
        return { icon: File, colorClass: "text-purple-500 dark:text-purple-400", bgClass: "bg-purple-50 dark:bg-purple-950/25 border-purple-200/40 dark:border-purple-900/10", typeLabel: "Image" };
      case "txt":
      case "md":
        return { icon: FileText, colorClass: "text-amber-500 dark:text-amber-400", bgClass: "bg-amber-50 dark:bg-amber-950/25 border-amber-200/40 dark:border-amber-900/10", typeLabel: "Text" };
      default:
        return { icon: FileText, colorClass: "text-indigo-500 dark:text-indigo-400", bgClass: "bg-indigo-50 dark:bg-indigo-950/25 border-indigo-200/40 dark:border-indigo-900/10", typeLabel: "Doc" };
    }
  };

  // Filter logic
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const ext = doc.name.split(".").pop()?.toLowerCase() || "";

    if (selectedType === "all") return matchesSearch;
    if (selectedType === "pdf") return matchesSearch && ext === "pdf";
    if (selectedType === "word") return matchesSearch && ext === "docx";
    if (selectedType === "text") return matchesSearch && (ext === "txt" || ext === "md");
    if (selectedType === "sheets") return matchesSearch && (ext === "csv" || ext === "xlsx");
    if (selectedType === "images") return matchesSearch && ["png", "jpg", "jpeg"].includes(ext);

    return matchesSearch;
  });

  // Sorting logic
  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
    }
    if (sortBy === "name-az") {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === "name-za") {
      return b.name.localeCompare(a.name);
    }
    return 0;
  });

  // Action Handlers
  const handleFavoriteToggle = (id: string, name: string, isFav: boolean) => {
    toggleFavoriteDocument(id);
    const textEn = isFav ? `Removed ${name} from favorites` : `Marked ${name} as favorite`;
    const textAr = isFav ? `تمت إزالة ${name} من المفضلة` : `تم تمييز ${name} كمفضل`;
    showToast(language === "en" ? textEn : textAr, "success");
  };

  const handleRenameInit = (doc: DocumentItem) => {
    setRenameDoc(doc);
    setRenameValue(doc.name);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameDoc || !renameValue.trim()) return;

    renameDocument(renameDoc.id, renameValue.trim());
    showToast(loc.renameToast, "success");
    setRenameDoc(null);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleDeleteConfirm = () => {
    if (!deleteConfirmId) return;
    deleteDocument(deleteConfirmId);
    showToast(loc.deleteToast, "success");
    setDeleteConfirmId(null);
    if (previewDoc?.id === deleteConfirmId) {
      setPreviewDoc(null);
    }
  };

  const handleDownloadFile = (doc: DocumentItem) => {
    showToast(loc.downloadToast, "success");
    const element = document.createElement("a");
    if (doc.content) {
      element.href = doc.content;
    } else {
      const fileContent = `Original Document Backup\n\nFile Name: ${doc.name}\nFile Size: ${doc.size}\nUploaded At: ${doc.uploadedAt}\n`;
      const file = new Blob([fileContent], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
    }
    element.download = doc.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Title Header with Workspace Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
            <FolderOpen className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-slate-900 dark:text-white text-lg md:text-xl">
              {loc.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {loc.subtitle}
            </p>
          </div>
        </div>

        {/* Global Action CTA to Dashboard for Uploading */}
        <button
          onClick={() => setActiveView("dashboard")}
          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-bold shadow-md shadow-indigo-600/15 transition-all duration-200"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{loc.uploadCTA}</span>
        </button>
      </div>

      {documents.length === 0 ? (
        /* PREMIUM EMPTY STATE */
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-10 sm:p-16 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 text-center max-w-2xl mx-auto space-y-6 mt-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-indigo-950 flex items-center justify-center mx-auto text-indigo-500 shadow-sm">
            <FolderOpen className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="font-display text-lg font-black text-slate-800 dark:text-slate-200">
              {loc.emptyStateTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
              {loc.emptyStateDesc}
            </p>
          </div>
          <button
            onClick={() => setActiveView("dashboard")}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-bold shadow-md transition-all duration-200 hover:-translate-y-0.5 inline-block"
          >
            {loc.uploadCTA}
          </button>
        </motion.div>
      ) : (
        /* DOCUMENTS CONTROLS AND LISTING */
        <div className="space-y-6">
          
          {/* SEARCH, SORT, AND VIEW FILTERS BAR */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder={loc.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-850 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm transition-all"
                aria-label={loc.searchPlaceholder}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear Search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter by Format Select */}
            <div className="md:col-span-3">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 dark:border-slate-850 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm cursor-pointer"
                aria-label="Filter by file type"
              >
                <option value="all">{loc.allTypes}</option>
                <option value="pdf">{loc.pdfFiles}</option>
                <option value="word">{loc.wordFiles}</option>
                <option value="text">{loc.textFiles}</option>
                <option value="sheets">{loc.sheetFiles}</option>
                <option value="images">{loc.imageFiles}</option>
              </select>
            </div>

            {/* Sort by Select */}
            <div className="md:col-span-2.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 dark:border-slate-850 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm cursor-pointer"
                aria-label="Sort documents"
              >
                <option value="newest">{loc.sortNewest}</option>
                <option value="oldest">{loc.sortOldest}</option>
                <option value="name-az">{loc.sortNameAZ}</option>
                <option value="name-za">{loc.sortNameZA}</option>
              </select>
            </div>

            {/* Grid / List View Toggles */}
            <div className="md:col-span-1.5 flex items-center justify-end gap-1 shrink-0">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2.5 rounded-xl border transition-all ${
                  viewMode === "grid"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30"
                    : "border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                }`}
                title={loc.gridMode}
                aria-label={loc.gridMode}
                aria-pressed={viewMode === "grid"}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2.5 rounded-xl border transition-all ${
                  viewMode === "list"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30"
                    : "border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                }`}
                title={loc.listMode}
                aria-label={loc.listMode}
                aria-pressed={viewMode === "list"}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* ACTIVE FILTER SEARCH HINT */}
          {(searchQuery || selectedType !== "all") && (
            <div className="flex items-center justify-between bg-slate-100/50 dark:bg-slate-900/50 px-4 py-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-indigo-500" />
                <span>
                  {language === "en" 
                    ? `Found ${sortedDocuments.length} files matching your active filters.` 
                    : `تم العثور على ${sortedDocuments.length} ملفات تطابق عوامل التصفية.`}
                </span>
              </div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedType("all");
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
              >
                {language === "en" ? "Reset filters" : "إعادة التعيين"}
              </button>
            </div>
          )}

          {/* LIST/GRID CARDS CONTAINER */}
          {sortedDocuments.length === 0 ? (
            <div className="py-20 text-center glass-panel rounded-3xl border border-slate-200/40 dark:border-slate-800/30 p-8">
              <AlertCircle className="w-8 h-8 text-slate-450 mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {language === "en" ? "No matches found" : "لم يتم العثور على نتائج تطابق البحث"}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                {language === "en" 
                  ? "Try broadening your query, changing your format filter, or adjusting your search term."
                  : "جرب توسيع معايير البحث أو تغيير نوع الملف للحصول على نتائج أفضل."}
              </p>
            </div>
          ) : viewMode === "grid" ? (
            
            /* GRID VIEW MODE */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedDocuments.map((doc) => {
                const iconInfo = getFileIconInfo(doc.name);
                const FileIcon = iconInfo.icon;
                const uploadDate = new Date(doc.uploadedAt).toLocaleDateString(
                  language === "en" ? "en-US" : "ar-EG", 
                  { year: 'numeric', month: 'short', day: 'numeric' }
                );

                return (
                  <motion.div
                    key={doc.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="group glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-850 bg-white/40 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-900 hover:border-indigo-150 dark:hover:border-indigo-900/40 hover:shadow-lg hover:shadow-indigo-500/[0.02] transition-all duration-300 flex flex-col justify-between min-h-[175px]"
                  >
                    <div className="space-y-3.5">
                      {/* Top Bar: Icon, Favorite Star & Custom Badges */}
                      <div className="flex items-start justify-between gap-3">
                        <div className={`p-2.5 rounded-xl border ${iconInfo.bgClass} ${iconInfo.colorClass} shrink-0`}>
                          <FileIcon className="w-5.5 h-5.5" />
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0">
                          {/* Dynamic Processing Status Badge */}
                          {(() => {
                            const status = doc.processingStatus || "completed";
                            if (status === "queued") {
                              return (
                                <span className="text-[9px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-100/50 dark:border-amber-900/10 animate-pulse">
                                  {language === "en" ? "Queued" : "في الانتظار"}
                                </span>
                              );
                            }
                            if (status === "processing") {
                              return (
                                <span className="text-[9px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full border border-blue-100/50 dark:border-blue-900/10 flex items-center gap-1">
                                  <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                                  <span>{language === "en" ? "Processing..." : "جاري المعالجة..."}</span>
                                </span>
                              );
                            }
                            if (status === "failed") {
                              return (
                                <span className="text-[9px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full border border-rose-100/50 dark:border-rose-900/10">
                                  {language === "en" ? "Failed" : "فشلت المعالجة"}
                                </span>
                              );
                            }
                            return (
                              <span className="text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-100/50 dark:border-emerald-900/10">
                                {loc.readyStatus}
                              </span>
                            );
                          })()}
                          
                          {/* Favorite Star Icon */}
                          <button
                            onClick={() => handleFavoriteToggle(doc.id, doc.name, !!doc.favorite)}
                            className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                              doc.favorite 
                                ? "text-amber-500" 
                                : "text-slate-450 hover:text-slate-650 dark:text-slate-500"
                            }`}
                            title={doc.favorite ? loc.unfavorite : loc.favorite}
                            aria-label={doc.favorite ? loc.unfavorite : loc.favorite}
                          >
                            <Star className="w-4 h-4" fill={doc.favorite ? "currentColor" : "none"} />
                          </button>
                        </div>
                      </div>

                      {/* Meta Block: File Name & Type / size */}
                      <div className="space-y-1">
                        <h3 
                          className="font-bold text-xs text-slate-850 dark:text-slate-150 line-clamp-2 leading-snug group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors cursor-pointer"
                          onClick={() => handlePreviewOpen(doc)}
                          title={doc.name}
                        >
                          {doc.name}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                          <span>{iconInfo.typeLabel}</span>
                          <span>•</span>
                          <span>{doc.size}</span>
                        </div>
                        
                        {doc.processingStatus === "completed" && (
                          <div className="mt-2.5 flex items-center justify-between bg-slate-50 dark:bg-slate-900/40 p-2 rounded-lg border border-slate-100/50 dark:border-slate-800">
                            <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                              <FileText className="w-3 h-3 text-amber-500" />
                              <span>
                                {language === "en" 
                                  ? `${(summaries || []).filter(s => s.documentId === doc.id).length} summaries` 
                                  : `${(summaries || []).filter(s => s.documentId === doc.id).length} ملخصات`}
                              </span>
                            </span>
                            <button
                              onClick={() => setActiveView("summaries")}
                              className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold hover:underline flex items-center gap-0.5"
                              title={language === "en" ? "Summarize" : "تلخيص"}
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>{language === "en" ? "Summarize" : "تلخيص"}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Footer with buttons */}
                    <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 mt-4 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-medium">
                        {uploadDate}
                      </span>

                      {/* Grid Action Icons Row */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handlePreviewOpen(doc)}
                          className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-450 transition-colors"
                          title={loc.open}
                          aria-label={`${loc.open} ${doc.name}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRenameInit(doc)}
                          className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-450 transition-colors"
                          title={loc.rename}
                          aria-label={`${loc.rename} ${doc.name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDownloadFile(doc)}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-450 transition-colors"
                          title={loc.download}
                          aria-label={`${loc.download} ${doc.name}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(doc.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-450 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          title={loc.delete}
                          aria-label={`${loc.delete} ${doc.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            
            /* LIST VIEW MODE */
            <div className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-850 bg-white/30 dark:bg-slate-900/30 overflow-hidden divide-y divide-slate-100 dark:divide-slate-850">
              {sortedDocuments.map((doc) => {
                const iconInfo = getFileIconInfo(doc.name);
                const FileIcon = iconInfo.icon;
                const uploadDate = new Date(doc.uploadedAt).toLocaleDateString(
                  language === "en" ? "en-US" : "ar-EG", 
                  { year: 'numeric', month: 'short', day: 'numeric' }
                );

                return (
                  <motion.div
                    key={doc.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/60 dark:hover:bg-slate-900/60 transition-all duration-150"
                  >
                    {/* Left Column: Icon & Titles */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-xl border ${iconInfo.bgClass} ${iconInfo.colorClass} shrink-0`}>
                        <FileIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 
                          className="font-bold text-xs text-slate-850 dark:text-slate-150 hover:text-indigo-650 dark:hover:text-indigo-450 transition-colors truncate cursor-pointer"
                          onClick={() => handlePreviewOpen(doc)}
                          title={doc.name}
                        >
                          {doc.name}
                        </h3>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                          <span>{iconInfo.typeLabel}</span>
                          <span>•</span>
                          <span>{doc.size}</span>
                          <span>•</span>
                          <span>{uploadDate}</span>
                        </div>
                        
                        {doc.processingStatus === "completed" && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 bg-slate-50 dark:bg-slate-900/40 px-2 py-0.5 rounded border border-slate-100/50 dark:border-slate-800">
                              <FileText className="w-2.5 h-2.5 text-amber-500" />
                              <span>
                                {language === "en" 
                                  ? `${(summaries || []).filter(s => s.documentId === doc.id).length} summaries` 
                                  : `${(summaries || []).filter(s => s.documentId === doc.id).length} ملخصات`}
                              </span>
                            </span>
                            <button
                              onClick={() => setActiveView("summaries")}
                              className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold hover:underline flex items-center gap-0.5"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>{language === "en" ? "Summarize" : "تلخيص"}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Interactive actions and tags */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {/* Interactive Badge Tags */}
                      <div className="flex items-center gap-1.5">
                        {(() => {
                          const status = doc.processingStatus || "completed";
                          if (status === "queued") {
                            return (
                              <span className="text-[9px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-100/50 dark:border-amber-900/10 animate-pulse">
                                {language === "en" ? "Queued" : "في الانتظار"}
                              </span>
                            );
                          }
                          if (status === "processing") {
                            return (
                              <span className="text-[9px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full border border-blue-100/50 dark:border-blue-900/10 flex items-center gap-1">
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                                <span>{language === "en" ? "Processing..." : "جاري المعالجة..."}</span>
                              </span>
                            );
                          }
                          if (status === "failed") {
                            return (
                              <span className="text-[9px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full border border-rose-100/50 dark:border-rose-900/10">
                                {language === "en" ? "Failed" : "فشلت المعالجة"}
                              </span>
                            );
                          }
                          return (
                            <span className="text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-100/50 dark:border-emerald-900/10">
                              {loc.readyStatus}
                            </span>
                          );
                        })()}
                        
                        <button
                          onClick={() => handleFavoriteToggle(doc.id, doc.name, !!doc.favorite)}
                          className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                            doc.favorite 
                              ? "text-amber-500" 
                              : "text-slate-400 hover:text-slate-650 dark:text-slate-500"
                          }`}
                          title={doc.favorite ? loc.unfavorite : loc.favorite}
                        >
                          <Star className="w-3.5 h-3.5" fill={doc.favorite ? "currentColor" : "none"} />
                        </button>
                      </div>

                      {/* Divider */}
                      <div className="hidden sm:block h-4 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />

                      {/* Actions Buttons Row */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handlePreviewOpen(doc)}
                          className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          title={loc.open}
                          aria-label={`${loc.open} ${doc.name}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleRenameInit(doc)}
                          className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          title={loc.rename}
                          aria-label={`${loc.rename} ${doc.name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDownloadFile(doc)}
                          className="p-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                          title={loc.download}
                          aria-label={`${loc.download} ${doc.name}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(doc.id)}
                          className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          title={loc.delete}
                          aria-label={`${loc.delete} ${doc.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* RENAME MODAL PANEL */}
      <AnimatePresence>
        {renameDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRenameDoc(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl z-10 space-y-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rename-modal-title"
            >
              <div className="flex items-center justify-between">
                <h3 id="rename-modal-title" className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  {loc.rename}
                </h3>
                <button
                  onClick={() => setRenameDoc(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRenameSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="rename-input" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    {language === "en" ? "File Title" : "اسم الملف"}
                  </label>
                  <input
                    id="rename-input"
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    required
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setRenameDoc(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-500 dark:text-slate-400 text-xs font-bold transition-all"
                  >
                    {loc.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-550 text-white text-xs font-bold shadow-sm transition-all"
                  >
                    {loc.save}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-6 shadow-2xl z-10 space-y-4"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              aria-describedby="delete-modal-desc"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-500 shrink-0 mt-0.5">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 id="delete-modal-title" className="font-display font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {loc.confirmDeleteTitle}
                  </h3>
                  <p id="delete-modal-desc" className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {loc.confirmDeleteDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-500 dark:text-slate-400 text-xs font-bold transition-all"
                >
                  {loc.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-550 dark:bg-rose-700 dark:hover:bg-rose-600 text-white text-xs font-bold shadow-sm transition-all"
                >
                  {t.delete}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PREVIEW / WORKSPACE MODAL */}
      <AnimatePresence>
        {previewDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewDoc(null)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
              aria-hidden="true"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[85vh] flex flex-col justify-between shadow-2xl z-10 overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-modal-title"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-150 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/20">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-1.5 rounded-lg shrink-0 ${getFileIconInfo(previewDoc.name).bgClass} ${getFileIconInfo(previewDoc.name).colorClass}`}>
                    <FileText className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 id="preview-modal-title" className="font-display font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate">
                      {previewDoc.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                      {previewDoc.size} • {(() => {
                        const s = previewDoc.processingStatus || "completed";
                        if (s === "queued") return language === "en" ? "Queued" : "في الانتظار";
                        if (s === "processing") return language === "en" ? "Processing" : "جاري المعالجة";
                        if (s === "failed") return language === "en" ? "Processing Failed" : "فشلت المعالجة";
                        return loc.readyStatus;
                      })()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {/* Favorite */}
                  <button
                    onClick={() => handleFavoriteToggle(previewDoc.id, previewDoc.name, !!previewDoc.favorite)}
                    className={`p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                      previewDoc.favorite ? "text-amber-500" : "text-slate-400"
                    }`}
                    title={previewDoc.favorite ? loc.unfavorite : loc.favorite}
                  >
                    <Star className="w-4 h-4" fill={previewDoc.favorite ? "currentColor" : "none"} />
                  </button>

                  <button
                    onClick={() => setPreviewDoc(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Dynamic Interactive Tab Bar */}
              <div className="flex border-b border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 sticky top-0 z-10">
                <button
                  onClick={() => setPreviewTab("content")}
                  className={`px-4 py-3 text-xs font-bold border-b-2 transition-all ${
                    previewTab === "content"
                      ? "border-indigo-650 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  }`}
                >
                  {language === "en" ? "Document Content" : "محتوى المستند"}
                </button>
                <button
                  onClick={() => setPreviewTab("pipeline")}
                  className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                    previewTab === "pipeline"
                      ? "border-indigo-650 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{language === "en" ? "Pipeline & Insights" : "خط المعالجة والتحليلات"}</span>
                </button>
              </div>

              {/* Modal Scrollable Reader content */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50/30 dark:bg-slate-900/10">
                {/* State: Queued */}
                {(previewDoc.processingStatus === "queued") && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="p-4 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-500 animate-pulse border border-amber-100/50 dark:border-amber-900/10">
                      <Clock className="w-8 h-8" />
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                        {language === "en" ? "Document Queued for Processing" : "المستند قيد الانتظار للمعالجة"}
                      </h4>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-relaxed">
                        {language === "en" 
                          ? "This document is queued in our secure processing line. We are normalizing encoding parameters and setting up parsing buffers."
                          : "هذا المستند بانتظار بدء المعالجة في الخط الآمن. نقوم حالياً بتهيئة معايير الترميز وحواجز القراءة لضمان دقة الاستخراج."}
                      </p>
                    </div>
                  </div>
                )}

                {/* State: Processing */}
                {(previewDoc.processingStatus === "processing") && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 border border-indigo-100/50 dark:border-indigo-900/10">
                      <RefreshCw className="w-8 h-8 animate-spin" />
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <h4 className="font-bold text-xs sm:text-sm text-indigo-600 dark:text-indigo-400">
                        {language === "en" ? "Analyzing Document Structures..." : "جاري تحليل هيكل المستند..."}
                      </h4>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-relaxed">
                        {language === "en"
                          ? "Our pipeline is actively extracting plain text nodes, building indexes, and splitting content into logical sections for your AI Assistant."
                          : "يقوم خط المعالجة حالياً باستخراج النصوص وبناء الفهارس وتقسيم المحتوى إلى أقسام منطقية مخصصة للمساعد الذكي."}
                      </p>
                    </div>
                  </div>
                )}

                {/* State: Failed */}
                {previewDoc.processingStatus === "failed" && (
                  <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/35 space-y-4 text-start">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 shrink-0">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-rose-800 dark:text-rose-400">
                          {language === "en" ? "Automated Pipeline Failure" : "فشل خط المعالجة التلقائي"}
                        </h4>
                        <p className="text-[10px] text-rose-700/80 dark:text-rose-400/70 leading-relaxed font-semibold">
                          {previewDoc.errorMessage || (language === "en" ? "An extraction or structure error occurred during processing." : "حدث خطأ أثناء استخراج النص أو هيكلة المحتوى.")}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-rose-200/50 dark:border-rose-850/50 pt-3 space-y-2">
                      <p className="text-[10px] font-bold text-rose-800 dark:text-rose-400">
                        {language === "en" ? "Pipeline Troubleshooting Advice:" : "نصائح وإرشادات لحل المشكلة:"}
                      </p>
                      <ul className="text-[10px] text-slate-600 dark:text-slate-400 list-disc pl-4 space-y-1">
                        <li>{language === "en" ? "Ensure the file is not corrupted, empty, or password protected." : "تأكد من أن الملف ليس تالفاً أو فارغاً أو محمياً بكلمة مرور."}</li>
                        <li>{language === "en" ? "For PDF documents, check that they contain selectable, readable text (not raw un-OCR scanned pages)." : "بالنسبة لمستندات PDF، تحقق من أنها تحتوي على نص قابل للتحديد والقراءة (وليست مجرد صور ممسوحة ضوئياً بدون ميزة التعرف على الحروف)."}</li>
                        <li>{language === "en" ? "Try converting files into plain text (.txt) or markdown (.md) as a fallback." : "كحل بديل، جرب تحويل الملف إلى نص عادي (.txt) أو مستند ماركداون (.md)."}</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* State: Completed or Missing (Fallback completed) */}
                {(!previewDoc.processingStatus || previewDoc.processingStatus === "completed") && (
                  <>
                    {/* Content Tab */}
                    {previewTab === "content" && (
                      <div className="space-y-4">
                        <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/10 flex items-start gap-3">
                          <FileText className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                              {loc.previewTitle}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                              {loc.previewDesc}
                            </p>
                          </div>
                        </div>

                        {/* Simulated Document Pages Viewer */}
                        <div className="border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-slate-50 dark:bg-slate-950 p-6 font-serif text-slate-700 dark:text-slate-300 text-xs leading-relaxed space-y-3.5 shadow-inner">
                          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-2 mb-4 font-mono text-[9px] text-slate-400">
                            <span>{language === "en" ? "DOCUMENT SPECIFICATIONS" : "مواصفات المستند"}</span>
                            <span>{language === "en" ? "ORIGINAL SECURE PREVIEW" : "معاينة المستند الأصلي"}</span>
                          </div>
                          
                          {previewDoc.content ? (
                            <div className="space-y-4">
                              {/* If PDF */}
                              {previewDoc.name.toLowerCase().endsWith(".pdf") || (previewDoc.fileType && previewDoc.fileType.includes("pdf")) ? (
                                <div className="w-full h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white">
                                  <iframe src={previewDoc.content} className="w-full h-full border-none" title={previewDoc.name} />
                                </div>
                              ) : /* If Image */
                              previewDoc.name.toLowerCase().endsWith(".png") || previewDoc.name.toLowerCase().endsWith(".jpg") || previewDoc.name.toLowerCase().endsWith(".jpeg") || previewDoc.name.toLowerCase().endsWith(".gif") || (previewDoc.fileType && previewDoc.fileType.includes("image")) ? (
                                <div className="flex items-center justify-center p-2 bg-white dark:bg-slate-900 rounded-xl max-h-[320px] overflow-hidden border border-slate-200 dark:border-slate-800">
                                  <img src={previewDoc.content} alt={previewDoc.name} referrerPolicy="no-referrer" className="max-w-full max-h-[300px] object-contain rounded-lg animate-fade-in" />
                                </div>
                              ) : /* If Text/Markdown/CSV */
                              previewDoc.name.toLowerCase().endsWith(".txt") || previewDoc.name.toLowerCase().endsWith(".md") || previewDoc.name.toLowerCase().endsWith(".csv") || previewDoc.name.toLowerCase().endsWith(".js") || previewDoc.name.toLowerCase().endsWith(".ts") || previewDoc.name.toLowerCase().endsWith(".json") || (previewDoc.fileType && previewDoc.fileType.includes("text")) ? (
                                <div className="w-full max-h-[320px] overflow-y-auto p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left font-mono text-[11px] text-slate-800 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                                  {getDecodedText(previewDoc.content)}
                                </div>
                              ) : (
                                /* Default structured preview for other files */
                                <div className="space-y-4 font-sans text-xs">
                                  <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                    <span className="text-slate-400 font-medium">{language === "en" ? "File Name:" : "اسم الملف:"}</span>
                                    <span className="col-span-2 text-slate-800 dark:text-slate-200 font-semibold break-all">{previewDoc.name}</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                    <span className="text-slate-400 font-medium">{language === "en" ? "File Size:" : "حجم الملف:"}</span>
                                    <span className="col-span-2 text-slate-800 dark:text-slate-200 font-mono">{previewDoc.size}</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                    <span className="text-slate-400 font-medium">{language === "en" ? "Uploaded On:" : "تاريخ الرفع:"}</span>
                                    <span className="col-span-2 text-slate-800 dark:text-slate-200">
                                      {new Date(previewDoc.uploadedAt).toLocaleString(language === "en" ? "en-US" : "ar-EG")}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                    <span className="text-slate-400 font-medium">{language === "en" ? "Format:" : "الصيغة:"}</span>
                                    <span className="col-span-2 text-slate-800 dark:text-slate-200 uppercase font-mono">
                                      {previewDoc.name.split(".").pop() || "UNKNOWN"}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Fallback for files without content */
                            <div className="space-y-4 font-sans text-xs">
                              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                <span className="text-slate-400 font-medium">{language === "en" ? "File Name:" : "اسم الملف:"}</span>
                                <span className="col-span-2 text-slate-800 dark:text-slate-200 font-semibold break-all">{previewDoc.name}</span>
                              </div>
                              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 text-start">
                                <span className="text-slate-400 font-medium">{language === "en" ? "File Size:" : "حجم الملف:"}</span>
                                <span className="col-span-2 text-slate-800 dark:text-slate-200 font-mono">{previewDoc.size}</span>
                              </div>
                              <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed italic bg-slate-100 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800/40 text-start">
                                {language === "en" 
                                  ? "This reader represents the direct secure local viewer for your uploaded document."
                                  : "يمثل هذا القارئ العارض المحلي المباشر والآمن لمستندك المرفوع."}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Pipeline & Insights Tab */}
                    {previewTab === "pipeline" && (
                      <div className="space-y-5 text-start animate-fade-in">
                        {/* Pipeline Stats Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-400 mb-2">
                              <span className="text-[9px] font-bold uppercase font-mono tracking-wider">{language === "en" ? "Words" : "الكلمات"}</span>
                              <FileCode className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-sm sm:text-base font-display font-extrabold text-slate-800 dark:text-slate-200 font-mono">
                              {previewDoc.wordCount?.toLocaleString() || "0"}
                            </span>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-400 mb-2">
                              <span className="text-[9px] font-bold uppercase font-mono tracking-wider">{language === "en" ? "Characters" : "الحروف"}</span>
                              <Sparkles className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-sm sm:text-base font-display font-extrabold text-slate-800 dark:text-slate-200 font-mono">
                              {previewDoc.characterCount?.toLocaleString() || "0"}
                            </span>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-400 mb-2">
                              <span className="text-[9px] font-bold uppercase font-mono tracking-wider">{language === "en" ? "Paragraphs" : "الفقرات"}</span>
                              <Layers className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-sm sm:text-base font-display font-extrabold text-slate-800 dark:text-slate-200 font-mono">
                              {previewDoc.paragraphCount?.toLocaleString() || "0"}
                            </span>
                          </div>

                          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-400 mb-2">
                              <span className="text-[9px] font-bold uppercase font-mono tracking-wider">{language === "en" ? "Reading" : "القراءة"}</span>
                              <Clock className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-sm sm:text-base font-display font-extrabold text-slate-800 dark:text-slate-200 font-mono">
                              {previewDoc.estimatedReadingTime ? `${previewDoc.estimatedReadingTime}m` : "1m"}
                            </span>
                          </div>
                        </div>

                        {/* Text Extraction Engine Overview */}
                        <div className="p-4 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/30 dark:border-emerald-900/10 flex items-start gap-3">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <h5 className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400">
                              {language === "en" ? "Automated Text Extraction Completed" : "اكتمل استخراج النصوص تلقائياً"}
                            </h5>
                            <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-relaxed">
                              {language === "en"
                                ? "Raw text characters have been sanitized, encoded to UTF-8, and successfully indexed. Ready for instant context feeding."
                                : "تم استخراج الرموز النصية وتطهيرها وتأمين ترميز UTF-8 وفهرستها محلياً بنجاح. المستند جاهز تماماً للتغذية الذكية."}
                            </p>
                          </div>
                        </div>

                        {/* Interactive Logical Sections Accoridion */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-2 font-mono text-[10px] text-slate-450">
                            <span className="font-bold uppercase tracking-wider">{language === "en" ? "Logical Sections browser" : "متصفح الأقسام المنطقية"}</span>
                            <span>{previewDoc.sections?.length || 0} {language === "en" ? "Sections Found" : "أقسام تم تحديدها"}</span>
                          </div>

                          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                            {previewDoc.sections && previewDoc.sections.length > 0 ? (
                              previewDoc.sections.map((sec) => {
                                const isExpanded = expandedSectionId === sec.id;
                                return (
                                  <div 
                                    key={sec.id}
                                    className="border border-slate-150 dark:border-slate-800/80 rounded-xl bg-white dark:bg-slate-900 overflow-hidden transition-all duration-200"
                                  >
                                    <button
                                      onClick={() => setExpandedSectionId(isExpanded ? null : sec.id)}
                                      className="w-full p-3.5 flex items-center justify-between text-start hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-colors"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="px-1.5 py-0.5 text-[8px] font-extrabold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-md font-mono shrink-0">
                                          #{sec.order}
                                        </span>
                                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">
                                          {sec.heading || (language === "en" ? `Untitled Section ${sec.order}` : `قسم غير معنون ${sec.order}`)}
                                        </span>
                                      </div>
                                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold shrink-0 ml-2">
                                        {isExpanded ? (language === "en" ? "Collapse" : "طي") : (language === "en" ? "Expand" : "عرض")}
                                      </span>
                                    </button>

                                    {isExpanded && (
                                      <div className="p-4 border-t border-slate-100 dark:border-slate-850/60 bg-slate-50/50 dark:bg-slate-950/20 text-slate-650 dark:text-slate-300 text-xs leading-relaxed whitespace-pre-wrap font-sans text-start">
                                        {sec.text}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            ) : (
                              <div className="text-center py-6 text-[10px] text-slate-400 italic">
                                {language === "en" ? "No logical sections could be parsed." : "لم يتم العثور على أي أقسام نصية."}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Modal Footer actions */}
              <div className="p-4 border-t border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    setPreviewDoc(null);
                    handleDeleteClick(previewDoc.id);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{loc.delete}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setPreviewDoc(null);
                      handleRenameInit(previewDoc);
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>{language === "en" ? "Rename" : "تعديل الاسم"}</span>
                  </button>
                  <button
                    onClick={() => handleDownloadFile(previewDoc)}
                    className="px-4 py-1.5 rounded-xl bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-550 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{loc.download}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
