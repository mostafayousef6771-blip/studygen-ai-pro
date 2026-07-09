import React, { useState, useEffect, useRef } from "react";
import {
  BookMarked,
  Sparkles,
  Trash2,
  ArrowLeft,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Volume2,
  Maximize2,
  Minimize2,
  HelpCircle,
  FileText,
  Bookmark,
  TrendingUp,
  BrainCircuit,
  Layers,
  GraduationCap,
  Sparkle,
  X,
  CheckCircle,
  Download,
  AlertTriangle,
  History,
  Info
} from "lucide-react";
import { Flashcard, FlashcardDeck, Language, Translations } from "../types";

interface FlashcardsViewProps {
  flashcardDecks: FlashcardDeck[];
  saveFlashcardDeck: (title: string, sourceText: string, cards: any[], documentId?: string, extraFields?: any) => FlashcardDeck;
  deleteFlashcardDeck: (id: string) => void;
  updateFlashcardRepetition: (deckId: string, cardId: string, rating: "again" | "hard" | "good" | "easy") => void;
  language: Language;
  t: Translations;
  documents: any[];
  createChatSession: any;
  addChatMessage: any;
  navigateTo: (view: string) => void;
}

export function FlashcardsView({
  flashcardDecks,
  saveFlashcardDeck,
  deleteFlashcardDeck,
  updateFlashcardRepetition,
  language,
  t,
  documents,
  createChatSession,
  addChatMessage,
  navigateTo,
}: FlashcardsViewProps) {
  // Navigation tabs: "library" | "create" | "review" | "stats"
  const [activeTab, setActiveTab] = useState<"library" | "create" | "review" | "stats">("library");

  // Creator state
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [customSections, setCustomSections] = useState<string>("");
  const [flashcardType, setFlashcardType] = useState<string>("mixed");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced" | "mixed">("intermediate");
  const [countType, setCountType] = useState<"10" | "20" | "30" | "50" | "custom">("10");
  const [customCount, setCustomCount] = useState<number>(15);
  const [customTitle, setCustomTitle] = useState<string>("");

  // Search and library filters
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  // Streaming states
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  // Player state
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [isReviewQueueMode, setIsReviewQueueMode] = useState(false); // practicing unified queue
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const playerRef = useRef<HTMLDivElement>(null);

  // --- COMPUTE REVIEW QUEUE ---
  const now = new Date();
  
  // Scheduled or overdue cards across all decks
  const reviewQueue = flashcardDecks.flatMap((deck) =>
    deck.cards
      .filter((card) => {
        const nextReview = new Date(card.nextReviewDate);
        return nextReview <= now;
      })
      .map((card) => ({
        ...card,
        deckId: deck.id,
        deckTitle: deck.title,
      }))
  );

  // Overdue count (next review was in the past and has been studied before)
  const overdueCards = reviewQueue.filter((c) => c.reviewCount > 0);
  // New cards scheduled (review count is 0)
  const newReviewCards = reviewQueue.filter((c) => c.reviewCount === 0);

  // Cards completed/reviewed today
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const completedToday = flashcardDecks.flatMap((deck) =>
    deck.cards.filter((card) => {
      if (!card.lastReviewDate) return false;
      return new Date(card.lastReviewDate) >= startOfToday;
    })
  );

  // Get active practicing deck or queue
  const activeDeck = flashcardDecks.find((d) => d.id === activeDeckId);
  const activeCardsList = isReviewQueueMode
    ? reviewQueue
    : activeDeck
    ? activeDeck.cards
    : [];

  // Determine actual card index based on shuffling
  const getActualCardIndex = (index: number) => {
    if (isShuffled && shuffledIndices.length === activeCardsList.length) {
      return shuffledIndices[index];
    }
    return index;
  };

  const activeCard = activeCardsList.length > 0 && currentCardIndex < activeCardsList.length
    ? activeCardsList[getActualCardIndex(currentCardIndex)]
    : null;

  // Sound cue simulation
  const playSoundCue = () => {
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(600, context.currentTime); // A clean high-pitched study beep
      gain.gain.setValueAtTime(0.02, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.12);
    } catch (e) {
      // Audio context disabled
    }
  };

  // --- KEYBOARD NAVIGATION ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeCard) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
        playSoundCue();
      } else if (e.code === "ArrowLeft") {
        handlePrevCard();
      } else if (e.code === "ArrowRight") {
        handleNextCard();
      } else if (["Digit1", "Key1", "Numpad1"].includes(e.code) && isFlipped) {
        handleSpacedRepetitionFeedback("again");
      } else if (["Digit2", "Key2", "Numpad2"].includes(e.code) && isFlipped) {
        handleSpacedRepetitionFeedback("hard");
      } else if (["Digit3", "Key3", "Numpad3"].includes(e.code) && isFlipped) {
        handleSpacedRepetitionFeedback("good");
      } else if (["Digit4", "Key4", "Numpad4"].includes(e.code) && isFlipped) {
        handleSpacedRepetitionFeedback("easy");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCard, isFlipped, currentCardIndex, isShuffled, shuffledIndices, activeCardsList]);

  // Set up shuffled indices when shuffle toggle occurs
  useEffect(() => {
    if (isShuffled && activeCardsList.length > 0) {
      const arr = Array.from({ length: activeCardsList.length }, (_, i) => i);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      setShuffledIndices(arr);
    } else {
      setShuffledIndices([]);
    }
    setCurrentCardIndex(0);
    setIsFlipped(false);
  }, [isShuffled, activeDeckId, isReviewQueueMode]);

  // Handle Fullscreen Toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Monitor fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // --- EXPORTS ---
  const handleExportMarkdown = (deck: FlashcardDeck) => {
    let content = `# Flashcard Deck: ${deck.title}\n`;
    content += `Generated from Processed Study Context on: ${new Date(deck.createdAt).toLocaleDateString()}\n\n---\n\n`;
    deck.cards.forEach((card, idx) => {
      content += `### CARD #${idx + 1}\n`;
      content += `**Front (Question):** ${card.question}\n\n`;
      content += `**Back (Answer):** ${card.answer}\n\n`;
      if (card.explanation) {
        content += `*Explanation:* ${card.explanation}\n\n`;
      }
      content += `*Difficulty:* ${card.difficulty || "Intermediate"} | *Tags:* ${card.tags?.join(", ") || "None"}\n\n`;
      content += `---\n\n`;
    });
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${deck.title.replace(/\s+/g, "_")}_deck.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCSV = (deck: FlashcardDeck) => {
    let content = "Question,Answer,Explanation,Difficulty,Tags,Section\n";
    deck.cards.forEach((card) => {
      const q = `"${card.question.replace(/"/g, '""')}"`;
      const a = `"${card.answer.replace(/"/g, '""')}"`;
      const exp = `"${(card.explanation || "").replace(/"/g, '""')}"`;
      const diff = `"${card.difficulty || "intermediate"}"`;
      const tags = `"${(card.tags || []).join(", ").replace(/"/g, '""')}"`;
      const sec = `"${(card.sectionReference || "").replace(/"/g, '""')}"`;
      content += `${q},${a},${exp},${diff},${tags},${sec}\n`;
    });
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${deck.title.replace(/\s+/g, "_")}_deck.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = (deck: FlashcardDeck) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${deck.title}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #0f172a; line-height: 1.5; }
            h1 { font-size: 24px; color: #1e1b4b; margin-bottom: 4px; font-weight: 800; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; }
            .subtitle { color: #64748b; font-size: 13px; margin-bottom: 24px; }
            .card-item { border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom: 18px; page-break-inside: avoid; background-color: #f8fafc; }
            .front { font-weight: 700; font-size: 15px; color: #4f46e5; margin-bottom: 8px; }
            .back { font-size: 14px; margin-bottom: 8px; color: #334155; }
            .exp { font-size: 12px; color: #475569; background: #ffffff; padding: 12px; border-radius: 8px; border-left: 3px solid #6366f1; margin-top: 10px; }
            .meta { font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 12px; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>${deck.title}</h1>
          <div class="subtitle">Study Flashcards Engine • Printed on ${new Date().toLocaleDateString()}</div>
          ${deck.cards.map((c, i) => `
            <div class="card-item">
              <div class="front">Q${i + 1}: ${c.question}</div>
              <div class="back"><strong>A:</strong> ${c.answer}</div>
              ${c.explanation ? `<div class="exp"><strong>Concept Detail:</strong> ${c.explanation}</div>` : ""}
              <div class="meta">Level: ${c.difficulty || "Intermediate"} | Focus: ${c.sectionReference || "General"} | Tags: ${c.tags?.join(", ") || "None"}</div>
            </div>
          `).join("")}
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // --- STREAMING AI GENERATION ---
  const handleGenerateStream = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const targetDoc = documents.find((d) => d.id === selectedDocId);
    if (!targetDoc) {
      setErrorMessage(language === "en" ? "Please select a processed document." : "الرجاء اختيار مستند تمت معالجته.");
      return;
    }

    if (!targetDoc.extractedText) {
      setErrorMessage(language === "en" ? "Selected document has no extracted text. Please process first." : "المستند المختار لا يحتوي على نص مستخرج.");
      return;
    }

    const count = countType === "custom" ? customCount : parseInt(countType);
    if (isNaN(count) || count < 3 || count > 100) {
      setErrorMessage(language === "en" ? "Card count must be between 3 and 100." : "عدد البطاقات يجب أن يكون بين 3 و 100.");
      return;
    }

    setIsGenerating(true);
    setStreamText("");

    const title = customTitle.trim() || `${targetDoc.name} - ${flashcardType.toUpperCase()} Deck`;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/generate-flashcards-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: targetDoc.extractedText,
          count,
          flashcardType,
          difficulty,
          selectedSections: customSections ? [customSections] : [],
          language: language === "ar" ? "arabic" : "english",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to initialize flashcard streaming session.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) throw new Error("Readable stream is missing from connection.");

      let rawBuffer = "";
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        rawBuffer += chunk;

        const lines = rawBuffer.split("\n");
        rawBuffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine || !cleanLine.startsWith("data: ")) continue;

          const dataStr = cleanLine.substring(6).trim();
          if (dataStr === "[DONE]") {
            break;
          }

          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulatedText += parsed.text;
              setStreamText(accumulatedText);
            }
          } catch (e) {
            // suppress partial json parse anomalies
          }
        }
      }

      // Generation finished, parse the accumulated JSON
      let resultJSON: any = null;
      try {
        // Look for the JSON bounding brackets in case of conversational prefixing
        const firstBracket = accumulatedText.indexOf("{");
        const lastBracket = accumulatedText.lastIndexOf("}");
        if (firstBracket !== -1 && lastBracket !== -1) {
          const trimmedJSON = accumulatedText.substring(firstBracket, lastBracket + 1);
          resultJSON = JSON.parse(trimmedJSON);
        } else {
          resultJSON = JSON.parse(accumulatedText);
        }
      } catch (parseErr) {
        console.error("JSON parsing failed, attempting repair", parseErr);
        // Fallback robust repair pattern
        try {
          const repairedText = accumulatedText + (accumulatedText.endsWith("]}") ? "" : "]}");
          resultJSON = JSON.parse(repairedText);
        } catch (x) {
          throw new Error("Received an invalid JSON structure from the AI service. Please try with simpler input.");
        }
      }

      if (!resultJSON || !resultJSON.flashcards || !Array.isArray(resultJSON.flashcards)) {
        throw new Error("No structured flashcards were found in the generated response.");
      }

      // Save generated deck
      const savedDeck = saveFlashcardDeck(
        title,
        targetDoc.extractedText,
        resultJSON.flashcards,
        targetDoc.id,
        {
          difficulty,
          flashcardType
        }
      );

      // Reset wizard fields
      setSelectedDocId("");
      setCustomSections("");
      setCustomTitle("");

      // Open practicing deck view
      setActiveDeckId(savedDeck.id);
      setIsReviewQueueMode(false);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setActiveTab("library");

    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Flashcard generation cancelled by user.");
      } else {
        setErrorMessage(err.message || "An unexpected error occurred during streaming.");
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const cancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
      setErrorMessage(language === "en" ? "Generation cancelled by user." : "تم إلغاء عملية التوليد.");
    }
  };

  // Counting generated cards in stream text
  const getStreamedCardsCount = () => {
    return (streamText.match(/"front":| "question":/g) || []).length;
  };

  // --- PLAYBACK CONTROLS ---
  const handleNextCard = () => {
    if (activeCardsList.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev + 1) % activeCardsList.length);
    }, 150);
  };

  const handlePrevCard = () => {
    if (activeCardsList.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIndex((prev) => (prev - 1 + activeCardsList.length) % activeCardsList.length);
    }, 150);
  };

  // --- SPACED REPETITION STUDY ACTION ---
  const handleSpacedRepetitionFeedback = (rating: "again" | "hard" | "good" | "easy") => {
    if (!activeCard) return;

    // Track active deck id
    const deckId = activeCard.deckId || activeDeckId;
    if (!deckId) return;

    // Trigger feedback sound trigger
    playSoundCue();

    // Call store repetition updates
    updateFlashcardRepetition(deckId, activeCard.id, rating);

    // Dynamic micro-toast/visual feedback transition and move to next card
    setIsFlipped(false);
    setTimeout(() => {
      if (activeCardsList.length <= 1) {
        // Finished last card of current list
        if (isReviewQueueMode) {
          // Unified daily review finished
          setIsReviewQueueMode(false);
          setActiveDeckId(null);
          setActiveTab("library");
        } else {
          setActiveDeckId(null);
        }
      } else {
        // Just advance index
        if (currentCardIndex >= activeCardsList.length - 1) {
          setCurrentCardIndex(0);
        } else {
          // Stay on active list index
          handleNextCard();
        }
      }
    }, 200);
  };

  // --- CHAT INTEGRATIONS ---
  const handleExplainFlashcard = () => {
    if (!activeCard) return;

    const chatPrompt = `Explain the following flashcard topic deeply. Highlight key academic concepts, background, and provide intuitive analogies to make it unforgettable:\n\n**Question:** ${activeCard.question}\n**Answer:** ${activeCard.answer}\n\nProvide structural explanations.`;
    
    // Auto initiate chat session
    const docId = activeCard.documentId || activeDeck?.documentId;
    const session = createChatSession(
      `Explain: ${activeCard.question.substring(0, 30)}...`,
      docId ? [docId] : []
    );

    addChatMessage(session.id, "user", chatPrompt);
    navigateTo("chat");
  };

  const handleGenerateSimilarCard = () => {
    if (!activeCard) return;

    const chatPrompt = `Based on the active learning concept: "${activeCard.question}" and Answer: "${activeCard.answer}", generate 3 similar active-recall study flashcards that expand on this topic. Give questions and answers clearly.`;

    const docId = activeCard.documentId || activeDeck?.documentId;
    const session = createChatSession(
      `Similar Cards to: ${activeCard.question.substring(0, 30)}...`,
      docId ? [docId] : []
    );

    addChatMessage(session.id, "user", chatPrompt);
    navigateTo("chat");
  };

  // --- MASTERY CALCULATIONS ---
  const totalLibraryCards = flashcardDecks.reduce((sum, d) => sum + d.cards.length, 0);
  const reviewedCardsCount = flashcardDecks.reduce(
    (sum, d) => sum + d.cards.filter((c) => c.reviewCount > 0).length,
    0
  );
  const learningPercentage =
    totalLibraryCards > 0 ? Math.round((reviewedCardsCount / totalLibraryCards) * 100) : 0;

  const masteredCards = flashcardDecks.flatMap((d) =>
    d.cards.filter((c) => c.reviewCount >= 4 || c.interval > 15)
  );
  const learningCards = flashcardDecks.flatMap((d) =>
    d.cards.filter((c) => c.reviewCount > 0 && c.interval <= 15)
  );
  const newCards = flashcardDecks.flatMap((d) => d.cards.filter((c) => c.reviewCount === 0));
  const difficultCards = flashcardDecks.flatMap((d) => d.cards.filter((c) => c.easeFactor < 1.8));

  // Filter Decks list based on search query
  const filteredDecks = flashcardDecks.filter((deck) => {
    const matchesSearch = deck.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff =
      difficultyFilter === "all" ||
      deck.cards.some((c) => c.difficulty?.toLowerCase() === difficultyFilter.toLowerCase());
    return matchesSearch && matchesDiff;
  });

  return (
    <div className="space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 shadow-xs ring-1 ring-indigo-500/10">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-slate-900 dark:text-white text-xl md:text-2xl tracking-tight">
              {language === "en" ? "AI Flashcards Studio" : "أستوديو بطاقات الذاكرة الذكية"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {language === "en"
                ? "Active cognitive recall structured using Spaced Repetition (SM-2)"
                : "الاستدعاء النشط الإدراكي المنظم باستخدام التكرار المتباعد (SM-2)"}
            </p>
          </div>
        </div>

        {/* ACTIVE DECK NAVIGATION */}
        {!activeDeckId && !isReviewQueueMode && (
          <div className="flex bg-slate-100/80 dark:bg-slate-900/80 p-1 rounded-xl self-start md:self-center border border-slate-200/50 dark:border-slate-800/40">
            <button
              onClick={() => setActiveTab("library")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "library"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {language === "en" ? "Decks Library" : "المكتبة"}
            </button>
            <button
              onClick={() => setActiveTab("create")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "create"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {language === "en" ? "Create Deck" : "إنشاء مجموعة"}
            </button>
            <button
              onClick={() => setActiveTab("review")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all relative ${
                activeTab === "review"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>{language === "en" ? "Daily Reviews" : "المراجعة اليومية"}</span>
              {reviewQueue.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-rose-500 text-white font-bold text-[9px] rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse">
                  {reviewQueue.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("stats")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "stats"
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {language === "en" ? "Mastery Stats" : "إحصائيات الإتقان"}
            </button>
          </div>
        )}
      </div>

      {/* --- ERROR MESSAGE CALLOUT --- */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2.5 animate-slide-up">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage("")} className="ml-auto text-rose-400 hover:text-rose-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================================== */}
      {/* 1. PLAYING SESSION VIEW             */}
      {/* ==================================== */}
      {(activeDeckId || isReviewQueueMode) ? (
        <div ref={playerRef} className={`glass-panel p-6 rounded-3xl space-y-6 relative transition-all ${isFullscreen ? "bg-white dark:bg-slate-950 fixed inset-0 z-50 overflow-y-auto" : ""}`}>
          
          {/* Active Player Header */}
          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
            <button
              onClick={() => {
                setActiveDeckId(null);
                setIsReviewQueueMode(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 transform flip-x-rtl" />
              <span>{language === "en" ? "Leave Practice Studio" : "مغادرة أستوديو الممارسة"}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40">
                {currentCardIndex + 1} / {activeCardsList.length}
              </span>
              <button
                onClick={() => setIsShuffled((prev) => !prev)}
                className={`p-2 rounded-xl border transition-all ${
                  isShuffled
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-500"
                    : "border-slate-200/50 dark:border-slate-800/50 text-slate-400 hover:text-slate-600"
                }`}
                title={language === "en" ? "Shuffle Deck" : "خلط عشوائي"}
              >
                <Shuffle className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={toggleFullscreen}
                className="p-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-all"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
              >
                {isFullscreen ? <Minimize2 className="w-4.5 h-4.5" /> : <Maximize2 className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {activeCard ? (
            <div className="max-w-xl mx-auto flex flex-col items-center gap-8 py-4">
              
              {/* PRACTICE DETAILS TOP BAR */}
              <div className="text-center space-y-1 w-full">
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-500/10 px-3 py-1 rounded-full">
                  {isReviewQueueMode ? `Unified Queue • ${(activeCard as any).deckTitle}` : activeDeck?.title}
                </span>
                {activeCard.sectionReference && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic mt-1.5">
                    Ref: {activeCard.sectionReference}
                  </p>
                )}
              </div>

              {/* ACTIVE RECALL CARD WRAPPER */}
              <div
                onClick={() => {
                  setIsFlipped((prev) => !prev);
                  playSoundCue();
                }}
                className="w-full h-88 cursor-pointer select-none relative group perspective-1000"
              >
                <div
                  className={`w-full h-full duration-500 preserve-3d relative transition-all transform
                    ${isFlipped ? "rotate-y-180" : ""}`}
                >
                  
                  {/* FRONT SIDE (Question) */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/60 bg-white dark:bg-slate-950 p-7 flex flex-col justify-between shadow-xl group-hover:border-indigo-500/30 group-hover:shadow-indigo-500/5 dark:group-hover:shadow-indigo-500/5 transition-all">
                    
                    {/* Header bar */}
                    <div className="w-full flex justify-between items-center text-[10px] text-slate-400 font-bold tracking-wider">
                      <span className="inline-flex items-center gap-1">
                        <BrainCircuit className="w-3.5 h-3.5 text-indigo-500" />
                        ACTIVE RECALL
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-400">FRONT</span>
                    </div>

                    {/* Question Content */}
                    <div className="my-auto text-center px-4">
                      <div className="font-display font-bold text-lg md:text-xl text-slate-900 dark:text-white leading-snug">
                        {activeCard.question}
                      </div>
                      
                      {/* Active Card Tag list */}
                      {activeCard.tags && activeCard.tags.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1.5 mt-5">
                          {activeCard.tags.map((tag, idx) => (
                            <span key={idx} className="text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 text-slate-500 dark:text-slate-400 font-semibold px-2.5 py-0.5 rounded-md">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer flip suggestion */}
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400 group-hover:text-indigo-500 transition-colors">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-indigo-500" />
                      <span>{t.flip || "Click to Flip Card"}</span>
                    </div>
                  </div>

                  {/* BACK SIDE (Answer & Explanation) */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-indigo-500/30 bg-slate-50 dark:bg-slate-900 p-7 flex flex-col justify-between shadow-xl">
                    
                    {/* Header bar */}
                    <div className="w-full flex justify-between items-center text-[10px] text-indigo-500 font-bold tracking-wider">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        VERIFIED DECK DEFINITION
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500">BACK</span>
                    </div>

                    {/* Answer & Explanation */}
                    <div className="my-auto px-2 max-h-52 overflow-y-auto pr-1 text-center space-y-4">
                      <p className="font-sans font-bold text-base md:text-lg text-slate-900 dark:text-white leading-relaxed">
                        {activeCard.answer}
                      </p>
                      
                      {activeCard.explanation && (
                        <div className="p-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 text-xs text-slate-500 dark:text-slate-400 text-left font-medium leading-relaxed max-w-sm mx-auto">
                          <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Study Insight:</span>
                          {activeCard.explanation}
                        </div>
                      )}
                    </div>

                    {/* Footer flip back */}
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-500">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{language === "en" ? "Click to Flip Back" : "اضغط لقلب البطاقة للوجه"}</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* SPIN SM-2 RESPONSIVE CONTROL FEEDBACK BOARD */}
              <div className="w-full space-y-4 animate-fade-in">
                {isFlipped ? (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-center text-slate-400 uppercase tracking-widest">
                      {language === "en" ? "Rate Recall Performance (SM-2)" : "قيم مستوى تذكرك للمعلومة (SM-2)"}
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        onClick={() => handleSpacedRepetitionFeedback("again")}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 transition-all hover:scale-[1.02]"
                      >
                        <span className="font-extrabold text-sm">Again</span>
                        <span className="text-[9px] mt-0.5 opacity-80">1 day</span>
                      </button>
                      <button
                        onClick={() => handleSpacedRepetitionFeedback("hard")}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 transition-all hover:scale-[1.02]"
                      >
                        <span className="font-extrabold text-sm">Hard</span>
                        <span className="text-[9px] mt-0.5 opacity-80">1.2x</span>
                      </button>
                      <button
                        onClick={() => handleSpacedRepetitionFeedback("good")}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 transition-all hover:scale-[1.02]"
                      >
                        <span className="font-extrabold text-sm">Good</span>
                        <span className="text-[9px] mt-0.5 opacity-80">SM2</span>
                      </button>
                      <button
                        onClick={() => handleSpacedRepetitionFeedback("easy")}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 transition-all hover:scale-[1.02]"
                      >
                        <span className="font-extrabold text-sm">Easy</span>
                        <span className="text-[9px] mt-0.5 opacity-80">1.3x</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard directional play controls */
                  <div className="flex items-center justify-center gap-6">
                    <button
                      onClick={handlePrevCard}
                      className="p-3.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:scale-105 transition-all"
                      title={t.prev || "Previous Card"}
                    >
                      <ChevronLeft className="w-5 h-5 transform flip-x-rtl" />
                    </button>

                    <button
                      onClick={() => setIsFlipped(true)}
                      className="px-8 py-3 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-xs transition-all tracking-wider uppercase"
                    >
                      {t.flip || "Flip Card"}
                    </button>

                    <button
                      onClick={handleNextCard}
                      className="p-3.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:scale-105 transition-all"
                      title={t.next || "Next Card"}
                    >
                      <ChevronRight className="w-5 h-5 transform flip-x-rtl" />
                    </button>
                  </div>
                )}
              </div>

              {/* INTEGRATED CHAT AND TUTOR ASSIST COGNITIVE ACTIONS */}
              <div className="w-full border-t border-slate-200/40 dark:border-slate-800/40 pt-4 mt-2">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={handleExplainFlashcard}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-xl border border-indigo-500/10 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Explain this flashcard</span>
                  </button>
                  <button
                    onClick={handleGenerateSimilarCard}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-xl transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Generate similar card</span>
                  </button>
                  <button
                    onClick={() => navigateTo("chat")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-xl transition-all"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Open AI Tutor</span>
                  </button>
                </div>
              </div>

              {/* KEYBOARD SHORTCUT HELPER */}
              <div className="hidden md:flex items-center justify-center gap-4 text-[10px] text-slate-400 dark:text-slate-500 mt-2">
                <span>[Space] Flip</span>
                <span>[← / →] Prev / Next</span>
                <span>[1-4] Rate Recall when flipped</span>
              </div>

              {/* EXPORT OPTIONS BOX FOR ACTIVE DECK */}
              {!isReviewQueueMode && activeDeck && (
                <div className="w-full p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-xs font-medium">
                  <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">EXPORT DECK DATA</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExportMarkdown(activeDeck)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Markdown</span>
                    </button>
                    <button
                      onClick={() => handleExportCSV(activeDeck)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                    <button
                      onClick={() => handleExportPDF(activeDeck)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="py-20 text-center">
              <Sparkle className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4 animate-spin-slow" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-400">All reviews finished for this session!</p>
              <button
                onClick={() => {
                  setActiveDeckId(null);
                  setIsReviewQueueMode(false);
                }}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
              >
                Return to Decks
              </button>
            </div>
          )}

        </div>
      ) : (
        /* ==================================== */
        /* TABBED HOME VIEWS                    */
        /* ==================================== */
        <div>
          
          {/* TAB 1: DECKS LIBRARY */}
          {activeTab === "library" && (
            <div className="space-y-6">
              
              {/* TOP WIDGETS OVERVIEW */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Decks</p>
                    <h4 className="font-display font-black text-2xl text-slate-900 dark:text-white">
                      {flashcardDecks.length}
                    </h4>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Review Queue</p>
                    <h4 className="font-display font-black text-2xl text-rose-500">
                      {reviewQueue.length}
                    </h4>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-500/10 text-rose-500">
                    <History className="w-5 h-5" />
                  </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mastered Cards</p>
                    <h4 className="font-display font-black text-2xl text-emerald-500">
                      {masteredCards.length}
                    </h4>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* FILTERING AND SEARCH RAIL */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/40">
                <div className="w-full sm:w-72">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === "en" ? "Search active decks..." : "ابحث في مجموعات البطاقات..."}
                    className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Level:</span>
                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">All Difficulty</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* CARD DECK LISTINGS GRID */}
              {filteredDecks.length === 0 ? (
                <div className="glass-panel py-20 text-center rounded-3xl">
                  <BookMarked className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                    {searchQuery || difficultyFilter !== "all"
                      ? "No flashcard decks match your active filters. Try refining your queries."
                      : "No study flashcard decks currently saved in your workspace library."}
                  </p>
                  <button
                    onClick={() => setActiveTab("create")}
                    className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                  >
                    Create Your First Deck
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDecks.map((deck) => (
                    <div
                      key={deck.id}
                      className="glass-panel p-5 rounded-2xl flex flex-col justify-between border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5 transition-all group"
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display font-extrabold text-base text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {deck.title}
                          </h4>
                          <button
                            onClick={() => deleteFlashcardDeck(deck.id)}
                            className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all opacity-0 group-hover:opacity-100"
                            title={t.delete || "Delete Deck"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Deck statistics */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-t border-b border-slate-100 dark:border-slate-800/60 py-2.5">
                          <div>
                            <span className="text-[9px] uppercase text-slate-400 block font-bold">Cards</span>
                            {deck.cardCount || deck.cards.length} items
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-slate-400 block font-bold">Mastery Level</span>
                            {deck.averageMastery || 0}% avg
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                            <span>REVIEWS STUDY PROGRESS</span>
                            <span>{deck.progress || 0}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${deck.progress || 0}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                        <button
                          onClick={() => {
                            setActiveDeckId(deck.id);
                            setIsReviewQueueMode(false);
                            setCurrentCardIndex(0);
                            setIsFlipped(false);
                          }}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/10 text-center"
                        >
                          Practice Deck
                        </button>
                        
                        {/* Short Exports options popup menu */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleExportMarkdown(deck)}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                            title="Export Markdown"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleExportPDF(deck)}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                            title="Print PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CREATE NEW DECK */}
          {activeTab === "create" && (
            <div className="max-w-2xl mx-auto glass-panel p-6 rounded-3xl space-y-6">
              
              <div className="border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
                <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-lg">
                  {language === "en" ? "AI Flashcards Generator Wizard" : "معالج توليد بطاقات الذاكرة بالذكاء الاصطناعي"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === "en"
                    ? "Generate cognitive recall cards based on secure, processed workspace documents only"
                    : "قم بتوليد بطاقات المراجعة بالاعتماد على المستندات المعالجة والموثوقة فقط"}
                </p>
              </div>

              {isGenerating ? (
                /* Generating loading state */
                <div className="py-12 text-center space-y-6">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-500 animate-pulse" />
                  </div>

                  <div className="space-y-2 max-w-sm mx-auto">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      Streaming Study Cards generation...
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Constructing semantic cognitive nodes. Cards parsed: <strong className="text-indigo-500">{getStreamedCardsCount()}</strong>
                    </p>
                  </div>

                  {/* Progressive stream raw text panel */}
                  <div className="p-4 bg-slate-950 rounded-2xl text-left border border-slate-800 text-slate-300 font-mono text-[10px] max-h-40 overflow-y-auto w-full">
                    <span className="text-indigo-400 block mb-1">CUMULATIVE TELEMETRY STREAM:</span>
                    {streamText || "Connecting to Gemini Engine..."}
                  </div>

                  <button
                    onClick={cancelGeneration}
                    className="px-5 py-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 font-bold text-xs transition-all"
                  >
                    Cancel Generation
                  </button>
                </div>
              ) : (
                /* Creator Form */
                <form onSubmit={handleGenerateStream} className="space-y-6">
                  
                  {/* Select processed document */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-indigo-500" />
                      Select Processed Document
                    </label>
                    <select
                      value={selectedDocId}
                      onChange={(e) => setSelectedDocId(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                    >
                      <option value="">-- Choose processed study document --</option>
                      {documents
                        .filter((d) => d.processingStatus === "completed")
                        .map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} ({Math.round(doc.size / 1024)} KB)
                          </option>
                        ))}
                    </select>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
                      Note: You can only generate flashcards from processed documents to prevent hallucinations.
                    </p>
                  </div>

                  {/* Section References (Optional) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Target Section / Topics Focus (Optional)
                    </label>
                    <input
                      type="text"
                      value={customSections}
                      onChange={(e) => setCustomSections(e.target.value)}
                      placeholder="e.g., Chapter 4: Mitochondria, cellular respiration"
                      className="w-full px-4 py-3 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Custom Deck Title (Optional) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Custom Deck Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="e.g., Cellular Biology Advanced Active Recall Deck"
                      className="w-full px-4 py-3 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Flashcard Type Selector */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Flashcard Type
                    </span>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {[
                        { id: "mixed", label: "Mixed Deck" },
                        { id: "definition", label: "Definition Cards" },
                        { id: "qa", label: "Question / Answer" },
                        { id: "concept", label: "Concept Cards" },
                        { id: "formula", label: "Formula Cards" },
                        { id: "vocabulary", label: "Vocabulary Cards" },
                        { id: "active-recall", label: "Active Recall" },
                        { id: "image", label: "Image (Future)" }
                      ].map((tType) => (
                        <button
                          key={tType.id}
                          type="button"
                          onClick={() => setFlashcardType(tType.id)}
                          className={`p-3 rounded-xl text-[11px] font-bold transition-all border text-center
                            ${
                              flashcardType === tType.id
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                            }`}
                        >
                          {tType.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty selector */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Target Cognitive Difficulty
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {["beginner", "intermediate", "advanced", "mixed"].map((diff) => (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setDifficulty(diff as any)}
                          className={`p-2.5 rounded-xl text-[11px] font-bold capitalize transition-all border text-center
                            ${
                              difficulty === diff
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                            }`}
                        >
                          {diff}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card count selector */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Card Count
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {["10", "20", "30", "50", "custom"].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setCountType(cnt as any)}
                          className={`p-2.5 rounded-xl text-[11px] font-bold uppercase transition-all border text-center
                            ${
                              countType === cnt
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                            }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>

                    {countType === "custom" && (
                      <div className="pt-2 animate-slide-up">
                        <input
                          type="number"
                          value={customCount}
                          min={3}
                          max={100}
                          onChange={(e) => setCustomCount(parseInt(e.target.value) || 10)}
                          className="w-full sm:w-32 px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                        <span className="text-[10px] text-slate-400 ml-2 font-medium">cards (Limit: 3 - 100)</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 uppercase tracking-wider"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Streaming Flashcards</span>
                  </button>
                </form>
              )}

            </div>
          )}

          {/* TAB 3: DAILY SPARK STUDY REVIEWS */}
          {activeTab === "review" && (
            <div className="max-w-xl mx-auto space-y-6">
              
              <div className="glass-panel p-6 rounded-3xl text-center space-y-4">
                <BrainCircuit className="w-14 h-14 text-indigo-500 mx-auto animate-pulse" />
                <div className="space-y-1">
                  <h3 className="font-display font-extrabold text-slate-900 dark:text-white text-lg">
                    {language === "en" ? "Daily Spaced Repetition Queue" : "طابور المراجعة المتباعدة اليومية"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {language === "en"
                      ? "Consolidate active learning paths. We optimize cognitive intervals automatically."
                      : "عزز مسارات التعلم النشطة. نقوم بتحسين الفترات الزمنية للمراجعة تلقائيًا."}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto pt-2 text-center text-xs">
                  <div className="p-3 bg-rose-500/5 rounded-2xl border border-rose-500/15">
                    <span className="text-[9px] uppercase text-slate-400 block font-bold">Overdue</span>
                    <span className="font-extrabold text-rose-500 text-base">{overdueCards.length}</span>
                  </div>
                  <div className="p-3 bg-indigo-500/5 rounded-2xl border border-indigo-500/15">
                    <span className="text-[9px] uppercase text-slate-400 block font-bold">New</span>
                    <span className="font-extrabold text-indigo-500 text-base">{newReviewCards.length}</span>
                  </div>
                  <div className="p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/15">
                    <span className="text-[9px] uppercase text-slate-400 block font-bold">Done Today</span>
                    <span className="font-extrabold text-emerald-500 text-base">{completedToday.length}</span>
                  </div>
                </div>

                <div className="pt-4 max-w-sm mx-auto">
                  {reviewQueue.length === 0 ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        🎉 Absolutely fantastic! You've cleared your study queue for today. No cards overdue.
                      </p>
                      <button
                        onClick={() => setActiveTab("library")}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold"
                      >
                        Browse Library Decks
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setIsReviewQueueMode(true);
                        setActiveDeckId(null);
                        setCurrentCardIndex(0);
                        setIsFlipped(false);
                      }}
                      className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/10 uppercase tracking-widest"
                    >
                      Study {reviewQueue.length} Overdue Nodes
                    </button>
                  )}
                </div>
              </div>

              {/* LISTING INDIVIDUAL TILES OF OVERDUE COGNITIVE NODES */}
              {reviewQueue.length > 0 && (
                <div className="glass-panel p-5 rounded-3xl space-y-4">
                  <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-xs border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5 uppercase">
                    <Info className="w-3.5 h-3.5 text-indigo-500" />
                    Review Queue Breakdown
                  </h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {reviewQueue.map((card) => (
                      <div
                        key={card.id}
                        className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200/20 dark:border-slate-800/20 text-xs flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {card.question}
                          </p>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wide font-bold">
                            Deck: {(card as any).deckTitle}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-500 rounded-md font-bold text-[10px]">
                          {card.reviewCount === 0 ? "New" : "Overdue"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 4: MASTERY STATISTICS PANEL */}
          {activeTab === "stats" && (
            <div className="space-y-6">
              
              {/* MASTERY OVERVIEW WIDGETS */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-semibold">
                
                <div className="glass-panel p-5 rounded-2xl space-y-2 text-center relative overflow-hidden">
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">Learning Progress</span>
                  <div className="font-display font-black text-3xl text-indigo-600 dark:text-indigo-400">
                    {learningPercentage}%
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1 overflow-hidden">
                    <div className="bg-indigo-500 h-1" style={{ width: `${learningPercentage}%` }}></div>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase">Reviewed {reviewedCardsCount} / {totalLibraryCards}</p>
                </div>

                <div className="glass-panel p-5 rounded-2xl space-y-2 text-center">
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">Mastered Cards</span>
                  <div className="font-display font-black text-3xl text-emerald-500">
                    {masteredCards.length}
                  </div>
                  <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-500 rounded-md font-bold uppercase">Consolidated</span>
                  <p className="text-[9px] text-slate-400 mt-2">Strong long-term memory</p>
                </div>

                <div className="glass-panel p-5 rounded-2xl space-y-2 text-center">
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">Learning Cards</span>
                  <div className="font-display font-black text-3xl text-indigo-500">
                    {learningCards.length}
                  </div>
                  <span className="px-2 py-0.5 text-[9px] bg-indigo-500/10 text-indigo-500 rounded-md font-bold uppercase">Active Path</span>
                  <p className="text-[9px] text-slate-400 mt-2">In practice recall phase</p>
                </div>

                <div className="glass-panel p-5 rounded-2xl space-y-2 text-center">
                  <span className="text-[10px] uppercase text-slate-400 block font-bold">Difficult Cards</span>
                  <div className="font-display font-black text-3xl text-rose-500">
                    {difficultCards.length}
                  </div>
                  <span className="px-2 py-0.5 text-[9px] bg-rose-500/10 text-rose-500 rounded-md font-bold uppercase">Troubled</span>
                  <p className="text-[9px] text-slate-400 mt-2">Low SM-2 ease factors</p>
                </div>

              </div>

              {/* BAR CHART GRAPH BREAKDOWN */}
              <div className="glass-panel p-6 rounded-3xl space-y-4">
                <h4 className="font-display font-extrabold text-slate-900 dark:text-white text-sm">
                  Active Recall Cards Distribution
                </h4>

                <div className="space-y-3 pt-2">
                  {[
                    { label: "New Cards (Unstudied)", value: newCards.length, color: "bg-slate-400/80" },
                    { label: "Learning Cards (Recall Active)", value: learningCards.length, color: "bg-indigo-500" },
                    { label: "Mastered Cards (Long-term Intervals)", value: masteredCards.length, color: "bg-emerald-500" },
                    { label: "Difficult Nodes (Needs Revision)", value: difficultCards.length, color: "bg-rose-500" }
                  ].map((bar, idx) => {
                    const total = newCards.length + learningCards.length + masteredCards.length;
                    const percent = total > 0 ? Math.round((bar.value / total) * 100) : 0;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{bar.label}</span>
                          <span className="font-mono text-slate-500">{bar.value} cards ({percent}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                          <div className={`${bar.color} h-3 rounded-full transition-all duration-300`} style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default FlashcardsView;
