import axios from "axios";

// Set REACT_APP_API_URL in client/client/.env to point at another server.
export const API_URL = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");

const TOKEN_KEY = "token";
const USER_KEY = "user";
// Last plant opened, so the navbar's "Plant Details" link can go back to it.
export const LAST_PLANT_KEY = "lastPlantId";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LAST_PLANT_KEY);
  // Keys used by older versions of the app
  localStorage.removeItem("isLogin");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("cart");
}

// Plant images are stored as paths ("/images/plant1.jpg") served by the API.
export function imageUrl(path) {
  if (!path) return "";
  return /^https?:\/\//.test(path) ? path : `${API_URL}${path}`;
}

// A readable message from an axios error, whether or not the server answered.
export function errorMessage(err, fallback = "Something went wrong") {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request && !err?.response) return "Can't reach the server. Is it running?";
  return fallback;
}

const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Re-reads the logged-in user from the server (e.g. after being made admin)
// and stores it, so changes show without logging in again.
export async function refreshUser() {
  const res = await api.get("/me");
  localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
  return res.data.user;
}

// ---- Unread contact messages, for the admin's navbar badge ----
const UNREAD_EVENT = "greenlife:unread-messages";

export function emitUnreadCount(count) {
  window.dispatchEvent(new CustomEvent(UNREAD_EVENT, { detail: count }));
}

export function onUnreadCount(fn) {
  const handler = (e) => fn(e.detail);
  window.addEventListener(UNREAD_EVENT, handler);
  return () => window.removeEventListener(UNREAD_EVENT, handler);
}

// ---- New replies to the customer's Contact messages, for the navbar badge ----
const REPLY_EVENT = "greenlife:new-replies";

export function emitReplyCount(count) {
  window.dispatchEvent(new CustomEvent(REPLY_EVENT, { detail: count }));
}

export function onReplyCount(fn) {
  const handler = (e) => fn(e.detail);
  window.addEventListener(REPLY_EVENT, handler);
  return () => window.removeEventListener(REPLY_EVENT, handler);
}

// ---- Cart count for the navbar badge ----
// Every /cart request returns the whole updated cart, so the count is read from
// those responses here; pages don't need to report changes themselves.
const CART_COUNT_EVENT = "greenlife:cart-count";

function emitCartCount(count) {
  window.dispatchEvent(new CustomEvent(CART_COUNT_EVENT, { detail: count }));
}

// Calls fn(count) whenever the cart changes; returns a function that stops listening.
export function onCartCount(fn) {
  const handler = (e) => fn(e.detail);
  window.addEventListener(CART_COUNT_EVENT, handler);
  return () => window.removeEventListener(CART_COUNT_EVENT, handler);
}

function trackCart(res) {
  const url = res.config?.url || "";
  const method = (res.config?.method || "get").toLowerCase();
  if (/^\/cart(\/|$)/.test(url) && Array.isArray(res.data)) {
    emitCartCount(res.data.reduce((sum, item) => sum + item.quantity, 0));
  } else if (url === "/orders" && method === "post") {
    emitCartCount(0); // placing an order empties the cart
  }
}

// If the session is no longer valid, log out and go back to the login page.
api.interceptors.response.use(
  (res) => {
    trackCart(res);
    return res;
  },
  (err) => {
    if (err.response?.status === 401 && getToken()) {
      clearSession();
      window.location.assign("/login");
    }
    return Promise.reject(err);
  }
);

export default api;
