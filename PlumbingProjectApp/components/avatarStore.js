import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

const STORAGE_KEY = "bibliomaniacs.profileAvatar";
const validIds = new Set(["fox", "cat", "bear", "rabbit", "owl", "panda", "frog", "dog"]);
const listeners = new Set();
let memoryAvatar = null;

function getAvatar() {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return validIds.has(value) ? value : null;
    } catch {
      // Storage can be unavailable in private or restricted browser contexts.
    }
  }
  return memoryAvatar;
}

function subscribe(listener) {
  listeners.add(listener);
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

export function setProfileAvatar(id) {
  memoryAvatar = validIds.has(id) ? id : null;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      if (memoryAvatar) window.localStorage.setItem(STORAGE_KEY, memoryAvatar);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Keep the in-memory choice when browser storage is unavailable.
    }
  }
  listeners.forEach((listener) => listener());
}

export function useProfileAvatar() {
  return useSyncExternalStore(subscribe, getAvatar, () => null);
}
