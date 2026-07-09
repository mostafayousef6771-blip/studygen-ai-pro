import React, { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, Send, Plus, Trash2, Search, Paperclip, Image, 
  FileText, ChevronLeft, ChevronRight, Sparkles, X, Info, Menu, 
  HelpCircle, Check, ArrowUpRight, Keyboard, PanelLeftClose, PanelLeftOpen,
  PanelRightClose, PanelRightOpen, FileUp, Database, Calendar, HardDrive,
  Pin, History, MoreVertical, Edit3, Copy, RefreshCw, Archive, ChevronDown, ListFilter, Trash, Cpu, Sliders
} from "lucide-react";
import { ChatSession, Language, Translations, DocumentItem, Message } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { useModal } from "../providers/ModalProvider";
import { useToast } from "../providers/ToastProvider";
import { UPLOAD_CONFIG, validateFile, formatSize } from "../config";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { AIService, ModelManager } from "../services/aiService";
import { ModuleUploader } from "./ModuleUploader";
import { GEMINI_MODELS, DEFAULT_AI_CONFIG, TokenUsageMetrics } from "../config/aiConfig";

// Local translation dictionary for Chat-specific premium details
const localT = {
  en: {
    conversations: "Conversations",
    newChat: "New Chat",
    searchPlaceholder: "Search conversations...",
    noChats: "No conversations yet",
    noChatsDesc: "The workspace is clean. Create a new chat session to start learning.",
    welcomeTitle: "AI Study Workspace",
    welcomeDesc: "Welcome to StudyGen AI Pro. Connect study files, review lectures, and explore concepts with focused precision.",
    suggestedAction: "Suggested Action",
    uploadFirst: "Start by uploading a study document or ask your first academic question.",
    messagePlaceholder: "Ask anything about your coursework...",
    characterCounter: "characters",
    noDocSelected: "No document selected",
    noDocSelectedDesc: "Link an uploaded study file to this workspace to establish a context.",
    docConnected: "Connected to Chat",
    futureProcessing: "Context ready. Summaries and file-based interactions will activate in future modules.",
    keyboardShortcuts: "Keyboard Shortcuts",
    pressEnter: "Enter to send",
    pressShiftEnter: "Shift + Enter for new line",
    selectContextDoc: "Select Workspace Context",
    activeDoc: "Active Study Context",
    fileFormat: "File Format",
    fileSize: "File Size",
    uploadedOn: "Uploaded On",
    clearContext: "Disconnect",
    attachFile: "Attach File",
    attachImage: "Attach Image",
    searchDocs: "Search your files...",
    close: "Close",
    attached: "Attached",
    selectFileTitle: "Attach Study Document",
    selectFileDesc: "Select an uploaded file from your library to attach as context for this message.",
    noDocsInLibrary: "Your study library is empty. Please upload files in the Documents or Dashboard views first.",
    mockAttachNotice: "File attached as interactive context.",
    noSearchResults: "No chats matched your search."
  },
  ar: {
    conversations: "المحاضرات والمحادثات",
    newChat: "محادثة جديدة",
    searchPlaceholder: "البحث في المحادثات...",
    noChats: "لا توجد محادثات بعد",
    noChatsDesc: "مساحة العمل خالية. أنشئ جلسة محادثة جديدة للبدء في الدراسة.",
    welcomeTitle: "بيئة العمل الذكية",
    welcomeDesc: "مرحباً بك في ستادي جين برو. اربط ملفات الدراسة، راجع المحاضرات، واستكشف المفاهيم بدقة وتركيز.",
    suggestedAction: "الإجراء المقترح",
    uploadFirst: "ابدأ برفع مستند دراسي أو اطرح سؤالك الأكاديمي الأول.",
    messagePlaceholder: "اسأل أي شيء حول موادك الدراسية...",
    characterCounter: "حرف",
    noDocSelected: "لم يتم تحديد مستند",
    noDocSelectedDesc: "قم بربط ملف دراسي مرفوع بمساحة العمل هذه لإنشاء سياق دراسي.",
    docConnected: "متصل بالمحادثة",
    futureProcessing: "السياق جاهز. سيتم تفعيل التلخيص والأسئلة التفاعلية في الوحدات القادمة.",
    keyboardShortcuts: "اختصارات لوحة المفاتيح",
    pressEnter: "Enter للإرسال",
    pressShiftEnter: "Shift + Enter لسطر جديد",
    selectContextDoc: "اختر سياق مساحة العمل",
    activeDoc: "سياق الدراسة النشط",
    fileFormat: "صيغة الملف",
    fileSize: "حجم الملف",
    uploadedOn: "تاريخ الرفع",
    clearContext: "قطع الاتصال",
    attachFile: "إرفاق ملف",
    attachImage: "إرفاق صورة",
    searchDocs: "البحث في ملفاتك...",
    close: "إغلاق",
    attached: "تم إرفاق",
    selectFileTitle: "إرفاق مستند دراسي",
    selectFileDesc: "اختر ملفاً مرفوعاً من مكتبتك لإرفاقه كسياق لهذه الرسالة.",
    noDocsInLibrary: "مكتبة الدراسة الخاصة بك فارغة. يرجى رفع ملفات في لوحة التحكم أو صفحة المستندات أولاً.",
    mockAttachNotice: "تم إرفاق الملف كسياق تفاعلي.",
    noSearchResults: "لم يتم العثور على محادثات مطابقة."
  }
};

interface ChatViewProps {
  chatSessions: ChatSession[];
  activeChatSessionId: string | null;
  setActiveChatSessionId: (id: string | null) => void;
  createChatSession: (title: string) => ChatSession;
  addChatMessage: (sessionId: string, role: "user" | "assistant", content: string, attachments?: any[]) => string;
  editChatMessage: (sessionId: string, messageId: string, newContent: string) => void;
  deleteChatMessage: (sessionId: string, messageId: string) => void;
  deleteChatSession: (id: string) => void;
  renameChatSession: (id: string, newTitle: string) => void;
  pinChatSession: (id: string) => void;
  archiveChatSession: (id: string) => void;
  duplicateChatSession: (id: string) => void;
  language: Language;
  t: Translations;
  documents?: DocumentItem[];
  addDocument: (name: string, size: string, content?: string, fileType?: string) => DocumentItem;
  deleteDocument?: (id: string) => void;
  attachDocToSession: (sessionId: string, docId: string) => void;
  detachDocFromSession: (sessionId: string, docId: string) => void;
  pinDocInSession: (sessionId: string, docId: string, isPinned: boolean) => void;
  setActiveDocInSession: (sessionId: string, docId: string | null) => void;
  reorderDocsInSession: (sessionId: string, docIds: string[]) => void;
}

