# 🔐 SecureSign

> A polished, accessible authentication UI starter built with **SvelteKit 3** and **Svelte 5**. Keep the existing SecureSign visual design and connect your own authentication backend through one adapter.

<p align="center">
  <img src="./docs/images/securesign-hero.png" alt="SecureSign dark authentication interface preview" width="900">
</p>

<p align="center">
  <strong>Sign in · Sign up · Forgot password · Reset password · Accessible UI · Backend-ready adapter</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/SvelteKit-3.x-FF3E00?style=for-the-badge&logo=svelte&logoColor=white" alt="SvelteKit 3">
  <img src="https://img.shields.io/badge/Svelte-5-FF3E00?style=for-the-badge&logo=svelte&logoColor=white" alt="Svelte 5">
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Accessibility-First-4c1?style=for-the-badge" alt="Accessibility first">
</p>

---

## Overview

SecureSign has been migrated from standalone HTML, CSS, and JavaScript into a structured SvelteKit application. The original dark interface, cyan accent, card layout, typography, spacing, form controls, and responsive styling have been retained. The UI is now split into reusable Svelte components, typed validation helpers, and a replaceable authentication adapter.

**The default app is still a frontend demo.** It does not create accounts, verify credentials, send email, change passwords, or issue sessions until you connect a trusted backend.

## Features

| Area | Included |
| --- | --- |
| Sign in | Email or username, password visibility toggle, remember-me, generic credential errors |
| Sign up | Username and email validation, password confirmation, strength feedback, consent checkbox |
| Password recovery | Forgot-password request with non-enumerating success messaging |
| Password reset | Token-based reset route and password confirmation |
| UI states | Loading, validation errors, success states, reset state, sign-in preview |
| Accessibility | Semantic forms, labels, keyboard focus, skip link, live status messages, reduced motion |
| Integration | Typed adapter interface, configurable HTTP adapter, cookie-based API requests |
| Customization | Shared components, original CSS classes, centralized integration entry point |

The SSO control remains an integration placeholder. Configure an identity provider before presenting it as a working sign-in method.

## Preview

| Sign in | Create account |
|:---:|:---:|
| <img src="./docs/images/signin.png" alt="SecureSign sign-in form" width="420"> | <img src="./docs/images/signup.png" alt="SecureSign account creation form" width="420"> |

## Requirements

- Node.js **22.17.0 or newer**
- npm 11 or newer
- A backend authentication service for real account operations

The project uses the SvelteKit 3 and Svelte 5 package line. Check the package manifest before upgrading framework majors.

## Run locally

~~~bash
git clone https://github.com/ItsWanheda/SecureSign.git
cd SecureSign
npm install
npm run dev
~~~

