# Verification Code (OTP 6-Digit)

A dual-theme (light/dark) six-digit verification code input backed by a single native `<input autocomplete="one-time-code" inputmode="numeric">` so mobile SMS autofill, paste, selection, and password managers work natively.

- **Theming:** Responds to `.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme`. `preview.html` includes a standalone theme toggle synced to `localStorage`.
- **Integration hook:** Dispatches a bubbling `otpcomplete` `CustomEvent` with `{ detail: { code } }` whenever six digits are entered (auto-focus is gated to top-level desktop windows so embedded iframes never steal focus).
- **Usage:** Copy `code.html` for the scoped fragment (`.ds-otp`) or open `preview.html` for the standalone demo. Assign unique IDs to `verify-code` and `verify-hint` when placing multiple OTP fields on one page.
