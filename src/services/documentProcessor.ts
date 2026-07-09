import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import { DocumentItem, DocumentSection } from "../types";

// Configure PDFJS worker locally via Vite's asset URL helper to eliminate CDN dependency
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

/**
 * Converts a base64 or DataURL string into an ArrayBuffer
 */
function dataURLToArrayBuffer(dataUrl: string): ArrayBuffer {
  if (!dataUrl.startsWith("data:")) {
    // If it's already a raw base64 string
    const binary = atob(dataUrl);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
  const parts = dataUrl.split(",");
  if (parts.length < 2) throw new Error("Invalid Data URL format.");
  const base64 = parts[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Decodes plain text from a base64 or percent-encoded DataURL
 */
function decodePlainTextFromDataURL(dataUrl: string): string {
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
    
    // Attempt standard UTF-8 decoding first with fatal option
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch (utf8Error) {
      console.warn("UTF-8 decoding failed, trying Windows-1256 (Arabic) / Latin-1 fallback...");
      try {
        // Try Arabic fallback if it contains non-UTF8 bytes
        return new TextDecoder("windows-1256", { fatal: true }).decode(bytes);
      } catch (arError) {
        // Ultimate safe fallback with replacement characters
        return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      }
    }
  } else {
    try {
      return decodeURIComponent(data);
    } catch {
      return unescape(data);
    }
  }
}

/**
 * Normalizes string encoding and replaces Windows line-breaks
 */
function normalizeEncoding(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFC")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, "    ");
}

/**
 * Splits a document's full text into logical and size-controlled study sections
 */
export function splitIntoSections(text: string, fileType: string, docId: string): DocumentSection[] {
  const sections: DocumentSection[] = [];
  
  if (fileType === "md" || fileType === "markdown") {
    // Markdown specific splitting by Markdown headings
    const lines = text.split("\n");
    let currentHeading = "Introduction";
    let currentText: string[] = [];
    let order = 1;
    
    for (const line of lines) {
      const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        if (currentText.length > 0 || currentHeading) {
          sections.push({
            id: `${docId}-sec-${order}`,
            heading: currentHeading || undefined,
            text: currentText.join("\n").trim(),
            order: order++
          });
        }
        currentHeading = headingMatch[2].trim();
        currentText = [];
      } else {
        currentText.push(line);
      }
    }
    
    // Push the remaining text
    if (currentText.length > 0 || currentHeading) {
      sections.push({
        id: `${docId}-sec-${order}`,
        heading: currentHeading || undefined,
        text: currentText.join("\n").trim(),
        order: order++
      });
    }
  } else if (fileType === "csv") {
    // CSV specific record chunker
    const lines = text.split("\n");
    const header = lines[0] || "";
    let currentRows: string[] = [];
    let order = 1;
    let chunkIndex = 1;
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      currentRows.push(line);
      
      if (currentRows.length >= 30) {
        sections.push({
          id: `${docId}-sec-${order}`,
          heading: `CSV Data Chunk ${chunkIndex++}`,
          text: `${header}\n${currentRows.join("\n")}`,
          order: order++
        });
        currentRows = [];
      }
    }
    
    if (currentRows.length > 0) {
      sections.push({
        id: `${docId}-sec-${order}`,
        heading: `CSV Data Chunk ${chunkIndex}`,
        text: `${header}\n${currentRows.join("\n")}`,
        order: order++
      });
    }
  } else {
    // PDF, DOCX, TXT: Split by smart paragraph & size heuristics
    const paragraphs = text.split(/\n\s*\n+/);
    let currentHeading = "Section 1";
    let currentText: string[] = [];
    let order = 1;
    let charAccumulator = 0;
    
    for (const para of paragraphs) {
      const trimmedPara = para.trim();
      if (!trimmedPara) continue;
      
      // Smart heading detector: short lines (under 80 chars) resembling headings (e.g. Chapter X, numbered lines, uppercase titles)
      const headingMatch = trimmedPara.match(/^([0-9]+[\.\s]+[A-Z\u0600-\u06FF][a-zA-Z\u0600-\u06FF\s]{2,50}|Chapter\s+[0-9IVX]+|Section\s+[0-9]+|[A-Z\u0600-\u06FF][A-Z\u0600-\u06FF\s]{4,40})$/);
      const isHeading = !!headingMatch && trimmedPara.length < 80;
      const isTooBig = charAccumulator > 1500; // Target chunk size of ~1500 chars for optimal prompt integration
      
      if (isHeading || isTooBig) {
        if (currentText.length > 0) {
          sections.push({
            id: `${docId}-sec-${order}`,
            heading: currentHeading,
            text: currentText.join("\n\n").trim(),
            order: order++
          });
          currentText = [];
          charAccumulator = 0;
        }
        
        if (isHeading) {
          currentHeading = trimmedPara;
          continue;
        } else {
          currentHeading = `Section ${order}`;
        }
      }
      
      currentText.push(trimmedPara);
      charAccumulator += trimmedPara.length;
    }
    
    // Add leftover content
    if (currentText.length > 0) {
      sections.push({
        id: `${docId}-sec-${order}`,
        heading: currentHeading,
        text: currentText.join("\n\n").trim(),
        order: order++
      });
    }
  }
  
  // Enforce ordering index
  return sections.filter((s) => s.text.length > 0);
}

