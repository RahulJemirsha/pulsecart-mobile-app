export function SettingsScreen({ preferences = {} } = {}) {
  return `
    <main class="page-shell subpage">
      <button class="back-link" type="button" data-route="home"><span aria-hidden="true">←</span> Back to the edit</button>
      <section class="settings-panel">
        <p class="eyebrow">Make it yours</p><h1>Your preferences.</h1><p class="muted">A few little choices to make PulseCart feel like home.</p>
        <form id="preferences-form" class="preferences-form">
          <label class="preference-row" for="pref-email"><span><strong>Good things by email</strong><small>Occasional notes about new finds.</small></span><input id="pref-email" name="emailUpdates" type="checkbox" ${preferences.emailUpdates ? "checked" : ""}><span class="toggle" aria-hidden="true"></span></label>
          <label class="preference-row" for="pref-personalized"><span><strong>Personalized picks</strong><small>Use your interests to tailor the edit.</small></span><input id="pref-personalized" name="personalized" type="checkbox" ${preferences.personalized !== false ? "checked" : ""}><span class="toggle" aria-hidden="true"></span></label>
          <label class="select-row" for="pref-currency"><span><strong>Price display</strong><small>Choose the currency shown in the shop.</small></span><select id="pref-currency" name="currency"><option value="USD" ${preferences.currency !== "CAD" ? "selected" : ""}>USD — US Dollar</option><option value="CAD" ${preferences.currency === "CAD" ? "selected" : ""}>CAD — Canadian Dollar</option></select></label>
          <button class="button button-dark" type="submit">Save preferences <span aria-hidden="true">→</span></button>
          <p id="preferences-saved" class="success-note" role="status" hidden>Your preferences are saved on this device.</p>
        </form>
      </section>
    </main>
  `;
}
