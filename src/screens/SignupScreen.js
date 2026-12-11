export function SignupScreen() {
  return `
    <section class="auth-layout">
      <div class="auth-aside">
        <a class="brand brand-light" href="#home" data-route="home"><span class="brand-mark">p</span> pulse<span>cart</span></a>
        <p class="eyebrow">A little joy, delivered</p>
        <h1>Find your next<br>favorite thing.</h1>
        <p>Thoughtful finds for your everyday, all in one place.</p>
        <div class="auth-orbit" aria-hidden="true"><span>✦</span><span>♡</span><span>✳</span></div>
      </div>
      <div class="auth-card">
        <p class="eyebrow">Create an account</p>
        <h2>Join the good finds.</h2>
        <p class="muted">Make an account to save the things you love.</p>
        <div class="form-error" id="signup-error" role="alert" hidden></div>
        <form id="signup-form" class="form-stack">
          <label for="signup-username">Your name</label>
          <input id="signup-username" name="username" autocomplete="name" placeholder="Alex Morgan" required minlength="2">
          <label for="signup-email">Email address</label>
          <input id="signup-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
          <label for="signup-password">Password</label>
          <input id="signup-password" name="password" type="password" autocomplete="new-password" placeholder="At least 8 characters" required minlength="8">
          <button class="button button-dark button-wide" type="submit">Create account <span aria-hidden="true">→</span></button>
        </form>
        <p class="auth-switch">Already have an account? <a href="#login" data-route="login">Sign in</a></p>
        <p class="fine-print">Demo only: account details stay in this browser.</p>
      </div>
    </section>
  `;
}
