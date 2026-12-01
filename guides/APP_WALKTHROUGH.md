# VetoID™ v2.1.0 — Visual App Walkthrough

![codebynikko Developer Logo](./screenshots/06-codebynikko-logo.png)

---

## Step 1 — App Launch: Staff Check-In & Venue QR Pairing

On launch, VetoID checks for automatic updates (`expo-updates` on native / `version.json` on web) and opens the **Staff Check-In & Venue Pairing** screen:
- Enter **Staff Name** and select **Position** (`Duty Manager`, `Security Staff`, `Bartender`, `Waiter`).
- Staff scan the **Venue Pairing QR Code** displayed on the Duty Manager's device (or enter the venue pairing code).
- Only a **Duty Manager** can create or modify the venue name and pairing code.

![VetoID Launch Staff Onboarding & Venue Pairing](./screenshots/01-staff-onboarding-launch.png)

---

## Step 2 — Live OLED Door Scanner & Integrated Headcount Bar

Once checked in, VetoID opens directly into the true-black (`#000000`) OLED viewfinder designed for dark hospitality venues:
- **Top Bar:** Brand mark, active staff role pill, `FS` (Fullscreen), `STANDBY` (when unlocked), `INFO` guide, `QR` modal, and live NZ blinking-colon clock.
- **Center Reticle:** ISO ID-1 alignment corners with glare tilt cue.
- **Headcount Strip:** `-1 OUT` / `+1 IN` door clicker displaying live occupancy vs venue capacity and active age policy (`R18` / `R20` / `R25`).
- **Thumb Zone:** Giant cyan `SCAN ID` trigger + 2×2 `TORCH`, `MANUAL DOB` (Smart Keypad), `TEST / DRILL` (includes Printable A4 Test IDs), and `SHIFT` (masked PIN gate).

![VetoID Live OLED Scanner Screen](./screenshots/05-live-scanner-screen.png)

---

## Step 3 — Full-Screen 5-State Verdicts, De-Escalation & Smart DOB

- **Verdict Overlay:** Full-bleed Emerald Green (`PASS 18+`), Crimson Red (`UNDER 18` with days-until-18 countdown), Amber (`EXPIRED`), Violet (`NOT ACCEPTED`), or Deep Crimson (`TRESPASSED`).
- **Sound & Haptics:** Distinct synthesized audio chimes/alarms paired with zero-look vibration patterns.
- **Smart DOB Keypad:** Disables impossible dates dynamically (days `01–31`, months `01–12` compatible with day, birth years prefixed strictly to `19..` or `20..`).
- **Admin Settings (Inside `SHIFT`):** Protected by Duty Manager role or masked **Device Override PIN** (configured in local `.env` / Admin Settings), providing Venue Setup, Staff Pairing QR, Combined Multi-Staff Venue Reports (CSV + Print), and Trespass Register.

---

## Step 4 — Public Patron Privacy QR Page (`?patron=1`)

Patrons at the door can scan the **Patron Privacy QR** (from the top-bar `QR` button or the `SHOW PATRON` refusal screen) to open the public zero-PII explanation page on their own phone:

![VetoID Public Patron Privacy & NZ Law Info Page](./screenshots/02-patron-privacy-page.png)

---

## Step 5 — Store-Compliant Public Privacy Policy & Support Pages

Hosted live on GitHub Pages for Google Play Store and Apple App Store compliance:

| Public Privacy Policy (`privacy.html`) | Public Support Page (`support.html`) |
| :---: | :---: |
| ![VetoID Privacy Policy](./screenshots/03-public-privacy-policy.png) | ![VetoID Support Page](./screenshots/04-public-support-page.png) |
