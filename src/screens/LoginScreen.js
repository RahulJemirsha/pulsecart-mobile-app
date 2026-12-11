export function LoginScreen() {
  return `
    <section class="auth-layout">
      <div class="auth-aside">
        <a class="brand brand-light" href="#home" data-route="home"><span class="brand-mark">p</span> pulse<span>cart</span></a>
        <p class="eyebrow">Welcome back</p>
        <h1>Your good finds<br>are waiting.</h1>
        <p>Pick up right where you left off.</p>
        <div class="auth-orbit" aria-hidden="true"><span>✦</span><span>♡</span><span>✳</span></div>
      </div>
      <div class="auth-card">
        <p class="eyebrow">Good to see you</p>
        <h2>Sign in to PulseCart.</h2>
        <p class="muted">Enter the email and password on your account.</p>
        <div class="form-error" id="login-error" role="alert" hidden></div>
        <form id="login-form" class="form-stack">
          <label for="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
          <label for="login-password">Password</label>
          <input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Your password" required>
          <button class="button button-dark button-wide" type="submit">Sign in <span aria-hidden="true">→</span></button>
        </form>
        <p class="auth-switch">New to PulseCart? <a href="#signup" data-route="signup">Create an account</a></p>
        <p class="fine-print">Demo only: sign in with an account created in this browser.</p>
      </div>
    </section>
  `;
}
