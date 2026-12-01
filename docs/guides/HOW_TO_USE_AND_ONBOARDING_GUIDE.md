# VetoID™ — How-to-Use & Staff Onboarding Guide

**Version:** 2.1.0 • **Developer:** codebynikko (Aotearoa New Zealand) • **Compliance:** NZ Sale and Supply of Alcohol Act 2012 (SSAA 2012) & Privacy Act 2020

---

## 1. Quick-Start Onboarding (60 Seconds)

### A. Duty Manager First-Time Venue Setup (Once Per Venue)
1. Launch **VetoID** on the Duty Manager's phone.
2. On the **Staff Check-In & Venue Pairing** screen:
   - Enter your **Staff Name**.
   - Select **Duty Manager** (only the Duty Manager profile can create or edit a venue).
   - Enter the **Venue Name** (e.g., *The Harbour Bar*) and tap **NEW** to generate a **Venue Pairing Code** (e.g., `NZ-7429`).
   - Tap **START SHIFT SCANNER**.
3. Open **SHIFT** → enter the masked **Staff PIN** (configured in your venue's private `.env`) → tap **ADMIN SETTINGS & REPORTS**.
4. Configure your venue defaults:
   - **Minimum Entry Age:** `R18`, `R20`, or `R25`.
   - **Venue Capacity Limit:** `100`, `150`, `250`, or `500`.
   - **Device Override PIN:** Set or update the masked Duty Manager override PIN (configured in your venue's private `.env`).
5. Tap **SAVE VENUE & GENERATE QR** to display the **Staff Launch Pairing QR Code**.

### B. Door, Bar & Wait Staff Shift Check-In (15 Seconds)
1. Launch **VetoID** (the app automatically checks for and applies updates on launch).
2. Enter your **Staff Name** and choose your position (**Security Staff**, **Bartender**, or **Waiter**).
3. Tap **SCAN VENUE QR FROM DUTY MANAGER** and scan the QR code on the Duty Manager's screen (or type the Venue Pairing Code manually).
4. Tap **START SHIFT SCANNER** — your device is now paired to the venue's policy, capacity limit, and end-of-shift combined report.

### C. 30-Second Staff Practice Drill & Printable Test IDs
1. Tap **TEST / DRILL** in the bottom thumb zone.
2. Tap **PRINT A4 TEST IDs TO PRINTER** to print 4 synthetic ISO-sized NZ practice cards (Valid 24yo NZDL, Under-18 Kiwi Access, Expired NZ Passport MRZ, NSW Overseas Driver Licence).
3. Practise scanning the printed cards or tapping any of the 5 synthetic drill cards (including **NZ Digital ID — Govt.nz DISTF**) to learn every verdict colour, sound, and haptic vibration before doors open.

---

## 2. Live Door Operations Loop (1–2 Seconds Per Patron)

1. **Align ID:** Hold a current **NZ Driver Licence**, **Kiwi Access / 18+ Card**, **Passport MRZ**, or **Accredited NZ Digital ID QR** inside the cyan reticle frame. Tilt glossy cards slightly to eliminate glare; tap **TORCH** in dim entrances.
2. **Tap `SCAN ID`** (Digital ID QRs auto-trigger on native Android/iOS).
3. **Read Full-Screen Verdict & Feel Haptic / Audio Cue:**

| Verdict | Colour | Audio & Haptics | Staff Action |
| :--- | :--- | :--- | :--- |
| **PASS 18+** | Emerald Green (`#00C853`) | Ascending chime • 1 short tap | Visually match patron face to ID photo; check yellow `<25` cue if under 25 |
| **UNDER 18** | Crimson Red (`#D50000`) | Triple alarm buzz • 3 heavy buzzes | Refuse entry politely; shows days until 18th birthday |
| **EXPIRED** | Amber (`#FFAB00`) | Descending double-beep • 2 pulses | Refuse entry — expired IDs are invalid under s 5(1) SSAA 2012 |
| **NOT ACCEPTED** | Violet (`#AA00FF`) | Dissonant reject tone • 2 pulses | Refuse entry — overseas driver licences & student IDs are not accepted in NZ |
| **TRESPASSED** | Deep Crimson (`#99001A`) | High-low siren • 4 heavy buzzes | **DO NOT ADMIT** — active NZ Trespass Act 1980 notice; notify Duty Manager |

4. **De-Escalate Refusals:** On any reject screen, tap **SHOW PATRON** to flip to a calm NZ legal notice, or tap **SHOW PATRON PRIVACY QR** so the patron can scan and read about VetoID's zero-PII privacy guarantee.
5. **Worn Cards / Visual Check Bypass (IPP 4):** Tap **MANUAL DOB** to use the **Smart DOB Keypad** (automatically blocks impossible days, months `>12`, and years outside `19..`/`20..`).
6. **Track Venue Headcount:** Use **-1 OUT** and **+1 IN** on the integrated capacity bar (auto-increments `+1` on `PASS` when enabled; turns amber at `90%` and red at `100%`).

---

## 3. Quick Standby, Trespass Register & End-of-Shift Combined Backup

* **Keep Unlocked (Quick Standby):** Toggle **Keep unlocked for quick standby** when entering your masked PIN. Tap **STANDBY** in the top bar during quiet periods to dim to OLED black and pause the camera; tap anywhere to wake instantly without re-entering the PIN. Tap **LOCK SESSION** when handing over the phone.
* **Trespassed Patrons (Banned List):** Open **SHIFT** → **BANNED LIST** to record a patron under the NZ Trespass Act 1980 (Name, ID Ref e.g. `AB123456`, optional DOB, Reason, default +2 yr expiry). Scanning a matching ID triggers the full-screen `TRESPASSED` alarm.
* **End-of-Shift Backup & Venue Combining:**
  1. Each staff member opens **SHIFT** → taps **SYNC SHIFT DATA TO DUTY MANAGER** (copies/shares anonymous shift totals JSON) and **END SHIFT & BACKUP CSV** (saves local archive + SHA-256 hash-chained CCTV timestamp CSV).
  2. The Duty Manager opens **SHIFT** → **ADMIN SETTINGS & REPORTS**, pastes/imports each staff member's sync data under **COMBINE STAFF SHIFT DATA**, and taps **EXPORT VENUE CSV** or **PRINT REPORT** for a unified venue end-of-day record.
