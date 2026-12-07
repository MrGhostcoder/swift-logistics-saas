<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Public tracking uses an inline SVG ParcelScene with a single short CSS animation, never the Three.js scene. Why: it renders without media downloads or WebGL initialization on phones, with reduced-motion support.
- Password fields use shared PasswordInput; root layout captures PASSWORD_RECOVERY before child effects, stores a user-bound expiring tab marker, and forwards legacy callbacks to /reset-password, which validates the user and relies on Auth's recovery enforcement. Why: callback hashes are cleared during initialization, so page-local detection misses valid sessions; markers survive refresh but never grant server privileges.
- Shipping carriers are defined once in `src/lib/carriers.ts` (logos as inline SVG paths in `src/lib/carrier-paths.ts`, only from CC0/MIT sources like Simple Icons; carriers without a freely licensed logo use a `mark` lettermark; brand colors as `--carrier-*` tokens in `src/styles.css`); `tracking_codes.carrier` stores the carrier id. Why: one list drives the picker and every display, inline SVGs work on any host, and non-commercial logo sets can't be used in a paid product.
- Notifications are rows in `public.notifications` written only by database functions/triggers (users can only flip `read` or delete their own); the bell subscribes to them live, and an after-insert trigger pings `/api/public/push/dispatch`, which claims each row once and sends browser push through the Firebase Cloud Messaging connector. Why: one write path feeds in-app, history and push, and the public sender can't be abused to choose content or recipients.
- Referral bonuses are an append-only `referral_rewards` ledger written by a wallet-transaction approval trigger and added in `wallet_balance`. Why: manual and on-chain approvals share one idempotent credit path and users cannot write rewards.
