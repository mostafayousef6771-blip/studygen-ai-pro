import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
  variant?: "ai" | "user";
}

// Dedicated premium subcomponent for Copyable Code Blocks
function CodeBlock({ lang, code, isAi }: { lang: string; code: string; isAi: boolean; key?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`my-5 rounded-2xl overflow-hidden border ${
      isAi 
        ? "border-slate-700/60 shadow-lg bg-slate-950" 
        : "border-slate-200 dark:border-slate-800 bg-slate-950"
    } font-mono`}>
      <div className="bg-slate-900/90 border-b border-slate-700/60 px-4 py-2 flex justify-between items-center text-slate-300">
        <span className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">{lang || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-sans text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          title="Copy to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold text-xs">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span className="font-medium text-xs">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm text-indigo-150 leading-relaxed font-mono select-text bg-slate-950/80 scrollbar-thin">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ content, variant = "ai" }: MarkdownRendererProps) {
  if (!content) return null;

  const isAi = variant === "ai";

  // Split content by potential block elements
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeBlockLang = "";
  let codeBlockLines: string[] = [];
  
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];

  let inList = false;
  let listItems: string[] = [];
  let listType: "bullet" | "ordered" = "bullet";

  const flushList = (key: number) => {
    if (listItems.length === 0) return null;
    const ListTag = listType === "ordered" ? "ol" : "ul";
    const className = listType === "ordered" 
      ? "list-decimal ps-6 my-4 space-y-3" 
      : "list-disc ps-6 my-4 space-y-3";
    
    const node = (
      <ListTag 
        key={`list-${key}`} 
        className={`${className} ${
          isAi 
            ? "text-white/100 font-normal leading-relaxed text-base" 
            : "text-slate-800 dark:text-slate-200 text-xs sm:text-sm"
        }`}
      >
        {listItems.map((item, i) => (
          <li key={i}>{parseInlineMarkdown(item, variant)}</li>
        ))}
      </ListTag>
    );
    listItems = [];
    inList = false;
    return node;
  };

  const flushTable = (key: number) => {
    if (tableHeaders.length === 0 && tableRows.length === 0) return null;
    const node = (
      <div 
        key={`table-container-${key}`} 
        className={`my-5 overflow-x-auto rounded-2xl border backdrop-blur-md ${
          isAi 
            ? "border-slate-700/60 bg-slate-900/30 shadow-md" 
            : "border-slate-200 dark:border-slate-800"
        }`}
      >
        <table className={`w-full text-start border-collapse ${isAi ? "text-base text-white" : "text-xs"}`}>
          <thead>
            <tr className={isAi ? "bg-slate-800/40 border-b border-slate-700/60" : "bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"}>
              {tableHeaders.map((header, i) => (
                <th key={i} className={`px-4 py-3 font-bold text-start ${isAi ? "text-white/100" : "text-slate-700 dark:text-slate-300"}`}>
                  {parseInlineMarkdown(header, variant)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={isAi ? "divide-y divide-slate-800/40" : "divide-y divide-slate-150 dark:divide-slate-800"}>
            {tableRows.map((row, i) => (
               <tr key={i} className={isAi ? (i % 2 === 0 ? "bg-slate-900/20 hover:bg-slate-800/30" : "bg-slate-850/20 hover:bg-slate-800/30") : "hover:bg-slate-55/50 dark:hover:bg-slate-800/20"}>
                {row.map((cell, j) => (
                  <td key={j} className={`px-4 py-3 ${isAi ? "text-white/95 text-base" : "text-slate-650 dark:text-slate-300"}`}>
                    {parseInlineMarkdown(cell, variant)}
                  </td>
                ))}
               </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableHeaders = [];
    tableRows = [];
    inTable = false;
    return node;
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const trimmed = line.trim();

    // 1. Code block detection
    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        // End of code block
        elements.push(
          <CodeBlock
            key={`code-${idx}`}
            lang={codeBlockLang}
            code={codeBlockLines.join("\n")}
            isAi={isAi}
          />
        );
        codeBlockLines = [];
        inCodeBlock = false;
        codeBlockLang = "";
      } else {
        // Start of code block
        if (inList) {
          const listNode = flushList(idx);
          if (listNode) elements.push(listNode);
        }
        if (inTable) {
          const tableNode = flushTable(idx);
          if (tableNode) elements.push(tableNode);
        }
        inCodeBlock = true;
        codeBlockLang = trimmed.substring(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }

    // 2. Table line detection
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      if (inList) {
        const listNode = flushList(idx);
        if (listNode) elements.push(listNode);
      }

      const cells = trimmed.split("|").slice(1, -1).map(c => c.trim());
      
      const isSeparator = cells.every(c => c.match(/^-+$/));
      if (isSeparator) {
        inTable = true;
        continue;
      }

      if (!inTable) {
        tableHeaders = cells;
        inTable = true;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      const tableNode = flushTable(idx);
      if (tableNode) elements.push(tableNode);
    }

    // 3. Unordered list (- or *) or Ordered List (1., 2.) detection
    const bulletMatch = line.match(/^(\s*)([-*])\s+(.+)$/);
    const orderedMatch = line.match(/^(\s*)(\d+)\.\s+(.+)$/);

    if (bulletMatch) {
      if (!inList) {
        inList = true;
        listType = "bullet";
        listItems = [];
      } else if (listType !== "bullet") {
        const listNode = flushList(idx);
        if (listNode) elements.push(listNode);
        inList = true;
        listType = "bullet";
      }
      listItems.push(bulletMatch[3]);
      continue;
    } else if (orderedMatch) {
      if (!inList) {
        inList = true;
        listType = "ordered";
        listItems = [];
      } else if (listType !== "ordered") {
        const listNode = flushList(idx);
        if (listNode) elements.push(listNode);
        inList = true;
        listType = "ordered";
      }
      listItems.push(orderedMatch[3]);
      continue;
    } else if (inList) {
      const listNode = flushList(idx);
      if (listNode) elements.push(listNode);
    }

    // Horizontal Rule detection
    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      elements.push(
        <hr key={`hr-${idx}`} className={`my-6 ${isAi ? "border-slate-700/60" : "border-slate-200 dark:border-slate-800"}`} />
      );
      continue;
    }

    // 4. Blockquotes detection
    if (trimmed.startsWith(">")) {
      const quoteText = trimmed.replace(/^>\s*/, "");
      elements.push(
        <blockquote key={`quote-${idx}`} className={`my-5 pl-4 border-l-4 border-purple-500 py-3 pr-4 rounded-r-xl italic backdrop-blur-md ${isAi ? "bg-slate-950/40 text-white/95 text-base leading-relaxed" : "bg-indigo-5/20 dark:bg-indigo-950/5 text-slate-600 dark:text-slate-400 text-xs sm:text-sm"}`}>
          {parseInlineMarkdown(quoteText, variant)}
        </blockquote>
      );
      continue;
    }

    // 5. Headings detection
    if (trimmed.startsWith("#")) {
      const level = trimmed.match(/^#+/)?.[0].length || 1;
      const headingText = trimmed.replace(/^#+\s*/, "");
      
      const headingClass = 
        level === 1 ? (isAi ? "font-display font-bold text-white text-2xl mt-6 mb-3 tracking-normal leading-snug" : "font-display font-black text-slate-950 dark:text-white text-base sm:text-lg mt-5 mb-2.5 tracking-tight") :
        level === 2 ? (isAi ? "font-display font-bold text-white text-xl mt-5 mb-2.5 tracking-normal leading-snug" : "font-display font-extrabold text-slate-900 dark:text-slate-100 text-sm sm:text-base mt-4 mb-2 tracking-tight") :
        (isAi ? "font-display font-bold text-white text-lg mt-4 mb-2 tracking-normal leading-snug" : "font-display font-bold text-slate-850 dark:text-slate-200 text-xs sm:text-sm mt-3.5 mb-1.5 tracking-tight");

      if (level === 1) {
        elements.push(
          <h2 key={`head-${idx}`} className={headingClass}>
            {parseInlineMarkdown(headingText, variant)}
          </h2>
        );
      } else if (level === 2) {
        elements.push(
          <h3 key={`head-${idx}`} className={headingClass}>
            {parseInlineMarkdown(headingText, variant)}
          </h3>
        );
      } else {
        elements.push(
          <h4 key={`head-${idx}`} className={headingClass}>
            {parseInlineMarkdown(headingText, variant)}
          </h4>
        );
      }
      continue;
    }

    // 6. Empty Line
    if (!trimmed) {
      continue;
    }

    // 7. Regular Paragraph
    elements.push(
      <p key={`para-${idx}`} className={`leading-relaxed mb-5 last:mb-0 max-w-[72ch] ${isAi ? "text-white font-normal text-base tracking-normal" : "text-xs sm:text-sm text-slate-850 dark:text-slate-200"}`}>
        {parseInlineMarkdown(trimmed, variant)}
      </p>
    );
  }

  // Final flush of remaining blocks
  if (inList) {
    const listNode = flushList(lines.length);
    if (listNode) elements.push(listNode);
  }
  if (inTable) {
    const tableNode = flushTable(lines.length);
    if (tableNode) elements.push(tableNode);
  }

  return <div className={`${isAi ? "space-y-4" : "space-y-1.5"} select-text`}>{elements}</div>;
}

/**
 * Parses bold, italic, inline-code, links, and math placeholders in a string line.
 */
function parseInlineMarkdown(text: string, variant: "ai" | "user" = "ai"): React.ReactNode[] {
  if (!text) return [];

  const isAi = variant === "ai";

  // Match token patterns:
  // Math placeholders: \$\$([^\$]+)\$\$ or \$([^\$]+)\$
  // Code snippets: `([^`]+)`
  // Links: \[([^\]]+)\]\(([^)]+)\)
  // Bold italic: \*\*\*([^*]+)\*\*\*
  // Bold: \*\*([^*]+)\*\*
  // Italic: \*([^*]+)\* or _([^_]+)_
  // Footnotes: \[\^[a-zA-Z0-9]+\]
  
  const regex = /(\$\$[^\$]+\$\$|\$[^\$]+\$|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_|\[\^[a-zA-Z0-9]+\])/g;
  const parts = text.split(regex);
  const result: React.ReactNode[] = [];

  parts.forEach((part, index) => {
    if (!part) return;

    // Math Double $$
    if (part.startsWith("$$") && part.endsWith("$$")) {
      const formula = part.slice(2, -2);
      result.push(
        <span key={index} className={`inline-block my-3 mx-auto w-full text-center font-mono text-[11px] py-2 px-3 border rounded-xl overflow-x-auto shadow-2xs ${isAi ? "bg-slate-900 border-slate-700/60 text-slate-200" : "bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"}`}>
          {formula}
        </span>
      );
    }
    // Math Single $
    else if (part.startsWith("$") && part.endsWith("$")) {
      const formula = part.slice(1, -1);
      result.push(
        <code key={index} className={`px-1.5 py-0.5 rounded-md border font-mono text-[11px] font-bold ${isAi ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-200" : "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border-indigo-200/20"}`}>
          {formula}
        </code>
      );
    }
    // Code block inline `code`
    else if (part.startsWith("`") && part.endsWith("`")) {
      const code = part.slice(1, -1);
      result.push(
        <code key={index} className={`px-1.5 py-0.5 rounded-md font-mono text-xs font-semibold ${isAi ? "bg-indigo-500/15 border border-indigo-500/20 text-indigo-200" : "bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400 border border-slate-200/50 dark:border-slate-850"}`}>
          {code}
        </code>
      );
    }
    // Footnote placeholder [^1]
    else if (part.startsWith("[^") && part.endsWith("]")) {
      const footnoteId = part.slice(2, -1);
      result.push(
        <sup key={index} className="px-0.5 text-[10px] font-bold text-indigo-450 dark:text-indigo-450 cursor-help hover:underline" title={`Footnote Reference: ${footnoteId}`}>
          [{footnoteId}]
        </sup>
      );
    }
    // Links [text](url)
    else if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const closingBrack = part.indexOf("](");
      const linkText = part.slice(1, closingBrack);
      const url = part.slice(closingBrack + 2, -1);
      result.push(
        <a key={index} href={url} target="_blank" rel="noopener noreferrer" className={`${isAi ? "text-indigo-400 hover:text-indigo-350" : "text-indigo-600 dark:text-indigo-400"} hover:underline font-bold inline-flex items-center gap-0.5`}>
          {linkText}
        </a>
      );
    }
    // Bold Italic ***text***
    else if (part.startsWith("***") && part.endsWith("***")) {
      const inner = part.slice(3, -3);
      result.push(<strong key={index} className="font-extrabold italic">{inner}</strong>);
    }
    // Bold **text**
    else if (part.startsWith("**") && part.endsWith("**")) {
      const inner = part.slice(2, -2);
      result.push(<strong key={index} className={`font-extrabold ${isAi ? "text-white" : "text-slate-900 dark:text-white"}`}>{inner}</strong>);
    }
    // Italic *text* or _text_
    else if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      const inner = part.slice(1, -1);
      result.push(<span key={index} className={`italic ${isAi ? "text-white/95" : "text-slate-800 dark:text-slate-200"}`}>{inner}</span>);
    }
    // Default Text
    else {
      result.push(part);
    }
  });

  return result;
}
