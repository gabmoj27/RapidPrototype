import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

const STORAGE_KEY = "bibliomaniacs.savedReviews";
const listeners = new Set();
const exampleReview = {
  id: "example-lantern-library",
  title: "The Lantern Library",
  author: "Morgan Vale",
  reviewer: "Sample reader",
  rating: 4,
  review: "The quiet mystery of the library made this an enjoyable read. I especially liked how the characters pieced together clues through their notes in the margins.",
  isExample: true,
};
let reviews = [exampleReview];

function readStorage() {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const stored = JSON.parse(raw || "[]");
    reviews = Array.isArray(stored) ? stored.filter((item) => item && item.id != null && typeof item.review === "string" && typeof item.title === "string") : [];
    const exampleAddedKey = STORAGE_KEY + ".exampleAdded";
    if (!window.localStorage.getItem(exampleAddedKey)) {
      if (!reviews.some((item) => item.id === exampleReview.id)) reviews = [exampleReview, ...reviews];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
      window.localStorage.setItem(exampleAddedKey, "true");
    }
  } catch {
    // Keep the in-memory list if storage is unavailable.
  }
}

readStorage();

function subscribe(listener) {
  listeners.add(listener);
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        readStorage();
        listeners.forEach((notify) => notify());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => listeners.delete(listener);
}

function update(next) {
  reviews = next;
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Keep the current session usable without browser storage.
    }
  }
  listeners.forEach((listener) => listener());
}

export function setReviewSaved(review, saved) {
  if (review?.id == null) return;
  const id = String(review.id);
  const remaining = reviews.filter((item) => String(item.id) !== id);
  if (!saved) {
    update(remaining);
    return;
  }
  const reviewer = review.anonymous === "anonymous"
    ? "Anonymous"
    : review.anonymous === "first name only"
      ? review.first_name || "Reader"
      : [review.first_name, review.last_name].filter(Boolean).join(" ") || "Reader";
  update([{
    id,
    title: review.book_title || review.title || "Untitled book",
    author: review.author || "",
    review: review.review || "",
    rating: Number(review.rating) || 0,
    reviewer,
    date: review.date_received || "",
  }, ...remaining]);
}

export function useSavedReviews() {
  return useSyncExternalStore(subscribe, () => reviews, () => emptyReviews);
}

const emptyReviews = [];
