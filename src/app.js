import { fetchCatalogItems } from "./services/apiService.js";
import { load, remove, save } from "./services/storageService.js";
import { configureNotifications, sendTestNotification } from "./services/notificationService.js";
import { SignupScreen } from "./screens/SignupScreen.js";
import { LoginScreen } from "./screens/LoginScreen.js";
import { HomeScreen } from "./screens/HomeScreen.js";
import { DetailScreen } from "./screens/DetailScreen.js";
import { SettingsScreen } from "./screens/SettingsScreen.js";

const app = document.querySelector("#app");
const state = {
  route: "home",
  items: [],
  favorites: load("favorites", []),
  preferences: load("preferences", { emailUpdates: false, personalized: true, currency: "USD" }),
  category: "All",
  selectedItem: null,
  loading: true,
  error: "",
};

function navigate(route) {
  state.route = route;
  if (route !== "detail") state.selectedItem = null;
  window.location.hash = route === "detail" ? "detail" : route;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function renderProfile() {
  const account = load("account", null);
  return `
    <main class="page-shell subpage">
      <button class="back-link" type="button" data-route="home"><span aria-hidden="true">←</span> Back to the edit</button>
      <section class="settings-panel profile-panel">
        <div class="profile-avatar">${account?.username?.charAt(0)?.toUpperCase() ?? "A"}</div>
        <p class="eyebrow">YOUR LITTLE CORNER</p><h1>${account ? `Hello, ${escapeHtml(account.username)}.` : "Your profile."}</h1>
        <p class="muted">${account ? escapeHtml(account.email) : "Create an account to save your profile on this device."}</p>
        <div class="profile-links"><a class="button button-outline" href="#favorites" data-route="favorites">♡ Your favorites (${state.favorites.length})</a><a class="button button-outline" href="#settings" data-route="settings">⚙ Preferences</a></div>
        ${account ? `<button class="text-button" type="button" data-sign-out>Sign out</button>` : `<a class="button button-dark" href="#signup" data-route="signup">Create an account</a>`}
      </section>
    </main>
  `;
}

function renderNotifications() {
  const permission = "Notification" in window ? window.Notification.permission : "unsupported";
  const label = permission === "granted" ? "Enabled on this device" : permission === "denied" ? "Blocked in browser settings" : permission === "unsupported" ? "Not supported by this browser" : "Not enabled yet";
  return `
    <main class="page-shell subpage">
      <button class="back-link" type="button" data-route="home"><span aria-hidden="true">←</span> Back to the edit</button>
      <section class="settings-panel">
        <p class="eyebrow">A gentle heads-up</p><h1>Notifications.</h1><p class="muted">Set up browser notifications and send yourself a little test alert.</p>
        <div class="notification-status"><span class="status-orb ${permission === "granted" ? "status-on" : ""}"></span><span><strong>${label}</strong><small>Permission is controlled by your browser.</small></span></div>
        <div class="notification-actions"><button class="button button-dark" type="button" data-enable-notifications>Enable notifications</button><button class="button button-outline" type="button" data-test-notification>Send test alert</button></div>
        <p class="fine-print">Your browser may require this page to be served over localhost or HTTPS.</p>
        <p id="notification-message" class="success-note" role="status" hidden></p>
      </section>
    </main>
  `;
}

function renderStoragePreview() {
  const account = load("account", null);
  const entries = [
    { key: "account", value: account && { username: account.username, email: account.email, passwordHash: "[stored, not displayed]" } },
    { key: "favorites", value: load("favorites", []) },
    { key: "preferences", value: load("preferences", {}) },
  ];
  return `
    <main class="page-shell subpage">
      <button class="back-link" type="button" data-route="home"><span aria-hidden="true">←</span> Back to the edit</button>
      <section class="settings-panel">
        <p class="eyebrow">Saved on this device</p><h1>Your local storage.</h1>
        <p class="muted">Favorites and preferences remain in this browser between visits.</p>
        <pre id="localStorageDump" class="storage-dump">${escapeHtml(JSON.stringify(entries, null, 2))}</pre>
        <p class="fine-print">Demo account details are stored locally only. Do not use a real password.</p>
      </section>
    </main>
  `;
}

function render() {
  const favorites = state.favorites;
  if (state.route === "signup") app.innerHTML = SignupScreen();
  else if (state.route === "login") app.innerHTML = LoginScreen();
  else if (state.route === "detail") {
    const item = state.items.find((product) => product.id === state.selectedItem);
    app.innerHTML = DetailScreen({ item, isFavorite: favorites.includes(item?.id) });
  } else if (state.route === "settings") app.innerHTML = SettingsScreen({ preferences: state.preferences });
  else if (state.route === "profile") app.innerHTML = renderProfile();
  else if (state.route === "notifications") app.innerHTML = renderNotifications();
  else if (state.route === "storage") app.innerHTML = renderStoragePreview();
  else app.innerHTML = HomeScreen({
    items: state.items,
    favorites,
    category: state.category,
    error: state.error,
    isLoading: state.loading,
    favoritesOnly: state.route === "favorites",
  });
}

function showFormError(id, message) {
  const element = document.querySelector(`#${id}`);
  element.textContent = message;
  element.hidden = false;
}

async function hashPassword(password) {
  const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function loadCatalog() {
  state.loading = true;
  state.error = "";
  render();
  try {
    state.items = await fetchCatalogItems();
  } catch (error) {
    state.error = error instanceof Error ? error.message : "Something went wrong while loading the catalog.";
  } finally {
    state.loading = false;
    render();
  }
}

app.addEventListener("click", async (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.matches(".menu-toggle")) {
    const menu = document.querySelector("#settings-menu");
    const isOpen = target.getAttribute("aria-expanded") === "true";
    target.setAttribute("aria-expanded", String(!isOpen));
    menu.hidden = isOpen;
    return;
  }
  if (target.matches("[data-route]")) {
    event.preventDefault();
    navigate(target.dataset.route);
    return;
  }
  if (target.matches("[data-open-item]")) {
    state.selectedItem = Number(target.dataset.openItem);
    navigate("detail");
    return;
  }
  if (target.matches("[data-favorite]")) {
    const id = Number(target.dataset.favorite);
    state.favorites = state.favorites.includes(id)
      ? state.favorites.filter((favorite) => favorite !== id)
      : [...state.favorites, id];
    save("favorites", state.favorites);
    render();
    return;
  }
  if (target.matches("[data-category]")) {
    state.category = target.dataset.category;
    render();
    return;
  }
  if (target.matches("[data-retry]")) {
    await loadCatalog();
    return;
  }
  if (target.matches("[data-sign-out]")) {
    remove("account");
    navigate("home");
    return;
  }
  if (target.matches("[data-enable-notifications]")) {
    try {
      await configureNotifications();
      render();
    } catch (error) {
      const message = document.querySelector("#notification-message");
      message.textContent = error.message;
      message.hidden = false;
    }
    return;
  }
  if (target.matches("[data-test-notification]")) {
    try {
      sendTestNotification();
      const message = document.querySelector("#notification-message");
      message.textContent = "Test alert sent.";
      message.hidden = false;
    } catch (error) {
      const message = document.querySelector("#notification-message");
      message.textContent = error.message;
      message.hidden = false;
    }
  }
});

app.addEventListener("submit", async (event) => {
  if (event.target.matches("#signup-form")) {
    event.preventDefault();
    const form = new FormData(event.target);
    const username = String(form.get("username")).trim();
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password"));
    if (username.length < 2) return showFormError("signup-error", "Please enter a name with at least 2 characters.");
    if (password.length < 8) return showFormError("signup-error", "Your password needs at least 8 characters.");
    const existing = load("account", null);
    if (existing?.email === email) return showFormError("signup-error", "An account with this email already exists. Try signing in.");
    const passwordHash = await hashPassword(password);
    save("account", { username, email, passwordHash });
    navigate("home");
    return;
  }

  if (event.target.matches("#login-form")) {
    event.preventDefault();
    const form = new FormData(event.target);
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password"));
    const account = load("account", null);
    if (!account || account.email !== email || account.passwordHash !== await hashPassword(password)) {
      return showFormError("login-error", "That email and password don't match an account on this device.");
    }
    navigate("home");
    return;
  }

  if (event.target.matches("#preferences-form")) {
    event.preventDefault();
    const form = new FormData(event.target);
    state.preferences = {
      emailUpdates: form.has("emailUpdates"),
      personalized: form.has("personalized"),
      currency: String(form.get("currency")),
    };
    save("preferences", state.preferences);
    const message = document.querySelector("#preferences-saved");
    message.hidden = false;
  }
});

window.showScreen = (route) => navigate(route);
window.triggerSignupError = () => showFormError("signup-error", "Please check your details and try again.");
window.triggerLoginError = () => showFormError("login-error", "That email and password don't match an account on this device.");
window.openDetail = (index) => {
  const item = state.items[index];
  if (!item) throw new Error(`Catalog item ${index} is not available.`);
  state.selectedItem = item.id;
  navigate("detail");
};
window.loadApiItems = loadCatalog;
window.toggleMenu = (open) => {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#settings-menu");
  if (!toggle || !menu) throw new Error("The settings menu is not available on this screen.");
  toggle.setAttribute("aria-expanded", String(open));
  menu.hidden = !open;
};
window.fireTestNotification = () => {
  const message = document.querySelector("#notification-message");
  if (!message) throw new Error("Open the notifications screen before sending a test alert.");
  if ("Notification" in window && window.Notification.permission === "granted") {
    sendTestNotification();
    message.textContent = "Test alert sent.";
  } else {
    message.textContent = "Preview alert: PulseCart notifications are ready. Enable browser permission to receive system alerts.";
  }
  message.hidden = false;
};

window.addEventListener("hashchange", () => {
  const route = window.location.hash.slice(1) || "home";
  if (route !== state.route && ["home", "favorites", "profile", "settings", "notifications", "login", "signup", "storage"].includes(route)) {
    state.route = route;
    render();
  }
});

render();
loadCatalog();
