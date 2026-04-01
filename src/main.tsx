import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const AUTH_STORAGE_KEY_PATTERN = /^sb-[a-z0-9]+-auth-token$/i;

const hasTokenPair = (value: unknown): boolean => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  if (
    typeof record.access_token === "string" &&
    record.access_token.length > 20 &&
    typeof record.refresh_token === "string" &&
    record.refresh_token.length > 20
  ) {
    return true;
  }

  if (record.currentSession && hasTokenPair(record.currentSession)) {
    return true;
  }

  if (record.session && hasTokenPair(record.session)) {
    return true;
  }

  return false;
};

const clearCorruptedAuthStorage = () => {
  if (typeof window === "undefined") {
    return;
  }

  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index);
    if (!key || !AUTH_STORAGE_KEY_PATTERN.test(key)) {
      continue;
    }

    const rawValue = window.localStorage.getItem(key);
    if (!rawValue) {
      window.localStorage.removeItem(key);
      continue;
    }

    try {
      const parsedValue = JSON.parse(rawValue);
      if (!hasTokenPair(parsedValue)) {
        window.localStorage.removeItem(key);
      }
    } catch {
      window.localStorage.removeItem(key);
    }
  }
};

const root = createRoot(document.getElementById("root")!);

const bootstrap = async () => {
  clearCorruptedAuthStorage();

  const { default: App } = await import("./App.tsx");

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

bootstrap();
