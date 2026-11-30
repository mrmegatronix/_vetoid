# VetoID™ — Technical & Product Specification Info Sheet

**Product:** VetoID — New Zealand Hospitality 18+ ID Scanner  
**Version:** `2.1.0` (`versionCode: 4` / `buildNumber: "4"`)  
**Developer:** codebynikko • **Package / Bundle ID:** `nz.vetoid.scanner`  
**Platforms:** Android (APK & Play Store AAB), iOS (App Store / TestFlight), Fullscreen Web PWA

---

## 1. Regulatory & Compliance Scope
| Standard / Legislation | Implementation |
| :--- | :--- |
| **Sale and Supply of Alcohol Act 2012 (SSAA 2012)** | Strict allowlist: Current NZ Driver Licence, Kiwi Access / legacy HNZ 18+ Card, Current NZ/Overseas Passport. Hard-rejects overseas driver licences, expired IDs, temporary paper licences, student IDs, SuperGold, Community Services, and Firearms licences. |
| **Sale and Supply of Alcohol Amendment Regulations 2026** | Built-in ISO/IEC 18013-5 (`mdoc://`) & DISTF Act 2023 accredited Digital ID QR verifier (`govt.nz`, `dia.govt.nz`, `nzta.govt.nz`, `hospitalitynz.org.nz`) with `<=120s` anti-replay screenshot protection. |
| **NZ Privacy Act 2020 (IPPs 1, 3, 4, 9)** | 100% on-device volatile RAM processing; zero patron PII persisted or transmitted; IPP 3 entry signage bundled; IPP 4 Manual DOB visual check bypass included. |
| **OPC Biometric Processing Privacy Code** | Zero facial recognition, zero biometric templates; human-only visual photo likeness check. |
| **NZ Trespass Act 1980** | Optional local PIN-gated venue Trespass Register with automatic 2-year default expiry and scan-time match alerting. |

---

## 2. Core Technical Architecture
* **Framework:** React Native `0.88` + Expo SDK `58` + TypeScript `6.0` (`0` type errors, `18/18` Vitest domain tests).
* **On-Device OCR Engines:**
  - **Native Android / iOS:** Google ML Kit Text Recognition (`@react-native-ml-kit/text-recognition`) — 100% offline, `<150ms`.
  - **Web / PWA:** Tesseract.js WASM worker with grayscale/contrast reticle cropping and immediate canvas buffer zeroing.
* **Passport Verification:** Deterministic ICAO 9303 TD3 2-line MRZ parser with `7-3-1` Mod-10 check-digit verification + ICAO 9303 BAC MRZ key derivation (`epassportNfc.ts`, trust bundle `ICAO-CSCA-NZ-2026.11`).
* **Tamper-Evident Audit Logging:** Pure-JS SHA-256 hash chain (`auditHashChain.ts`) linking every anonymous `Pacific/Auckland` scan timestamp for venue CCTV correlation and NZ Police / DLC inspections.
* **Security & Device Hardening:**
  - Android `FLAG_SECURE` & iOS screen-capture prevention (`expo-screen-capture`).
  - `android:allowBackup="false"`, `ITSAppUsesNonExemptEncryption: false`, Apple `privacyManifests`.
  - Masked PIN entry (`secureTextEntry={true}`), Staff PIN (`EXPO_PUBLIC_STAFF_PIN`), Duty Manager Device Override PIN (`EXPO_PUBLIC_OVERRIDE_PIN`), and monotonic `ClockTamperGuard` against offline clock manipulation.
* **Observability & Auto-Updates:**
  - Expo Observe SDK 58 (`ObserveRoot.wrap` + `markInteractive()`).
  - Automatic launch update check via `expo-updates` (native OTA) and cache-busted `version.json` auto-reload (web).

---

## 3. Feature Summary Matrix
| Category | Capabilities |
| :--- | :--- |
| **Door Scanning** | Live camera viewfinder, torch toggle, anti-glare cues, 5-state full-screen colour/haptic/audio verdicts, `<25` Ask-25 reminder, `SHOW PATRON` legal de-escalation card, Smart DOB Keypad (`01–31`, `01–12`, `19../20..`). |
| **Shift & Venue Ops** | Launch Staff Check-In (Name + Role: Duty Manager, Security Staff, Bartender, Waiter), Duty Manager–only Venue Setup & Pairing QR (`vetoid://pair`), multi-staff Combined Venue End-of-Shift Reports (CSV + Print), integrated `-1 OUT` / `+1 IN` venue capacity bar, OLED Quick Standby blackout mode. |
| **Training & Sharing** | 30-second built-in 5-card practice drill, Printable A4 Test IDs (`expo-print`), offline 3-tab QR modal (`PATRON INFO`, `ANDROID APK`, `WEB APP`). |

---

## 4. Minimum Hardware & Environment Requirements
* **Android:** Android 7.0+ (API 24+, `targetSdk 36`), rear autofocus camera + LED flash, optional NFC antenna.
* **iOS:** iOS 15.1+, rear camera + LED flash, optional CoreNFC.
* **Web / PWA:** HTTPS browser (Chrome / Safari / Edge) with WebRTC `getUserMedia` camera access.
* **Operating Cost:** `$0.00` per scan (zero cloud OCR API fees; 100% offline capable).
