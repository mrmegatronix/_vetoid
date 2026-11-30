# VetoID™ — Data Privacy Policy, Terms & Conditions, and End User License Agreement (EULA)

**Effective Date:** 30 November 2026  
**Product:** VetoID™ (`nz.vetoid.scanner`, v2.1.0+)  
**Publisher / Developer:** codebynikko (Aotearoa New Zealand)  
**Contact:** whitecomet2014@gmail.com • https://mrmegatronix.github.io/_vetoid/support.html

---

## PART A — DATA PRIVACY POLICY (NZ PRIVACY ACT 2020)

### 1. Core Zero-PII Principle
VetoID is engineered as a **100% on-device, zero-retention** age-verification utility for licensed New Zealand hospitality venues. VetoID does **not** upload, transmit, sell, broker, or retain patron identity photographs, full names, residential addresses, dates of birth, driver licence numbers, or passport numbers.

### 2. Information Privacy Principles (IPPs) Alignment
* **IPP 1 (Purpose & Data Minimisation):** Camera frames, OCR text, MRZ strings, and accredited NZ Digital ID QR payloads are processed strictly in volatile memory (RAM) to determine statutory age eligibility (`18+`/`20+`/`25+`) and document currency (unexpired). All extracted text and image buffers are purged immediately upon verdict dismissal.
* **IPP 3 (Transparency):** Venues deploying VetoID must display clear entry signage (bundled in-app and accessible via the Patron Info QR at `https://mrmegatronix.github.io/_vetoid/?patron=1`) explaining verification purpose, zero retention, and manual check rights.
* **IPP 4 (Manner of Collection):** Patrons declining electronic scanning may request a manual visual check at any time via the in-app **Manual DOB** fallback.
* **IPP 5 & IPP 9 (Security & Zero Retention):** Android `FLAG_SECURE`, iOS screen-capture protection, and OS cloud-backup exclusions (`allowBackup="false"`) prevent accidental capture or persistence of patron ID frames.

### 3. No Biometric Processing
VetoID does **not** perform facial recognition, automated 1:1 face-to-photo matching, 1:N watchlist matching, or biometric template extraction. Visual comparison of a patron to their physical or digital ID photograph is performed exclusively by human venue staff. Consequently, VetoID operates outside the scope of automated biometric systems regulated under the Office of the Privacy Commissioner (OPC) Biometric Processing Privacy Code.

### 4. Anonymous Operational Audit Logs & CCTV Correlation
VetoID records strictly anonymous local shift statistics (`totalScanned`, `pass`, `underAge`, `expired`, `invalidDoc`, `faceMismatchRefusals`, `peakHeadcount`) and SHA-256 hash-chained `Pacific/Auckland` scan timestamps paired with staff role. These records contain **zero patron personal information** and may be exported by venue management for Host Responsibility, District Licensing Committee (DLC), or NZ Police inspections and venue CCTV timestamp correlation.

### 5. Optional Local Venue Trespass Register
Where a venue elects to use the PIN-gated **Trespass Register** to enforce lawful notices under the **New Zealand Trespass Act 1980**, all records remain stored strictly locally on the venue's device. The licensed venue acts as the sole "agency" under the Privacy Act 2020 responsible for notice accuracy, proportionality, signage, and timely deletion upon expiry (maximum 2 years under the Trespass Act 1980).

### 6. Telemetry & Crash Diagnostics
VetoID may collect anonymous app startup performance telemetry (Time-to-First-Render / Time-to-Interactive via Expo Observe) to maintain application reliability. Zero patron data, camera frames, or ID text is ever included in telemetry.

---

## PART B — TERMS & CONDITIONS OF USE

1. **Intended Use:** VetoID is designed exclusively as a decision-support tool for staff and licensees of licensed hospitality venues, clubs, events, and bottle stores in New Zealand.
2. **Statutory Responsibility (SSAA 2012):** Under the **New Zealand Sale and Supply of Alcohol Act 2012**, the licensee, Duty Manager, and serving/door staff retain **sole and ultimate legal responsibility** for verifying patron age, refusing service to minors or intoxicated persons, and inspecting physical ID security features (holograms, lamination, tactile embossing, and photographic likeness).
3. **Counterfeit Limitation:** Standard smartphone cameras cannot reliably detect high-grade physical counterfeits, UV inks, or microprinting. VetoID assists with date math, expiry detection, MRZ check digits, and accredited Digital ID verification; it does **not** replace mandatory human physical inspection.
4. **Venue Governance:** Only authorised Duty Managers should configure venue settings, pairing codes, age policies, capacity limits, and Device Override PINs. Venues are responsible for maintaining accurate device date/time settings and rotating default PINs prior to live deployment.
5. **Updates:** VetoID automatically checks for software updates on launch (`expo-updates` / web version check) to maintain regulatory accuracy and security.

---

## PART C — END USER LICENSE AGREEMENT (EULA)

1. **License Grant:** Subject to compliance with these Terms, **codebynikko** grants you a limited, non-exclusive, non-transferable, revocable license to install and operate VetoID on authorised Android, iOS, or web devices for lawful hospitality age-verification purposes.
2. **Restrictions:** You may not reverse-engineer, decompile, redistribute, resell, or modify VetoID to harvest, scrape, or retain patron personal information in violation of the NZ Privacy Act 2020.
3. **Intellectual Property:** All rights, title, and interest in VetoID™, the `codebynikko` brand mark, source code, and documentation remain the exclusive property of **codebynikko** (`© 2026 codebynikko. All rights reserved.`).
4. **Disclaimer of Warranties:** TO THE MAXIMUM EXTENT PERMITTED BY NEW ZEALAND LAW (INCLUDING THE CONSUMER GUARANTEES ACT 1993 WHERE ACQUIRED FOR BUSINESS PURPOSES), VETOID IS PROVIDED **"AS IS"** AND **"AS AVAILABLE"** WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING ACCURACY OF OPTICAL CHARACTER RECOGNITION IN LOW-LIGHT CONDITIONS OR COUNTERFEIT DETECTION.
5. **Limitation of Liability:** To the fullest extent permitted by law, **codebynikko** shall not be liable for any indirect, incidental, consequential, or statutory penalties, licensing fines, suspension of liquor licences, or damages arising out of reliance on VetoID without mandatory human visual and physical ID inspection.
6. **Governing Law:** This Agreement is governed by and construed in accordance with the laws of **New Zealand**, and the parties submit to the non-exclusive jurisdiction of the courts of New Zealand.
