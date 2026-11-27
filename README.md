<div align="center">

<!-- Replace this placeholder with your hosted project banner image -->
<img src="https://via.placeholder.com/1200x360/06090C/55D6E8?text=PRIVACY+SHIELD+AI+%E2%80%94+Spatial+Privacy+Intelligence+Command+Center" alt="PRIVACY SHIELD AI Banner Placeholder" width="100%" />

<br />

# PRIVACY SHIELD AI

**Frontend-Only, Zero-Persistence Spatial PII Detection, Exposure Analysis & Selective Redaction Command Center**

[![React](https://img.shields.io/badge/React-18.3.1-55D6E8?style=for-the-badge&logo=react&logoColor=06090C)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=06090C)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Recharts](https://img.shields.io/badge/Recharts-2.15.0-4CD4A9?style=for-the-badge)](https://recharts.org/)
[![GSAP](https://img.shields.io/badge/GSAP-3.12.5-88CE02?style=for-the-badge)](https://gsap.com/)
[![Privacy](https://img.shields.io/badge/Zero_Persistence-Browser_RAM_Only-059669?style=for-the-badge)](#13-privacy-and-security)

[Repository](https://github.com/kadbhanesarthak9-hub/promptwars) &bull; [Features](#4-key-features) &bull; [Architecture](#7-project-architecture) &bull; [Installation](#8-installation-and-setup) &bull; [How It Works](#11-how-it-works) &bull; [Privacy & Security](#13-privacy-and-security)

</div>

---

## Table of Contents

1. [Project Title & Overview](#1-project-title--overview)
2. [Introduction](#2-introduction)
3. [Project Banner](#3-project-banner)
4. [Key Features](#4-key-features)
5. [Screenshots](#5-screenshots)
6. [Technology Stack](#6-technology-stack)
7. [Project Architecture](#7-project-architecture)
8. [Installation and Setup](#8-installation-and-setup)
9. [Prerequisites](#9-prerequisites)
10. [Running the Application](#10-running-the-application)
11. [How It Works](#11-how-it-works)
12. [Main Modules](#12-main-modules)
13. [Privacy and Security](#13-privacy-and-security)
14. [Configuration](#14-configuration)
15. [Project Folder Structure](#15-project-folder-structure)
16. [Available Scripts](#16-available-scripts)
17. [Future Improvements](#17-future-improvements)
18. [Contributing Guidelines](#18-contributing-guidelines)
19. [License](#19-license)
20. [Author and Project Information](#20-author-and-project-information)

---

## 1. Project Title & Overview

**PRIVACY SHIELD AI** is a browser-native data privacy inspection and redaction workspace built with React, Vite, Tailwind CSS, Three.js, GSAP, and Recharts. Designed around a **Spatial Privacy Intelligence Command Center** aesthetic with dual **Dark Mode** (`Obsidian Command` & `Deep Ice Navy`) and **Light Mode** (`Clean Arctic`), it lets users scan pasted text or plain-text files locally in volatile browser memory, inspect risk posture across interactive 3D/2D spatial visualizations, selectively toggle individual PII matches or whole classes, and export redacted `.txt` outputs without transmitting any document or personal data over a network.

> [!NOTE]
> **Implementation Transparency:** PRIVACY SHIELD AI is a **100% frontend-only** application with no backend server, no database, and no external AI API integration. All PII detection uses deterministic client-side regex and context-aware pattern rules ([`src/utils/piiUtils.js`](src/utils/piiUtils.js)), accompanied by illustrative in-memory sample records for demonstration.

---

## 2. Introduction

Accidental leakage of Personally Identifiable Information (PII) across pasted text, CSV exports, HR records, and KYC snippets is a recurring compliance and security risk—yet uploading sensitive documents to cloud SaaS tools or third-party AI APIs introduces external data custody concerns.

**PRIVACY SHIELD AI** addresses this entirely on the client side:
- **Zero remote data transfer:** Production builds enforce `connect-src 'none'` via Content Security Policy (`vite.config.js`), preventing outbound network requests from the browser.
- **Deterministic character-offset redaction:** Every detected span records exact `[start, end)` character offsets so inline highlighting and partial/selective redaction never corrupt surrounding text.
- **Volatile memory lifecycle:** Scanned text, files, detections, and session logs live exclusively in React state and clear automatically on page unload (`beforeunload` / `pagehide`) or via one-click **Wipe All Memory**. Only the non-sensitive UI theme preference is saved in `localStorage`.

---

## 3. Project Banner

> Replace the placeholder image path in the header or below with your final `.png` / `.webp` banner asset (for example `docs/assets/banner.png`).

```markdown
![PRIVACY SHIELD AI Command Center Banner](./docs/assets/banner-placeholder.png)
```

---

## 4. Key Features

| Capability | Implementation Status | Technical Details |
| :--- | :--- | :--- |
| **8-Category Deterministic PII Detector** | Implemented (`piiUtils.js`) | Detects **Full Name** (including hyphenated names), **Date of Birth**, **Email**, **Phone** (with invoice/order/ID false-positive filtering), **Residential Address**, **Aadhaar Number**, **PAN Number**, and **Bank Account Details**. |
| **3D Spatial Network Globe + 2D Fallback** | Implemented (`SpatialGlobe.jsx`) | Lazy-loaded Three.js WebGL orbital sphere plotting active session scan nodes by risk tier, great-circle telemetry arcs, mouse orbit damping, `IntersectionObserver` pausing, WebGL error boundary, and automatic 2D Canvas fallback (`SpatialGlobeFallback.jsx`). |
| **Spatial Privacy Radar** | Implemented (`PrivacyRadar.jsx`) | Interactive concentric severity-ring SVG sweep (`High` inner, `Medium` mid, `Low` outer) synced with category filters and inline entity toggles. |
| **Granular Redaction Studio & TXT Export** | Implemented (`RedactionPage.jsx`) | Side-by-side original vs. sanitized view, per-entity or per-category toggling, 3 placeholder styles (`bracketed`, `masked`, `hashed`), clipboard copy, and sanitized filename export via Blob URLs. |
| **Dark & Light Mode Switching** | Implemented (`glassTheme.css`, `themePalette.js`) | Sun/Moon toggle in navbar + Atmosphere switcher in Settings (`Obsidian Dark`, `Deep Ice Navy`, `Clean Light`) using CSS variables & RGB channels, persisted safely in `localStorage` (`privacy_shield_theme_v1`). |
| **In-Memory Vault, History & Analytics** | Implemented (`DashboardPage`, `AnalyticsPage`, `SecurityVaultPage`, `HistoryPage`) | Recharts visualizations (Area, Bar, Donut Pie, Polar Radar), searchable/filterable paginated history ledger, ephemeral vault view, and Confirmation-guarded `Wipe All Memory`. |
| **Input & Resource-Exhaustion Guards** | Implemented (`UploadDropzone.jsx`, `ScannerPage.jsx`) | Rejects unsupported file extensions, empty files, files over `5 MB`, and binary null-byte payloads disguised as TXT/CSV; truncates pasted/text input cleanly at `100,000` characters; sanitizes exported filenames. |
| **Binary PDF / DOCX Handling** | Simulated Demo Mode | Binary parsing libraries are excluded in browser-only mode to avoid client parser attack surface; uploading `.pdf` or `.docx` intentionally loads safe illustrative preview samples (`simulateBinaryFileScan`). |
| **Accessibility & Motion Safety** | Implemented (`usePrefersReducedMotion.js`) | Respects `prefers-reduced-motion` across GSAP transitions, Three.js globe rotation, 2D canvas animation, scanner beams, and radar sweeps; supports keyboard focus rings and `Escape` modal dismissal. |

---

## 5. Screenshots

> Add captured screenshots to a `docs/screenshots/` folder and update the paths below.

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Command Center — Dark Mode (3D Spatial Globe)</strong><br />
      <img src="https://via.placeholder.com/640x360/06090C/55D6E8?text=Dashboard+Command+Center+(Dark+Mode)" alt="Dashboard Dark Mode Placeholder" /><br />
      <sub>Route: <code>/</code> &bull; Interactive Three.js WebGL globe, KPI cards, and Recharts telemetry</sub>
    </td>
    <td align="center" width="50%">
      <strong>Command Center — Light Mode</strong><br />
      <img src="https://via.placeholder.com/640x360/F4F7FB/0284C7?text=Dashboard+Command+Center+(Light+Mode)" alt="Dashboard Light Mode Placeholder" /><br />
      <sub>Route: <code>/</code> &bull; Clean Arctic off-white surface, white cards, and navy contrast</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>AI Privacy Scanner Bay</strong><br />
      <img src="https://via.placeholder.com/640x360/0B1218/55D6E8?text=AI+Privacy+Scanner+Bay" alt="Scanner Bay Placeholder" /><br />
      <sub>Route: <code>/scanner</code> &bull; Dropzone, text buffer, synthetic presets, and scan beam</sub>
    </td>
    <td align="center" width="50%">
      <strong>Privacy Radar &amp; Detection Matrix</strong><br />
      <img src="https://via.placeholder.com/640x360/0B1218/4CD4A9?text=Privacy+Radar+%26+8-Axis+Signature" alt="Privacy Radar Placeholder" /><br />
      <sub>Route: <code>/radar</code> &bull; Severity orbital sweep, Recharts RadarChart, and token highlights</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Redaction Studio &amp; TXT Export</strong><br />
      <img src="https://via.placeholder.com/640x360/0B1218/E8B65A?text=Redaction+Studio+Split+Comparison" alt="Redaction Studio Placeholder" /><br />
      <sub>Route: <code>/redaction</code> &bull; Side-by-side comparison, token style selector, and export</sub>
    </td>
    <td align="center" width="50%">
      <strong>Session-Only Security Vault &amp; History</strong><br />
      <img src="https://via.placeholder.com/640x360/0B1218/F16B76?text=Security+Vault+%26+Memory+Wipe" alt="Security Vault Placeholder" /><br />
      <sub>Routes: <code>/vault</code> &amp; <code>/history</code> &bull; Volatile RAM records and confirmation-guarded wipe</sub>
    </td>
  </tr>
</table>

---

## 6. Technology Stack

| Layer | Technologies Used | Purpose in Codebase |
| :--- | :--- | :--- |
| **UI Framework** | React `18.3.1`, React DOM `18.3.1` | Component rendering and ephemeral client state management |
| **Routing** | React Router DOM `7.18.7` | Client-side routing across all 9 command views |
| **Build & Tooling** | Vite `6.0.5`, `@vitejs/plugin-react` `4.3.4` | Fast HMR dev server (`:5174`), chunk splitting, and CSP injection plugin |
| **Styling System** | Tailwind CSS `3.4.17`, PostCSS `8.4.49`, Autoprefixer `10.4.20` | Utility-first layout paired with CSS custom-property theme variables |
| **3D Visualization** | Three.js `0.187.0` | Lazy-loaded interactive WebGL spatial globe with GPU disposal & 2D fallback |
| **Data Charts** | Recharts `2.15.0` | Responsive Area, Bar, Pie/Donut, and Radar visualizations |
| **Motion & Animations** | GSAP `3.12.5`, `@gsap/react` `2.1.2` | Staggered panel entrance, scanning beam, telemetry pulse, counter motion |
| **Icons & Fonts** | Lucide React `0.469.0`, `@fontsource/manrope`, `@fontsource/jetbrains-mono` | crisp vector UI icons & locally bundled typography (zero external CDNs) |
| **Backend / DB** | **None (Frontend-Only)** | Deliberately omitted to guarantee zero remote data transmission or storage |

---

## 7. Project Architecture

The application follows a layered single-page client architecture centered around [`PrivacyContext.jsx`](src/context/PrivacyContext.jsx):

1. **Application Shell (`src/components/layout/`):** `AppLayout` composes the animated spatial grid backdrop, collapsible `AppSidebar` (with mobile drawer), sticky `TopNavigation` (with breadcrumb telemetry, quick links, and Sun/Moon theme toggle), `PageTransition`, `Footer`, and `ToastContainer`.
2. **Ephemeral State Hub (`src/context/PrivacyContext.jsx`):** Holds `scans`, `activeScanId`, `activityLog`, `metrics`, `toasts`, and `settings` strictly in browser memory. Syncs `data-theme` (`graphite` / `ice` / `light`) onto `<html>` and persists only the UI theme key (`privacy_shield_theme_v1`) to `localStorage`.
3. **Deterministic Engine (`src/utils/piiUtils.js`):** Pure JavaScript functions execute PII pattern matching (`detectMockPIIFromText`), weighted risk calculation (`computeRiskSummary`), span conflict resolution, exact-offset redaction (`buildRedactedText`), highlight segmentation (`getHighlightSegments`), null-byte inspection, and download filename sanitization.
4. **Spatial Visualization Engine (`src/components/spatial/` & `src/components/radar/`):** `SpatialGlobe` checks browser WebGL capability, code-splits `SpatialGlobeWebGL` via `React.lazy`, drops cleanly into `SpatialGlobeFallback` if WebGL is unavailable or fails context creation, and shares coordinate geometry (`globeNodes.js`) and light/dark palettes (`themePalette.js`).

---

## 8. Installation and Setup

### Clone the Repository

```bash
git clone https://github.com/kadbhanesarthak9-hub/promptwars.git
cd promptwars
```

> If your local working directory is already named `ai detection`, run commands from inside that project root folder where `package.json` is located.

### Install Dependencies

```bash
npm install
```

*(On Windows PowerShell where `npm.ps1` execution policy is restricted, use `npm.cmd install`.)*

---

## 9. Prerequisites

- **Node.js** (LTS v18+ or v20+ recommended for Vite 6)
- **npm** (bundled with Node.js)
- Any modern desktop or mobile web browser (WebGL recommended for the 3D globe; browsers without WebGL automatically render the 2D Canvas fallback)

---

## 10. Running the Application

### Development Server

Starts Vite on `http://localhost:5174` (configured in `vite.config.js`):

```bash
npm run dev
```

*(Windows PowerShell alternative: `npm.cmd run dev`)*

### Production Build & Local Preview

Builds optimized static bundles into `dist/` with strict production CSP (`connect-src 'none'`):

```bash
npm run build
npm run preview
```

---

## 11. How It Works

```text
  [1. Ingestion (/scanner)]
     Upload TXT/CSV (< 5 MB) or paste text (<= 100,000 chars)
     (PDF/DOCX -> safe simulated demo preview; null-bytes rejected)
               |
               v
  [2. Deterministic Detection (piiUtils.js)]
     Scans 8 PII classes -> records exact [start, end) offsets -> computes 0-100 risk score
               |
               v
  [3. Spatial Inspection (/, /radar, /results, /analytics)]
     Plots scan nodes on 3D/2D SpatialGlobe & severity rings on PrivacyRadar
     Toggle individual PII matches or bulk categories inline
               |
               v
  [4. Selective Redaction & Export (/redaction)]
     Apply [CATEGORY REDACTED], bullet mask (••••), or [SHIELD-CATEGORY-HASH]
     Copy to clipboard or download <sanitized_name>_redacted.txt
               |
               v
  [5. Volatile Lifecycle (/vault, /history)]
     Lives strictly in browser RAM -> purged on Wipe All Memory or tab close/reload
```

---

## 12. Main Modules

### Routes & Pages (`src/App.jsx`, `src/pages/`)

| Route | Module | Role |
| :--- | :--- | :--- |
| `/` | `DashboardPage.jsx` | Command Center with interactive `SpatialGlobe`, live KPI `MetricCard`s, top threat category bars, ephemeral event feed, risk & category charts, and quick record locks |
| `/scanner` | `ScannerPage.jsx` | Drag-and-drop `UploadDropzone`, text terminal with `100,000`-character counter, synthetic KYC/HR/Finance presets, animated `ScanProgress`, and immediate category chips |
| `/radar` | `PrivacyRadarPage.jsx` | Concentric severity `PrivacyRadar` sweep, Recharts 8-axis `RadarChart`, category filter chips, and `PIIHighlight` inspector |
| `/results` | `ResultsPage.jsx` | Detailed detection summary, 8-category arm/skip control cards, annotated text highlights, and offset/confidence entity ledger |
| `/analytics` | `AnalyticsPage.jsx` | Session risk & entity trajectory `AreaChart`, severity tier `PieChart`, category `BarChart`, and classifier table derived from live session scans |
| `/redaction` | `RedactionPage.jsx` | Side-by-side original vs. sanitized comparison, redaction token style switcher (`bracketed` / `masked` / `hashed`), clipboard copy, and `.txt` export |
| `/vault` | `SecurityVaultPage.jsx` | Privacy architecture summary and card view of temporary RAM scan buffers with per-record inspect/redact/delete and `Wipe All Memory` |
| `/history` | `HistoryPage.jsx` | Searchable, filterable (`Risk`, `Status`), and paginated (`6` items/page) session scan table |
| `/settings` | `SettingsPage.jsx` | Session operator profile, `Obsidian Dark` / `Deep Ice Navy` / `Clean Light` theme selector, default mask style, 8 PII rule toggles, toast preferences, Restore Demo Samples & Wipe All Memory |

### Core Components (`src/components/`)

- `components/spatial/SpatialGlobe.jsx`, `SpatialGlobeWebGL.jsx`, `SpatialGlobeFallback.jsx`, `globeNodes.js` — Code-split 3D Three.js globe + automatic 2D Canvas fallback.
- `components/radar/PrivacyRadar.jsx` — Interactive SVG severity-ring radar.
- `components/scanner/UploadDropzone.jsx` — Client-side validated file staging zone with GSAP scanner beam.
- `components/ui/` — Reusable spatial primitives (`GlassPanel`, `MetricCard`, `AnimatedChart`, `AnimatedCounter`, `ScanProgress`, `PIIHighlight`, `RiskBadge`, `ConfirmationDialog`, `EmptyState`, `LoadingSkeleton`, `PageTransition`, `SectionHeader`, `Toast`, `GlassChartTooltip`).

---

## 13. Privacy and Security

- **Zero Persistent User Data:** Scan contents, uploaded file text, PII detections, activity logs, and operator profile edits remain strictly in JavaScript RAM inside React state. No `sessionStorage`, `IndexedDB`, cookies, or remote databases are used. Legacy `localStorage` data keys are actively removed on startup.
- **Theme-Only `localStorage` Key:** Only the visual theme identifier (`privacy_shield_theme_v1` storing `'graphite'`, `'ice'`, or `'light'`) is written to `localStorage` so the user's selected dark/light theme survives page refresh.
- **Strict Content Security Policy (`vite.config.js`):** Production builds inject:
  ```text
  default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none';
  object-src 'none'; base-uri 'self'; form-action 'none'
  ```
- **Referrer & Export Hygiene:** `<meta name="referrer" content="no-referrer" />` is set in `index.html`; `sanitizeDownloadFilename()` strips path traversal (`..`, slashes) and unsafe characters before generating local `.txt` exports; TXT/CSV uploads reject NUL-byte (`\0`) binary content.

---

## 14. Configuration

- **Environment Variables:** **None required.** There are no `.env` keys, API credentials, or external service endpoints needed to develop, build, or run PRIVACY SHIELD AI.
- **Vite Dev & CSP Settings:** Configured in [`vite.config.js`](vite.config.js) (default dev server port `5174`).
- **Scanner & UI Limits:** `MAX_FILE_SIZE_BYTES = 5 MB` and `MAX_TEXT_LENGTH = 100,000` characters defined in [`src/utils/piiUtils.js`](src/utils/piiUtils.js).

---

## 15. Project Folder Structure

```text
.
├── index.html                           # Entry HTML with strict CSP placeholder & no-referrer meta
├── package.json                         # Dependencies and npm scripts
├── postcss.config.js                    # PostCSS configuration
├── tailwind.config.js                   # Tailwind theme extensions mapped to CSS RGB channels
├── vite.config.js                       # Vite React config + production/dev CSP injection plugin
├── FINAL_UI_REDESIGN_REPORT.md          # Spatial UI redesign verification notes
└── src
    ├── App.jsx                          # BrowserRouter & 9 route definitions
    ├── main.jsx                         # React root mount + bundled @fontsource fonts
    ├── components
    │   ├── layout
    │   │   ├── AppLayout.jsx            # Main responsive layout frame + backdrop & grid
    │   │   ├── AppSidebar.jsx           # Collapsible desktop rail & mobile drawer navigation
    │   │   ├── Footer.jsx               # Session status footer
    │   │   ├── FloatingNavbar.jsx       # Legacy navbar component (kept intact)
    │   │   └── TopNavigation.jsx        # Sticky HUD bar with Sun/Moon toggle & quick links
    │   ├── radar
    │   │   └── PrivacyRadar.jsx         # SVG severity-ring orbital sweep
    │   ├── scanner
    │   │   └── UploadDropzone.jsx       # Validated file upload zone + GSAP scan beam
    │   ├── spatial
    │   │   ├── SpatialGlobe.jsx         # Lazy WebGL wrapper + ErrorBoundary + mode toggle
    │   │   ├── SpatialGlobeWebGL.jsx    # Three.js interactive 3D spatial telemetry globe
    │   │   ├── SpatialGlobeFallback.jsx # 2D HTML5 Canvas orthographic fallback renderer
    │   │   └── globeNodes.js            # Deterministic spherical coordinate node builder
    │   └── ui
    │       ├── AnimatedChart.jsx        # Recharts container wrapper (+ legacy ChartCard.jsx)
    │       ├── AnimatedCounter.jsx      # Number transition display
    │       ├── ConfirmationDialog.jsx   # Accessible modal for destructive memory wipes
    │       ├── EmptyState.jsx           # Clean empty/wiped memory state card
    │       ├── GlassChartTooltip.jsx    # Custom Recharts glass tooltip
    │       ├── GlassPanel.jsx           # Translucent spatial card surface (+ legacy GlassCard.jsx)
    │       ├── LoadingSkeleton.jsx      # WebGL suspense skeleton loader
    │       ├── MetricCard.jsx           # KPI display card (+ legacy StatCard.jsx)
    │       ├── PIIHighlight.jsx         # Clickable inline offset-accurate PII highlight spans
    │       ├── PageTransition.jsx       # GSAP reduced-motion-safe route transition wrapper
    │       ├── RiskBadge.jsx            # Low / Medium / High severity pill
    │       ├── ScanProgress.jsx         # Animated scan progress bar (+ legacy LoadingState.jsx)
    │       ├── SectionHeader.jsx        # Consistent page header strip
    │       └── Toast.jsx                # Live status notification stack
    ├── context
    │   └── PrivacyContext.jsx           # Ephemeral RAM workspace state & theme persistence
    ├── data
    │   └── mockPrivacyData.js           # 8 PII category metadata, presets & demo scan records
    ├── hooks
    │   └── usePrefersReducedMotion.js   # Reactive OS reduced-motion media query hook
    ├── pages
    │   ├── DashboardPage.jsx            # / — Command Center
    │   ├── ScannerPage.jsx              # /scanner — AI Privacy Scanner
    │   ├── PrivacyRadarPage.jsx         # /radar — Privacy Radar & Polar Matrix
    │   ├── ResultsPage.jsx              # /results — Detection Results & Offset Ledger
    │   ├── AnalyticsPage.jsx            # /analytics — Session Privacy Telemetry
    │   ├── RedactionPage.jsx            # /redaction — Redaction Studio & TXT Export
    │   ├── SecurityVaultPage.jsx        # /vault — Session-Only Security Vault
    │   ├── HistoryPage.jsx              # /history — Searchable & Paginated Scan History
    │   └── SettingsPage.jsx             # /settings — Workspace, Detectors & Theme Controls
    ├── styles
    │   └── glassTheme.css               # Dark (Obsidian/Ice) & Light CSS variable tokens
    └── utils
        ├── piiUtils.js                  # Deterministic 8-category detection & offset redaction
        └── themePalette.js              # Centralized JS palette resolver for Light/Dark modes
```

---

## 16. Available Scripts

All scripts are defined in [`package.json`](package.json):

| Command | Script | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Starts the Vite development server on port `5174` with HMR |
| `npm run build` | `vite build` | Bundles production assets into `dist/` with strict CSP (`connect-src 'none'`) |
| `npm run preview` | `vite preview` | Serves the compiled `dist/` production bundle locally for verification |

---

## 17. Future Improvements

The following capabilities are **not currently implemented** and represent natural next engineering milestones while keeping privacy guarantees intact:

- **Client-Side WebAssembly / Worker Parsing for PDF & DOCX:** Integrate sandboxed Web Worker parsers (such as `pdfjs-dist` with strict worker CSP or `mammoth` inside a zero-network worker) to extract real text from PDF/DOCX documents instead of showing simulated demo previews.
- **Automated Test Suite Integration:** Add Vitest + React Testing Library scripts to `package.json` for continuous unit, accessibility, and redaction regression testing in CI.
- **Custom Regex / Dictionary Rule Builder:** Allow session operators to define temporary custom PII patterns (e.g., employee IDs, passport formats, API key prefixes) alongside the built-in 8 detectors.
- **Local On-Device NER (WebGPU / ONNX):** Optional opt-in quantized local NER inference via WebGPU in browser memory for unstructured free-form entity recognition without cloud calls.

---

## 18. Contributing Guidelines

1. **Fork** the repository: `https://github.com/kadbhanesarthak9-hub/promptwars`
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-improvement
   ```
3. **Follow project privacy invariants:**
   - Do **not** add external telemetry, tracking pixels, network API uploads of user documents, or persistent storage of scanned text/PII.
   - Keep `prefers-reduced-motion` support and CSP compatibility (`script-src 'self'`) intact.
4. **Verify your build locally before opening a Pull Request:**
   ```bash
   npm run build
   ```
5. **Open a Pull Request** describing what changed, why, and how it was verified.

---

## 19. License

> [!IMPORTANT]
> No `LICENSE` file is currently present in this repository.

Until a formal license file is added by the repository owner, standard copyright applies and reuse/modification permissions are unspecified. If you intend to open-source this project, adding a standard license file (such as `MIT` or `Apache-2.0`) at the repository root is recommended.

---

## 20. Author and Project Information

- **Project:** PRIVACY SHIELD AI
- **Repository:** [https://github.com/kadbhanesarthak9-hub/promptwars](https://github.com/kadbhanesarthak9-hub/promptwars)
- **Architecture:** Frontend-Only React + Vite + Three.js + Tailwind CSS (Zero-Persistence Session Workspace)
