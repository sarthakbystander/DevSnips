# Verification Code (OTP 6-Digit)

A dark-first six-digit verification code input backed by a single native `<input autocomplete="one-time-code" inputmode="numeric">` so mobile SMS autofill, paste, selection, and password managers work natively.

- **Interactions & Motion:** Traveling shared focus ring, click-to-caret mapping, per-digit diagonal ripple, staggered completion sweep, and `prefers-reduced-motion` support.
- **Integration hook:** Dispatches a bubbling `otpcomplete` `CustomEvent` with `{ detail: { code } }` whenever six digits are entered (auto-focus is gated to top-level desktop windows so embedded iframes never steal focus).
- **Usage:** Copy `code.html` for the scoped fragment (`.ds-otp`) or open `preview.html` for the standalone demo. Assign unique IDs to `verify-code` and `verify-hint` when placing multiple OTP fields on one page.
