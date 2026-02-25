/**
 * Manages the anonymous user identity for tracking progress
 * without requiring a full login system for the MVP.
 */
export function getUserId(): string {
  if (typeof window === "undefined") return "server-side";
  
  const STORAGE_KEY = "devascent_user_id";
  let userId = localStorage.getItem(STORAGE_KEY);
  
  if (!userId) {
    // Generate a random UUID-like string if crypto.randomUUID is not available
    userId = typeof crypto !== 'undefined' && crypto.randomUUID 
      ? crypto.randomUUID() 
      : 'user_' + Math.random().toString(36).substring(2, 15);
      
    localStorage.setItem(STORAGE_KEY, userId);
  }
  
  return userId;
}