/**
 * Text Extraction Orchestrator
 */
export async function extractText(doc: DocumentItem): Promise<string> {
  if (!doc.content) {
    throw new Error("No file content source found for processing.");
  }

  const ext = doc.name.split(".").pop()?.toLowerCase() || "";

  switch (ext) {
    case "txt":
    case "md":
    case "markdown":
    case "csv": {
      // Decode directly from the base64 or encoded Data URL
      const text = decodePlainTextFromDataURL(doc.content);
      return normalizeEncoding(text);
    }

    case "docx": {
      try {
        const buffer = dataURLToArrayBuffer(doc.content);
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });
        return normalizeEncoding(result.value);
      } catch (err: any) {
        throw new Error(`Corrupted DOCX file structure: ${err.message || "Failed to parse Word Document."}`);
      }
    }

    case "pdf": {
      try {
        const buffer = dataURLToArrayBuffer(doc.content);
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
        const pdf = await loadingTask.promise;
        let extractedPages: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str || "")
            .join(" ");
          extractedPages.push(pageText);
        }

        const fullText = extractedPages.join("\n\n");
        const cleanText = fullText.replace(/\s/g, "");
        if (cleanText.length === 0) {
          throw new Error("Empty text layer extracted: This PDF appears to be a scanned image only. OCR is currently queued for future deployment; please upload a searchable PDF or plain text.");
        }

        return normalizeEncoding(fullText);
      } catch (err: any) {
        if (err.message && err.message.includes("scanned image only")) {
          throw err;
        }
        throw new Error(`Corrupted PDF structure: ${err.message || "Failed to parse PDF document."}`);
      }
    }

    case "png":
    case "jpg":
    case "jpeg": {
      // Image support is in prepared architecture only. OCR will be added later.
      return `[IMAGE INDEXED] Title: ${doc.name}. OCR architecture prepared. Physical text extraction is currently queued for OCR engine deployment.`;
    }

    case "xlsx": {
      try {
        const buffer = dataURLToArrayBuffer(doc.content);
        const wb = XLSX.read(buffer, { type: "array" });
        let result = "";
        for (const sheetName of wb.SheetNames) {
          const sheet = wb.Sheets[sheetName];
          const csv = XLSX.utils.sheet_to_csv(sheet);
          if (csv.trim()) {
            result += `--- Sheet: ${sheetName} ---\n${csv}\n\n`;
          }
        }
        return normalizeEncoding(result);
      } catch (err: any) {
        throw new Error(`Corrupted XLSX file structure: ${err.message || "Failed to parse Excel Sheet."}`);
      }
    }

    case "pptx": {
      try {
        const buffer = dataURLToArrayBuffer(doc.content);
        const zip = await JSZip.loadAsync(buffer);
        const slideFiles = Object.keys(zip.files).filter(name => name.startsWith("ppt/slides/slide") && name.endsWith(".xml"));
        
        slideFiles.sort((a, b) => {
          const numA = parseInt(a.replace(/[^0-9]/g, ""), 10);
          const numB = parseInt(b.replace(/[^0-9]/g, ""), 10);
          return numA - numB;
        });

        let fullText = "";
        for (const file of slideFiles) {
          const content = await zip.files[file].async("string");
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, "application/xml");
          const tElements = xmlDoc.getElementsByTagName("a:t");
          const slideText: string[] = [];
          for (let i = 0; i < tElements.length; i++) {
            const txt = tElements[i].textContent;
            if (txt) {
              slideText.push(txt);
            }
          }
          const slideNum = file.replace(/[^0-9]/g, "");
          fullText += `--- Slide ${slideNum} ---\n${slideText.join(" ")}\n\n`;
        }
        return normalizeEncoding(fullText);
      } catch (err: any) {
        throw new Error(`Corrupted PPTX file structure: ${err.message || "Failed to parse PowerPoint Presentation."}`);
      }
    }

    default:
      throw new Error(`Unsupported file extension: .${ext}`);
  }
}

