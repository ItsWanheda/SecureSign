<script lang="ts">
  import { goto } from '$app/navigation';
  import { fade, fly } from 'svelte/transition';
  import DemoNotice from '#lib/components/DemoNotice.svelte';
  import PasswordField from '#lib/components/PasswordField.svelte';
  import PasswordStrength from '#lib/components/PasswordStrength.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import SuccessPanel from '#lib/components/SuccessPanel.svelte';
  import { authAdapter, isDemoMode } from '#lib/auth/client.js';
  import { validateLogin, validateSignUp } from '#lib/auth/validators.js';
  import type { LoginErrors, SignUpErrors } from '#lib/auth/validators.js';

  type AuthMode = 'signin' | 'signup';

  let { data }: { data: { initialMode: AuthMode } } = $props();
  let requestedMode = $state<AuthMode | null>(null);
  let mode = $derived(requestedMode ?? data.initialMode);

  $effect(() => {
    requestedMode = data.initialMode;
  });

  let identifier = $state('');
  let signInPassword = $state('');
  let rememberMe = $state(false);

  let username = $state('');
  let email = $state('');
  let signUpPassword = $state('');
  let confirmPassword = $state('');
  let acceptedTerms = $state(false);

  let busy = $state(false);
  let completed = $state(false);
  let previewed = $state(false);
  let status = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');
  let loginErrors = $state<LoginErrors>({ identifier: '', password: '' });
  let signUpErrors = $state<SignUpErrors>({});

  function setStatus(message: string, state: typeof statusState = '') {
    status = message;
    statusState = state;
  }

  function switchMode(nextMode: AuthMode) {
    if (busy || mode === nextMode) return;

    requestedMode = nextMode;
    completed = false;
    previewed = false;
    setStatus('');
    loginErrors = { identifier: '', password: '' };
    signUpErrors = {};

    void goto(nextMode === 'signup' ? '/?mode=signup' : '/', {
      replaceState: true,
      keepFocus: true
    });
  }

  function clearLoginError(name: keyof LoginErrors) {
    if (loginErrors[name]) loginErrors = { ...loginErrors, [name]: '' };
  }

  function clearSignUpError(name: keyof SignUpErrors) {
    if (signUpErrors[name]) signUpErrors = { ...signUpErrors, [name]: '' };
  }

  function resetCurrentForm() {
    if (mode === 'signin') {
      identifier = '';
      signInPassword = '';
      rememberMe = false;
      loginErrors = { identifier: '', password: '' };
    } else {
      username = '';
      email = '';
      signUpPassword = '';
      confirmPassword = '';
      acceptedTerms = false;
      signUpErrors = {};
    }

    completed = false;
    previewed = false;
    setStatus('');
  }

  async function submitSignIn(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    loginErrors = validateLogin(identifier, signInPassword);
    const firstInvalid = loginErrors.identifier ? 'identifier' : loginErrors.password ? 'password' : '';

    if (firstInvalid) {
      setStatus('Please correct the highlighted fields.', 'error');
      const fieldToFocus = firstInvalid === 'password' ? 'signin-password' : firstInvalid;
      document.getElementById(fieldToFocus)?.focus();
      return;
    }

    busy = true;
    setStatus('Signing in…', 'loading');

    try {
      const result = await authAdapter.signIn({
        identifier: identifier.trim(),
        password: signInPassword,
        rememberMe
      });

      if (result.success) {
        signInPassword = '';
        completed = true;
        setStatus('');
      } else {
        setStatus(result.message ?? 'Invalid email or password. Please try again.', 'error');
        document.getElementById('signin-password')?.focus();
      }
    } catch {
      setStatus('Unable to sign in right now. Please try again.', 'error');
    } finally {
      busy = false;
    }
  }

  async function submitSignUp(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    signUpErrors = validateSignUp({
      username,
      email,
      password: signUpPassword,
      confirmPassword,
      acceptedTerms
    });

    const firstInvalid = Object.keys(signUpErrors)[0] as keyof SignUpErrors | undefined;
    if (firstInvalid) {
      setStatus('Please correct the highlighted fields.', 'error');
      const fieldIds: Record<keyof SignUpErrors, string> = {
        username: 'signup-username',
        email: 'signup-email',
        password: 'signup-password',
        confirmPassword: 'confirm-password',
        acceptedTerms: 'signup-terms'
      };
      document.getElementById(fieldIds[firstInvalid])?.focus();
      return;
    }

    busy = true;
    setStatus('Creating your account…', 'loading');

    try {
      const result = await authAdapter.signUp({
        username: username.trim(),
        email: email.trim(),
        password: signUpPassword,
        acceptedTerms
      });

      if (result.success) {
        signUpPassword = '';
        confirmPassword = '';
        completed = true;
        setStatus('');
      } else {
        setStatus(result.message ?? 'Unable to create the account. Please try again.', 'error');
      }
    } catch {
      setStatus('Unable to create the account right now. Please try again.', 'error');
    } finally {
      busy = false;
    }
  }

  function previewSuccess() {
    signInPassword = '';
    previewed = true;
    completed = true;
    setStatus('');
  }
