import React, { useState, useRef, useEffect, useMemo } from "react";
import { Upload, FileText, Check, Trash2, AlertCircle } from "lucide-react";
import { DocumentItem, Language } from "../../types";
import { UPLOAD_CONFIG, validateFile } from "../../config";
import { useToast } from "../../providers/ToastProvider";

export interface SharedUploadZoneProps {
  language: Language;
  documents: DocumentItem[];
  addDocument: (name: string, formattedSize: string, content?: string, fileType?: string) => void;
  deleteDocument: (id: string) => void;
  selectedDocId: string;
  setSelectedDocId: (id: string) => void;
  titleUploadEn?: string;
  titleUploadAr?: string;
  titleSelectEn?: string;
  titleSelectAr?: string;
}

export function SharedUploadZone({
  language,
  documents,
  addDocument,
  deleteDocument,
  selectedDocId,
  setSelectedDocId,
  titleUploadEn = "1. Upload Study Document",
  titleUploadAr = "1. رفع مستند دراسي",
  titleSelectEn = "2. Select Source Document",
  titleSelectAr = "2. اختر مستند المصدر",
}: SharedUploadZoneProps) {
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
                    const contentResult = (e.target?.result as string) || "";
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

  // Filter completed, processed documents
  const processedDocs = useMemo(() => {
    return documents.filter((d) => d.processingStatus === "completed" && d.extractedText);
  }, [documents]);

  // Set default document if available
  useEffect(() => {
    if (processedDocs.length > 0 && !selectedDocId) {
      setSelectedDocId(processedDocs[0].id);
    }
  }, [processedDocs, selectedDocId]);

  return (
    <div className="space-y-6">
      {/* Integrated Upload & Drag Drop Area */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
            {language === "en" ? titleUploadEn : titleUploadAr}
          </label>
          <span className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold">
            {language === "en" ? "Fast Local Processing" : "معالجة محلية سريعة"}
          </span>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          className={`border-2 border-dashed rounded-2xl p-6 transition-all duration-300 flex flex-col items-center justify-center space-y-3 cursor-pointer text-center relative overflow-hidden group
            ${
              isDragging
                ? "border-indigo-500 bg-indigo-550/5 dark:bg-indigo-500/10 scale-[1.01] shadow-md shadow-indigo-500/5"
                : "border-slate-200 dark:border-slate-800 hover:border-indigo-400/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
            }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            multiple
            accept={UPLOAD_CONFIG.allowedExtensions.map((e) => `.${e}`).join(",")}
          />

          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-slate-900 border border-indigo-100 dark:border-indigo-950 flex items-center justify-center transition-transform group-hover:scale-105 duration-300 shadow-xs">
            <Upload className="w-5 h-5 text-indigo-650 dark:text-indigo-400" />
          </div>

          <div className="space-y-1 z-10 pointer-events-none">
            <span className="px-3.5 py-1.5 rounded-lg bg-indigo-600 dark:bg-indigo-500 text-white text-[11px] font-bold shadow-xs transition-all duration-200 inline-block">
              {language === "en" ? "Upload Document" : "رفع مستند"}
            </span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
              {language === "en" ? "Drag & drop files or click to browse" : "اسحب الملفات وأفلتها أو انقر للتصفح"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
              Supports: PDF, DOCX, TXT, MD, CSV, XLSX, PNG, JPG (Max {UPLOAD_CONFIG.maxFileSizeLabel})
            </p>
          </div>
        </div>

        {/* Uploading Queue Status */}
        {uploadQueue.length > 0 && (
          <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900 animate-fade-in">
            <div className="flex items-center justify-between pb-1 border-b border-slate-150/50 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {language === "en" ? "Uploading Progress" : "جاري الرفع والمعالجة"}
              </span>
              <button
                type="button"
                onClick={() => setUploadQueue([])}
                className="text-[9px] font-bold text-slate-450 hover:text-rose-500 transition-colors"
              >
                {language === "en" ? "Clear" : "مسح الكلية"}
              </button>
            </div>
            <div className="space-y-2 max-h-[8rem] overflow-y-auto pr-1">
              {uploadQueue.map((item) => (
                <div key={item.id} className="text-[11px] space-y-1">
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-slate-700 dark:text-slate-350 truncate max-w-[180px]">{item.name}</span>
                    <span className="text-slate-400 font-mono text-[9px]">{item.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-1 rounded-full transition-all duration-150"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Document list & Selector */}
      <div className="space-y-3 pt-2">
        <label className="text-xs font-extrabold uppercase tracking-widest text-slate-600 dark:text-slate-400 block">
          {language === "en" ? titleSelectEn : titleSelectAr}
        </label>

        {processedDocs.length === 0 ? (
          <div className="p-5 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {language === "en"
                ? "No documents processed yet. Please upload a study material above to begin."
                : "لا توجد مستندات معالجة بعد. يرجى رفع مادة دراسية أعلاه للبدء."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 max-h-[16rem] overflow-y-auto pr-1">
            {processedDocs.map((doc) => {
              const isSelected = selectedDocId === doc.id;
              return (
                <div
                  key={doc.id}
                  className={`p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-3 shadow-xs
                    ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                        : "border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900 hover:bg-slate-50 text-slate-800 dark:text-slate-200"
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDocId(doc.id);
                    }}
                    className="flex-1 flex items-center gap-3 text-start cursor-pointer outline-hidden bg-transparent border-none"
                  >
                    <FileText className={`w-5 h-5 shrink-0 ${isSelected ? "text-white" : "text-indigo-500"}`} />
                    <div className="truncate">
                      <p className="text-xs font-bold truncate max-w-[200px] sm:max-w-xs">{doc.name}</p>
                      <p className={`text-[10px] font-mono mt-0.5 ${isSelected ? "text-white/85" : "text-slate-400"}`}>
                        {doc.characterCount} {language === "en" ? "characters" : "حرف"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          confirm(
                            language === "en"
                              ? "Are you sure you want to delete this study file?"
                              : "هل أنت متأكد من حذف هذا الملف الدراسي؟"
                          )
                        ) {
                          deleteDocument(doc.id);
                          if (selectedDocId === doc.id) {
                            setSelectedDocId("");
                          }
                        }
                      }}
                      className={`p-1.5 rounded-lg transition-colors duration-200 hover:bg-rose-500/20 hover:text-rose-400
                        ${isSelected ? "text-white/80" : "text-slate-400"}`}
                      title={language === "en" ? "Delete File" : "حذف الملف"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div
                      onClick={() => {
                        setSelectedDocId(doc.id);
                      }}
                      className={`w-4.5 h-4.5 rounded-full border shrink-0 flex items-center justify-center cursor-pointer
                        ${isSelected ? "border-white bg-white/20" : "border-slate-300 dark:border-slate-700"}`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