/**
 * Runs the full Document Processing Pipeline on a raw DocumentItem
 */
export async function processDocument(doc: DocumentItem): Promise<DocumentItem> {
  const ext = doc.name.split(".").pop()?.toLowerCase() || "";
  const supported = ["pdf", "docx", "txt", "md", "markdown", "csv", "png", "jpg", "jpeg", "xlsx", "pptx"];
  
  // Document Cache: Skip processing if already processed successfully
  if (doc.processingStatus === "completed" && doc.extractedText) {
    console.log(`Document Cache Hit: Skipping process for ${doc.name}`);
    return doc;
  }

  // Deep validation of file attributes
  if (!doc.content) {
    throw new Error("Missing file binary contents.");
  }

  if (!supported.includes(ext)) {
    throw new Error(`Unsupported file type: .${ext}. Supported files are: PDF, DOCX, TXT, Markdown, CSV, Images (PNG/JPG/JPEG).`);
  }

  // Oversized file check (payload size)
  if (doc.content.length > 45 * 1024 * 1024) { // Roughly 32MB base64
    throw new Error("Oversized file payload. The document is too large to process securely within the workspace limits.");
  }

  try {
    // 1. Text Extraction
    const extractedText = await extractText(doc);

    // 2. Metrics & Metadata Generation
    const cleanText = extractedText.trim();
    const characterCount = cleanText.length;
    
    // Safety check for empty extraction output
    if (characterCount === 0) {
      throw new Error("No readable text content could be extracted from this document. Please verify that the file contains actual text and is not corrupted.");
    }

    // Safety check for massive character output to avoid context overflow in storage
    if (characterCount > 1500000) {
      throw new Error("Document text length exceeds the safety threshold of 1.5 million characters. Please upload a smaller chunk.");
    }
    
    // Paragraph count
    const paragraphCount = cleanText ? cleanText.split(/\n\s*\n+/).length : 0;
    
    // Word count
    const wordCount = cleanText ? cleanText.split(/\s+/).filter(Boolean).length : 0;
    
    // Estimated reading time (standard: 200 words per minute)
    const estimatedReadingTime = Math.max(1, Math.ceil(wordCount / 200));

    // 3. Section Engine Splitting
    const sections = splitIntoSections(cleanText, ext, doc.id);

    return {
      ...doc,
      extractedText,
      sections,
      paragraphCount,
      wordCount,
      characterCount,
      estimatedReadingTime,
      fileType: ext.toUpperCase(),
      processingStatus: "completed" as const,
      errorMessage: undefined
    };
  } catch (error: any) {
    console.error(`Document Pipeline Failure [${doc.name}]:`, error);
    
    let friendlyError = error.message || "An unexpected error occurred during extraction.";
    const lower = friendlyError.toLowerCase();
    
    if (lower.includes("corrupt") || lower.includes("bad") || lower.includes("invalid pdf") || lower.includes("end of data")) {
      friendlyError = `Corrupted file structure: "${doc.name}" appears to be damaged or improperly formatted. Please export/save the document again and re-upload.`;
    } else if (lower.includes("password") || lower.includes("decrypt") || lower.includes("encrypt")) {
      friendlyError = `Encrypted document: "${doc.name}" is password-protected or encrypted. Please remove password protection and upload again.`;
    }
    
    return {
      ...doc,
      processingStatus: "failed" as const,
      errorMessage: friendlyError
    };
  }
}
