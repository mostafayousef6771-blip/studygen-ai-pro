import React from "react";
import { ThemeProvider, useTheme } from "./providers/ThemeProvider";
import { LanguageProvider, useLanguage } from "./providers/LanguageProvider";
import { RouterProvider, useRouter } from "./providers/RouterProvider";
import { ToastProvider, useToast } from "./providers/ToastProvider";
import { ModalProvider, useModal } from "./providers/ModalProvider";
import { AuthProvider, useAuth } from "./providers/AuthProvider";
import { SessionProvider } from "./providers/SessionProvider";
import { Container, PageWrapper } from "./components/foundation/LayoutElements";
import { Sparkles } from "lucide-react";
import { useResponsive } from "./hooks/useMediaQuery";
import { useAriaAnnouncer } from "./hooks/useAccessibility";
import { GlobalNavigation } from "./components/navigation/GlobalNavigation";
import { PremiumHero } from "./components/hero/PremiumHero";
import { InteractiveFeatures } from "./components/features/InteractiveFeatures";
import { LearningJourney } from "./components/features/LearningJourney";
import { InteractiveFaq } from "./components/features/InteractiveFaq";
import { PremiumFooter } from "./components/navigation/PremiumFooter";

// Import custom study store hook and workspace components
import { useStudyStore } from "./hooks/useStudyStore";
import { analyticsStore } from "./services/analyticsStore";
import { DashboardLayout } from "./components/DashboardLayout";
import { DashboardView } from "./components/DashboardView";
import { ChatView } from "./components/ChatView";
import { SummariesView } from "./components/SummariesView";
import { QuizzesView } from "./components/QuizzesView";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { FlashcardsView } from "./components/FlashcardsView";
import { StudyPlansView } from "./components/StudyPlansView";
import { DocumentsView } from "./components/DocumentsView";
import { ArchivedChatsView } from "./components/ArchivedChatsView";
import { AiExplainView } from "./components/AiExplainView";
import { KnowledgeBaseView } from "./components/KnowledgeBaseView";
import { AnalyticsView } from "./components/AnalyticsView";
import { SettingsView } from "./components/SettingsView";
import { FavoritesView } from "./components/FavoritesView";
import { HistoryView } from "./components/HistoryView";
import { View } from "./types";

import { Button } from "./components/foundation/UiComponents";

