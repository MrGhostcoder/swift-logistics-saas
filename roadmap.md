# SwiftTrack roadmap

## Safe admin transaction checks
- [ ] Exercise pending top-up approval and referral reversal using temporary customers only
- [ ] Check duplicate protection, balances and cleanup; fix any issues found

## Referrals
- [x] Add personal invite links, new-user attribution, and referral history
- [x] Credit inviter wallet coins at 10% of every approved referred USDT top-up, with duplicate/self-referral protection
- [x] Tested approved, rejected and repeated approval rewards (rolled-back data check)

## Mobile tracking
- [x] Compact tracking lookup/results and inline lightweight parcel scene
- [x] Verify real shipment lookup at 320px/390px and desktop, stopped parcel animation, reduced motion, and no 3D-engine requests

## Password recovery
- [x] Capture recovery callbacks before page initialization, forward old login links, and preserve recovery state across refresh
- [x] Add public reset-password page and repair reset links from sign-in and settings
- [x] Add password visibility eye controls to login, signup, and recovery forms
- [x] Verify password visibility controls, invalid reset links, reset request confirmation, and phone layout
- [ ] Verify emailed recovery link through password save — requires a fresh recovery email; no account password was changed during testing

- [x] Real USDT TRC20 wallet (TALCMZDwrXy9npuTG2sVZxALUgKUjSGneQ) saved in admin settings
- [x] On-chain auto-verification of USDT payments (TronGrid) → payments auto-approve and activate plans
- [ ] Vercel deployment — needs the user to connect the GitHub repo to Vercel (vercel.json is already in the repo)

## Notifications
- [x] In-app: bell + unread counter + live updates, history page, settings page, shipment status notifications, locked-down access rules
- [x] Browser push via Firebase Cloud Messaging: device registration, Enable Notifications button, backend sender triggered by new notifications
- [ ] Confirm a real push arrives on a real browser — needs the site published (the backend sender runs on the published site) and the user to click Enable Notifications
