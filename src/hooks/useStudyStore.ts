import { useState, useEffect, useMemo } from "react";
import {
  Language,
  Theme,
  View,
  ChatSession,
  SummaryItem,
  QuizItem,
  FlashcardDeck,
  Flashcard,
  StudyPlan,
  Message,
  DocumentItem,
  ActivityItem,
  ExplanationItem,
  KnowledgeNode
} from "../types";
import { processDocument } from "../services/documentProcessor";
import { analyticsStore } from "../services/analyticsStore";
import { useAuth } from "../providers/AuthProvider";

function extractKeywordsFromText(text: string): string[] {
  if (!text) return [];
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "with", "by", "about", "against", "between", "into",
    "through", "during", "before", "after", "above", "below", "from", "up", "down", "out",
    "off", "over", "under", "again", "further", "then", "once", "here", "there", "when", "where",
    "why", "how", "all", "any", "both", "each", "few", "more", "most", "other", "some", "such",
    "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "s", "t", "can",
    "will", "just", "don", "should", "now", "this", "that", "these", "those", "i", "you", "he",
    "she", "it", "we", "they", "them", "their", "his", "hers", "its", "our", "us", "your",
    "my", "me", "has", "have", "had", "do", "does", "did", "which", "who", "whom"
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^\w\s\u0600-\u06FF]/g, "")
    .split(/\s+/);

  const freq: { [key: string]: number } = {};
  for (const w of words) {
    if (w.length > 3 && !stopWords.has(w) && !/^\d+$/.test(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  }

  return Object.keys(freq)
    .sort((a, b) => freq[b] - freq[a])
    .slice(0, 8);
}

export function useStudyStore() {
  const { user } = useAuth();
  const [syncStatus, setSyncStatus] = useState<"idle" | "loading" | "synced" | "error">("idle");

  // UI States
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("studygen_lang");
    return (saved as Language) || "en";
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem("studygen_theme");
    return (saved as Theme) || "dark";
  });

  const [activeView, setActiveView] = useState<View>("dashboard");

  // Domain States
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("studygen_chats");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved) as ChatSession[];
      return parsed.map(s => ({
        ...s,
        pinned: s.pinned ?? false,
        archived: s.archived ?? false,
        attachedDocIds: s.attachedDocIds ?? [],
        pinnedDocIds: s.pinnedDocIds ?? [],
        activeDocId: s.activeDocId ?? null,
        createdAt: s.createdAt || new Date().toISOString(),
        updatedAt: s.updatedAt || s.createdAt || new Date().toISOString(),
        messages: (s.messages || []).map(m => ({
          ...m,
          attachments: m.attachments ?? [],
          status: m.status ?? "sent"
        }))
      }));
    } catch {
      return [];
    }
  });

  const [activeChatSessionId, setActiveChatSessionId] = useState<string | null>(() => {
    const saved = localStorage.getItem("studygen_active_chat");
    return saved || null;
  });

  const [summaries, setSummaries] = useState<SummaryItem[]>(() => {
    const saved = localStorage.getItem("studygen_summaries");
    return saved ? JSON.parse(saved) : [];
  });

  const [quizzes, setQuizzes] = useState<QuizItem[]>(() => {
    const saved = localStorage.getItem("studygen_quizzes");
    return saved ? JSON.parse(saved) : [];
  });

  const [flashcardDecks, setFlashcardDecks] = useState<FlashcardDeck[]>(() => {
    const saved = localStorage.getItem("studygen_flashcards");
    return saved ? JSON.parse(saved) : [];
  });

  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>(() => {
    const saved = localStorage.getItem("studygen_study_plans");
    return saved ? JSON.parse(saved) : [];
  });

  const [documents, setDocuments] = useState<DocumentItem[]>(() => {
    const saved = localStorage.getItem("studygen_documents");
    return saved ? JSON.parse(saved) : [];
  });

  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    const saved = localStorage.getItem("studygen_activities");
    return saved ? JSON.parse(saved) : [];
  });

  const [explanations, setExplanations] = useState<ExplanationItem[]>(() => {
    const saved = localStorage.getItem("studygen_explanations");
    return saved ? JSON.parse(saved) : [];
  });

  const [knowledgeNodes, setKnowledgeNodes] = useState<KnowledgeNode[]>(() => {
    const saved = localStorage.getItem("studygen_knowledge_nodes");
    if (!saved) return [];
    try {
      return JSON.parse(saved) as KnowledgeNode[];
    } catch {
      return [];
    }
  });

  // Reusable LocalStorage Sync
  useEffect(() => {
    setSyncStatus("synced");
  }, []);

  // UI state local storage side effects (Active always)
  useEffect(() => {
    localStorage.setItem("studygen_lang", language);
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem("studygen_theme", theme);
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Standard LocalStorage syncing side effects
  useEffect(() => {
    localStorage.setItem("studygen_chats", JSON.stringify(chatSessions));
  }, [chatSessions]);

  useEffect(() => {
    if (activeChatSessionId) {
      localStorage.setItem("studygen_active_chat", activeChatSessionId);
    } else {
      localStorage.removeItem("studygen_active_chat");
    }
  }, [activeChatSessionId]);

  useEffect(() => {
    localStorage.setItem("studygen_summaries", JSON.stringify(summaries));
  }, [summaries]);

  useEffect(() => {
    localStorage.setItem("studygen_quizzes", JSON.stringify(quizzes));
  }, [quizzes]);

  useEffect(() => {
    localStorage.setItem("studygen_flashcards", JSON.stringify(flashcardDecks));
  }, [flashcardDecks]);

  useEffect(() => {
    localStorage.setItem("studygen_study_plans", JSON.stringify(studyPlans));
  }, [studyPlans]);

  useEffect(() => {
    localStorage.setItem("studygen_documents", JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem("studygen_explanations", JSON.stringify(explanations));
  }, [explanations]);

  useEffect(() => {
    localStorage.setItem("studygen_knowledge_nodes", JSON.stringify(knowledgeNodes));
  }, [knowledgeNodes]);

  // Document Processing Pipeline Background Queue Worker
  useEffect(() => {
    const queuedDoc = documents.find(
      (doc) => !doc.processingStatus || doc.processingStatus === "queued"
    );
    if (!queuedDoc) return;

    let active = true;

    const runProcessor = async () => {
      // Mark as processing to avoid concurrent worker conflicts
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === queuedDoc.id ? { ...d, processingStatus: "processing" as const } : d
        )
      );

      try {
        const processed = await processDocument(queuedDoc);
        if (!active) return;
        setDocuments((prev) =>
          prev.map((d) => (d.id === queuedDoc.id ? processed : d))
        );
        analyticsStore.addToSet("documentsCompleted", queuedDoc.id);
      } catch (error: any) {
        if (!active) return;
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === queuedDoc.id
              ? {
                  ...d,
                  processingStatus: "failed" as const,
                  errorMessage: error?.message || "Pipeline worker error."
                }
              : d
          )
        );
      }
    };

    runProcessor();

    return () => {
      active = false;
    };
  }, [documents]);

  useEffect(() => {
    localStorage.setItem("studygen_activities", JSON.stringify(activities));
  }, [activities]);

  // Automatic Ingestion Engine for Knowledge Base Foundation
  useEffect(() => {
    // Find completed documents that don't have knowledge nodes yet
    const completedDocs = documents.filter(
      (doc) => doc.processingStatus === "completed" && doc.sections && doc.sections.length > 0
    );

    let hasChanges = false;
    const updatedNodes = [...knowledgeNodes];

    for (const doc of completedDocs) {
      // Has this document already been ingested?
      // Check if any node with sourceType = 'section' has this documentId.
      const alreadyIngested = updatedNodes.some(
        (n) => n.documentId === doc.id && n.sourceType === "section"
      );
      if (alreadyIngested) continue;

      if (doc.sections) {
        for (const sec of doc.sections) {
          // Deduplication: "If a section already exists, reuse it."
          const sectionExists = updatedNodes.some((n) => n.sectionId === sec.id);
          if (sectionExists) continue;

          const title = sec.heading || `Section ${sec.order}`;
          const textPreview = sec.text || "";
          const summaryText =
            textPreview.length > 250 ? textPreview.substring(0, 250) + "..." : textPreview;

          const keywords = extractKeywordsFromText(title + " " + textPreview);
          const tags = [
            doc.fileType || "DOCUMENT",
            ...(sec.heading ? [sec.heading.split(/\s+/)[0]] : []),
          ]
            .filter(Boolean)
            .map((t) => t.toUpperCase());

          const words = textPreview.split(/\s+/).filter(Boolean).length;
          const difficulty = words < 120 ? "beginner" : words > 350 ? "advanced" : "intermediate";

          const now = new Date().toISOString();
          const node: KnowledgeNode = {
            id: `kn-sec-${sec.id}`,
            documentId: doc.id,
            sectionId: sec.id,
            title,
            summary: summaryText,
            keywords,
            tags,
            difficulty,
            relatedNodeIds: [],
            sourceType: "section",
            createdAt: now,
            updatedAt: now,
          };
          updatedNodes.push(node);
          hasChanges = true;
        }
      }
    }

    // Ingest Summaries
    for (const sum of summaries) {
      const summaryId = `kn-sum-${sum.id}`;
      const alreadyIngested = updatedNodes.some((n) => n.id === summaryId);
      if (!alreadyIngested && sum.documentId) {
        const title = sum.title || "Study Summary";
        const textPreview = sum.summaryText || "";
        const summaryText =
          textPreview.length > 250 ? textPreview.substring(0, 250) + "..." : textPreview;

        const keywords = extractKeywordsFromText(title + " " + textPreview);
        const tags = ["SUMMARY", sum.length.toUpperCase(), sum.summaryType.toUpperCase()].filter(
          Boolean
        );

        const now = new Date().toISOString();
        const node: KnowledgeNode = {
          id: summaryId,
          documentId: sum.documentId,
          sectionId: null,
          title,
          summary: summaryText,
          keywords,
          tags,
          difficulty: "intermediate",
          relatedNodeIds: [],
          sourceType: "summary",
          createdAt: now,
          updatedAt: now,
        };
        updatedNodes.push(node);
        hasChanges = true;
      }
    }

    // Ingest Flashcard Decks
    for (const deck of flashcardDecks) {
      const deckId = `kn-fc-${deck.id}`;
      const alreadyIngested = updatedNodes.some((n) => n.id === deckId);
      if (!alreadyIngested && deck.documentId) {
        const title = deck.title || "Study Flashcards";
        const frontSample = deck.cards[0]?.front || deck.cards[0]?.question || "";
        const summaryText = `${deck.cardCount} study flashcards. Front card sample: "${
          frontSample.length > 100 ? frontSample.substring(0, 100) + "..." : frontSample
        }"`;

        const keywords = extractKeywordsFromText(title + " " + deck.title);
        const tags = ["FLASHCARDS", "DECK", `CARDS-${deck.cardCount}`];

        const now = new Date().toISOString();
        const node: KnowledgeNode = {
          id: deckId,
          documentId: deck.documentId,
          sectionId: null,
          title,
          summary: summaryText,
          keywords,
          tags,
          difficulty: deck.cards[0]?.difficulty || "intermediate",
          relatedNodeIds: [],
          sourceType: "flashcards",
          createdAt: now,
          updatedAt: now,
        };
        updatedNodes.push(node);
        hasChanges = true;
      }
    }

    // Ingest Quizzes/Assessments
    for (const qz of quizzes) {
      const quizId = `kn-qz-${qz.id}`;
      const alreadyIngested = updatedNodes.some((n) => n.id === quizId);
      if (!alreadyIngested && qz.documentId) {
        const title = qz.title || "Study Quiz";
        const questionSample = qz.questions[0]?.question || "";
        const summaryText = `${qz.questions.length} assessment questions. Sample question: "${
          questionSample.length > 100 ? questionSample.substring(0, 100) + "..." : questionSample
        }"`;

        const keywords = extractKeywordsFromText(title + " " + qz.title);
        const tags = ["QUIZ", qz.difficulty?.toUpperCase() || "MIXED", qz.assessmentMode?.toUpperCase() || "PRACTICE"].filter(Boolean);

        const now = new Date().toISOString();
        const node: KnowledgeNode = {
          id: quizId,
          documentId: qz.documentId,
          sectionId: null,
          title,
          summary: summaryText,
          keywords,
          tags,
          difficulty: qz.difficulty || "mixed",
          relatedNodeIds: [],
          sourceType: "quiz",
          createdAt: now,
          updatedAt: now,
        };
        updatedNodes.push(node);
        hasChanges = true;
      }
    }

    if (hasChanges) {
      // Build semantic and structural relations/edges (Knowledge Graph)
      for (const node of updatedNodes) {
        if (node.relatedNodeIds.length === 0) {
          const related = updatedNodes
            .filter(
              (other) =>
                other.id !== node.id &&
                (other.documentId === node.documentId ||
                  other.keywords.some((kw) => node.keywords.includes(kw)))
            )
            .map((other) => other.id)
            .slice(0, 5);
          node.relatedNodeIds = related;
        }
      }
      setKnowledgeNodes(updatedNodes);
    }
  }, [documents, summaries, flashcardDecks, quizzes, knowledgeNodes]);

  // Actions
  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "en" ? "ar" : "en"));
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  };

  const recordActivity = (type: ActivityItem["type"], title: string) => {
    const newActivity: ActivityItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      type,
      title,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [newActivity, ...prev].slice(0, 50));
  };

  const deleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((act) => act.id !== id));
  };

  const clearAllActivities = () => {
    setActivities([]);
  };

  const addDocument = (name: string, size: string, content?: string, fileType?: string) => {
    const ext = name.split(".").pop()?.toLowerCase() || "";
    const newDoc: DocumentItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      name,
      size,
      uploadedAt: new Date().toISOString(),
      content,
      fileType: ext.toUpperCase(),
      processingStatus: "queued" as const,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    recordActivity("upload", name);
    return newDoc;
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const renameDocument = (id: string, newName: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, name: newName } : d))
    );
  };

  const toggleFavoriteDocument = (id: string) => {
    setDocuments((prev) => {
      const updated = prev.map((d) => (d.id === id ? { ...d, favorite: !d.favorite } : d));
      const target = updated.find((d) => d.id === id);
      if (target) {
        if (target.favorite) {
          analyticsStore.addToSet("favorites", id);
        } else {
          analyticsStore.removeFromSet("favorites", id);
        }
      }
      return updated;
    });
  };

  const createChatSession = (title: string): ChatSession => {
    const now = new Date().toISOString();
    const newSession: ChatSession = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      title: title || `Study Session ${chatSessions.length + 1}`,
      messages: [],
      createdAt: now,
      updatedAt: now,
      pinned: false,
      archived: false,
      attachedDocIds: [],
      pinnedDocIds: [],
      activeDocId: null,
    };
    setChatSessions((prev) => [newSession, ...prev]);
    setActiveChatSessionId(newSession.id);
    recordActivity("chat", newSession.title);
    
    // Auto track teaching session start and streak
    analyticsStore.incrementMetric("teachingSessions");
    analyticsStore.updateStreak();
    
    return newSession;
  };

  const addChatMessage = (
    sessionId: string,
    role: "user" | "assistant",
    content: string,
    attachments?: Message["attachments"]
  ): string => {
    const now = new Date().toISOString();
    const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const newMessage: Message = {
          id,
          role,
          content,
          timestamp: now,
          attachments: attachments || [],
          status: "sent"
        };
        // Auto-generate title on first message if needed
        let finalTitle = s.title;
        if (role === "user" && s.messages.length === 0) {
          const rawContent = content.trim().replace(/\s+/g, " ");
          finalTitle = rawContent.substring(0, 40);
          if (rawContent.length > 40) finalTitle += "...";
        }
        return {
          ...s,
          title: finalTitle,
          updatedAt: now,
          messages: [...s.messages, newMessage],
        };
      })
    );
    return id;
  };

  const editChatMessage = (sessionId: string, messageId: string, newContent: string) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          updatedAt: now,
          messages: s.messages.map((m) =>
            m.id === messageId ? { ...m, content: newContent } : m
          ),
        };
      })
    );
  };

  const deleteChatMessage = (sessionId: string, messageId: string) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          updatedAt: now,
          messages: s.messages.filter((m) => m.id !== messageId),
        };
      })
    );
  };

  const deleteChatSession = (id: string) => {
    setChatSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeChatSessionId === id) {
      setActiveChatSessionId(null);
    }
  };

  const renameChatSession = (id: string, newTitle: string) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle, updatedAt: now } : s))
    );
  };

  const pinChatSession = (id: string) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned, updatedAt: now } : s))
    );
  };

  const archiveChatSession = (id: string) => {
    const now = new Date().toISOString();
    setChatSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, archived: !s.archived, updatedAt: now } : s))
    );
  };

  const duplicateChatSession = (id: string) => {
    const now = new Date().toISOString();
    const source = chatSessions.find((s) => s.id === id);
    if (!source) return;
    const duplicated: ChatSession = {
      ...source,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      title: `${source.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
      pinned: false,
      archived: false,
      messages: source.messages.map((m) => ({
        ...m,
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        timestamp: now,
      })),
    };
    setChatSessions((prev) => [duplicated, ...prev]);
    setActiveChatSessionId(duplicated.id);
  };

  const saveSummary = (
    title: string,
    sourceText: string,
    summaryText: string,
    length: "short" | "medium" | "detailed" | "long",
    summaryType: string = "Detailed Study Notes",
    language: string = "en",
    documentId?: string,
    promptVersion: string = "v1.0"
  ) => {
    const now = new Date().toISOString();
    const newItem: SummaryItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      documentId,
      title,
      sourceText,
      summaryText,
      summaryType,
      language,
      length,
      promptVersion,
      createdAt: now,
      updatedAt: now,
    };
    setSummaries((prev) => [newItem, ...prev]);
    recordActivity("summary", title);
    return newItem;
  };

  const deleteSummary = (id: string) => {
    setSummaries((prev) => prev.filter((s) => s.id !== id));
  };

  const saveExplanation = (
    title: string,
    targetSection: string,
    generatedText: string,
    difficulty: "beginner" | "intermediate" | "advanced",
    explanationMode: string,
    language: string,
    documentId?: string,
    conversationId?: string,
    promptVersion: string = "v1.0"
  ) => {
    const now = new Date().toISOString();
    const newItem: ExplanationItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      title,
      targetSection,
      generatedText,
      difficulty,
      explanationMode,
      language,
      documentId,
      conversationId,
      promptVersion,
      createdAt: now,
    };
    setExplanations((prev) => [newItem, ...prev]);
    recordActivity("chat", `Explained: ${title}`);
    return newItem;
  };

  const deleteExplanation = (id: string) => {
    setExplanations((prev) => prev.filter((e) => e.id !== id));
  };

  const saveQuiz = (
    title: string,
    sourceText: string,
    questions: any[],
    documentId?: string,
    assessmentType?: string,
    assessmentMode?: string,
    difficulty?: string,
    extraFields?: Partial<QuizItem>
  ) => {
    const newItem: QuizItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      title,
      sourceText,
      questions,
      documentId,
      assessmentType,
      assessmentMode: assessmentMode as any,
      difficulty: difficulty as any,
      createdAt: new Date().toISOString(),
      ...extraFields,
    };
    setQuizzes((prev) => [newItem, ...prev]);
    recordActivity("quiz", `Created Assessment: ${title}`);
    return newItem;
  };

  const updateQuizScore = (
    id: string,
    correct: number,
    total: number,
    extraScoreFields?: Partial<NonNullable<QuizItem["score"]>> & {
      timeSpent?: number;
      weakTopics?: string[];
      strongTopics?: string[];
      studyRecommendations?: string[];
      suggestedNextAction?: string;
    }
  ) => {
    setQuizzes((prev) => {
      const updated = prev.map((q) => {
        if (q.id === id) {
          const { timeSpent, weakTopics, strongTopics, studyRecommendations, suggestedNextAction, ...scoreFields } = extraScoreFields || {};
          return {
            ...q,
            score: {
              correct,
              total,
              skipped: scoreFields.skipped || 0,
              wrong: scoreFields.wrong || 0,
              percentage: scoreFields.percentage || Math.round((correct / (total || 1)) * 100),
              grade: scoreFields.grade || (correct / (total || 1) >= 0.9 ? "A" : correct / (total || 1) >= 0.8 ? "B" : correct / (total || 1) >= 0.7 ? "C" : correct / (total || 1) >= 0.6 ? "D" : "F"),
              estimatedMastery: scoreFields.estimatedMastery || `${Math.round((correct / (total || 1)) * 100)}% Mastery`,
            },
            timeSpent: timeSpent !== undefined ? timeSpent : q.timeSpent,
            weakTopics: weakTopics || q.weakTopics,
            strongTopics: strongTopics || q.strongTopics,
            studyRecommendations: studyRecommendations || q.studyRecommendations,
            suggestedNextAction: suggestedNextAction || q.suggestedNextAction,
          };
        }
        return q;
      });
      const quiz = updated.find((q) => q.id === id);
      if (quiz) {
        recordActivity("quiz", `Completed Assessment: ${quiz.title} (${correct}/${total})`);
        analyticsStore.addQuizAttempt(id, correct, total);
      }
      return updated;
    });
  };

  const deleteQuiz = (id: string) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
  };

  const saveFlashcardDeck = (
    title: string,
    sourceText: string,
    cards: any[],
    documentId?: string,
    extraFields?: Partial<FlashcardDeck>
  ) => {
    const deckId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();

    const formattedCards: Flashcard[] = cards.map((c, idx) => {
      const cardId = c.id || (crypto.randomUUID ? crypto.randomUUID() : `${deckId}-${idx}-${Math.random().toString(36).substring(2, 5)}`);
      return {
        id: cardId,
        deckId,
        documentId,
        front: c.front || c.question || "",
        back: c.back || c.answer || "",
        question: c.question || c.front || "",
        answer: c.answer || c.back || "",
        explanation: c.explanation || "",
        difficulty: c.difficulty || "intermediate",
        tags: c.tags || [],
        sectionReference: c.sectionReference || "",
        createdAt: c.createdAt || now,
        updatedAt: c.updatedAt || now,
        reviewCount: c.reviewCount || 0,
        easeFactor: c.easeFactor || 2.5,
        interval: c.interval || 0,
        nextReviewDate: c.nextReviewDate || now,
        lastReviewDate: c.lastReviewDate,
      };
    });

    const newItem: FlashcardDeck = {
      id: deckId,
      documentId,
      title,
      sourceText,
      cards: formattedCards,
      cardCount: formattedCards.length,
      progress: 0,
      averageMastery: 0,
      createdAt: now,
      ...extraFields,
    };
    setFlashcardDecks((prev) => [newItem, ...prev]);
    recordActivity("flashcard", `Created Flashcard Deck: ${title}`);
    return newItem;
  };

  const deleteFlashcardDeck = (id: string) => {
    setFlashcardDecks((prev) => prev.filter((d) => d.id !== id));
  };

  const updateFlashcardRepetition = (
    deckId: string,
    cardId: string,
    rating: "again" | "hard" | "good" | "easy"
  ) => {
    setFlashcardDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;

        const now = new Date();
        const updatedCards = deck.cards.map((card) => {
          if (card.id !== cardId) return card;

          let reviewCount = card.reviewCount;
          let easeFactor = card.easeFactor;
          let interval = card.interval;

          if (rating === "again") {
            reviewCount = 0;
            interval = 1; // 1 day
            easeFactor = Math.max(1.3, easeFactor - 0.2);
          } else if (rating === "hard") {
            reviewCount += 1;
            interval = interval === 0 ? 1 : Math.ceil(interval * 1.2);
            easeFactor = Math.max(1.3, easeFactor - 0.15);
          } else if (rating === "good") {
            if (reviewCount === 0) {
              interval = 1;
            } else if (reviewCount === 1) {
              interval = 6;
            } else {
              interval = Math.ceil(interval * easeFactor);
            }
            reviewCount += 1;
          } else if (rating === "easy") {
            if (reviewCount === 0) {
              interval = 4;
            } else if (reviewCount === 1) {
              interval = 10;
            } else {
              interval = Math.ceil(interval * easeFactor * 1.3);
            }
            reviewCount += 1;
            easeFactor = easeFactor + 0.15;
          }

          const nextReview = new Date();
          nextReview.setDate(now.getDate() + interval);

          return {
            ...card,
            reviewCount,
            easeFactor,
            interval,
            lastReviewDate: now.toISOString(),
            nextReviewDate: nextReview.toISOString(),
            updatedAt: now.toISOString(),
          };
        });

        // Calculate progress (percentage of cards reviewed at least once)
        const reviewedCount = updatedCards.filter((c) => c.reviewCount > 0).length;
        const progress = Math.round((reviewedCount / (updatedCards.length || 1)) * 100);

        // Calculate average mastery (usingSM-2 stats)
        const totalMastery = updatedCards.reduce((acc, c) => {
          if (c.reviewCount === 0) return acc;
          const cardMastery = Math.min(100, Math.round(20 + c.easeFactor * 15 + c.interval * 4));
          return acc + cardMastery;
        }, 0);
        const averageMastery = Math.round(totalMastery / (updatedCards.length || 1));

        return {
          ...deck,
          cards: updatedCards,
          cardCount: updatedCards.length,
          progress,
          averageMastery,
          lastReviewDate: now.toISOString(),
          updatedAt: now.toISOString(),
        };
      })
    );
    recordActivity("flashcard", `Reviewed card in deck: ${deckId}`);
    
    // Auto track flashcard review and mastery
    analyticsStore.incrementMetric("flashcardsReviewed");
    if (rating === "easy" || rating === "good") {
      analyticsStore.addToSet("cardsMastered", cardId);
    }
  };

  const saveStudyPlan = (
    topic: string,
    timeline: string,
    hoursPerDay: string,
    schedule: any[],
    tips: string[],
    extraFields?: Partial<StudyPlan>
  ) => {
    const newItem: StudyPlan = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      topic,
      timeline,
      hoursPerDay,
      schedule,
      tips,
      createdAt: new Date().toISOString(),
      ...extraFields,
    };
    setStudyPlans((prev) => [newItem, ...prev]);
    recordActivity("studyplan", `Created study plan: ${topic}`);
    return newItem;
  };

  const updateStudyPlan = (id: string, updatedFields: Partial<StudyPlan>) => {
    setStudyPlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== id) return plan;
        const updated = {
          ...plan,
          ...updatedFields,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      })
    );
  };

  const toggleTaskCompletion = (planId: string, taskId: string) => {
    setStudyPlans((prev) => {
      const updatedPlans = prev.map((plan) => {
        if (plan.id !== planId) return plan;
        
        let taskStateChangedToCompleted = false;
        const updatedTasks = (plan.tasks || []).map((task) => {
          if (task.id !== taskId) return task;
          if (!task.completed) {
            taskStateChangedToCompleted = true;
          }
          return { ...task, completed: !task.completed };
        });

        const completedTasks = updatedTasks.filter((t) => t.completed).length;
        const totalTasks = updatedTasks.length;
        const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        if (taskStateChangedToCompleted) {
          analyticsStore.updateStreak();
        }

        const updatedPlanNode = {
          ...plan,
          tasks: updatedTasks,
          progress: completionPercentage,
          completionPercentage,
          updatedAt: new Date().toISOString(),
        };

        if (completionPercentage === 100) {
          analyticsStore.addToSet("studyPlansCompleted", planId);
        }

        return updatedPlanNode;
      });

      return updatedPlans;
    });
    recordActivity("studyplan", `Toggled task completion in plan: ${planId}`);
  };

  const deleteStudyPlan = (id: string) => {
    setStudyPlans((prev) => prev.filter((p) => p.id !== id));
  };

  const attachDocToSession = (sessionId: string, docId: string) => {
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const attached = s.attachedDocIds || [];
        if (attached.includes(docId)) return s;
        return {
          ...s,
          attachedDocIds: [...attached, docId],
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const detachDocFromSession = (sessionId: string, docId: string) => {
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const attached = s.attachedDocIds || [];
        const pinned = s.pinnedDocIds || [];
        return {
          ...s,
          attachedDocIds: attached.filter((id) => id !== docId),
          pinnedDocIds: pinned.filter((id) => id !== docId),
          activeDocId: s.activeDocId === docId ? null : s.activeDocId,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const pinDocInSession = (sessionId: string, docId: string, isPinned: boolean) => {
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const pinned = s.pinnedDocIds || [];
        const isAlreadyPinned = pinned.includes(docId);
        let newPinned = pinned;
        if (isPinned && !isAlreadyPinned) {
          newPinned = [...pinned, docId];
        } else if (!isPinned && isAlreadyPinned) {
          newPinned = pinned.filter((id) => id !== docId);
        }
        return {
          ...s,
          pinnedDocIds: newPinned,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const setActiveDocInSession = (sessionId: string, docId: string | null) => {
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          activeDocId: docId,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const reorderDocsInSession = (sessionId: string, docIds: string[]) => {
    setChatSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          attachedDocIds: docIds,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  // CENTRALIZED KNOWLEDGE STORE IMPLEMENTATION
  const addNode = (node: Omit<KnowledgeNode, "createdAt" | "updatedAt"> | KnowledgeNode) => {
    const now = new Date().toISOString();
    if (node.sectionId) {
      const existing = knowledgeNodes.find((n) => n.sectionId === node.sectionId);
      if (existing) return existing;
    }
    const existingById = knowledgeNodes.find((n) => n.id === node.id);
    if (existingById) return existingById;

    const newNode: KnowledgeNode = {
      ...node,
      createdAt: (node as any).createdAt || now,
      updatedAt: (node as any).updatedAt || now,
    };
    setKnowledgeNodes((prev) => [...prev, newNode]);
    return newNode;
  };

  const updateNode = (id: string, updates: Partial<KnowledgeNode>) => {
    const now = new Date().toISOString();
    setKnowledgeNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: now } : n))
    );
  };

  const removeNode = (id: string) => {
    setKnowledgeNodes((prev) => prev.filter((n) => n.id !== id));
  };

  // Performance-optimized Memoized lookup Map indexes
  const nodesMap = useMemo(() => {
    const map = new Map<string, KnowledgeNode>();
    for (const n of knowledgeNodes) {
      map.set(n.id, n);
    }
    return map;
  }, [knowledgeNodes]);

  const docNodesMap = useMemo(() => {
    const map = new Map<string, KnowledgeNode[]>();
    for (const n of knowledgeNodes) {
      const list = map.get(n.documentId) || [];
      list.push(n);
      map.set(n.documentId, list);
    }
    return map;
  }, [knowledgeNodes]);

  const secNodesMap = useMemo(() => {
    const map = new Map<string, KnowledgeNode[]>();
    for (const n of knowledgeNodes) {
      if (n.sectionId) {
        const list = map.get(n.sectionId) || [];
        list.push(n);
        map.set(n.sectionId, list);
      }
    }
    return map;
  }, [knowledgeNodes]);

  const getNode = (id: string) => {
    return nodesMap.get(id) || null;
  };

  const getAllNodes = () => {
    return knowledgeNodes;
  };

  const getNodesByDocument = (documentId: string) => {
    return docNodesMap.get(documentId) || [];
  };

  const getNodesBySection = (sectionId: string) => {
    return secNodesMap.get(sectionId) || [];
  };

  const trackDocumentOpen = (id: string) => {
    analyticsStore.addToSet("documentsOpened", id);
  };

  const trackSummaryOpen = (id: string) => {
    analyticsStore.addToSet("summariesRead", id);
  };

  const trackNodeVisit = (id: string) => {
    analyticsStore.addToSet("knowledgeNodesVisited", id);
  };

  return {
    // State values
    language,
    theme,
    activeView,
    chatSessions,
    activeChatSessionId,
    summaries,
    quizzes,
    flashcardDecks,
    studyPlans,
    documents,
    activities,
    explanations,
    knowledgeNodes,

    // Base Setters
    setActiveView,
    setActiveChatSessionId,

    // UI Toggles
    toggleLanguage,
    toggleTheme,

    // Action Methods
    createChatSession,
    addChatMessage,
    editChatMessage,
    deleteChatMessage,
    deleteChatSession,
    renameChatSession,
    pinChatSession,
    archiveChatSession,
    duplicateChatSession,
    saveSummary,
    deleteSummary,
    saveExplanation,
    deleteExplanation,
    saveQuiz,
    updateQuizScore,
    deleteQuiz,
    saveFlashcardDeck,
    deleteFlashcardDeck,
    updateFlashcardRepetition,
    saveStudyPlan,
    updateStudyPlan,
    toggleTaskCompletion,
    deleteStudyPlan,
    addDocument,
    deleteDocument,
    renameDocument,
    toggleFavoriteDocument,
    recordActivity,
    deleteActivity,
    clearAllActivities,
    attachDocToSession,
    detachDocFromSession,
    pinDocInSession,
    setActiveDocInSession,
    reorderDocsInSession,
    addNode,
    updateNode,
    removeNode,
    getNode,
    getAllNodes,
    getNodesByDocument,
    getNodesBySection,
    trackDocumentOpen,
    trackSummaryOpen,
    trackNodeVisit,
  };
}
export type StudyStore = ReturnType<typeof useStudyStore>;