</script>

<svelte:head>
  <title>{mode === 'signin' ? 'Sign in' : 'Create account'} — SecureSign</title>
  <meta
    name="description"
    content="A focused, accessible sign-in and account creation experience powered by a replaceable authentication adapter."
  />
</svelte:head>

<DemoNotice />

<main class="auth-layout">
  <section class="auth-shell" aria-label="SecureSign account access">
    <aside class="auth-aside">
      <div class="auth-aside__top">
        <a class="auth-brand" href="/" aria-label="SecureSign home">
          <span class="auth-brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M12 2 4 6v6c0 5 3.5 9.4 8 10 4.5-.6 8-5 8-10V6L12 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
              <path d="m8.5 12.2 2.6 2.6L15.8 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span>SecureSign</span>
        </a>
        <span class="auth-aside__badge">AUTHENTICATION UI</span>
      </div>

      <div class="auth-aside__content">
        <p class="auth-eyebrow">SIMPLE. FOCUSED. ACCESSIBLE.</p>
        <h2>{mode === 'signin' ? 'Good to see you again.' : 'A better start begins here.'}</h2>
        <p class="auth-aside__description">
          {mode === 'signin'
            ? 'Sign in to continue with a clean, thoughtful experience that keeps the essentials in focus.'
            : 'Create your account with clear guidance, helpful validation, and no unnecessary steps.'}
        </p>

        <ul class="auth-features">
          <li>Accessible controls and keyboard focus</li>
          <li>Clear, helpful validation feedback</li>
          <li>Ready to connect to your auth backend</li>
        </ul>
      </div>

      <div class="auth-aside__bottom">
        <span class="auth-aside__status" aria-hidden="true"></span>
        <span>Designed for a calmer sign-in experience</span>
      </div>

      <span class="auth-orbit auth-orbit--one" aria-hidden="true"></span>
      <span class="auth-orbit auth-orbit--two" aria-hidden="true"></span>
    </aside>

    <section class="auth-panel" aria-labelledby="form-title">
      <div class="auth-panel__inner">
        <div class="auth-panel__intro">
          <p class="auth-eyebrow auth-eyebrow--dark">YOUR ACCOUNT</p>
          <h1 id="form-title">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
          <p>
            {mode === 'signin'
              ? 'Enter your details to access your account.'
              : 'Fill in the details below to get started.'}
          </p>
        </div>

        <div class="auth-switch" role="group" aria-label="Choose sign-in or sign-up">
          <button
            type="button"
            class:active={mode === 'signin'}
            aria-pressed={mode === 'signin'}
            disabled={busy}
            onclick={() => switchMode('signin')}
          >
            Sign in
          </button>
          <button
            type="button"
            class:active={mode === 'signup'}
            aria-pressed={mode === 'signup'}
            disabled={busy}
            onclick={() => switchMode('signup')}
          >
            Create account
          </button>
        </div>

        {#key mode}
          <div
            class="auth-form-stage"
            in:fly={{ x: mode === 'signup' ? 22 : -22, duration: 240, opacity: 0 }}
            out:fade={{ duration: 110 }}
          >
            {#if completed}
              <SuccessPanel
                title={mode === 'signin'
                  ? previewed
                    ? 'Sign-in preview complete'
                    : isDemoMode
                      ? 'Signed in (demo state)'
                      : 'You’re signed in'
                  : isDemoMode
                    ? 'Account created (demo state)'
                    : 'Your account is ready'}
                text={mode === 'signin'
                  ? previewed
                    ? 'This is only a visual preview. No credentials were verified and no session was created.'
                    : isDemoMode
                      ? 'No real session was created. Connect an authentication backend before using real accounts.'
                      : 'Your authentication service accepted the sign-in request.'
                  : isDemoMode
                    ? 'This is a demonstration state only. No account was stored and no verification email was sent.'
                    : 'Your authentication service accepted the registration request.'}
                actionLabel={mode === 'signin' ? 'Back to sign in' : 'Create another account'}
                onaction={resetCurrentForm}
              />
            {:else if mode === 'signin'}
              <form
                id="signin-form"
                class="form auth-form"
                novalidate
                onsubmit={submitSignIn}
                aria-describedby="form-status"
              >
                <div class="field">
                  <label for="identifier" class="field__label">Email or username</label>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    class="field__input"
                    class:is-invalid={Boolean(loginErrors.identifier)}
                    autocomplete="username"
                    spellcheck="false"
                    autocapitalize="none"
                    autocorrect="off"
                    inputmode="email"
                    placeholder="you@example.com"
                    required
                    maxlength="254"
                    bind:value={identifier}
                    oninput={() => clearLoginError('identifier')}
                    aria-invalid={Boolean(loginErrors.identifier)}
                    aria-describedby="identifier-error"
                  />
                  <p id="identifier-error" class="field__error" role="alert" aria-live="polite">
                    {loginErrors.identifier}
                  </p>
                </div>

                <PasswordField
                  id="signin-password"
                  label="Password"
                  autocomplete="current-password"
                  placeholder="Enter your password"
                  help="Password characters are submitted exactly as entered."
                  bind:value={signInPassword}
                  error={loginErrors.password}
                  oninput={() => clearLoginError('password')}
                />

                <div class="auth-form__row">
                  <label class="checkbox">
                    <input id="remember" type="checkbox" name="remember" bind:checked={rememberMe} />
                    <span class="checkbox__box" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false">
                        <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </span>
                    <span class="checkbox__label">Remember me</span>
                  </label>
                  <a href="/forgot-password" class="link">Forgot password?</a>
                </div>

                <button
                  type="submit"
                  class="btn btn--primary auth-submit"
                  class:is-loading={busy}
                  disabled={busy}
                  aria-busy={busy}
                >
                  <span class="btn__label">{busy ? 'Signing in…' : 'Sign in'}</span>
                  <span class="btn__spinner" aria-hidden="true"></span>
                  <span class="auth-submit__arrow" aria-hidden="true">→</span>
                </button>

                <StatusMessage id="form-status" message={status} state={statusState} />
              </form>

              {#if isDemoMode}
                <button
                  type="button"
                  class="demo-preview"
                  aria-label="Preview demo success state. This is not authentication."
                  onclick={previewSuccess}
                >
                  Preview demo success state
                </button>
              {/if}
            {:else}
              <form
                id="signup-form"
                class="form auth-form"
                novalidate
                onsubmit={submitSignUp}
                aria-describedby="form-status"
              >
                <div class="form-grid">
                  <div class="field">
                    <label for="signup-username" class="field__label">Username</label>
                    <input
                      id="signup-username"
                      name="username"
                      type="text"
                      class="field__input"
                      class:is-invalid={Boolean(signUpErrors.username)}
                      autocomplete="username"
                      spellcheck="false"
                      autocapitalize="none"
                      autocorrect="off"
                      placeholder="Choose a username"
                      required
                      minlength="3"
                      maxlength="32"
                      pattern="[A-Za-z0-9._-]+"
                      bind:value={username}
                      oninput={() => clearSignUpError('username')}
                      aria-invalid={Boolean(signUpErrors.username)}
                      aria-describedby="username-help username-error"
                    />
                    <p id="username-help" class="field__help">
                      3–32 letters, numbers, dots, underscores, or hyphens.
                    </p>
                    <p id="username-error" class="field__error" role="alert" aria-live="polite">
                      {signUpErrors.username ?? ''}
                    </p>
                  </div>

                  <div class="field">
                    <label for="signup-email" class="field__label">Email address</label>
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      class="field__input"
                      class:is-invalid={Boolean(signUpErrors.email)}
                      autocomplete="email"
                      spellcheck="false"
                      autocapitalize="none"
                      autocorrect="off"
                      inputmode="email"
                      placeholder="you@example.com"
                      required
                      maxlength="254"
                      bind:value={email}
                      oninput={() => clearSignUpError('email')}
                      aria-invalid={Boolean(signUpErrors.email)}
                      aria-describedby="email-error"
                    />
                    <p id="email-error" class="field__error" role="alert" aria-live="polite">
                      {signUpErrors.email ?? ''}
                    </p>
                  </div>

                  <PasswordField
                    id="signup-password"
                    label="Password"
                    autocomplete="new-password"
                    placeholder="Create a strong password"
                    help="Use at least 12 characters."
                    minlength={12}
                    bind:value={signUpPassword}
                    error={signUpErrors.password ?? ''}
                    oninput={() => clearSignUpError('password')}
                  />

                  <PasswordField
                    id="confirm-password"
                    name="confirmPassword"
                    label="Confirm password"
                    autocomplete="new-password"
                    placeholder="Enter your password again"
                    bind:value={confirmPassword}
                    error={signUpErrors.confirmPassword ?? ''}
                    oninput={() => clearSignUpError('confirmPassword')}
                  />

                  <div class="form-grid__wide">
                    <PasswordStrength password={signUpPassword} />
                  </div>

                  <div class="field form-grid__wide">
                    <label class="checkbox checkbox--terms">
                      <input
                        id="signup-terms"
                        type="checkbox"
                        name="terms"
                        required
                        bind:checked={acceptedTerms}
                        oninput={() => clearSignUpError('acceptedTerms')}
                        aria-invalid={Boolean(signUpErrors.acceptedTerms)}
                        aria-describedby="terms-error"
                      />
                      <span class="checkbox__box" aria-hidden="true">
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                      </span>
                      <span class="checkbox__label">
                        I agree to the <a href="/terms" class="link">Terms of Service</a>
                        and <a href="/privacy" class="link">Privacy Policy</a>.
                      </span>
                    </label>
                    <p id="terms-error" class="field__error checkbox-error" role="alert" aria-live="polite">
                      {signUpErrors.acceptedTerms ?? ''}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  class="btn btn--primary auth-submit"
                  class:is-loading={busy}
                  disabled={busy}
                  aria-busy={busy}
                >
                  <span class="btn__label">{busy ? 'Creating account…' : 'Create account'}</span>
                  <span class="btn__spinner" aria-hidden="true"></span>
                  <span class="auth-submit__arrow" aria-hidden="true">→</span>
                </button>

                <StatusMessage id="form-status" message={status} state={statusState} />
              </form>
            {/if}
          </div>
        {/key}

        <p class="auth-panel__fineprint">
          {mode === 'signin'
            ? 'New to SecureSign? Use the Create account tab above.'
            : 'Already have an account? Switch to Sign in above.'}
        </p>
      </div>
    </section>
  </section>
</main>

<footer class="page-footer">
  <p>SecureSign · Accessible authentication UI template</p>
</footer>
