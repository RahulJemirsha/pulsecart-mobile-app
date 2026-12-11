function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function DetailScreen({ item, isFavorite = false } = {}) {
  if (!item) {
    return `<main class="page-shell"><div class="empty-state"><h2>That find is out of stock.</h2><a class="button button-dark" href="#home" data-route="home">Back to the edit</a></div></main>`;
  }

  return `
    <main class="page-shell detail-page">
      <button class="back-link" type="button" data-route="home"><span aria-hidden="true">←</span> Back to the edit</button>
      <section class="detail-layout">
        <div class="detail-image-wrap"><span class="detail-image-note">A PULSECART FIND</span><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}"></div>
        <div class="detail-copy">
          <p class="eyebrow">${escapeHtml(item.category)}</p><h1>${escapeHtml(item.title)}</h1>
          <div class="detail-rating"><span>★ ${item.rating?.rate ?? "New"}</span><span>${item.rating?.count ? `${item.rating.count} reviews` : "Just discovered"}</span></div>
          <p class="detail-price">$${Number(item.price).toFixed(2)}</p>
          <p class="detail-description">${escapeHtml(item.description)}</p>
          <div class="detail-actions"><button class="button button-dark" type="button" data-favorite="${Number(item.id)}" aria-pressed="${isFavorite}">${isFavorite ? "♥ Saved to favorites" : "♡ Save to favorites"}</button><button class="button button-outline" type="button" data-route="home">Keep browsing</button></div>
          <div class="detail-assurance"><span>✳</span><p><strong>A find worth keeping.</strong><br>Save it to your favorites and come back whenever you like.</p></div>
        </div>
      </section>
    </main>
  `;
}
