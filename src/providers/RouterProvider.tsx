import React, { createContext, useContext, useState, useEffect } from "react";

export type RoutePath = 
  | "home"
  | "dashboard"
  | "chat"
  | "summaries"
  | "quizzes"
  | "flashcards"
  | "study-plans"
  | "knowledge-base"
  | "study-planner"
  | "analytics"
  | "settings"
  | "history"
  | "documents"
  | "favorites"
  | "archived-chats"
  | "ai-explain";

interface RouterContextType {
  currentPath: RoutePath;
  navigateTo: (path: RoutePath) => void;
  goBack: () => void;
  history: RoutePath[];
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => {
    // Sync with location hash if present
    const hash = window.location.hash.replace("#/", "") as RoutePath;
    const validPaths: RoutePath[] = [
      "home",
      "dashboard",
      "chat",
      "summaries",
      "quizzes",
      "flashcards",
      "study-plans",
      "knowledge-base",
      "study-planner",
      "analytics",
      "settings",
      "history",
      "documents",
      "favorites",
      "archived-chats",
      "ai-explain",
    ];
    return validPaths.includes(hash) ? hash : "home";
  });

  const [history, setHistory] = useState<RoutePath[]>(["home"]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#/", "") as RoutePath;
      const validPaths: RoutePath[] = [
        "home",
        "dashboard",
        "chat",
        "summaries",
        "quizzes",
        "flashcards",
        "study-plans",
        "knowledge-base",
        "study-planner",
        "analytics",
        "settings",
        "history",
        "documents",
        "favorites",
        "archived-chats",
        "ai-explain",
      ];
      if (validPaths.includes(hash)) {
        setCurrentPath(hash);
      } else {
        // Redirect home or invalid paths to home
        setCurrentPath("home");
        window.location.hash = "#/home";
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTo = (path: RoutePath) => {
    setHistory((prev) => [...prev, currentPath]);
    setCurrentPath(path);
    window.location.hash = `#/${path}`;
  };

  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((prevList) => prevList.slice(0, -1));
      setCurrentPath(prev);
      window.location.hash = `#/${prev}`;
    } else {
      navigateTo("dashboard");
    }
  };

  return (
    <RouterContext.Provider value={{ currentPath, navigateTo, goBack, history }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useRouter must be used within a RouterProvider");
  }
  return context;
}
