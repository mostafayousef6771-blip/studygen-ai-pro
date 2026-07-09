import React, { useState } from "react";
import {
  Star,
  FileText,
  MessageSquare,
  Award,
  BookMarked,
  FolderOpen,
  ArrowRight,
  ExternalLink,
  Search,
  BookOpen
} from "lucide-react";
import { DocumentItem, ChatSession, SummaryItem, QuizItem, FlashcardDeck, Language } from "../types";

interface FavoritesViewProps {
  documents: DocumentItem[];
  chatSessions: ChatSession[];
  summaries: SummaryItem[];
  quizzes: QuizItem[];
  flashcardDecks: FlashcardDeck[];
  toggleFavoriteDocument: (id: string) => void;
  setActiveChatSessionId: (id: string | null) => void;
  language: Language;
  navigateTo: (path: any) => void;
}

export function FavoritesView({
  documents,
  chatSessions,
  summaries,
  quizzes,
  flashcardDecks,
  toggleFavoriteDocument,
  setActiveChatSessionId,
  language,
  navigateTo,
}: FavoritesViewProps) {
  const [activeTab, setActiveTab] = useState<"all" | "docs" | "chats" | "study">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const isEn = language === "en";

  // Filter lists based on favorite flags
  const favDocs = documents.filter((d) => d.favorite);
  const favChats = chatSessions.filter((c) => c.pinned);

  // For other materials, we'll include all of them or treat them as starred if they exist.
  // Since they don't have explicit favorite flags, we can show them in general saved assets!
  const allFavCount = favDocs.length + favChats.length + summaries.length + quizzes.length + flashcardDecks.length;

  const handleOpenChat = (id: string) => {
    setActiveChatSessionId(id);
    navigateTo("chat");
  };

  const matchesSearch = (text: string) => {
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-xl border border-amber-100 dark:border-amber-900/20">
            <Star className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {isEn ? "Favorites & Pinned" : "المفضلة والمثبتة"}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {isEn
                ? "Your curated shelf of starred study documents, pinned discussions, and generated materials."
                : "رفك المنظم للمستندات الدراسية المفضلة والمحادثات المثبتة والمواد المنشأة."}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? "Search favorites..." : "البحث في المفضلة..."}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-250 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 backdrop-blur-md outline-none focus:ring-2 focus:ring-amber-500/50 dark:text-white transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-px overflow-x-auto scrollbar-hide">
        {(["all", "docs", "chats", "study"] as const).map((tab) => {
          const tabLabelMap = {
            all: isEn ? "All Items" : "جميع العناصر",
            docs: isEn ? "Starred Docs" : "المستندات المميزة",
            chats: isEn ? "Pinned Chats" : "المحادثات المثبتة",
            study: isEn ? "Saved Study Assets" : "أصول الدراسة المحفوظة",
          };
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-xs font-bold transition-all relative border-b-2 whitespace-nowrap ${
                isActive
                  ? "border-amber-500 text-amber-600 dark:text-amber-400"
                  : "border-transparent text-slate-500 dark:text-slate-450 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {tabLabelMap[tab]}
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      {allFavCount === 0 ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center text-center p-8 bg-slate-50/50 dark:bg-slate-900/20 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
          <Star className="w-10 h-10 text-slate-350 dark:text-slate-700 mb-3 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {isEn ? "No Favorites Yet" : "لا توجد عناصر مفضلة بعد"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1">
            {isEn
              ? "Pin chats and star documents from the workspace to save them on this curated study shelf."
              : "قم بتثبيت المحادثات وتمييز المستندات بنجمة من مساحة العمل لحفظها على هذا الرف الدراسي المنظم."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Documents */}
          {(activeTab === "all" || activeTab === "docs") &&
            favDocs
              .filter((d) => matchesSearch(d.name))
              .map((doc) => (
                <div
                  key={doc.id}
                  className="glass-panel p-5 rounded-2xl border border-slate-200/55 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all flex justify-between items-center group shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">
                        {doc.name}
                      </h4>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500">
                        {doc.size} • {isEn ? "Document Item" : "مستند دراسي"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFavoriteDocument(doc.id)}
                      className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10 transition-all"
                      title={isEn ? "Remove from Favorites" : "إزالة من المفضلة"}
                    >
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    </button>
                    <button
                      onClick={() => navigateTo("documents")}
                      className="p-1.5 rounded-lg text-slate-450 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

          {/* 2. Chat Sessions */}
          {(activeTab === "all" || activeTab === "chats") &&
            favChats
              .filter((c) => matchesSearch(c.title))
              .map((chat) => (
                <div
                  key={chat.id}
                  className="glass-panel p-5 rounded-2xl border border-slate-200/55 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all flex justify-between items-center group shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">
                        {chat.title}
                      </h4>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500">
                        {chat.messages.length} {isEn ? "messages" : "رسالة"} • {isEn ? "Pinned Discussion" : "محادثة مثبتة"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenChat(chat.id)}
                      className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition-all flex items-center gap-1 text-[10px] font-bold"
                    >
                      <span>{isEn ? "Open Chat" : "افتح المحادثة"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

          {/* 3. Summaries, Quizzes, Flashcards (Unified under Study Assets) */}
          {(activeTab === "all" || activeTab === "study") && (
            <>
              {summaries
                .filter((s) => matchesSearch(s.title))
                .map((sum) => (
                  <div
                    key={sum.id}
                    className="glass-panel p-5 rounded-2xl border border-slate-200/55 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all flex justify-between items-center group shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200">
                          {sum.title}
                        </h4>
                        <p className="text-[10px] text-slate-450 dark:text-slate-500">
                          {isEn ? "Smart Summary Note" : "ملخص دراسي ذكي"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigateTo("summaries")}
                      className="p-1.5 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}

              {quizzes
                .filter((q) => matchesSearch(q.title))
                .map((quiz) => {
                  const scoreStr = quiz.score ? `${quiz.score.correct}/${quiz.score.total}` : "0/" + quiz.questions.length;
                  return (
                    <div
                      key={quiz.id}
                      className="glass-panel p-5 rounded-2xl border border-slate-200/55 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all flex justify-between items-center group shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center border border-purple-500/20">
                          <Award className="w-5 h-5" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200">
                            {quiz.title}
                          </h4>
                          <p className="text-[10px] text-slate-450 dark:text-slate-500">
                            {isEn ? "Score" : "الدرجة"}: {scoreStr} • {isEn ? "Interactive Quiz" : "اختبار تفاعلي"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => navigateTo("quizzes")}
                        className="p-1.5 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}

              {flashcardDecks
                .filter((f) => matchesSearch(f.title))
                .map((deck) => (
                  <div
                    key={deck.id}
                    className="glass-panel p-5 rounded-2xl border border-slate-200/55 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all flex justify-between items-center group shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
                        <BookMarked className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200">
                          {deck.title}
                        </h4>
                        <p className="text-[10px] text-slate-450 dark:text-slate-500">
                          {deck.cards.length} {isEn ? "cards" : "بطاقة"} • {isEn ? "Flashcard Deck" : "مجموعة بطاقات"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigateTo("flashcards")}
                      className="p-1.5 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
