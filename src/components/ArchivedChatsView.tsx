import React, { useState } from "react";
import { Archive, Trash, MessageSquare, ArrowLeft, Search, CornerUpLeft } from "lucide-react";
import { ChatSession, Language, Translations } from "../types";
import { useRouter } from "../providers/RouterProvider";
import { useToast } from "../providers/ToastProvider";

interface ArchivedChatsViewProps {
  chatSessions: ChatSession[];
  archiveChatSession: (id: string) => void;
  deleteChatSession: (id: string) => void;
  setActiveChatSessionId: (id: string | null) => void;
  language: Language;
  t: Translations;
}

export function ArchivedChatsView({
  chatSessions,
  archiveChatSession,
  deleteChatSession,
  setActiveChatSessionId,
  language,
  t,
}: ArchivedChatsViewProps) {
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const archivedSessions = chatSessions.filter((s) => s.archived);

  // Search filter
  const filteredSessions = archivedSessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lt = {
    en: {
      title: "Archived Conversations",
      desc: "Restore or permanently delete your archived study sessions",
      noArchived: "No archived conversations",
      noArchivedDesc: "Conversations you archive will appear here.",
      searchPlaceholder: "Search archived conversations...",
      unarchive: "Restore",
      delete: "Delete Permanently",
      view: "Open",
      messagesCount: "messages",
      messageCount: "message",
      unarchivedToast: "Conversation restored.",
      deletedToast: "Conversation deleted.",
    },
    ar: {
      title: "المحادثات المؤرشفة",
      desc: "استعادة أو حذف جلسات الدراسة المؤرشفة نهائياً",
      noArchived: "لا توجد محادثات مؤرشفة",
      noArchivedDesc: "المحادثات التي تقوم بأرشفتها ستظهر هنا.",
      searchPlaceholder: "البحث في المحادثات المؤرشفة...",
      unarchive: "استعادة",
      delete: "حذف نهائي",
      view: "فتح",
      messagesCount: "رسائل",
      messageCount: "رسالة",
      unarchivedToast: "تم استعادة المحادثة.",
      deletedToast: "تم حذف المحادثة.",
    }
  }[language];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
            <Archive className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-slate-900 dark:text-white text-lg md:text-xl">
              {lt.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lt.desc}
            </p>
          </div>
        </div>

        <button
          onClick={() => navigateTo("chat")}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850/60 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 transform flip-x-rtl" />
          <span>{language === "en" ? "Back to Assistant" : "العودة للمساعد"}</span>
        </button>
      </div>

      {/* Main card panel */}
      <div className="glass-panel rounded-3xl border border-slate-200/60 dark:border-slate-800/65 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-5 sm:p-6 space-y-5">
        {/* Search Bar */}
        {archivedSessions.length > 0 && (
          <div className="relative flex items-center max-w-md">
            <Search className="w-4 h-4 absolute start-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder={lt.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full ps-10 pe-4 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
            />
          </div>
        )}

        {/* List of Archived chats */}
        {archivedSessions.length === 0 ? (
          <div className="py-16 text-center max-w-sm mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center text-slate-400 dark:text-slate-600 mx-auto mb-4 border border-slate-200/10 dark:border-slate-700/15">
              <Archive className="w-6 h-6" />
            </div>
            <h4 className="font-display font-extrabold text-slate-800 dark:text-white text-sm">
              {lt.noArchived}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {lt.noArchivedDesc}
            </p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 dark:text-slate-500 text-xs">
            {t.noDataText}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 flex flex-col justify-between gap-4 hover:border-indigo-500/35 hover:bg-white dark:hover:bg-slate-900/50 transition-all duration-300"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-550 shrink-0">
                    <MessageSquare className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-150 truncate">
                      {session.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {session.messages.length} {session.messages.length === 1 ? lt.messageCount : lt.messagesCount} • {new Date(session.updatedAt || session.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end">
                  {/* Permanently Delete */}
                  <button
                    onClick={() => {
                      if (confirm(language === "en" ? "Are you sure you want to permanently delete this chat?" : "هل أنت متأكد من حذف هذه المحادثة نهائياً؟")) {
                        deleteChatSession(session.id);
                        showToast(lt.deletedToast, "success");
                      }
                    }}
                    className="p-2 rounded-xl text-rose-500 hover:text-rose-600 hover:bg-rose-500/5 dark:hover:bg-rose-500/5 transition-all cursor-pointer"
                    title={lt.delete}
                    aria-label={lt.delete}
                  >
                    <Trash className="w-4 h-4" />
                  </button>

                  {/* Restore / Unarchive */}
                  <button
                    onClick={() => {
                      archiveChatSession(session.id);
                      showToast(lt.unarchivedToast, "success");
                    }}
                    className="flex items-center gap-1 py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850/60 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer transition-all"
                  >
                    <CornerUpLeft className="w-3.5 h-3.5" />
                    <span>{lt.unarchive}</span>
                  </button>

                  {/* View / Open */}
                  <button
                    onClick={() => {
                      setActiveChatSessionId(session.id);
                      navigateTo("chat");
                    }}
                    className="py-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-all"
                  >
                    {lt.view}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ArchivedChatsView;
