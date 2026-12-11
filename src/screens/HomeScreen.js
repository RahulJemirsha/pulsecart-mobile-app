import { SettingsMenu } from "../components/SettingsMenu.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function productCard(item, favorites) {
  const saved = favorites.includes(item.id);
  const title = escapeHtml(item.title);
  const category = escapeHtml(item.category);
  return `
    <article class="product-card">
      <button class="product-image-button" type="button" data-open-item="${Number(item.id)}" aria-label="View ${title}">
        <img src="${escapeHtml(item.image)}" alt="${title}" loading="lazy">
        <span class="product-tag">${category}</span>
      </button>
      <button class="favorite-button ${saved ? "is-saved" : ""}" type="button" data-favorite="${Number(item.id)}" aria-label="${saved ? "Remove from" : "Add to"} favorites" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
      <div class="product-copy">
        <p class="product-category">${category}</p>
        <button class="product-title" type="button" data-open-item="${Number(item.id)}">${title}</button>
        <div class="product-meta"><span class="product-price">$${Number(item.price).toFixed(2)}</span><span class="product-rating">★ ${item.rating?.rate ?? "New"}</span></div>
      </div>
    </article>
  `;
}

export function HomeScreen({ items = [], favorites = [], category = "All", error = "", isLoading = false, favoritesOnly = false } = {}) {
  const visibleItems = favoritesOnly
    ? items.filter((item) => favorites.includes(item.id))
    : category === "All"
      ? items
      : items.filter((item) => item.category === category);
  const categories = ["All", ...new Set(items.map((item) => item.category))];

  return `
    <header class="site-header">
      <a class="brand" href="#home" data-route="home" aria-label="PulseCart home"><span class="brand-mark">p</span> pulse<span>cart</span></a>
      <nav class="main-nav" aria-label="Main navigation"><a class="${favoritesOnly ? "" : "active"}" href="#home" data-route="home">Discover</a><a class="${favoritesOnly ? "active" : ""}" href="#favorites" data-route="favorites">Favorites <span class="nav-count">${favorites.length}</span></a></nav>
      <div class="header-actions"><a class="avatar-link" href="#profile" data-route="profile" aria-label="Your profile">A</a>${SettingsMenu()}</div>
    </header>
    <main class="page-shell">
      <section class="hero-banner">
        <div class="hero-content"><p class="eyebrow">The little things, picked for you</p><h1>${favoritesOnly ? "Your feel-good list." : "Make room for<br>something lovely."}</h1><p>${favoritesOnly ? "All your saved finds, together in one place." : "Fresh finds for your home, closet, and everyday."}</p><a class="button button-dark" href="#catalog">${favoritesOnly ? "Explore the shop" : "Explore the edit"} <span aria-hidden="true">↘</span></a></div>
        <div class="hero-art" aria-hidden="true"><div class="sun-disc"></div><div class="hero-bag">✦<span>good<br>things</span></div><div class="hero-sparkle sparkle-one">✳</div><div class="hero-sparkle sparkle-two">✦</div><div class="hero-caption">CURATED WITH CARE · VOL. 01</div></div>
      </section>
      <section class="catalog-section" id="catalog">
        <div class="section-heading"><div><p class="eyebrow">${favoritesOnly ? "COLLECTED BY YOU" : "THE PULSECART EDIT"}</p><h2>${favoritesOnly ? "Your favorites" : "Good things, lately"}</h2></div><span class="item-count">${visibleItems.length} ${visibleItems.length === 1 ? "find" : "finds"}</span></div>
        ${!favoritesOnly ? `<div class="category-list" aria-label="Filter by category">${categories.map((name) => `<button class="category-chip ${category === name ? "selected" : ""}" type="button" data-category="${name}">${name}</button>`).join("")}</div>` : ""}
        ${error ? `<div class="empty-state error-state"><span class="empty-icon">!</span><h3>We couldn't load the edit.</h3><p>${error}</p><button class="button button-outline" data-retry type="button">Try again</button></div>` : ""}
        ${isLoading ? `<div class="loading-state" role="status">Finding the good stuff<span> · · ·</span></div>` : ""}
        ${!error && !isLoading && visibleItems.length ? `<div class="product-grid">${visibleItems.map((item) => productCard(item, favorites)).join("")}</div>` : ""}
        ${!error && !isLoading && !visibleItems.length ? `<div class="empty-state"><span class="empty-icon">${favoritesOnly ? "♡" : "✳"}</span><h3>${favoritesOnly ? "Nothing saved just yet." : "No finds in this edit."}</h3><p>${favoritesOnly ? "Tap the heart on anything you love and it will show up here." : "Try another category to see more good things."}</p><a class="button button-outline" href="#home" data-route="home">Browse the edit</a></div>` : ""}
      </section>
      <footer class="site-footer"><span>pulse<span class="footer-dot">cart</span></span><span>A little joy, delivered.</span><a href="./figma-board.html">View wireframe board ↗</a></footer>
    </main>
  `;
}