Open the local URL printed by Vite (normally http://localhost:5173).

Useful commands:

~~~bash
npm run check
npm test
npm run build
npm run preview
~~~

## Connect your authentication backend

All form pages call one adapter. The demo adapter is selected by default in src/lib/auth/client.ts.

### 1. Implement the API contract

The included HTTP adapter sends JSON requests to these default endpoints:

| Operation | Method | Default endpoint |
| --- | --- | --- |
| Sign in | POST | /api/auth/sign-in |
| Sign up | POST | /api/auth/sign-up |
| Request password reset | POST | /api/auth/password/forgot |
| Reset password | POST | /api/auth/password/reset |

The server should return JSON such as:

~~~json
{
  "success": true,
  "message": "Operation completed"
}
~~~

For failed sign-in and password-reset requests, use generic responses that do not reveal whether an account exists. Validate all input on the server and apply rate limits there.

### 2. Select the HTTP adapter

Edit src/lib/auth/client.ts:

~~~ts
import { createFetchAuthAdapter } from './adapter';
import type { AuthAdapter } from './types';

export const isDemoMode = false;

export const authAdapter: AuthAdapter = createFetchAuthAdapter({
  baseUrl: '',
  endpoints: {
    signIn: '/api/auth/sign-in',
    signUp: '/api/auth/sign-up',
    requestPasswordReset: '/api/auth/password/forgot',
    resetPassword: '/api/auth/password/reset'
  },
  // Return the CSRF token required by your backend, if applicable.
  getCsrfToken: () => undefined
});
~~~

The adapter uses credentials: include so a backend can issue secure session cookies. Configure CORS, cookie attributes, CSRF defenses, and origin restrictions on the server. Never store session tokens or passwords in local storage.

### 3. Adapt endpoint names and payloads

Change endpoint paths in one place or implement the AuthAdapter interface for your own API client, identity provider, or server actions. The form components do not need to know which backend is used.

The rememberMe value is only a request preference. The server must decide session lifetime and cookie policy.

## Add SecureSign to an existing SvelteKit project

The project is intentionally organized so the auth UI can be copied into an existing SvelteKit app:

1. Copy src/lib/auth/ and src/lib/components/.
2. Copy the relevant routes from src/routes/.
3. Import src/app.css from your root layout, or merge its CSS into your existing global stylesheet.
4. Configure src/lib/auth/client.ts with your own adapter.
5. Update the brand, footer, legal links, and endpoint contract to match your application.

The reusable components and public exports are available through src/lib/index.ts. SecureSign uses SvelteKit 3's #lib package subpath import; when copying the library into another project, also copy the imports field from this repository's package.json. The whole repository can also be used as a starter template without extracting individual files.

## Project structure

~~~text
SecureSign/
├── .github/
│   └── workflows/
│       └── validate.yml
├── docs/
│   ├── images/
│   ├── ARCHITECTURE.md
│   ├── PRIVACY_TEMPLATE.md
│   └── TERMS_TEMPLATE.md
├── static/
│   └── favicon.svg
├── src/
│   ├── app.css
│   ├── app.d.ts
│   ├── app.html
│   ├── lib/
│   │   ├── auth/
│   │   │   ├── adapter.ts
│   │   │   ├── client.ts
│   │   │   ├── index.ts
│   │   │   ├── password-strength.ts
│   │   │   ├── types.ts
│   │   │   ├── validators.ts
│   │   │   └── *.test.ts
│   │   ├── components/
│   │   │   ├── AuthFrame.svelte
│   │   │   ├── Brand.svelte
│   │   │   ├── DemoNotice.svelte
│   │   │   ├── PasswordField.svelte
│   │   │   ├── PasswordStrength.svelte
│   │   │   ├── StatusMessage.svelte
│   │   │   └── SuccessPanel.svelte
│   │   └── index.ts
│   └── routes/
│       ├── +layout.svelte
│       ├── +page.svelte
│       ├── sign-up/
│       ├── forgot-password/
│       ├── reset-password/
│       ├── terms/
│       └── privacy/
├── package.json
├── tsconfig.json
└── vite.config.ts
~~~

## UX and accessibility notes

- Validation is performed on submit and invalid fields are focused.
- Password fields use a shared show/hide control with an accessible state label.
- Errors are associated with their inputs and announced through live regions.
- Busy states prevent accidental duplicate submissions.
- Passwords are cleared from the UI after successful demo/backend responses.
- Password recovery uses a generic completion message to avoid account enumeration.
- Reduced-motion and high-contrast preferences are respected by the existing stylesheet.
- Initial auto-focus is removed to avoid unexpected mobile keyboard activation.

## Security model

SecureSign is an interface and integration template, **not an authentication server**. The HTTP adapter is a transport helper, not a security boundary.

A production backend must enforce:
- HTTPS and strict origin/CORS policy
- Server-side validation and output handling
- Password hashing using a suitable password-hashing algorithm
- Rate limiting and abuse protection
- Secure, HttpOnly, SameSite cookies and session rotation
- CSRF protection where cookie-based requests require it
- Short-lived, single-use, purpose-bound reset tokens
- Generic authentication and password-recovery responses
- Email verification and authorization where required
- Security headers, audit logging, monitoring, and dependency updates

Read SECURITY.md before connecting real accounts or credentials.

## Documentation

- Architecture: docs/ARCHITECTURE.md
- Security policy: SECURITY.md
- Contributing: CONTRIBUTING.md
- Terms template: docs/TERMS_TEMPLATE.md
- Privacy template: docs/PRIVACY_TEMPLATE.md
- Code of Conduct: CODE_OF_CONDUCT.md

## License

SecureSign is distributed under the MIT License. See LICENSE.

---

**SecureSign keeps the original interface and makes its authentication flows reusable. Real security still belongs to the backend.**
