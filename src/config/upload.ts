export const UPLOAD_CONFIG = {
  allowedExtensions: ["pdf", "docx", "txt", "md", "csv", "xlsx", "pptx", "png", "jpg", "jpeg"],
  maxFileSize: 32 * 1024 * 1024, // 32MB in bytes
  maxFileSizeLabel: "32MB",
  allowedMimeTypes: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/markdown",
    "text/csv",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "image/png",
    "image/jpeg",
    "image/jpg"
  ]
};

export interface FileValidationResult {
  isValid: boolean;
  status: "uploading" | "success" | "failed" | "duplicate" | "invalid_type" | "invalid_size";
  errorMsg?: string;
  formattedSize: string;
}

export const formatSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export const validateFile = (
  file: { name: string; size: number },
  existingDocuments: { name: string }[],
  language: "en" | "ar"
): FileValidationResult => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const isTypeAllowed = UPLOAD_CONFIG.allowedExtensions.includes(ext);
  const isSizeAllowed = file.size <= UPLOAD_CONFIG.maxFileSize;
  const isDuplicate = existingDocuments.some(
    (doc) => doc.name.toLowerCase() === file.name.toLowerCase()
  );

  const formattedSize = formatSize(file.size);

  if (!isTypeAllowed) {
    const formatList = UPLOAD_CONFIG.allowedExtensions.map((e) => e.toUpperCase()).join(", ");
    return {
      isValid: false,
      status: "invalid_type",
      errorMsg: language === "en" 
        ? `Unsupported format. Use ${formatList}.` 
        : `صيغة غير مدعومة. استخدم ${formatList}.`,
      formattedSize,
    };
  }

  if (!isSizeAllowed) {
    return {
      isValid: false,
      status: "invalid_size",
      errorMsg: language === "en" 
        ? `Exceeds maximum size of ${UPLOAD_CONFIG.maxFileSizeLabel}.` 
        : `يتجاوز الحد الأقصى للحجم (${UPLOAD_CONFIG.maxFileSizeLabel}).`,
      formattedSize,
    };
  }

  if (isDuplicate) {
    return {
      isValid: false,
      status: "duplicate",
      errorMsg: language === "en" 
        ? "This document has already been uploaded." 
        : "تم رفع هذا المستند بالفعل.",
      formattedSize,
    };
  }

  return {
    isValid: true,
    status: "uploading",
    formattedSize,
  };
};
