# SecureSign architecture

## High-level structure

SecureSign separates route composition, reusable UI, validation, and backend communication. Reusable modules are imported through the #lib package subpath import, declared in package.json so Vite and TypeScript resolve the same paths.

~~~text
src/
├── app.css
├── app.html
├── lib/
│   ├── auth/
│   │   ├── adapter.ts          # Demo adapter + configurable HTTP adapter
│   │   ├── client.ts           # Single integration switch
│   │   ├── types.ts            # Typed request and response contracts
│   │   ├── validators.ts       # Pure client-side UX validation
│   │   └── password-strength.ts
│   └── components/
│       ├── AuthFrame.svelte
│       ├── PasswordField.svelte
│       ├── PasswordStrength.svelte
│       ├── StatusMessage.svelte
│       └── SuccessPanel.svelte
└── routes/
    ├── +page.svelte
    ├── sign-up/
    ├── forgot-password/
    └── reset-password/
~~~

## Request flow

1. A route validates input for immediate user feedback.
2. The route calls the AuthAdapter interface.
3. The selected adapter either returns a demonstration result or sends a JSON request to a configured endpoint.
4. The backend validates and processes the request.
5. The route renders a success, error, or loading state from the adapter result.

No route is responsible for issuing cookies, hashing passwords, storing tokens, or deciding authorization.

## Adapter contract

The adapter exposes four operations:
- signIn
- signUp
- requestPasswordReset
- resetPassword

Implement the same interface to use another HTTP client, server actions, an identity provider, or a backend-for-frontend route. Keep real session management on the server.

## Styling strategy

The original SecureSign stylesheet is retained as src/app.css. Its CSS variables and established selectors remain the design foundation. Svelte components reuse those selectors to avoid creating a parallel design system.
