// client/src/lib/auth.js
//
// Verification fix (Workshop 14): PostEditor needs to know the logged-in user's
// id to send as authorId — until requireAuth middleware derives identity solely
// from the token, the client stores the user alongside the access token.
const TOKEN_KEY = "inkwell_access_token";
const USER_KEY = "inkwell_user";

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}
export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}
export function clearUser() {
  localStorage.removeItem(USER_KEY);
}