function AppContent() {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const { currentPath, navigateTo } = useRouter();
  const { showToast } = useToast();
  const { openModal } = useModal();
  const { breakpoint, isMobile } = useResponsive();
  const announce = useAriaAnnouncer();
  const { state, signInDeveloperPreview } = useAuth();

  // Passive Study Time Tracking Loop
  React.useEffect(() => {
    const INTERVAL_SECONDS = 5;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        analyticsStore.addStudyTime(INTERVAL_SECONDS);
      }
    }, INTERVAL_SECONDS * 1000);

    return () => clearInterval(interval);
  }, []);

  // Load the domain state from our central useStudyStore hook
  const {
    chatSessions,
    activeChatSessionId,
    summaries,
    quizzes,
    flashcardDecks,
    studyPlans,
    documents,
    activities,
    deleteActivity,
    clearAllActivities,
    setActiveChatSessionId,
    createChatSession,
    addChatMessage,
    deleteChatSession,
    renameChatSession,
    pinChatSession,
    archiveChatSession,
    duplicateChatSession,
    editChatMessage,
    deleteChatMessage,
    saveSummary,
    deleteSummary,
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
    attachDocToSession,
    detachDocFromSession,
    pinDocInSession,
    setActiveDocInSession,
    reorderDocsInSession,
    explanations,
    saveExplanation,
    deleteExplanation,
    knowledgeNodes,
  } = useStudyStore();

  const demoLoading = false;
  const demoError = false;

  const renderActiveView = () => {
    switch (currentPath) {
      case "dashboard":
        return (
          <DashboardView
            setActiveView={(view) => navigateTo(view as any)}
            language={language}
            t={t}
            chatSessions={chatSessions}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            studyPlans={studyPlans}
            documents={documents}
            activities={activities}
            explanations={explanations}
            deleteExplanation={deleteExplanation}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
            deleteSummary={deleteSummary}
            deleteQuiz={deleteQuiz}
            deleteFlashcardDeck={deleteFlashcardDeck}
            deleteStudyPlan={deleteStudyPlan}
            deleteChatSession={deleteChatSession}
            setActiveChatSessionId={setActiveChatSessionId}
          />
        );
      case "chat":
        return (
          <ChatView
            chatSessions={chatSessions}
            activeChatSessionId={activeChatSessionId}
            setActiveChatSessionId={setActiveChatSessionId}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            editChatMessage={editChatMessage}
            deleteChatMessage={deleteChatMessage}
            deleteChatSession={deleteChatSession}
            renameChatSession={renameChatSession}
            pinChatSession={pinChatSession}
            archiveChatSession={archiveChatSession}
            duplicateChatSession={duplicateChatSession}
            language={language}
            t={t}
            documents={documents}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
            attachDocToSession={attachDocToSession}
            detachDocFromSession={detachDocFromSession}
            pinDocInSession={pinDocInSession}
            setActiveDocInSession={setActiveDocInSession}
            reorderDocsInSession={reorderDocsInSession}
          />
        );
      case "summaries":
        return (
          <SummariesView
            summaries={summaries}
            saveSummary={saveSummary}
            deleteSummary={deleteSummary}
            language={language}
            t={t}
            documents={documents}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            navigateTo={navigateTo}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
          />
        );
      case "quizzes":
        return (
          <ErrorBoundary>
            <QuizzesView
              quizzes={quizzes}
              saveQuiz={saveQuiz}
              updateQuizScore={updateQuizScore}
              deleteQuiz={deleteQuiz}
              language={language}
              t={t}
              documents={documents}
              createChatSession={createChatSession}
              addChatMessage={addChatMessage}
              navigateTo={navigateTo}
              addDocument={addDocument}
              deleteDocument={deleteDocument}
            />
          </ErrorBoundary>
        );
      case "flashcards":
        return (
          <FlashcardsView
            flashcardDecks={flashcardDecks}
            saveFlashcardDeck={saveFlashcardDeck}
            deleteFlashcardDeck={deleteFlashcardDeck}
            updateFlashcardRepetition={updateFlashcardRepetition}
            language={language}
            t={t}
            documents={documents}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            navigateTo={navigateTo}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
          />
        );
      case "study-planner":
      case "study-plans":
        return (
          <StudyPlansView
            studyPlans={studyPlans}
            saveStudyPlan={saveStudyPlan}
            updateStudyPlan={updateStudyPlan}
            toggleTaskCompletion={toggleTaskCompletion}
            deleteStudyPlan={deleteStudyPlan}
            language={language}
            t={t}
            documents={documents}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            navigateTo={navigateTo}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
          />
        );
      case "documents":
        return (
          <DocumentsView
            documents={documents}
            deleteDocument={deleteDocument}
            renameDocument={renameDocument}
            toggleFavoriteDocument={toggleFavoriteDocument}
            language={language}
            t={t}
            setActiveView={navigateTo}
            summaries={summaries}
          />
        );
      case "archived-chats":
        return (
          <ArchivedChatsView
            chatSessions={chatSessions}
            archiveChatSession={archiveChatSession}
            deleteChatSession={deleteChatSession}
            setActiveChatSessionId={setActiveChatSessionId}
            language={language}
            t={t}
          />
        );
      case "ai-explain":
        return (
          <AiExplainView
            explanations={explanations}
            saveExplanation={saveExplanation}
            deleteExplanation={deleteExplanation}
            language={language}
            t={t}
            documents={documents}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            navigateTo={navigateTo}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
          />
        );
      case "knowledge-base":
        return (
          <KnowledgeBaseView
            knowledgeNodes={knowledgeNodes}
            documents={documents}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            language={language}
            t={t}
            navigateTo={navigateTo}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            addDocument={addDocument}
            deleteDocument={deleteDocument}
          />
        );
      case "analytics":
        return (
          <AnalyticsView
            documents={documents}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            studyPlans={studyPlans}
            explanations={explanations}
            chatSessions={chatSessions}
            knowledgeNodes={knowledgeNodes}
            language={language}
            t={t}
          />
        );
      case "history":
        return (
          <HistoryView
            activities={activities}
            language={language}
            navigateTo={navigateTo}
            deleteActivity={deleteActivity}
            clearAllActivities={clearAllActivities}
          />
        );
      case "favorites":
        return (
          <FavoritesView
            documents={documents}
            chatSessions={chatSessions}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            toggleFavoriteDocument={toggleFavoriteDocument}
            setActiveChatSessionId={setActiveChatSessionId}
            language={language}
            navigateTo={navigateTo}
          />
        );
      case "settings":
        return (
          <SettingsView
            language={language}
            theme={theme}
            onToggleLanguage={toggleLanguage}
            onToggleTheme={toggleTheme}
            navigateTo={navigateTo}
          />
        );
      default:
        return (
          <div className="text-center py-12">
            <h3 className="text-lg font-bold">Page Not Found</h3>
            <p className="text-slate-500 mt-2">The requested view does not exist.</p>
            <Button variant="primary" size="sm" onClick={() => navigateTo("dashboard")} className="mt-4">
              Go to Dashboard
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 antialiased selection:bg-indigo-500/30 font-sans">
      <div className="flex flex-col min-h-screen">
        
        {/* Premium Global Navigation System */}
        {currentPath === "home" && (
          <GlobalNavigation 
            currentActiveTab={currentPath}
            onTabChange={(tabId) => {
              if (tabId === "home") {
                navigateTo("home");
              } else if (tabId === "features" || tabId === "how-it-works" || tabId === "faq" || tabId === "contact") {
                if (currentPath !== "home") {
                  navigateTo("home");
                  setTimeout(() => {
                    document.getElementById(tabId)?.scrollIntoView({ behavior: "smooth" });
                  }, 100);
                } else {
                  document.getElementById(tabId)?.scrollIntoView({ behavior: "smooth" });
                }
              } else {
                navigateTo(tabId as any);
              }
            }}
            onSignInClick={() => {
              navigateTo("dashboard");
            }}
            onGetStartedClick={() => {
              navigateTo("dashboard");
            }}
          />
        )}

        {currentPath === "home" ? (
          <>
            <PremiumHero 
              onGetStarted={() => {
                navigateTo("dashboard");
              }}
            />
            <InteractiveFeatures />
            <LearningJourney />
            <InteractiveFaq />
            {/* Landing Page Premium Footer */}
            <PremiumFooter />
          </>
        ) : (
          <DashboardLayout
            chatSessions={chatSessions}
            activeChatSessionId={activeChatSessionId}
            setActiveChatSessionId={setActiveChatSessionId}
            createChatSession={createChatSession}
            addChatMessage={addChatMessage}
            deleteChatSession={deleteChatSession}
            renameChatSession={renameChatSession}
            pinChatSession={pinChatSession}
            archiveChatSession={archiveChatSession}
            duplicateChatSession={duplicateChatSession}
            summaries={summaries}
            quizzes={quizzes}
            flashcardDecks={flashcardDecks}
            studyPlans={studyPlans}
            documents={documents}
            explanations={explanations}
            knowledgeNodes={knowledgeNodes}
            saveSummary={saveSummary}
            deleteSummary={deleteSummary}
            saveExplanation={saveExplanation}
            deleteExplanation={deleteExplanation}
            saveQuiz={saveQuiz}
            updateQuizScore={updateQuizScore}
            deleteQuiz={deleteQuiz}
            saveFlashcardDeck={saveFlashcardDeck}
            deleteFlashcardDeck={deleteFlashcardDeck}
            saveStudyPlan={saveStudyPlan}
            deleteStudyPlan={deleteStudyPlan}
            toggleFavoriteDocument={toggleFavoriteDocument}
            deleteDocument={deleteDocument}
            renameDocument={renameDocument}
          >
            <PageWrapper isLoading={demoLoading} isError={demoError} onRetry={() => {}}>
              {renderActiveView()}
            </PageWrapper>
          </DashboardLayout>
        )}

        {/* Subtle Developer Preview Widget for Dev Environments */}
        {((import.meta as any).env?.DEV) && (
          <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 pointer-events-auto">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider font-mono shadow-sm backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Development Mode
            </div>
            {state !== "authenticated" && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    if (signInDeveloperPreview) {
                      await signInDeveloperPreview();
                      navigateTo("dashboard");
                      showToast("Developer Preview Activated: Bypassed normal auth.", "success");
                    }
                  } catch (err: any) {
                    showToast(err?.message || "Failed to activate Developer Preview.", "error");
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs shadow-lg transition-all duration-200 cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                <span>Developer Preview</span>
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <RouterProvider>
          <ToastProvider>
            <AuthProvider>
              <SessionProvider>
                <ModalProvider>
                  <AppContent />
                </ModalProvider>
              </SessionProvider>
            </AuthProvider>
          </ToastProvider>
        </RouterProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