export function ChatView({
  chatSessions,
  activeChatSessionId,
  setActiveChatSessionId,
  createChatSession,
  addChatMessage,
  editChatMessage,
  deleteChatMessage,
  deleteChatSession,
  renameChatSession,
  pinChatSession,
  archiveChatSession,
  duplicateChatSession,
  language,
  t,
  documents = [],
  addDocument,
  deleteDocument = () => {},
  attachDocToSession,
  detachDocFromSession,
  pinDocInSession,
  setActiveDocInSession,
  reorderDocsInSession,
}: ChatViewProps) {
  const { openModal } = useModal();
  const { showToast } = useToast();

  // Localization references
  const lt = localT[language] || localT.en;

  // Search & Filter state for Chats
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"pinned-first" | "newest" | "oldest" | "updated">("pinned-first");

  // Context Panel States
  const [contextSearchQuery, setContextSearchQuery] = useState("");
  const [contextSortBy, setContextSortBy] = useState<"pinned" | "name" | "date" | "size">("pinned");
  const [librarySearchQuery, setLibrarySearchQuery] = useState("");

  // Active floating dropdown menu session ID
  const [activeMenuSessionId, setActiveMenuSessionId] = useState<string | null>(null);

  // Message-level states
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  // Sticky panel states for collapsible sidebar / context panel
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [contextCollapsed, setContextCollapsed] = useState(false);

  // Mobile navigation overlay states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileContextOpen, setIsMobileContextOpen] = useState(false);

  // Drag & Drop state
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Chat message typing states
  const [inputText, setInputText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Streaming AI states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Centralized AI Settings states
  const [activeModelId, setActiveModelId] = useState<string>(DEFAULT_AI_CONFIG.activeModelId);
  const [memoryWindowSize, setMemoryWindowSize] = useState<number>(DEFAULT_AI_CONFIG.memoryWindowSize);
  const [tokenMetrics, setTokenMetrics] = useState<TokenUsageMetrics | null>(null);
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState<boolean>(false);

  // Terminate streams on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const activeSession = chatSessions.find((s) => s.id === activeChatSessionId);

  // Active Context binding (Document attached to the chat session)
  const selectedDocId = activeSession?.activeDocId ?? null;
  const setSelectedDocId = (docId: string | null) => {
    if (activeSession) {
      setActiveDocInSession(activeSession.id, docId);
    }
  };
  const selectedDoc = documents.find((doc) => doc.id === selectedDocId);

  // Attachment states
  const [isAttachFileModalOpen, setIsAttachFileModalOpen] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; isImage?: boolean } | null>(null);
  const [docSearchQuery, setDocSearchQuery] = useState("");

  // Direct file upload states
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    status: "idle" | "uploading" | "processing" | "success" | "error";
    progress: number;
    errorMsg?: string;
    fileName?: string;
    fileSize?: string;
  }>({ status: "idle", progress: 0 });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking anywhere else
  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveMenuSessionId(null);
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Future-ready full-text search matcher
  const matchChatSession = (chat: ChatSession, query: string): boolean => {
    if (!query) return true;
    const cleanQuery = query.toLowerCase().trim();
    
    // CURRENT IMPLEMENTATION: title search only
    const titleMatch = chat.title.toLowerCase().includes(cleanQuery);
    
    // FUTURE EXTENSION ARCHITECTURE: full-text search in message contents
    // const messageMatch = chat.messages.some(m => m.content.toLowerCase().includes(cleanQuery));
    // return titleMatch || messageMatch;
    
    return titleMatch;
  };

  // Filter & Search chats based on configuration
  const filteredChats = chatSessions.filter((chat) => {
    if (chat.archived) return false;
    return matchChatSession(chat, searchQuery);
  });

  // Sort chats
  const sortedSessions = [...filteredChats].sort((a, b) => {
    if (sortBy === "pinned-first") {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === "updated") {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
    return 0;
  });

  // Focus input when active session changes
  useEffect(() => {
    if (activeChatSessionId) {
      textareaRef.current?.focus();
    }
  }, [activeChatSessionId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages?.length]);

  // Auto-resize multiline textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // CMD/CTRL + N for New Chat
      if ((e.metaKey || e.ctrlKey) && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        handleCreateSession();
      }
      // CMD/CTRL + F to focus search
      if ((e.metaKey || e.ctrlKey) && (e.key === "f" || e.key === "F")) {
        e.preventDefault();
        const el = document.getElementById("chat-search-input");
        if (el) el.focus();
      }
      // Escape to close drawers
      if (e.key === "Escape") {
        setIsMobileSidebarOpen(false);
        setIsMobileContextOpen(false);
        setIsAttachFileModalOpen(false);
        setEditingMessageId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chatSessions, language]);

  const handleCreateSession = () => {
    const title = language === "en" ? `Study Session #${chatSessions.length + 1}` : `جلسة دراسية رقم ${chatSessions.length + 1}`;
    const newSession = createChatSession(title);
    setInputText("");
    setAttachedFile(null);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 120);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;

    setGenerationError(null);

    let targetSession = activeSession;
    if (!targetSession) {
      const title = inputText.trim().substring(0, 40).replace(/\s+/g, " ");
      targetSession = createChatSession(title);
    }

    const userMessage = inputText.trim();
    const currentAttachments = attachedFile ? [attachedFile] : [];

    // Clear state
    setInputText("");
    setAttachedFile(null);

    // Save user message to active chat session
    addChatMessage(targetSession.id, "user", userMessage, currentAttachments);

    // Add empty assistant message to receive real-time chunks
    const aiMessageId = addChatMessage(targetSession.id, "assistant", "");

    // Prepare streaming configuration
    setIsGenerating(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Compile active history list to pass as context
    const history = [
      ...(targetSession.messages || []),
      {
        id: "temp-user",
        role: "user" as const,
        content: userMessage,
        timestamp: new Date().toISOString(),
      }
    ];

    // Gather attached session document metadata references
    const attachedDocIds = targetSession.attachedDocIds || [];
    const attachedDocs = attachedDocIds
      .map(id => documents.find(d => d.id === id))
      .filter((doc): doc is DocumentItem => !!doc);

    const documentRefs = attachedDocs.map(d => ({
      id: d.id,
      name: d.name,
      size: d.size,
      uploadedAt: d.uploadedAt,
      extractedText: d.extractedText,
      sections: d.sections,
      processingStatus: d.processingStatus,
      errorMessage: d.errorMessage
    }));

    let accumulatedText = "";

    await AIService.streamChat({
      messages: history,
      documentRefs,
      modelId: activeModelId,
      memoryWindowSize,
      signal: controller.signal,
      onChunk: (chunk) => {
        accumulatedText += chunk;
        editChatMessage(targetSession!.id, aiMessageId, accumulatedText);
      },
      onError: (errorMsg) => {
        setIsGenerating(false);
        setGenerationError(errorMsg);
        editChatMessage(targetSession!.id, aiMessageId, `⚠️ Generation failed. ${errorMsg}`);
        showToast(errorMsg, "error");
      },
      onDone: (fullText, metrics) => {
        setIsGenerating(false);
        abortControllerRef.current = null;
        if (metrics) {
          setTokenMetrics(metrics);
        }
        if (!fullText.trim()) {
          editChatMessage(targetSession!.id, aiMessageId, "No response from AI assistant.");
        }
      }
    });
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
      abortControllerRef.current = null;
      showToast(
        language === "en" ? "Generation cancelled by user" : "تم إلغاء توليد الإجابة",
        "info"
      );
    }
  };

  const handleRegenerateResponse = async () => {
    if (!activeSession || isGenerating) return;

    setGenerationError(null);

    // Find the last user message and clean up any assistant messages after it
    const messages = activeSession.messages;
    let lastUserMessageIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserMessageIdx = i;
        break;
      }
    }

    if (lastUserMessageIdx === -1) {
      showToast(
        language === "en" ? "No user message found to regenerate from." : "لم يتم العثور على رسالة مستخدم لإعادة إنتاجها.",
        "error"
      );
      return;
    }

    // Delete any subsequent assistant messages to refresh the conversation safely
    const assistantMessagesToDelete = messages.slice(lastUserMessageIdx + 1).filter(m => m.role === "assistant");
    for (const m of assistantMessagesToDelete) {
      deleteChatMessage(activeSession.id, m.id);
    }

    // Insert a new assistant message bubble for streaming
    const aiMessageId = addChatMessage(activeSession.id, "assistant", "");

    setIsGenerating(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Messages history up to the last user message
    const history = messages.slice(0, lastUserMessageIdx + 1);

    // Gather attached session document metadata references
    const attachedDocIds = activeSession.attachedDocIds || [];
    const attachedDocs = attachedDocIds
      .map(id => documents.find(d => d.id === id))
      .filter((doc): doc is DocumentItem => !!doc);

    const documentRefs = attachedDocs.map(d => ({
      id: d.id,
      name: d.name,
      size: d.size,
      uploadedAt: d.uploadedAt,
      extractedText: d.extractedText,
      sections: d.sections,
      processingStatus: d.processingStatus,
      errorMessage: d.errorMessage
    }));

    let accumulatedText = "";

    await AIService.streamChat({
      messages: history,
      documentRefs,
      modelId: activeModelId,
      memoryWindowSize,
      signal: controller.signal,
      onChunk: (chunk) => {
        accumulatedText += chunk;
        editChatMessage(activeSession.id, aiMessageId, accumulatedText);
      },
      onError: (errorMsg) => {
        setIsGenerating(false);
        setGenerationError(errorMsg);
        editChatMessage(activeSession.id, aiMessageId, `⚠️ Generation failed. ${errorMsg}`);
        showToast(errorMsg, "error");
      },
      onDone: (fullText, metrics) => {
        setIsGenerating(false);
        abortControllerRef.current = null;
        if (metrics) {
          setTokenMetrics(metrics);
        }
        if (!fullText.trim()) {
          editChatMessage(activeSession.id, aiMessageId, "No response from AI assistant.");
        }
      }
    });
  };

  const handleAttachDocument = (doc: DocumentItem) => {
    setAttachedFile({
      name: doc.name,
      size: doc.size,
      isImage: doc.fileType?.includes("image") || doc.name.toLowerCase().match(/\.(png|jpg|jpeg|gif)$/) !== null
    });
    setIsAttachFileModalOpen(false);
  };

  const handleFileUpload = (file: File) => {
    const validation = validateFile(file, documents, language);
    if (!validation.isValid && validation.errorMsg) {
      showToast(validation.errorMsg, "error");
      setUploadStatus({
        status: "error",
        progress: 0,
        errorMsg: validation.errorMsg,
        fileName: file.name,
        fileSize: formatSize(file.size)
      });
      return;
    }

    setUploadStatus({
      status: "uploading",
      progress: 0,
      fileName: file.name,
      fileSize: validation.formattedSize
    });

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 12;
      if (currentProgress >= 100) {
        clearInterval(interval);
        setUploadStatus(prev => ({ ...prev, progress: 100, status: "processing" }));

        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const contentResult = e.target?.result as string || "";
            const newDoc = addDocument(file.name, validation.formattedSize, contentResult, file.type);
            if (newDoc && newDoc.id) {
              setUploadedDocId(newDoc.id);
            } else {
              throw new Error("Failed to register document in study store.");
            }
          } catch (err: any) {
            setUploadStatus({
              status: "error",
              progress: 0,
              errorMsg: err.message || "Upload reading error.",
              fileName: file.name
            });
            showToast(err.message || "Upload error.", "error");
          }
        };
        reader.onerror = () => {
          setUploadStatus({
            status: "error",
            progress: 0,
            errorMsg: "FileReader failed to read file bytes.",
            fileName: file.name
          });
        };
        reader.readAsDataURL(file);
      } else {
        setUploadStatus(prev => ({ ...prev, progress: currentProgress }));
      }
    }, 120);
  };

  const handleFileSelect = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.docx,.txt,.csv,.xlsx,.pptx,.md";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFileUpload(file);
      }
    };
    input.click();
  };

  // Monitor direct document upload processing status
  useEffect(() => {
    if (!uploadedDocId) return;
    const doc = documents.find(d => d.id === uploadedDocId);
    if (!doc) return;

    if (doc.processingStatus === "completed") {
      setUploadStatus({
        status: "success",
        progress: 100,
        fileName: doc.name,
        fileSize: doc.size
      });

      // Automatically create a chat session if there is none active
      let targetSessionId = activeChatSessionId;
      if (!targetSessionId) {
        const title = doc.name;
        const newSession = createChatSession(title);
        targetSessionId = newSession.id;
      }

      // Link doc context to session
      if (targetSessionId) {
        attachDocToSession(targetSessionId, doc.id);
      }

      setAttachedFile({
        name: doc.name,
        size: doc.size,
        isImage: false
      });

      showToast(
        language === "en"
          ? `Indexed and attached: ${doc.name}`
          : `تمت فهرسة وإرفاق: ${doc.name}`,
        "success"
      );

      setUploadedDocId(null);
      
      // Auto close/clear the success banner after a brief duration
      const timeout = setTimeout(() => {
        setUploadStatus(prev => prev.status === "success" ? { status: "idle", progress: 0 } : prev);
      }, 3500);

      return () => clearTimeout(timeout);
    } else if (doc.processingStatus === "failed") {
      setUploadStatus({
        status: "error",
        progress: 0,
        errorMsg: doc.errorMessage || (language === "en" ? "Text extraction failed." : "فشل استخراج النصوص."),
        fileName: doc.name
      });
      showToast(doc.errorMessage || "Text extraction failed.", "error");
      setUploadedDocId(null);
    }
  }, [uploadedDocId, documents, activeChatSessionId]);

  const triggerImageUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const sizeKB = Math.round(file.size / 1024);
        const sizeStr = sizeKB > 1000 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
        setAttachedFile({
          name: file.name,
          size: sizeStr,
          isImage: true
        });
      }
    };
    input.click();
  };

  // Keyboard and paste listener on textarea
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf("image") !== -1) {
        const file = item.getAsFile();
        if (file) {
          const validation = validateFile(file, documents, language);
          if (!validation.isValid && validation.errorMsg) {
            showToast(validation.errorMsg, "error");
            return;
          }
          setAttachedFile({
            name: file.name || "Pasted Image.png",
            size: validation.formattedSize,
            isImage: true
          });
          showToast(
            language === "en" ? "Image pasted from clipboard" : "تم لصق الصورة من الحافظة",
            "info"
          );
        }
      }
    }
  };

  // Drag & Drop handlers on message log feed
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      const validation = validateFile(file, documents, language);
      if (!validation.isValid && validation.errorMsg) {
        showToast(validation.errorMsg, "error");
        return;
      }
      const isImg = file.type.includes("image") || file.name.toLowerCase().match(/\.(png|jpg|jpeg|gif)$/) !== null;
      setAttachedFile({
        name: file.name,
        size: validation.formattedSize,
        isImage: isImg
      });
      showToast(
        language === "en" ? `Attached dropped file: ${file.name}` : `تم إرفاق الملف المنسدل: ${file.name}`,
        "success"
      );
    }
  };

  // Dialog-based Conversation Actions
  const triggerRenameSession = (session: ChatSession) => {
    let currentTitleInput = session.title;
    openModal({
      title: language === "en" ? "Rename Conversation" : "تغيير اسم المحادثة",
      content: (
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === "en" 
              ? "Provide a clear, custom title for this study session."
              : "أدخل اسماً مخصصاً وواضحاً لجلسة الدراسة هذه."}
          </p>
          <input
            type="text"
            defaultValue={session.title}
            onChange={(e) => { currentTitleInput = e.target.value; }}
            placeholder={language === "en" ? "Enter session title..." : "أدخل عنوان الجلسة..."}
            className="w-full text-xs rounded-xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3.5 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-sans"
          />
        </div>
      ),
      confirmText: language === "en" ? "Save Title" : "حفظ العنوان",
      cancelText: language === "en" ? "Cancel" : "إلغاء",
      onConfirm: () => {
        if (currentTitleInput.trim()) {
          renameChatSession(session.id, currentTitleInput.trim());
          showToast(
            language === "en" ? "Conversation title updated successfully." : "تم تحديث عنوان المحادثة بنجاح.",
            "success"
          );
        }
      }
    });
  };

  const triggerDeleteSession = (session: ChatSession) => {
    openModal({
      title: language === "en" ? "Delete Conversation" : "حذف المحادثة",
      content: (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {language === "en"
            ? `Are you sure you want to permanently delete "${session.title}"? This action cannot be undone.`
            : `هل أنت متأكد من رغبتك في حذف "${session.title}" نهائياً؟ لا يمكن التراجع عن هذا الإجراء.`}
        </p>
      ),
      confirmText: language === "en" ? "Delete Permanently" : "حذف نهائي",
      cancelText: language === "en" ? "Cancel" : "إلغاء",
      isDanger: true,
      onConfirm: () => {
        deleteChatSession(session.id);
        showToast(
          language === "en" ? "Conversation deleted successfully." : "تم حذف المحادثة بنجاح.",
          "success"
        );
      }
    });
  };

  const triggerArchiveSession = (session: ChatSession) => {
    const willArchive = !session.archived;
    openModal({
      title: willArchive 
        ? (language === "en" ? "Archive Conversation" : "أرشفة المحادثة")
        : (language === "en" ? "Unarchive Conversation" : "إلغاء أرشفة المحادثة"),
      content: (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {willArchive
            ? (language === "en"
                ? "Archiving will hide this session from active views. You can unarchive it at any time."
                : "ستؤدي الأرشفة إلى إخفاء هذه الجلسة من العروض النشطة. يمكنك إلغاء الأرشفة في أي وقت.")
            : (language === "en"
                ? "This session will be restored to your active conversations list."
                : "ستتم إعادة هذه الجلسة إلى قائمة المحادثات النشطة الخاصة بك.")}
        </p>
      ),
      confirmText: willArchive 
        ? (language === "en" ? "Archive" : "أرشفة")
        : (language === "en" ? "Unarchive" : "إلغاء الأرشفة"),
      cancelText: language === "en" ? "Cancel" : "إلغاء",
      onConfirm: () => {
        archiveChatSession(session.id);
        showToast(
          willArchive
            ? (language === "en" ? "Conversation archived." : "تم أرشفة المحادثة.")
            : (language === "en" ? "Conversation restored." : "تمت استعادة المحادثة."),
          "success"
        );
      }
    });
  };

  const triggerDuplicateSession = (session: ChatSession) => {
    openModal({
      title: language === "en" ? "Duplicate Conversation" : "مضاعفة المحادثة",
      content: (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {language === "en"
            ? `Do you want to create a duplicated copy of "${session.title}" with all its message records?`
            : `هل ترغب في إنشاء نسخة مكررة من "${session.title}" مع كافة سجلات الرسائل؟`}
        </p>
      ),
      confirmText: language === "en" ? "Duplicate" : "تكرار",
      cancelText: language === "en" ? "Cancel" : "إلغاء",
      onConfirm: () => {
        duplicateChatSession(session.id);
        showToast(
          language === "en" ? "Conversation duplicated successfully." : "تم تكرار المحادثة بنجاح.",
          "success"
        );
      }
    });
  };

  // Message Actions
  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    showToast(
      language === "en" ? "Copied message to clipboard." : "تم نسخ الرسالة إلى الحافظة.",
      "success"
    );
  };

  const triggerDeleteMessage = (messageId: string) => {
    openModal({
      title: language === "en" ? "Delete Message" : "حذف الرسالة",
      content: (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {language === "en"
            ? "Are you sure you want to delete this message? This will remove it from the session history."
            : "هل أنت متأكد من رغبتك في حذف هذه الرسالة؟ سيؤدي ذلك إلى إزالتها من سجل الجلسة."}
        </p>
      ),
      confirmText: language === "en" ? "Delete" : "حذف",
      cancelText: language === "en" ? "Cancel" : "إلغاء",
      isDanger: true,
      onConfirm: () => {
        deleteChatMessage(activeChatSessionId!, messageId);
        showToast(
          language === "en" ? "Message deleted." : "تم حذف الرسالة.",
          "success"
        );
      }
    });
  };

  // Relative Time Formatter
  const formatRelativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return language === "ar" ? "الآن" : "Just now";
    if (diffMins < 60) return language === "ar" ? `منذ ${diffMins} د` : `${diffMins}m ago`;
    if (diffHours < 24) return language === "ar" ? `منذ ${diffHours} س` : `${diffHours}h ago`;
    if (diffDays === 1) return language === "ar" ? "أمس" : "Yesterday";
    return date.toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const filteredDocs = documents.filter((doc) =>
    doc.name.toLowerCase().includes(docSearchQuery.toLowerCase())
  );

  // Sidebar Layout Content
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-50/70 dark:bg-slate-900/40 backdrop-blur-md font-sans">
      {/* Sidebar Header */}
      <div className="p-4.5 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-500" />
          <span className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm tracking-tight uppercase">
            {lt.conversations}
          </span>
        </div>
        <button
          onClick={handleCreateSession}
          className="p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white transition-all duration-300 shadow-xs shadow-indigo-600/10 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95"
          title={lt.newChat}
          aria-label={lt.newChat}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Search */}
      <div className="p-3 border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 absolute start-3 text-slate-400 pointer-events-none" />
          <input
            id="chat-search-input"
            type="text"
            placeholder={lt.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200/80 dark:border-slate-800/85 bg-white/70 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-sans"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute end-3 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Sort Config Panel */}
      <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="flex items-center gap-1">
          <ListFilter className="w-3 h-3 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-[10px] font-bold bg-transparent border-0 text-slate-500 dark:text-slate-400 focus:outline-hidden focus:ring-0 cursor-pointer pr-1"
          >
            <option value="pinned-first">{language === "en" ? "Pinned First" : "المثبت أولاً"}</option>
            <option value="newest">{language === "en" ? "Newest Chats" : "الأحدث أولاً"}</option>
            <option value="oldest">{language === "en" ? "Oldest Chats" : "الأقدم أولاً"}</option>
            <option value="updated">{language === "en" ? "Recently Updated" : "المحدثة مؤخراً"}</option>
          </select>
        </div>
      </div>

      {/* Chat List Container */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin">
        {sortedSessions.length === 0 ? (
          <div className="py-10 px-5 text-center flex flex-col items-center justify-center rounded-2xl bg-slate-900/60 backdrop-blur-lg border border-slate-700/50 shadow-xl max-w-sm mx-auto my-6 relative overflow-hidden group">
            {/* Subtle radial light glow under icon */}
            <div className="absolute inset-0 bg-radial-gradient from-indigo-500/10 via-transparent to-transparent opacity-50 pointer-events-none" />
            
            {/* Centered Premium Icon with Ring/Shield design */}
            <div className="relative mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(139,92,246,0.4)] border border-purple-400/20">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="absolute -inset-1 rounded-full border border-indigo-500/30 animate-ping [animation-duration:3s]" />
            </div>

            {/* Typography */}
            <h4 className="text-sm font-bold text-slate-100 leading-snug">
              {searchQuery ? lt.noSearchResults : lt.noChats}
            </h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-[220px]">
              {searchQuery ? t.noDataText : lt.noChatsDesc}
            </p>

            {/* Subtle Illustration */}
            <div className="mt-5 w-full max-w-[140px] h-1.5 rounded-full bg-gradient-to-r from-slate-800 via-indigo-500/20 to-slate-800" />
          </div>
        ) : (
          sortedSessions.map((s) => {
            const isActive = s.id === activeChatSessionId;
            const lastMsg = s.messages && s.messages.length > 0 ? s.messages[s.messages.length - 1] : null;
            const previewText = lastMsg ? lastMsg.content : (language === "ar" ? "محادثة جديدة" : "New Chat");
            // Consistent simulated unread indicator for sessions that have messages and are not active and have even-indexed IDs
            const showUnread = !isActive && s.messages.length > 0 && s.id.charCodeAt(0) % 2 === 0;
            return (
              <div
                key={s.id}
                className={`flex flex-col p-3.5 rounded-2xl cursor-pointer group border transition-all duration-300 relative overflow-visible bg-slate-900/60 backdrop-blur-lg
                  ${
                    isActive
                      ? "border-indigo-500/80 shadow-[0_0_15px_rgba(99,102,241,0.25)] bg-slate-900/80"
                      : "border-slate-700/50 hover:bg-slate-900/80 hover:border-slate-600/60 shadow-xs"
                  }`}
                onClick={() => {
                  setActiveChatSessionId(s.id);
                  setIsMobileSidebarOpen(false);
                }}
              >
                {/* Header Row: Title & Actions/indicators */}
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                      {s.title}
                    </p>
                  </div>
                  
                  {/* Indicators & Actions */}
                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {s.pinned && (
                      <Pin className="w-3 h-3 text-indigo-400 fill-indigo-400 shrink-0 transform rotate-45" title="Pinned" />
                    )}
                    {showUnread && (
                      <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)] animate-pulse shrink-0" title="Unread messages" />
                    )}
                    
                    {/* More actions button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuSessionId(activeMenuSessionId === s.id ? null : s.id);
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-200 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                      aria-label="More session actions"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Message Preview */}
                <p className="text-[11px] text-slate-400 truncate mt-1 leading-normal pr-4">
                  {previewText}
                </p>

                {/* Footer Row: Timestamp & Status badge */}
                <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-800/60 font-sans">
                  <span className="text-[10px] font-mono text-slate-500">
                    {formatRelativeTime(s.updatedAt || s.createdAt)}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    {s.archived && (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700/80 text-[8px] font-bold text-slate-400 uppercase tracking-wider">
                        {language === "ar" ? "مؤرشفة" : "Archived"}
                      </span>
                    )}
                    {isActive && (
                      <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[8px] font-extrabold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-indigo-400 animate-ping" />
                        <span>{language === "ar" ? "نشط" : "Active"}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Dropdown Menu actions overlay */}
                {activeMenuSessionId === s.id && (
                  <div className={`absolute ${language === "ar" ? "left-3" : "right-3"} top-11 w-44 rounded-xl border border-slate-700/80 bg-slate-900/95 py-1.5 shadow-2xl z-[99] animate-fade-in backdrop-blur-xl`}>
                    {/* Pin Action */}
                    <button
                      onClick={() => {
                        setActiveMenuSessionId(null);
                        pinChatSession(s.id);
                        showToast(
                          s.pinned 
                            ? (language === "en" ? "Conversation unpinned." : "تم إلغاء تثبيت المحادثة.")
                            : (language === "en" ? "Conversation pinned to top." : "تم تثبيت المحادثة في الأعلى."),
                          "success"
                        );
                      }}
                      className="w-full text-start px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 cursor-pointer"
                    >
                      <Pin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{s.pinned ? (language === "en" ? "Unpin" : "إلغاء التثبيت") : (language === "en" ? "Pin to Top" : "تثبيت في الأعلى")}</span>
                    </button>

                    {/* Archive Action */}
                    <button
                      onClick={() => {
                        setActiveMenuSessionId(null);
                        triggerArchiveSession(s);
                      }}
                      className="w-full text-start px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{s.archived ? (language === "en" ? "Unarchive" : "إلغاء الأرشفة") : (language === "en" ? "Archive" : "أرشفة")}</span>
                    </button>

                    {/* Rename Action */}
                    <button
                      onClick={() => {
                        setActiveMenuSessionId(null);
                        triggerRenameSession(s);
                      }}
                      className="w-full text-start px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{language === "en" ? "Rename" : "تغيير الاسم"}</span>
                    </button>

                    {/* Duplicate Action */}
                    <button
                      onClick={() => {
                        setActiveMenuSessionId(null);
                        triggerDuplicateSession(s);
                      }}
                      className="w-full text-start px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 hover:text-white flex items-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>{language === "en" ? "Duplicate" : "تكرار المحادثة"}</span>
                    </button>

                    <div className="h-px bg-slate-800 my-1" />

                    {/* Delete Action */}
                    <button
                      onClick={() => {
                        setActiveMenuSessionId(null);
                        triggerDeleteSession(s);
                      }}
                      className="w-full text-start px-3 py-2 text-[11px] font-semibold text-rose-400 hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer"
                    >
                      <Trash className="w-3.5 h-3.5 shrink-0" />
                      <span>{language === "en" ? "Delete" : "حذف المحادثة"}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Keyboard shortcuts reference at the bottom */}
      <div className="p-3 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-100/30 dark:bg-slate-950/10">
        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-1.5">
          <Keyboard className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{lt.keyboardShortcuts}</span>
        </div>
        <div className="space-y-1 text-[9px] text-slate-500 dark:text-slate-400">
          <div className="flex justify-between items-center">
            <span>{lt.newChat}</span>
            <kbd className="px-1.5 py-0.5 rounded-sm bg-slate-200/75 dark:bg-slate-800 font-mono text-[8px]">Ctrl / ⌘ N</kbd>
          </div>
          <div className="flex justify-between items-center">
            <span>{language === "en" ? "Focus search" : "تركيز البحث"}</span>
            <kbd className="px-1.5 py-0.5 rounded-sm bg-slate-200/75 dark:bg-slate-800 font-mono text-[8px]">Ctrl / ⌘ F</kbd>
          </div>
        </div>
      </div>
    </div>
  );

  // Common UI Context Panel rendering logic
  const renderContextPanelContent = () => {
    // 1. Check if there is an active session
    if (!activeSession) {
      return (
        <div className="flex flex-col h-full bg-slate-50/70 dark:bg-slate-900/40 backdrop-blur-md justify-center items-center p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-550 flex items-center justify-center border border-indigo-500/15">
            <Info className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-800 dark:text-slate-250 text-sm">
              {language === "en" ? "No Active Conversation" : "لا توجد محادثة نشطة"}
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs leading-relaxed">
              {language === "en"
                ? "Select or create a study session first to manage its custom learning context."
                : "حدد أو أنشئ جلسة دراسية أولاً لإدارة سياق التعلم المخصص الخاص بها."}
            </p>
          </div>
        </div>
      );
    }

    // 2. Helper to parse document size strings safely for stats & sorting
    const getDocSizeInBytes = (sizeStr: string): number => {
      const match = sizeStr.trim().match(/^([\d.]+)\s*([a-zA-Z]+)$/);
      if (!match) return 0;
      const value = parseFloat(match[1]);
      const unit = match[2].toUpperCase();
      if (unit === "GB") return value * 1024 * 1024 * 1024;
      if (unit === "MB") return value * 1024 * 1024;
      if (unit === "KB") return value * 1024;
      return value;
    };

    // 3. Retrieve attached files based on active session's attached list
    const attachedDocIds = activeSession.attachedDocIds || [];
    const pinnedDocIds = activeSession.pinnedDocIds || [];
    const activeDocId = activeSession.activeDocId || null;

    const attachedDocs = attachedDocIds
      .map(id => documents.find(d => d.id === id))
      .filter((doc): doc is DocumentItem => !!doc);

    // Stats calculations
    const attachedCount = attachedDocs.length;
    const pinnedCount = attachedDocs.filter(d => pinnedDocIds.includes(d.id)).length;
    const activeDocName = documents.find(d => d.id === activeDocId)?.name || (language === "en" ? "None" : "لا يوجد");

    const totalBytes = attachedDocs.reduce((sum, doc) => sum + getDocSizeInBytes(doc.size), 0);
    const combinedSizeStr = formatSize ? formatSize(totalBytes) : `${(totalBytes / 1024 / 1024).toFixed(2)} MB`;

    // 4. Keyboard interactive document order (move up/down)
    const handleMoveDoc = (docId: string, direction: "up" | "down") => {
      const updatedIds = [...attachedDocIds];
      const idx = updatedIds.indexOf(docId);
      if (idx === -1) return;
      if (direction === "up" && idx > 0) {
        [updatedIds[idx], updatedIds[idx - 1]] = [updatedIds[idx - 1], updatedIds[idx]];
      } else if (direction === "down" && idx < updatedIds.length - 1) {
        [updatedIds[idx], updatedIds[idx + 1]] = [updatedIds[idx + 1], updatedIds[idx]];
      }
      reorderDocsInSession(activeSession.id, updatedIds);
      showToast(
        language === "en" ? "Document order updated." : "تم تحديث ترتيب المستندات.",
        "success"
      );
    };

    // 5. Filter attached documents by search query
    const filteredAttached = attachedDocs.filter(doc =>
      doc.name.toLowerCase().includes(contextSearchQuery.toLowerCase())
    );

    // 6. Sort attached documents list
    const sortedAttached = [...filteredAttached].sort((a, b) => {
      if (contextSortBy === "pinned") {
        const aPinned = pinnedDocIds.includes(a.id) ? 1 : 0;
        const bPinned = pinnedDocIds.includes(b.id) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;
        return a.name.localeCompare(b.name);
      }
      if (contextSortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (contextSortBy === "date") {
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      }
      if (contextSortBy === "size") {
        return getDocSizeInBytes(b.size) - getDocSizeInBytes(a.size);
      }
      return 0;
    });

    // 7. Filter central library to items NOT attached yet
    const unattachedLibraryDocs = documents.filter(doc => !attachedDocIds.includes(doc.id));
    const filteredLibrary = unattachedLibraryDocs.filter(doc =>
      doc.name.toLowerCase().includes(librarySearchQuery.toLowerCase())
    );

    return (
      <div className="flex flex-col h-full bg-slate-50/70 dark:bg-slate-900/40 backdrop-blur-md font-sans">
        {/* PANEL TITLE */}
        <div className="p-4.5 border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500" />
            <span className="font-display font-extrabold text-slate-800 dark:text-slate-200 text-xs tracking-tight uppercase">
              {language === "en" ? "Document Context Engine" : "محرك سياق المستندات"}
            </span>
          </div>
          <span className="text-[10px] bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
            {language === "en" ? "Active" : "نشط"}
          </span>
        </div>

        {/* 1. CONTEXT STATISTICS GRID */}
        <div className="p-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-slate-100/20 dark:bg-slate-950/5">
          <h5 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">
            {language === "en" ? "Context Statistics" : "إحصائيات السياق الحالي"}
          </h5>
          <div className="grid grid-cols-2 gap-2.5">
            {/* Attached Count Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/40 flex flex-col justify-between shadow-sm">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                {language === "en" ? "Attached Docs" : "المستندات المرفقة"}
              </span>
              <span className="text-sm font-extrabold text-white mt-1.5 leading-none">
                {attachedCount}
              </span>
            </div>

            {/* Total Size Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/40 flex flex-col justify-between shadow-sm">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                {language === "en" ? "Context Size" : "حجم السياق الإجمالي"}
              </span>
              <span className="text-sm font-extrabold text-white mt-1.5 truncate leading-none">
                {combinedSizeStr}
              </span>
            </div>

            {/* Pinned Count Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/40 flex flex-col justify-between shadow-sm">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                {language === "en" ? "Pinned Docs" : "الملفات المثبتة"}
              </span>
              <span className="text-sm font-extrabold text-white mt-1.5 leading-none">
                {pinnedCount}
              </span>
            </div>

            {/* Active Doc Status Card */}
            <div className="p-2.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700/40 flex flex-col justify-between col-span-2 shadow-sm">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 leading-none">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                {language === "en" ? "Primary Active Document" : "المستند النشط الأساسي"}
              </span>
              <span className="text-xs font-bold text-indigo-300 mt-1.5 truncate max-w-full leading-none">
                {activeDocName}
              </span>
            </div>
          </div>
        </div>

        {/* 2. MAIN ACTIVE CONTEXT SECTION */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <ModuleUploader
            documents={documents}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
            language={language}
            activeDocumentId={selectedDocId}
            setActiveDocumentId={setSelectedDocId}
            title={language === "en" ? "Chat Context Files" : "ملفات سياق المحادثة"}
          />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-500" />
                {language === "en" ? "Session Context" : "سياق هذه الجلسة"}
              </span>
              {attachedCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    value={contextSortBy}
                    onChange={(e) => setContextSortBy(e.target.value as any)}
                    className="text-[10px] font-semibold rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 py-0.5 px-1.5 text-slate-500 dark:text-slate-400 focus:outline-hidden cursor-pointer"
                  >
                    <option value="pinned">{language === "en" ? "Pinned First" : "المثبتة أولاً"}</option>
                    <option value="name">{language === "en" ? "Name" : "الاسم"}</option>
                    <option value="date">{language === "en" ? "Date" : "تاريخ الرفع"}</option>
                    <option value="size">{language === "en" ? "Size" : "الحجم"}</option>
                  </select>
                </div>
              )}
            </div>

            {/* Search within context */}
            {attachedCount > 0 && (
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute start-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder={language === "en" ? "Filter session files..." : "البحث في ملفات الجلسة..."}
                  value={contextSearchQuery}
                  onChange={(e) => setContextSearchQuery(e.target.value)}
                  className="w-full ps-8 pe-3 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-sans"
                />
                {contextSearchQuery && (
                  <button
                    onClick={() => setContextSearchQuery("")}
                    className="absolute end-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Dropzone Container */}
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const docId = e.dataTransfer.getData("text/plain");
                if (docId) {
                  const doc = documents.find(d => d.id === docId);
                  if (doc) {
                    attachDocToSession(activeSession.id, docId);
                    showToast(
                      language === "en" ? `Attached: ${doc.name}` : `تم ربط المستند: ${doc.name}`,
                      "success"
                    );
                  }
                }
              }}
              className="space-y-2 rounded-2xl min-h-[140px] border border-dashed border-slate-200/80 dark:border-slate-800/80 bg-white/20 dark:bg-slate-950/5 p-2 flex flex-col justify-start"
            >
              {sortedAttached.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                  <FileUp className="w-6 h-6 text-slate-400 dark:text-slate-600 mb-2" />
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {language === "en" ? "No Attached Documents" : "لا توجد مستندات مرفقة"}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[180px] leading-relaxed">
                    {language === "en"
                      ? "Start by attaching a document from the Library below or dragging one here."
                      : "ابدأ برفع مستند أو ربطه من المكتبة أدناه أو سحبه وإسقاطه هنا."}
                  </p>
                </div>
              ) : (
                sortedAttached.map((doc, idx) => {
                  const isPinned = pinnedDocIds.includes(doc.id);
                  const isActive = activeDocId === doc.id;
                  return (
                    <div
                      key={doc.id}
                      className={`p-2 rounded-xl transition-all duration-200 flex items-center justify-between border ${
                        isActive
                          ? "bg-indigo-500/5 dark:bg-indigo-500/10 border-indigo-500 shadow-xs"
                          : "bg-white dark:bg-slate-850 border-slate-150 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive 
                            ? "bg-indigo-600 text-white" 
                            : "bg-indigo-500/10 text-indigo-550 dark:text-indigo-400"
                        }`}>
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5 leading-none">
                            {doc.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 font-mono text-[9px] text-slate-400 dark:text-slate-500">
                            <span>{doc.size}</span>
                            {isPinned && (
                              <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1 rounded font-bold uppercase font-sans">
                                {language === "en" ? "Pinned" : "مثبت"}
                              </span>
                            )}
                            {isActive && (
                              <span className="text-[8px] bg-green-500/10 text-green-500 px-1 rounded font-bold uppercase font-sans">
                                {language === "en" ? "Active" : "نشط"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Interactive Controls */}
                      <div className="flex items-center gap-1 shrink-0">
                        {/* Keyboard navigation: Move Up */}
                        {idx > 0 && (
                          <button
                            onClick={() => handleMoveDoc(doc.id, "up")}
                            className="p-1 rounded text-slate-450 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title={language === "en" ? "Move Up" : "تحريك للأعلى"}
                          >
                            <ChevronDown className="w-3 h-3 transform rotate-180" />
                          </button>
                        )}
                        {/* Keyboard navigation: Move Down */}
                        {idx < sortedAttached.length - 1 && (
                          <button
                            onClick={() => handleMoveDoc(doc.id, "down")}
                            className="p-1 rounded text-slate-455 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title={language === "en" ? "Move Down" : "تحريك للأسفل"}
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        )}

                        {/* Set Active / Deactivate */}
                        <button
                          onClick={() => {
                            setActiveDocInSession(activeSession.id, isActive ? null : doc.id);
                            showToast(
                              isActive
                                ? (language === "en" ? "Document cleared from active focus." : "تم إلغاء المستند من السياق النشط.")
                                : (language === "en" ? `Active context set: ${doc.name}` : `تم تعيين السياق النشط: ${doc.name}`),
                              "info"
                            );
                          }}
                          className={`p-1 rounded transition-colors ${
                            isActive
                              ? "text-green-500 bg-green-500/10 hover:bg-green-500/20"
                              : "text-slate-400 hover:text-green-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                          }`}
                          title={isActive ? (language === "en" ? "Deactivate Context" : "إلغاء التنشيط") : (language === "en" ? "Set Active Context" : "تعيين كسياق نشط")}
                        >
                          <Check className="w-3 h-3" />
                        </button>

                        {/* Toggle Pin */}
                        <button
                          onClick={() => {
                            pinDocInSession(activeSession.id, doc.id, !isPinned);
                            showToast(
                              isPinned
                                ? (language === "en" ? "Document unpinned." : "تم إلغاء تثبيت المستند.")
                                : (language === "en" ? "Document pinned at top." : "تم تثبيت المستند في الأعلى."),
                              "success"
                            );
                          }}
                          className={`p-1 rounded transition-colors ${
                            isPinned
                              ? "text-amber-500 bg-amber-500/10 hover:bg-amber-500/20"
                              : "text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                          }`}
                          title={isPinned ? (language === "en" ? "Unpin document" : "إلغاء التثبيت") : (language === "en" ? "Pin document" : "تثبيت المستند")}
                        >
                          <Pin className={`w-3 h-3 ${isPinned ? "fill-amber-500 text-amber-500" : ""}`} />
                        </button>

                        {/* Remove / Detach */}
                        <button
                          onClick={() => {
                            detachDocFromSession(activeSession.id, doc.id);
                            showToast(
                              language === "en" ? "Removed reference from session context." : "تمت إزالة المستند من سياق هذه الجلسة.",
                              "info"
                            );
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          title={language === "en" ? "Remove context" : "إزالة السياق"}
                        >
                          <Trash className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 3. CENTRAL LIBRARY SELECTOR */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200/40 dark:border-slate-800/40">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-indigo-500" />
                {language === "en" ? "Documents Library" : "مكتبة المستندات العامة"}
              </span>
              <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-md font-bold">
                {documents.length}
              </span>
            </div>

            {documents.length > 0 && (
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute start-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder={language === "en" ? "Search library..." : "البحث في المكتبة..."}
                  value={librarySearchQuery}
                  onChange={(e) => setLibrarySearchQuery(e.target.value)}
                  className="w-full ps-8 pe-3 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-sans"
                />
                {librarySearchQuery && (
                  <button
                    onClick={() => setLibrarySearchQuery("")}
                    className="absolute end-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {documents.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-100/10 dark:bg-slate-950/5 border border-dashed border-slate-200 dark:border-slate-800/80 text-center">
                <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {language === "en" ? "Library is empty" : "المكتبة فارغة"}
                </p>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1">
                  {language === "en"
                    ? "Go to the Dashboard or Documents view to upload your study files."
                    : "اذهب إلى لوحة التحكم أو صفحة المستندات لرفع مصادرك التعليمية."}
                </p>
              </div>
            ) : filteredLibrary.length === 0 ? (
              <div className="text-center p-3 text-slate-400 dark:text-slate-500 text-[10px]">
                {language === "en" ? "All library files attached" : "كل ملفات المكتبة مرفقة بالفعل"}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {filteredLibrary.map(doc => (
                  <div
                    key={doc.id}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", doc.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-850 flex items-center justify-between hover:border-indigo-400/50 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-grab active:cursor-grabbing transition-all duration-150 group"
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-550 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate leading-none">
                          {doc.name}
                        </p>
                        <span className="text-[8px] font-mono text-slate-400 dark:text-slate-500 block mt-0.5">
                          {doc.size}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        attachDocToSession(activeSession.id, doc.id);
                        showToast(
                          language === "en" ? `Attached: ${doc.name}` : `تم ربط المستند: ${doc.name}`,
                          "success"
                        );
                      }}
                      className="p-1 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/80 text-indigo-650 dark:text-indigo-400 cursor-pointer animate-fade-in"
                      title={language === "en" ? "Attach context" : "ربط المستند"}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div 
      className="flex h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl overflow-hidden relative shadow-lg shadow-slate-100/50 dark:shadow-none font-sans"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* DRAG AND DROP OVERLAY */}
      <AnimatePresence>
        {isDraggingOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-indigo-600/10 backdrop-blur-xs border-2 border-dashed border-indigo-500/60 m-4 rounded-3xl z-40 flex flex-col items-center justify-center pointer-events-none"
          >
            <div className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center mb-3 shadow-md animate-bounce">
              <Paperclip className="w-6 h-6" />
            </div>
            <h4 className="font-display font-bold text-slate-800 dark:text-white text-base">
              {language === "en" ? "Drop to Attach File" : "أفلت لإرفاق الملف"}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {language === "en" ? "Files will be uploaded as interactive context" : "سيتم تحميل الملفات كسياق تفاعلي"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 1. LEFT SIDEBAR PANEL (DESKTOP / TABLET) */}
      <div 
        className={`hidden md:flex flex-col shrink-0 h-full border-e border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/10 transition-all duration-300 ease-in-out
          ${sidebarCollapsed ? "w-0 overflow-hidden border-e-0" : "w-72"}`}
      >
        {renderSidebarContent()}
      </div>

      {/* 2. CENTER CONVERSATION WORKSPACE */}
      <div className="flex-1 flex flex-col bg-white/10 dark:bg-slate-900/5 min-w-0 h-full relative">
        {/* Workspace Top Header Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between bg-slate-50/30 dark:bg-slate-900/20 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            {/* Sidebar toggle button (Mobile) */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Sidebar collapse button (Desktop) */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-colors"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              aria-label={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            {/* Session title / metadata info */}
            <div className="min-w-0">
              <h3 className="font-display font-bold text-slate-800 dark:text-white text-sm truncate flex items-center gap-1.5">
                {activeSession ? activeSession.title : lt.welcomeTitle}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1.5">
                {activeSession ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    <span>
                      {activeSession.messages.length} {activeSession.messages.length === 1 ? (language === "ar" ? "رسالة" : "message") : (language === "ar" ? "رسائل" : "messages")}
                    </span>
                  </>
                ) : (
                  <span>StudyGen AI Workspace</span>
                )}
              </p>
            </div>
          </div>

          {/* Action elements on Right side of the top header */}
          <div className="flex items-center gap-2">
            {selectedDoc && (
              <div className="hidden sm:flex items-center gap-1.5 py-1 px-2.5 rounded-full bg-indigo-550/10 text-indigo-650 dark:text-indigo-400 border border-indigo-500/15 text-[10px] font-bold">
                <FileText className="w-3 h-3" />
                <span className="truncate max-w-[120px]">{selectedDoc.name}</span>
              </div>
            )}

            <button
              onClick={() => setIsAiSettingsOpen(!isAiSettingsOpen)}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold relative ${
                isAiSettingsOpen
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              }`}
              title={language === "en" ? "AI Engine Configuration" : "تهيئة محرك الذكاء الاصطناعي"}
              aria-label={language === "en" ? "AI Engine Configuration" : "تهيئة محرك الذكاء الاصطناعي"}
            >
              <Sliders className="w-4 h-4" />
              <span className="hidden sm:inline">
                {activeModelId === "gemini-2.5-pro" ? "Pro 2.5" : "Flash 2.5"}
              </span>
              {tokenMetrics && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border border-white dark:border-slate-900 animate-pulse" />
              )}
            </button>

            <button
              onClick={() => setIsMobileContextOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-500 cursor-pointer shadow-xs flex items-center gap-1 text-[11px] font-bold"
              aria-label="View study context"
            >
              <Info className="w-4 h-4" />
              <span className="hidden xs:inline">{language === "en" ? "Context" : "السياق"}</span>
            </button>

            <button
              onClick={() => setContextCollapsed(!contextCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-colors"
              title={contextCollapsed ? "Open Context Panel" : "Close Context Panel"}
              aria-label={contextCollapsed ? "Open Context Panel" : "Close Context Panel"}
            >
              {contextCollapsed ? <PanelRightOpen className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Sliding AI Engine Configuration Panel */}
        <AnimatePresence>
          {isAiSettingsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 overflow-hidden"
            >
              <div className="p-4 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Model Configuration */}
                <div className="md:col-span-5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{language === "en" ? "Model Configurator" : "تهيئة النموذج"}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {ModelManager.listModels().map((model) => {
                      const isActive = activeModelId === model.id;
                      return (
                        <button
                          key={model.id}
                          type="button"
                          onClick={() => {
                            setActiveModelId(model.id);
                            showToast(
                              language === "en" 
                                ? `Active model switched to ${model.name}` 
                                : `تم تحويل النموذج النشط إلى ${model.name}`,
                              "info"
                            );
                          }}
                          className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
                            isActive
                              ? "bg-indigo-600/10 border-indigo-500 text-indigo-650 dark:text-indigo-400 font-semibold ring-1 ring-indigo-500/20"
                              : "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-55/70 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xs font-bold truncate">{model.name}</span>
                            {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-550 mt-1 line-clamp-2 leading-relaxed font-normal">
                            {model.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Memory Settings */}
                <div className="md:col-span-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{language === "en" ? "Memory Window" : "نافذة الذاكرة"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {memoryWindowSize} {language === "en" ? "messages" : "رسائل"}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                        ~{memoryWindowSize * 400} t
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={20}
                      step={2}
                      value={memoryWindowSize}
                      onChange={(e) => setMemoryWindowSize(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-ew-resize h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                    />
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-snug">
                      {language === "en" 
                        ? "Restricts conversation context to recent messages to preserve quota and improve speed." 
                        : "يقيد سياق المحادثة بالرسائل الأخيرة لتوفير الكوتا وزيادة السرعة."}
                    </p>
                  </div>
                </div>

                {/* Live Token Telemetry / Stats */}
                <div className="md:col-span-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Database className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{language === "en" ? "Real-time Telemetry" : "بيانات القياس"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 min-h-[92px] flex flex-col justify-between">
                    {tokenMetrics ? (
                      <div className="grid grid-cols-2 gap-2 text-slate-800 dark:text-slate-200">
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                            {language === "en" ? "Prompt / Response" : "المدخلات / المخرجات"}
                          </p>
                          <p className="text-xs font-mono font-bold text-indigo-650 dark:text-indigo-400">
                            {tokenMetrics.promptTokens} / {tokenMetrics.responseTokens} <span className="text-[10px] text-slate-400 font-normal">t</span>
                          </p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                            {language === "en" ? "Latency" : "زمن الاستجابة"}
                          </p>
                          <p className="text-xs font-mono font-bold text-indigo-650 dark:text-indigo-400">
                            {tokenMetrics.responseTimeMs} <span className="text-[10px] text-slate-400 font-normal">ms</span>
                          </p>
                        </div>
                        <div className="col-span-2 pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                            {language === "en" ? "Est. Call Cost" : "التكلفة التقديرية"}
                          </span>
                          <span className="text-xs font-mono font-extrabold text-indigo-650 dark:text-indigo-400">
                            ${tokenMetrics.estimatedCostUSD.toFixed(6)} <span className="text-[10px] text-slate-400 font-normal font-sans">USD</span>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center py-2 space-y-1">
                        <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                          {language === "en" ? "Telemetry Standby" : "جاهز للقياس"}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-snug">
                          {language === "en"
                            ? "Metrics will compute after your next assistant streaming response finishes."
                            : "ستحسب المقاييس بمجرد إتمام إجابة المساعد القادمة."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 2a. CONVERSATION VIEW LOGS / SCRATCHPAD */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin relative bg-slate-50 dark:bg-slate-950">
          {/* Subtle elegant radial background gradient */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-60"
            style={{
              backgroundImage: "radial-gradient(circle at 50% 30%, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.03) 40%, transparent 80%)"
            }}
          />
          {!activeSession ? (
            /* Empty Chat List Welcome State */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-12 space-y-5">
              <div className="relative">
                <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/20 shadow-xs relative">
                  <Sparkles className="w-7 h-7 animate-pulse" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                  Pro
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-lg sm:text-xl tracking-tight leading-snug">
                  {lt.welcomeTitle}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                  {lt.welcomeDesc}
                </p>
              </div>

              <div className="w-full max-w-sm p-5 rounded-2xl bg-indigo-50/45 dark:bg-indigo-950/10 border border-indigo-500/15 text-center shadow-xs">
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 text-[9px] font-bold uppercase tracking-wider mb-2.5">
                  {lt.suggestedAction}
                </span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                  {lt.uploadFirst}
                </p>
              </div>
            </div>
          ) : activeSession.messages.length === 0 ? (
            /* Active Empty Conversation State */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-12 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/15">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-base">
                  {language === "en" ? "Empty Study Session" : "جلسة دراسة فارغة"}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  {language === "en" 
                    ? "Start by uploading a study document or ask your first academic question."
                    : "ابدأ برفع مستند دراسي أو اطرح سؤالك الأكاديمي الأول."}
                </p>
              </div>
            </div>
          ) : (
            /* Message Bubbles list */
            <div className="space-y-6 max-w-4xl mx-auto">
              {activeSession.messages.map((msg) => {
                const isUser = msg.role === "user";
                const isEditing = editingMessageId === msg.id;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex items-start gap-4 group ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-[0_0_12px_rgba(139,92,246,0.35)] border border-purple-400/20 self-start">
                        AI
                      </div>
                    )}

                    <div className={`flex flex-col min-w-[140px] ${isUser ? "max-w-[70%]" : "max-w-[72%] md:max-w-[78%] w-full"}`}>
                      {isEditing ? (
                        /* Inline Editing Box */
                        <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                          <textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full text-xs sm:text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl p-3 border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 resize-none font-sans"
                            rows={3}
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => setEditingMessageId(null)}
                              className="py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              {language === "en" ? "Cancel" : "إلغاء"}
                            </button>
                            <button
                              onClick={() => {
                                if (editingText.trim()) {
                                  editChatMessage(activeChatSessionId!, msg.id, editingText.trim());
                                  setEditingMessageId(null);
                                  showToast(
                                    language === "en" ? "Message updated." : "تم تحديث الرسالة.",
                                    "success"
                                  );
                                }
                              }}
                              className="py-1 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold cursor-pointer"
                            >
                              {language === "en" ? "Save" : "حفظ"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Standard Message Bubble or Premium Error Card */
                        (() => {
                          const isError = msg.content === "No response from AI assistant." || msg.content.startsWith("⚠️ Generation failed.");
                          
                          if (!isUser && isError) {
                            const errorId = `ERR-${msg.id.slice(0, 8).toUpperCase()}`;
                            return (
                              <div className="bg-slate-900/90 border border-rose-500/30 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden group">
                                {/* Visual glowing highlight */}
                                <div className="absolute inset-0 bg-radial-gradient from-rose-500/5 via-transparent to-transparent opacity-40 pointer-events-none" />

                                <div className="flex flex-col sm:flex-row items-start gap-4">
                                  {/* Centered alert icon */}
                                  <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(239,68,68,0.15)]">
                                    <Cpu className="w-6 h-6 animate-pulse" />
                                  </div>

                                  <div className="space-y-1.5 flex-1">
                                    <h4 className="text-base font-bold text-slate-100 flex items-center gap-2">
                                      {language === "en" ? "Unable to generate a response" : "تعذر توليد استجابة"}
                                      <span className="text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded-sm">
                                        {errorId}
                                      </span>
                                    </h4>
                                    <p className="text-sm text-slate-400 leading-relaxed">
                                      {language === "en" 
                                        ? "The AI service is currently unavailable or your request could not be completed." 
                                        : "خدمة الذكاء الاصطناعي غير متوفرة حالياً أو تعذر إكمال طلبك الدراسي."}
                                    </p>

                                    {/* Action Row */}
                                    <div className="flex flex-wrap items-center gap-2.5 pt-4">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          handleRegenerateResponse();
                                        }}
                                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/15 cursor-pointer flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        <span>{language === "en" ? "Retry" : "إعادة المحاولة"}</span>
                                      </button>
                                      
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(errorId);
                                          showToast(
                                            language === "en" ? `Copied Error ID: ${errorId}` : `تم نسخ رقم الخطأ: ${errorId}`,
                                            "success"
                                          );
                                        }}
                                        className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-all"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>{language === "en" ? "Copy Error ID" : "نسخ رقم الخطأ"}</span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          deleteChatMessage(activeSession.id, msg.id);
                                          showToast(
                                            language === "en" ? "Error card dismissed." : "تم تجاهل بطاقة الخطأ.",
                                            "info"
                                          );
                                        }}
                                        className="px-3.5 py-1.5 rounded-xl bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold cursor-pointer transition-all"
                                      >
                                        <span>{language === "en" ? "Dismiss" : "تجاهل"}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              className={`rounded-3xl px-6 py-5 text-base leading-relaxed border shadow-md select-text font-sans relative overflow-hidden min-h-[60px]
                                ${
                                  isUser
                                    ? "bg-indigo-600 border-indigo-700 text-white rounded-tr-none shadow-lg"
                                    : "bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 text-white rounded-tl-none shadow-xl hover:border-slate-500/80 hover:shadow-indigo-500/5 transition-all duration-300"
                                }`}
                            >
                              {!isUser ? (
                                <div className="prose dark:prose-invert max-w-none">
                                  {msg.content === "" ? (
                                    <div className="flex items-center gap-3 py-2 text-indigo-300">
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                                        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]" />
                                        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                                      </div>
                                      <span className="text-xs font-semibold tracking-wide text-indigo-200/90 animate-pulse">
                                        {language === "en" ? "StudyGen AI is thinking..." : "ستادي جين برو يفكّر..."}
                                      </span>
                                    </div>
                                  ) : (
                                    <>
                                      <MarkdownRenderer content={msg.content} />
                                      {isGenerating && activeSession?.messages[activeSession.messages.length - 1]?.id === msg.id && (
                                        <span className="inline-block w-1.5 h-3.5 ml-1 bg-indigo-400 animate-pulse rounded-xs align-middle" />
                                      )}
                                    </>
                                  )}
                                </div>
                              ) : (
                                <div className="whitespace-pre-wrap font-medium">{msg.content}</div>
                              )}

                              {/* Message Attachments List */}
                              {msg.attachments && msg.attachments.length > 0 && (
                                <div className="mt-3.5 flex flex-wrap gap-1.5">
                                  {msg.attachments.map((file, idx) => (
                                    <div 
                                      key={idx} 
                                      className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-[10px] font-medium border
                                        ${isUser 
                                          ? "bg-white/15 text-white border-white/10" 
                                          : "bg-slate-105 text-slate-300 border-slate-750"}`}
                                    >
                                      {file.isImage ? <Image className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                                      <span className="truncate max-w-[120px]">{file.name}</span>
                                      <span className="text-[8px] font-mono opacity-85">({file.size})</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Message Metadata Footer inside Bubble */}
                              <div className={`mt-5 pt-3 border-t ${isUser ? "border-white/10 text-indigo-200/60" : "border-slate-800/80 text-slate-500"} flex items-center justify-between gap-3 text-[10px] font-mono select-none`}>
                                <div className="flex items-center gap-2">
                                  <span>
                                    {new Date(msg.timestamp).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                  <span className="opacity-40">•</span>
                                  <span className="opacity-75">Saved</span>
                                </div>
                                
                                {!isUser && isGenerating && activeSession?.messages[activeSession.messages.length - 1]?.id === msg.id && (
                                  <div className="flex items-center gap-1.5 text-indigo-400">
                                    <span className="relative flex h-1.5 w-1.5">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                                    </span>
                                    <span className="font-sans text-[9px] font-semibold uppercase tracking-wider">Generating</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()
                      )}

                      {/* Controls on hover aligned directly with bubble margins */}
                      {isUser && !isEditing && (
                        <div className="flex items-center gap-1.5 mt-2 self-end opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity duration-200">
                          {/* Copy button */}
                          <button
                            onClick={() => handleCopyMessage(msg.content)}
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all cursor-pointer"
                            title="Copy to clipboard"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit button */}
                          <button
                            onClick={() => {
                              setEditingMessageId(msg.id);
                              setEditingText(msg.content);
                            }}
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all cursor-pointer"
                            title="Edit message"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => triggerDeleteMessage(msg.id)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all cursor-pointer"
                            title="Delete message"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {!isUser && !isEditing && (
                        <div className="flex items-center gap-1 mt-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity duration-200 self-start">
                          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-slate-800/40 border border-slate-700/40 backdrop-blur-md shadow-xs">
                            {/* Copy button */}
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.content)}
                              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                              title="Copy to clipboard"
                            >
                              <Copy className="w-3 h-3" />
                            </button>

                            {/* Regenerate button */}
                            <button
                              type="button"
                              onClick={handleRegenerateResponse}
                              disabled={isGenerating}
                              className={`p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer ${
                                isGenerating ? "opacity-50 cursor-not-allowed" : ""
                              }`}
                              title="Regenerate response"
                            >
                              <RefreshCw className="w-3 h-3" />
                            </button>

                            {/* Bookmark */}
                            <button
                              type="button"
                              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                              title="Bookmark"
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>

                            {/* Share */}
                            <button
                              type="button"
                              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                              title="Share"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            {/* More */}
                            <button
                              type="button"
                              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                              title="More Options"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs font-bold shrink-0 border border-slate-300/30 self-start">
                        U
                      </div>
                    )}
                  </motion.div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* 2b. MESSAGE INPUT STICKY AREA */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/20 backdrop-blur-md">
          <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto">
            {/* Upload/Processing status banner */}
            <AnimatePresence>
              {uploadStatus.status !== "idle" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  className="mb-2.5 flex"
                >
                  <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center gap-3 w-full shadow-xs backdrop-blur-md transition-all duration-300 ${
                    uploadStatus.status === "error"
                      ? "bg-rose-50/70 dark:bg-rose-950/25 border-rose-150 dark:border-rose-900/40"
                      : uploadStatus.status === "success"
                        ? "bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-150 dark:border-emerald-900/40"
                        : "bg-indigo-50/70 dark:bg-indigo-950/25 border-indigo-150 dark:border-indigo-900/40"
                  }`}>
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      uploadStatus.status === "error"
                        ? "bg-rose-600/10 text-rose-600 dark:text-rose-400 border-rose-150/40"
                        : uploadStatus.status === "success"
                          ? "bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 border-emerald-150/40"
                          : "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border-indigo-150/40"
                    }`}>
                      {uploadStatus.status === "uploading" ? (
                        <FileUp className="w-5 h-5 animate-pulse text-indigo-600 dark:text-indigo-400" />
                      ) : uploadStatus.status === "processing" ? (
                        <RefreshCw className="w-5 h-5 animate-spin text-indigo-600 dark:text-indigo-400" />
                      ) : uploadStatus.status === "success" ? (
                        <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <X className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      )}
                    </div>

                    {/* Progress details */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-tight">
                          {uploadStatus.fileName}
                        </p>
                        <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0">
                          {uploadStatus.status === "uploading" && `${uploadStatus.progress}%`}
                          {uploadStatus.status === "processing" && (language === "en" ? "Processing..." : "جاري المعالجة...")}
                          {uploadStatus.status === "success" && (language === "en" ? "Ready" : "جاهز")}
                          {uploadStatus.status === "error" && (language === "en" ? "Failed" : "فشل")}
                        </span>
                      </div>
                      
                      {/* Description / error message */}
                      <p className="text-[10px] text-slate-550 dark:text-slate-400 truncate max-w-full leading-tight">
                        {uploadStatus.status === "uploading" && (language === "en" ? "Uploading study file..." : "جاري رفع ملف الدراسة...")}
                        {uploadStatus.status === "processing" && (language === "en" ? "Running text extraction pipeline..." : "تشغيل مستخرج النصوص...")}
                        {uploadStatus.status === "success" && (language === "en" ? "Document successfully indexed & attached." : "تم فهرسة وإرفاق المستند بنجاح.")}
                        {uploadStatus.status === "error" && uploadStatus.errorMsg}
                      </p>

                      {/* Progress Bar (only during uploading) */}
                      {uploadStatus.status === "uploading" && (
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden mt-1">
                          <div 
                            className="bg-indigo-600 dark:bg-indigo-500 h-full transition-all duration-150 rounded-full"
                            style={{ width: `${uploadStatus.progress}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Close / Cancel Button */}
                    <button
                      type="button"
                      onClick={() => setUploadStatus({ status: "idle", progress: 0 })}
                      className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer ml-auto shrink-0 self-start sm:self-center"
                      aria-label="Close panel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Attached file/image preview banner */}
            <AnimatePresence>
              {attachedFile && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  className="mb-2.5 flex"
                >
                  {attachedFile.isImage ? (
                    <div className="p-2 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/25 border border-indigo-150 dark:border-indigo-900/40 flex items-center gap-2.5 max-w-sm shadow-xs">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-605 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-150/40">
                        <Image className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-tight">
                          {attachedFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-0.5 font-mono">
                          {attachedFile.size} • {lt.attached || "Attached"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachedFile(null)}
                        className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 cursor-pointer ml-1"
                        aria-label="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 py-1.5 px-3 rounded-full bg-slate-100 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 shadow-xs max-w-xs sm:max-w-md">
                      <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="text-xs font-semibold truncate max-w-[120px] sm:max-w-[200px]">
                        {attachedFile.name}
                      </span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-550 font-mono">
                        ({attachedFile.size})
                      </span>
                      <div className="w-px h-3 bg-slate-200 dark:bg-slate-750 mx-0.5" />
                      <button
                        type="button"
                        onClick={() => setAttachedFile(null)}
                        className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-455 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        aria-label="Remove attached file"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Core Text Input box */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all duration-300">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder={lt.messagePlaceholder}
                className="w-full px-4.5 py-4 text-xs sm:text-sm bg-transparent border-0 text-slate-900 dark:text-white placeholder-slate-450 dark:placeholder-slate-400/80 focus:outline-hidden focus:ring-0 leading-relaxed resize-none h-auto min-h-[56px] max-h-[180px] font-sans overflow-y-auto"
                maxLength={8000}
                aria-label={lt.messagePlaceholder}
              />

              {/* Input utilities tray */}
              <div className="px-3.5 py-2 border-t border-slate-100 dark:border-slate-850/80 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-between font-sans">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleFileSelect}
                    className="p-2 rounded-xl text-slate-450 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 hover:bg-indigo-100/40 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                    title={lt.attachFile}
                    aria-label={lt.attachFile}
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={triggerImageUpload}
                    className="p-2 rounded-xl text-slate-450 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 hover:bg-indigo-100/40 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer"
                    title={lt.attachImage}
                    aria-label={lt.attachImage}
                  >
                    <Image className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-mono transition-colors duration-200 ${
                    inputText.length >= 7900 
                      ? "text-rose-500 dark:text-rose-400 font-bold animate-pulse" 
                      : inputText.length >= 7500 
                        ? "text-amber-500 dark:text-amber-400 font-semibold" 
                        : "text-slate-400 dark:text-slate-550"
                  }`}>
                    {inputText.length} / 8000
                  </span>

                  {isGenerating && (
                    <button
                      type="button"
                      onClick={handleStopGeneration}
                      className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[10px] sm:text-xs font-bold shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer"
                      title={language === "en" ? "Stop Generation" : "إيقاف التوليد"}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{language === "en" ? "Stop" : "إيقاف"}</span>
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={!inputText.trim() || isGenerating}
                    className={`p-2.5 sm:p-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-xs cursor-pointer
                      ${
                        inputText.trim() && !isGenerating
                          ? "bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-105 active:scale-95"
                          : "bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                      }`}
                    title={language === "en" ? "Send message" : "إرسال الرسالة"}
                    aria-label={language === "en" ? "Send message" : "إرسال الرسالة"}
                  >
                    <Send className="w-4.5 h-4.5 transform flip-x-rtl" />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* 3. RIGHT CONTEXT PANEL (DESKTOP) */}
      <div 
        className={`hidden lg:flex flex-col shrink-0 h-full border-s border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/10 transition-all duration-300 ease-in-out
          ${contextCollapsed ? "w-0 overflow-hidden border-s-0" : "w-80"}`}
      >
        {renderContextPanelContent()}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 4. MOBILE SLIDE-OVER SIDEBAR DRAWER */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 md:hidden animate-fade-in"
            />
            <motion.div
              initial={{ x: language === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: language === "ar" ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className={`fixed inset-y-0 z-50 w-72 bg-white dark:bg-slate-900 flex flex-col md:hidden border-slate-200 dark:border-slate-800 shadow-2xl h-full
                ${language === "ar" ? "right-0 border-l" : "left-0 border-r"}`}
            >
              <div className="flex justify-between items-center p-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-800 dark:text-white uppercase">{lt.conversations}</span>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                {renderSidebarContent()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 5. MOBILE BOTTOM SHEET CONTEXT PANEL */}
      <AnimatePresence>
        {isMobileContextOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileContextOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 lg:hidden animate-fade-in"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 180 }}
              className="fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 z-50 rounded-t-3xl border-t border-slate-200/80 dark:border-slate-800 shadow-2xl max-h-[85vh] flex flex-col lg:hidden"
            >
              <div className="p-4 pb-2 flex flex-col items-center border-b border-slate-150 dark:border-slate-850">
                <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mb-3" />
                <div className="w-full flex justify-between items-center px-2">
                  <span className="text-xs font-bold text-slate-850 dark:text-white uppercase">{lt.activeDoc}</span>
                  <button
                    onClick={() => setIsMobileContextOpen(false)}
                    className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[60vh]">
                {renderContextPanelContent()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 6. ATTACH STUDY DOCUMENT OVERLAY */}
      <AnimatePresence>
        {isAttachFileModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAttachFileModalOpen(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs cursor-pointer animate-fade-in"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden relative shadow-2xl z-10 font-sans"
            >
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start">
                <div>
                  <h3 className="font-display font-black text-slate-900 dark:text-white text-base">
                    {lt.selectFileTitle}
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed mt-0.5">
                    {lt.selectFileDesc}
                  </p>
                </div>
                <button
                  onClick={() => setIsAttachFileModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {documents.length > 0 && (
                <div className="p-3 bg-slate-50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800/50">
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 absolute start-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder={lt.searchDocs}
                      value={docSearchQuery}
                      onChange={(e) => setDocSearchQuery(e.target.value)}
                      className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-850/80 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden font-sans"
                    />
                  </div>
                </div>
              )}

              <div className="p-4 max-h-[280px] overflow-y-auto space-y-2">
                {documents.length === 0 ? (
                  <div className="text-center py-8">
                    <FileUp className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto mb-2.5" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-normal max-w-[260px] mx-auto">
                      {lt.noDocsInLibrary}
                    </p>
                  </div>
                ) : filteredDocs.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs">
                    {t.noDataText}
                  </div>
                ) : (
                  filteredDocs.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleAttachDocument(doc)}
                      className="p-3 rounded-2xl border border-slate-150 dark:border-slate-800 hover:border-indigo-500 hover:bg-indigo-500/5 dark:hover:bg-indigo-500/5 cursor-pointer flex items-center gap-3 transition-all duration-200"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-tight">
                          {doc.name}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
                          {doc.size}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 flex justify-end">
                <button
                  onClick={() => setIsAttachFileModalOpen(false)}
                  className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {lt.close}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChatView;
