export function SettingsMenu() {
  return `
    <div class="settings-menu-wrap">
      <button class="icon-button menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="settings-menu">•••</button>
      <nav class="settings-menu" id="settings-menu" aria-label="Account menu" hidden>
        <a href="#profile" data-route="profile"><span>◉</span> Profile</a>
        <a href="#settings" data-route="settings"><span>⚙</span> Settings</a>
        <a href="#notifications" data-route="notifications"><span>♧</span> Notifications</a>
        <a href="#favorites" data-route="favorites"><span>♡</span> Favorites</a>
      </nav>
    </div>
  `;
}
