import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, FileText, CheckCircle, AlertCircle, Trash2, X, RefreshCw, File, Eye
} from "lucide-react";
import { DocumentItem, Language } from "../types";
import { useToast } from "../providers/ToastProvider";
import { UPLOAD_CONFIG, validateFile, formatSize } from "../config";

interface UploadingFile {
  id: string;
  name: string;
  size: number;
  formattedSize: string;
  progress: number;
  status: "uploading" | "success" | "failed" | "duplicate" | "invalid_type" | "invalid_size";
  errorMsg?: string;
  fileObject?: File;
}

interface ModuleUploaderProps {
  documents: DocumentItem[];
  addDocument: (name: string, size: string, content?: string, fileType?: string) => any; // Returns DocumentItem
  deleteDocument: (id: string) => void;
  language: Language;
  activeDocumentId: string | null;
  setActiveDocumentId: (id: string | null) => void;
  title?: string;
}

export function ModuleUploader({
  documents,
  addDocument,
  deleteDocument,
  language,
  activeDocumentId,
  setActiveDocumentId,
  title
}: ModuleUploaderProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadingFile[]>([]);
  const activeIntervalsRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  useEffect(() => {
    return () => {
      // Clean up intervals when unmounted
      Object.values(activeIntervalsRef.current).forEach(clearInterval);
    };
  }, []);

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

            const nextProgress = item.progress + Math.floor(Math.random() * 20) + 10;
            if (nextProgress >= 100) {
              clearInterval(interval);
              delete activeIntervalsRef.current[itemId];

              // Add document to central store
              setTimeout(() => {
                let docResult: any = null;
                if (fileObject) {
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    const contentResult = e.target?.result as string || "";
                    docResult = addDocument(name, item.formattedSize, contentResult, fileObject.type);
                    if (docResult && docResult.id) {
                      setActiveDocumentId(docResult.id);
                    }
                  };
                  reader.readAsDataURL(fileObject);
                } else {
                  docResult = addDocument(name, item.formattedSize);
                  if (docResult && docResult.id) {
                    setActiveDocumentId(docResult.id);
                  }
                }
                showToast(
                  language === "en"
                    ? `Uploaded and selected: ${name}`
                    : `تم رفع وتحديد الملف: ${name}`,
                  "success"
                );
              }, 50);

              return {
                ...item,
                progress: 100,
                status: "success" as const,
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
    }, 100);

    activeIntervalsRef.current[itemId] = interval;
  };

  const handleUploadFiles = (files: FileList) => {
    if (files.length === 0) return;

    const newItems: UploadingFile[] = [];

    Array.from(files).forEach((file) => {
      const validation = validateFile(file, documents, language);
      const itemId = Math.random().toString(36).substring(2, 9);

      const newItem: UploadingFile = {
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

  const triggerReplaceSelect = () => {
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Delete current active document if any, then upload new
      if (activeDocumentId) {
        deleteDocument(activeDocumentId);
      }
      handleUploadFiles(e.target.files);
    }
  };

  const cancelUpload = (itemId: string) => {
    if (activeIntervalsRef.current[itemId]) {
      clearInterval(activeIntervalsRef.current[itemId]);
      delete activeIntervalsRef.current[itemId];
    }
    setUploadQueue((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleDeleteDoc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteDocument(id);
    if (activeDocumentId === id) {
      setActiveDocumentId(documents.filter(d => d.id !== id)[0]?.id || null);
    }
    showToast(
      language === "en" ? "Document deleted successfully" : "تم حذف المستند بنجاح",
      "success"
    );
  };

  const getFileIconInfo = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    switch (ext) {
      case "pdf":
        return { icon: FileText, colorClass: "text-rose-500", bgClass: "bg-rose-50 dark:bg-rose-950/20" };
      case "docx":
        return { icon: FileText, colorClass: "text-blue-500", bgClass: "bg-blue-50 dark:bg-blue-950/20" };
      case "txt":
      case "md":
        return { icon: FileText, colorClass: "text-amber-500", bgClass: "bg-amber-50 dark:bg-amber-950/20" };
      default:
        return { icon: File, colorClass: "text-indigo-500", bgClass: "bg-indigo-50 dark:bg-indigo-950/20" };
    }
  };

  // Translations dictionary
  const labels = {
    en: {
      selectTitle: title || "Active Source Document",
      noFiles: "No study materials in module workspace.",
      dragLabel: "Drag & drop file or click to upload",
      orBrowse: "Browse Files",
      placeholder: "Choose an active document context...",
      delete: "Delete doc",
      replace: "Replace active doc",
      uploading: "Uploading...",
      ready: "Ready",
      active: "Active",
      unselected: "Select"
    },
    ar: {
      selectTitle: title || "المستند الدراسي النشط",
      noFiles: "لا توجد مواد دراسية في مساحة عمل الوحدة.",
      dragLabel: "اسحب الملفات وأفلتها أو انقر لرفعها",
      orBrowse: "تصفح الملفات",
      placeholder: "اختر المستند النشط كمصدر دراسة...",
      delete: "حذف المستند",
      replace: "استبدال المستند",
      uploading: "جاري الرفع...",
      ready: "جاهز",
      active: "نشط",
      unselected: "تحديد"
    }
  }[language];

  return (
    <div className="glass-panel p-4.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 bg-white/45 dark:bg-slate-900/45 space-y-4">
      {/* Selector Heading */}
      <div className="flex items-center justify-between">
        <h4 className="font-display font-bold text-xs text-slate-700 dark:text-slate-350 uppercase tracking-wider">
          {labels.selectTitle}
        </h4>
        {activeDocumentId && (
          <button
            onClick={triggerReplaceSelect}
            className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{labels.replace}</span>
          </button>
        )}
      </div>

      {/* Hidden inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept={UPLOAD_CONFIG.allowedExtensions.map((e) => `.${e}`).join(",")}
      />
      <input
        type="file"
        ref={replaceInputRef}
        onChange={handleReplaceFile}
        className="hidden"
        accept={UPLOAD_CONFIG.allowedExtensions.map((e) => `.${e}`).join(",")}
      />

      {/* Document Selector Dropdown / Grid */}
      {documents.length > 0 ? (
        <div className="space-y-2">
          {/* Active Context Quick Status */}
          <div className="relative">
            <select
              value={activeDocumentId || ""}
              onChange={(e) => setActiveDocumentId(e.target.value || null)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100/70 dark:bg-slate-850/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
            >
              <option value="">{labels.placeholder}</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.size})
                </option>
              ))}
            </select>
          </div>

          {/* Quick List for rapid actions (Replace, Delete) */}
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
            {documents.map((doc) => {
              const isCurrentActive = activeDocumentId === doc.id;
              const iconInfo = getFileIconInfo(doc.name);
              const FileIcon = iconInfo.icon;

              return (
                <div
                  key={doc.id}
                  onClick={() => setActiveDocumentId(doc.id)}
                  className={`p-2 rounded-xl border flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer group
                    ${isCurrentActive 
                      ? "bg-indigo-500/10 dark:bg-indigo-500/15 border-indigo-300 dark:border-indigo-850" 
                      : "bg-slate-50/50 dark:bg-slate-850/30 border-transparent hover:bg-slate-100/40 dark:hover:bg-slate-800/40 hover:border-slate-200 dark:hover:border-slate-850"
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`p-1 rounded-lg ${iconInfo.bgClass} ${iconInfo.colorClass}`}>
                      <FileIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold truncate leading-snug ${isCurrentActive ? "text-indigo-650 dark:text-indigo-400" : "text-slate-850 dark:text-slate-200"}`}>
                        {doc.name}
                      </p>
                      <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                        {doc.size}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCurrentActive ? (
                      <span className="text-[9px] font-bold bg-indigo-600 dark:bg-indigo-500 text-white px-2 py-0.5 rounded-full">
                        {labels.active}
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-450 px-2 py-0.5 rounded-full group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-555">
                        {labels.unselected}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleDeleteDoc(doc.id, e)}
                      className="text-slate-450 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 opacity-0 group-hover:opacity-100 transition-opacity"
                      title={labels.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-450 dark:text-slate-500 text-center py-2 italic">
          {labels.noFiles}
        </p>
      )}

      {/* Drag and Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center space-y-1.5
          ${isDragging
            ? "border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10"
            : "border-slate-200 dark:border-slate-800 hover:border-indigo-400/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
          }`}
      >
        <Upload className="w-5 h-5 text-indigo-550 dark:text-indigo-400 animate-bounce" />
        <p className="text-[10px] font-bold text-slate-700 dark:text-slate-350">
          {labels.dragLabel}
        </p>
        <span className="text-[9px] text-slate-450 font-mono">
          PDF, TXT, DOCX, MD (Max 32MB)
        </span>
      </div>

      {/* Uploading Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-850">
          {uploadQueue.map((item) => (
            <div key={item.id} className="p-2 rounded-xl bg-slate-50/60 dark:bg-slate-850/40 border border-slate-100/50 dark:border-slate-800/40 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate flex-1">{item.name}</span>
                <div className="flex items-center gap-1.5">
                  {item.status === "uploading" ? (
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{item.progress}%</span>
                  ) : item.status === "success" ? (
                    <span className="text-emerald-500 font-bold flex items-center gap-0.5"><CheckCircle className="w-3 h-3" /> {labels.ready}</span>
                  ) : (
                    <span className="text-rose-500 font-bold flex items-center gap-0.5"><AlertCircle className="w-3 h-3" /> Error</span>
                  )}
                  {item.status === "uploading" && (
                    <button onClick={() => cancelUpload(item.id)} className="text-slate-400 hover:text-rose-500"><X className="w-3 h-3" /></button>
                  )}
                </div>
              </div>
              {item.status === "uploading" && (
                <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-150" style={{ width: `${item.progress}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
