import { useEffect } from "react";

const VISITED_KEY = "visited";

export function useRememberVisited(uri: string) {
  useEffect(() => {
    const raw = localStorage.getItem(VISITED_KEY);
    const visited = raw ? JSON.parse(raw) : {};
    visited[uri] = new Date().getTime();
    localStorage.setItem(VISITED_KEY, JSON.stringify(visited));
  }, [uri]);
}

export function useVisited() {
  const raw = localStorage.getItem(VISITED_KEY);
  const parsed: Record<string, number> = raw ? JSON.parse(raw) : {};
  return Object.fromEntries(Object.entries(parsed).map(([key, value]) => [key, new Date(value)]));
}
