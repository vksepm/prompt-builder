# Software Requirements Specification (SRS)

## Prompt Builder — Interactive Prompt Technique Explorer

| Field | Value |
|-------|-------|
| **Document version** | 1.0 |
| **Status** | Implemented |
| **Platform** | Static web app (HTML / CSS / vanilla JS) |
| **Dependencies** | None (Google Fonts CDN for Inter + Material Icons) |

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture](#2-architecture)
3. [File Structure and Responsibilities](#3-file-structure-and-responsibilities)
4. [Data Layer Specification](#4-data-layer-specification)
5. [CSS Design System](#5-css-design-system)
6. [Application State](#6-application-state)
7. [Rendering Lifecycle](#7-rendering-lifecycle)
8. [Component Specifications](#8-component-specifications)
9. [Keyboard Navigation System](#9-keyboard-navigation-system)
10. [Multi-Step Wizard Flow](#10-multi-step-wizard-flow)
11. [Theme System](#11-theme-system)
12. [Fullscreen](#12-fullscreen)
13. [Clipboard Handling](#13-clipboard-handling)
14. [Toast Notification System](#14-toast-notification-system)
15. [Modal System](#15-modal-system)
16. [URL Hash Routing](#16-url-hash-routing)
17. [Search and Filter](#17-search-and-filter)
18. [Security Considerations](#18-security-considerations)
19. [Responsive Design](#19-responsive-design)
20. [Animation and Transition Inventory](#20-animation-and-transition-inventory)
21. [Z-Index Layer Map](#21-z-index-layer-map)
22. [Browser Compatibility](#22-browser-compatibility)
23. [Extension Guide](#23-extension-guide)

---

## 1. System Overview

Prompt Builder is a **zero-dependency, static, client-side single-page application**. It runs directly from the filesystem (`file://`) or any static web server. There is no build step, no module bundler, no framework. The entire application consists of four source files loaded via plain `<script>` tags.

The application follows a strict **data-driven rendering model**: the UI is generated entirely from a global data array. Adding, removing, or editing catalogue entries requires modifying only the data file — no changes to HTML, CSS, or JS.

---

## 2. Architecture

### 2.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Browser"
        HTML["index.html<br/>(App Shell)"]
        CSS["styles.css<br/>(Design System)"]
        DATA["prompts-data.js<br/>(Data Layer)"]
        APP["app.js<br/>(Logic Layer)"]

        HTML --> CSS
        HTML --> DATA
        HTML --> APP
        DATA -- "global TECHNIQUES[]" --> APP
    end

    subgraph "External CDN"
        FONT["Google Fonts<br/>(Inter + Material Icons)"]
    end

    FONT --> HTML

    subgraph "Browser APIs"
        LS["localStorage<br/>(theme persistence)"]
        HASH["location.hash<br/>(technique routing)"]
        CLIP["Clipboard API<br/>(copy to clipboard)"]
        FS["Fullscreen API"]
    end

    APP --> LS
    APP --> HASH
    APP --> CLIP
    APP --> FS
```

### 2.2 Script Loading Order

Scripts are included at the bottom of `<body>` in dependency order:

1. `prompts-data.js` — declares the global `const TECHNIQUES = [...]`
2. `app.js` — consumes `TECHNIQUES` and attaches `DOMContentLoaded` listener

There is no module system. `TECHNIQUES` is the sole coupling point between the data layer and the logic layer.

### 2.3 Design Principles

| Principle | Implementation |
|-----------|---------------|
| Zero dependencies | No npm, no framework, no build step |
| Data-driven UI | All rendering reads from `TECHNIQUES[]`; no technique-specific code in the UI layer |
| Keyboard-first | Every feature has a keyboard shortcut; focus management is explicit |
| Progressive disclosure | About (learn) → Build (do) → Example (see demo) |
| Offline-capable | Works on `file://`, no network API calls at runtime |
| Theme-aware | All colours use CSS custom properties; dark mode overrides tokens |

---

## 3. File Structure and Responsibilities

```
prompt-builder/
├── index.html          App shell: DOM structure, stub containers, modal, toast
├── styles.css          Design tokens, reset, layout, all component styles
├── prompts-data.js     TECHNIQUES[] array with all catalogue entries
├── app.js              State, rendering, event handling, keyboard nav
└── README.md           User-facing documentation
```

| File | Approximate Size | Responsibility |
|------|-----------------|----------------|
| `index.html` | ~270 lines | Static DOM skeleton. Contains sidebar structure, detail view with tab panels, shortcuts modal, and toast element. All dynamic content is injected by `app.js`. |
| `styles.css` | ~1200 lines | Complete design system. Design tokens in `:root`, dark theme overrides in `[data-theme="dark"]`, component styles from reset to utilities. |
| `prompts-data.js` | ~3800 lines | Data-only. Exports a single `const TECHNIQUES` array. Each element is a self-contained technique definition with metadata, form fields, template function, and examples. |
| `app.js` | ~1000 lines | All application logic. State management, DOM rendering, event handlers, keyboard shortcuts, multi-step wizard, clipboard, toast, modal, search, URL hash routing. |

---

## 4. Data Layer Specification

### 4.1 Technique Object Schema

```mermaid
classDiagram
    class Technique {
        +string id
        +string name
        +string category
        +string icon
        +string tagline
        +string description
        +string howItHelps
        +string[] scenarios
        +string[] tips
        +Field[] fields
        +template(values) string
        +Example example
        +Example[] examples
        +Step[] steps
    }

    class Field {
        +string id
        +string label
        +string type
        +string placeholder
        +boolean required
        +string hint
        +string[] options
        +string default
    }

    class Step {
        +string label
        +string instruction
        +template(values) string
        +Capture capture
    }

    class Capture {
        +string id
        +string label
        +string placeholder
    }

    class Example {
        +string label
        +map~string,string~ inputs
        +map~string,string~ stepOutputs
    }

    Technique "1" *-- "1..*" Field : fields
    Technique "1" *-- "0..*" Step : steps
    Technique "1" *-- "0..*" Example : examples
    Step "1" *-- "0..1" Capture : capture
```

### 4.2 Field Type Specifications

| Type | HTML Element | CSS Class | Constraints |
|------|-------------|-----------|-------------|
| `textarea` | `<textarea rows="4">` | `.field-textarea` | `min-height: 90px`, `resize: vertical` |
| `text` | `<input type="text">` | `.field-input` | `height: 38px` |
| `select` | `<select>` in `.field-select-wrap` | `.field-select` | `appearance: none`, chevron via `::after` pseudo-element |
| `number` | `<input type="number">` | `.field-input .field-number` | `width: 100px`, `min=1 max=20` |

### 4.3 Category Registry

Categories must be registered in two places in `app.js`:

1. **`CATEGORY_CLASSES`** — maps category name to CSS badge class
2. **`CATEGORY_ORDER`** — defines sidebar group render order

| Category | CSS Class | Badge Colour |
|----------|-----------|-------------|
| Reasoning | `badge-reasoning` | Violet (`#7c3aed` / `#f5f3ff`) |
| Verification | `badge-verification` | Emerald (`#059669` / `#ecfdf5`) |
| Knowledge | `badge-knowledge` | Blue (`#2563eb` / `#eff6ff`) |
| Socratic | `badge-socratic` | Green (`#16a34a` / `#f0fdf4`) |
| Refinement | `badge-refinement` | Amber (`#d97706` / `#fffbeb`) |
| Role & Persona | `badge-role` | Pink (`#db2777` / `#fdf2f8`) |
| Shot-Based | `badge-shot-based` | Sky (`#0284c7` / `#f0f9ff`) |
| Structure & Output | `badge-structure` | Purple (`#7c3aed` / `#f5f3ff`) |
| Interaction | `badge-interaction` | Cyan (`#0891b2` / `#ecfeff`) |
| Context | `badge-context` | Yellow (`#ca8a04` / `#fefce8`) |

Techniques with an unrecognised category are silently excluded from the sidebar.

### 4.4 Template Functions

- **Signature**: `(values: Record<string, string>) => string`
- **Pure functions**: no side effects, no DOM access
- **Input**: an object where keys are `field.id` strings and values are trimmed form input strings
- **For multi-step techniques**: step template functions receive the accumulated `stepValues` object which includes both original form values and previously captured AI response values

### 4.5 Example Resolution

```mermaid
flowchart TD
    A[getExamples called] --> B{t.examples exists<br/>and has length?}
    B -- Yes --> C[Return t.examples array]
    B -- No --> D{t.example exists?}
    D -- Yes --> E["Return [t.example]"]
    D -- No --> F["Return [{ inputs: {} }]"]
```

---

## 5. CSS Design System

### 5.1 Design Token Architecture

All visual properties are controlled by CSS custom properties defined on `:root`. The dark theme works by redeclaring a subset of these tokens on `[data-theme="dark"]`.

```mermaid
graph LR
    subgraph ":root (Light)"
        L1["--bg: #f9fafb"]
        L2["--surface: #ffffff"]
        L3["--text: #111827"]
        L4["--border: #e5e7eb"]
    end

    subgraph "[data-theme=dark]"
        D1["--bg: #111827"]
        D2["--surface: #1f2937"]
        D3["--text: #f9fafb"]
        D4["--border: #374151"]
    end

    subgraph "Components"
        C1[".sidebar { background: var(--sidebar-bg) }"]
        C2[".about-card { background: var(--surface) }"]
        C3["body { color: var(--text) }"]
    end

    L1 --> C1
    L2 --> C2
    L3 --> C3
    D1 -.->|overrides| C1
    D2 -.->|overrides| C2
    D3 -.->|overrides| C3
```

### 5.2 Full Token Table

#### Brand Tokens

| Token | Light | Dark | Notes |
|-------|-------|------|-------|
| `--primary` | `#6366f1` | (unchanged) | Indigo-500 |
| `--primary-dark` | `#4f46e5` | (unchanged) | Indigo-600 |
| `--primary-light` | `#eef2ff` | `#312e81` | Light: indigo-50, Dark: indigo-900 |
| `--primary-ring` | `rgba(99,102,241,.3)` | (unchanged) | Focus ring glow |

#### Neutral Tokens

| Token | Light | Dark |
|-------|-------|------|
| `--bg` | `#f9fafb` (gray-50) | `#111827` (gray-900) |
| `--surface` | `#ffffff` | `#1f2937` (gray-800) |
| `--border` | `#e5e7eb` (gray-200) | `#374151` (gray-700) |
| `--border-2` | `#d1d5db` (gray-300) | `#4b5563` (gray-600) |
| `--text` | `#111827` (gray-900) | `#f9fafb` (gray-50) |
| `--text-2` | `#374151` (gray-700) | `#e5e7eb` (gray-200) |
| `--text-muted` | `#6b7280` (gray-500) | `#9ca3af` (gray-400) |
| `--text-light` | `#9ca3af` (gray-400) | `#6b7280` (gray-500) |
| `--sidebar-bg` | `#ffffff` | `#1f2937` |

#### Layout Tokens

| Token | Default | 768px Breakpoint |
|-------|---------|-----------------|
| `--sidebar-w` | `288px` | `240px` |

#### Radius Tokens

| Token | Value |
|-------|-------|
| `--r-sm` | `6px` |
| `--r-md` | `8px` |
| `--r-lg` | `12px` |

#### Shadow Tokens

| Token | Light | Dark |
|-------|-------|------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,.06)` | `0 1px 2px rgba(0,0,0,.35)` |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,.1)` | `0 4px 12px rgba(0,0,0,.5)` |

### 5.3 Hardcoded Colour Areas

These elements use hardcoded colours instead of tokens and require explicit dark-mode overrides:

| Element | Light Colours | Dark Overrides |
|---------|--------------|----------------|
| `.tips-card` | bg: `#fffbeb`, border: `#fde68a` | bg: `#1c1917`, border: `#57534e` |
| `.tip-item` | text: `#92400e`, icon: `#d97706` | (not overridden) |
| `.example-ai-response-block` | bg: `#f0fdf4`, border: `#bbf7d0` | bg: `#052e16`, border: `#166534` |
| `.example-ai-response-label` | text: `#15803d`, border-bottom: `#bbf7d0` | text: `#4ade80`, border: `#166534` |
| `.example-ai-response-pre` | text: `#166534` | text: `#86efac` |
| `.toast` | bg: `#1f2937`, text: `#fff` | (not overridden) |
| `.btn-primary` | text: `#fff` | (not overridden — relies on `--primary` bg) |

---

## 6. Application State

### 6.1 State Object

All application state is stored in a single plain object at module scope:

```js
const state = {
  selected:     null,      // string | null — technique id
  activeTab:    'about',   // 'about' | 'build' | 'example'
  generated:    null,      // string | null — last generated prompt
  focusedIndex: -1,        // number — keyboard cursor (-1 = none)
  filtered:     [],        // Technique[] — current visible list
  stepMode:     false,     // boolean — in multi-step wizard
  currentStep:  0,         // number — 0-based step index
  stepValues:   {},        // Record<string,string> — form + capture values
  exampleIndex: 0,         // number — active example index
};
```

### 6.2 State Management Pattern

- **No reactivity framework** — state is mutated directly, then the affected render function is called manually.
- **No immutability** — state properties are reassigned in-place.
- **No event bus** — functions call each other directly.

### 6.3 Persistence

| Data | Storage | Key | Read | Write |
|------|---------|-----|------|-------|
| Theme preference | `localStorage` | `pb-theme` | `init()` | `toggleTheme()` |
| Selected technique | URL hash | `location.hash` | `init()` | `selectTechnique()` |

---

## 7. Rendering Lifecycle

### 7.1 Initialisation (`init()`)

```mermaid
sequenceDiagram
    participant DOM as DOMContentLoaded
    participant I as init()
    participant S as State
    participant R as Render

    DOM->>I: Event fires
    I->>S: state.filtered = [...TECHNIQUES]
    I->>R: renderSidebar(TECHNIQUES)
    I->>I: setupSearch()
    I->>I: setupTabs()
    I->>I: setupModal()
    I->>I: setupKeyboard()
    I->>I: Wire sidebar toggle button
    I->>I: Restore theme from localStorage
    I->>I: Wire theme toggle button
    I->>I: Read URL hash
    opt hash matches a technique
        I->>R: selectTechnique(id)
    end
```

### 7.2 Technique Selection (`selectTechnique(id)`)

```mermaid
sequenceDiagram
    participant U as User Action
    participant S as State
    participant R as Render
    participant D as DOM

    U->>S: state.selected = id
    S->>S: Reset generated, stepMode, currentStep, stepValues, exampleIndex
    S->>D: history.replaceState → update URL hash
    S->>D: Hide empty-state, show detail-view
    S->>D: Populate header (icon, title, tagline, badge)
    S->>R: setTab('about')
    S->>R: renderAboutTab(t)
    S->>R: renderBuildTab(t)
    S->>R: renderExampleTab(t)
    S->>D: Update sidebar active states
```

### 7.3 Prompt Generation (`generatePrompt(t)`)

```mermaid
flowchart TD
    A[Form submitted] --> B[Collect values from form.elements]
    B --> C{Required fields filled?}
    C -- No --> D[Focus first missing field + toast]
    C -- Yes --> E{t.steps exists?}
    E -- Yes --> F[Enter step wizard mode]
    E -- No --> G[Call t.template with values]
    G --> H{Template succeeded?}
    H -- Yes --> I[Display in output box]
    H -- No --> J[Toast error + console.error]
```

---

## 8. Component Specifications

### 8.1 Sidebar

```
.sidebar (288px | 240px mobile | 48px collapsed)
├── .sidebar-header
│   ├── .logo
│   │   ├── #sidebar-toggle-btn (.icon-btn)
│   │   ├── .logo-icon (Material Icon: psychology)
│   │   └── .logo-text ("Prompt Builder")
│   └── .search-wrapper
│       ├── .search-icon (Material Icon: search)
│       ├── #search (.search-input)
│       └── #search-clear (.search-clear)
├── #technique-list (.technique-list, overflow-y: auto)
│   └── .category-group (repeated per category)
│       ├── .category-label (uppercase, 10px)
│       └── .technique-item (repeated per technique)
│           ├── .material-icons (technique icon)
│           └── .technique-item-name
└── .sidebar-footer
    ├── #technique-count (.technique-count)
    ├── #theme-toggle-btn (.icon-btn)
    └── #shortcuts-btn (.icon-btn)
```

**Collapse behaviour**: `.sidebar--collapsed` sets `width: 48px; min-width: 48px`. All child elements except the toggle button are hidden via `display: none`. Transition: `width .25s cubic-bezier(.4,0,.2,1)`.

**Item states**:
- Default: `background: none; color: var(--text-2)`
- Hover: `background: var(--bg); color: var(--text)`
- Active (selected): `background: var(--primary-light); color: var(--primary-dark); font-weight: 500`
- Focused (keyboard): `background: var(--bg); outline: 2px solid var(--primary); outline-offset: -2px`

### 8.2 Detail Header

- Icon wrap: 44x44px rounded square, `var(--primary-light)` background
- Title: 20px bold, -0.3px letter-spacing
- Tagline: 13px muted
- Category badge: pill (`border-radius: 999px`), 24px height, utility class for colour

### 8.3 Tab Bar

- Three tabs: About (1), Build (2), Example (3)
- Active tab: `color: var(--primary); border-bottom: 2px solid var(--primary)` with `margin-bottom: -1px` to overlap header border
- Tab shortcut key badges: `<kbd>` elements with inactive/active visual states

### 8.4 About Tab

Two-column grid (`grid-template-columns: 1fr 1fr`) on desktop, single column on mobile. Four cards:

1. **Description** — plain text paragraph
2. **How It Helps** — plain text paragraph
3. **Scenarios** — full-width, bulleted list with 6px indigo dots
4. **Tips** — full-width, amber-themed card with lightbulb icons

### 8.5 Build Tab

- Dynamic form generated from `t.fields[]` via `buildFieldHTML()`
- Form actions row: Generate button (primary, with `Ctrl+Enter` badge) + Reset button (ghost)
- Output section: header bar + `<pre>` with monospace font, `max-height: 400px`, scrollable
- Copy and Clear buttons in output header

### 8.6 Example Tab

- Input cards: responsive grid (`repeat(auto-fill, minmax(260px, 1fr))`)
- Multi-example navigation: prev/next icon buttons + label in centre
- Output box: same styling as Build tab output
- Multi-step display: sequential blocks with step headers, output boxes, and AI response previews (green-themed)

### 8.7 Buttons

| Class | Style | Usage |
|-------|-------|-------|
| `.btn-primary` | Filled indigo, white text, `scale(.98)` on active | Generate, Done, Next Step |
| `.btn-ghost` | Transparent with border, muted text | Reset, Back, Start Over |
| `.icon-btn` | 32x32px, no border/bg, icon-only | Copy, Clear, Nav arrows, Theme toggle, Shortcuts |

---

## 9. Keyboard Navigation System

### 9.1 Event Architecture

A single `keydown` listener on `document` handles all shortcuts. Context is evaluated at dispatch time:

```js
const inInput   = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
const modalOpen = !$('modal-overlay').hidden;
```

### 9.2 Dispatch Priority

```mermaid
flowchart TD
    K[Keydown event] --> M{Modifier key?}
    M -- "Ctrl+B" --> TB[Toggle sidebar]
    M -- "Ctrl+Enter" --> GEN[Generate / advance step]
    M -- "Ctrl+Shift+C" --> COPY[Copy prompt]
    M -- No modifier --> ESC{Escape?}
    ESC -- Yes --> ESCF[Close modal > exit step > clear output]
    ESC -- No --> GUARD{inInput OR modalOpen?}
    GUARD -- Yes --> STOP[Return, do nothing]
    GUARD -- No --> CHAR{Character key}
    CHAR -- "?" --> MODAL[Open shortcuts modal]
    CHAR -- "F/f" --> FS[Toggle fullscreen]
    CHAR -- "T/t" --> THEME[Toggle theme]
    CHAR -- "/" --> SEARCH[Focus search]
    CHAR -- "1/2/3" --> TAB[Switch tab]
    CHAR -- "Arrow" --> NAV[Navigate sidebar]
    CHAR -- "Enter" --> SELECT[Select focused technique]
```

### 9.3 Focus Management

- **Sidebar keyboard navigation**: `state.focusedIndex` tracks cursor position within `state.filtered[]`. `updateFocusedItem()` removes `.focused` from all items, adds it to the matching `[data-id]` button, and calls `scrollIntoView({ block: 'nearest', behavior: 'smooth' })`.
- **Modal focus**: `openModal()` focuses the close button (`$('modal-close').focus()`).
- **Search focus**: `/` key calls `inp.focus(); inp.select()`.
- **Validation focus**: Missing required field focuses the first invalid input.

---

## 10. Multi-Step Wizard Flow

### 10.1 State Model

```mermaid
stateDiagram-v2
    [*] --> FormEntry: User fills form
    FormEntry --> StepMode: Form submitted + t.steps exists
    StepMode --> Step_N: renderStepPanel()

    state StepMode {
        Step_N --> Step_N_Plus_1: goToNextStep() [capture valid]
        Step_N_Plus_1 --> Step_N: goToPrevStep()
        Step_N --> Finished: finishStepMode() [isLast]
    }

    StepMode --> FormEntry: exitStepMode() [Start Over / Escape]
    Finished --> [*]: Final prompt in output box
```

### 10.2 Panel Injection

The step panel (`#step-section`) is a dynamically created DOM subtree inserted after `#prompt-form` via `form.parentNode.insertBefore(section, form.nextSibling)`. It is destroyed and recreated on every step navigation.

### 10.3 Step Panel Structure

```
#step-section (.step-section)
├── .step-indicator
│   ├── .step-dot (.step-dot--completed | --active | --pending)
│   │   ├── .step-dot-inner (number or checkmark)
│   │   └── .step-dot-label
│   └── .step-connector (.step-connector--completed?)
├── .step-header-row
│   ├── h3.step-label
│   └── button.step-start-over-btn
├── p.step-instruction (optional)
├── .output-section (prompt output + copy button)
├── .step-capture-section (non-final steps only)
│   ├── label.step-capture-label
│   └── textarea#step-capture-textarea
└── .step-nav-row
    ├── button.step-back-btn (step > 0)
    └── button.step-next-btn | .step-done-btn
```

### 10.4 Value Accumulation

`state.stepValues` starts as a copy of form values. After each non-final step, the AI response captured in the textarea is merged: `state.stepValues[step.capture.id] = value`. This accumulated object is passed to subsequent step template functions.

### 10.5 Step Indicator Visual States

| State | Dot Background | Dot Text/Icon | Label Style | Connector |
|-------|---------------|---------------|-------------|-----------|
| Completed | `var(--primary)` | White checkmark | `color: var(--primary)` | `var(--primary)` |
| Active | `var(--primary)` + ring shadow | White number | `color: var(--primary); font-weight: 700` | — |
| Pending | `var(--bg)` + border | Muted number | `color: var(--text-light)` | `var(--border)` |

---

## 11. Theme System

### 11.1 Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant JS as toggleTheme()
    participant HTML as document.documentElement
    participant CSS as Stylesheet
    participant LS as localStorage

    U->>JS: Click button or press T
    JS->>HTML: setAttribute('data-theme', 'dark'|'light')
    HTML->>CSS: [data-theme="dark"] selector matches
    CSS->>CSS: Override CSS custom properties
    JS->>JS: Update icon textContent
    JS->>LS: setItem('pb-theme', 'dark'|'light')
```

### 11.2 Initialisation

During `init()`, before any rendering:
1. Read `localStorage.getItem('pb-theme')`
2. If `'dark'`, set `data-theme="dark"` on `<html>` and change icon to `light_mode`
3. Default (no saved value or `'light'`) renders the light theme (no attribute needed)

### 11.3 Icon Convention

The toggle button icon indicates the **target** theme (what you will switch to):
- Light mode active → icon shows `dark_mode` (moon)
- Dark mode active → icon shows `light_mode` (sun)

---

## 12. Fullscreen

### 12.1 Implementation

```js
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    showToast('Fullscreen on');
  } else {
    document.exitFullscreen();
    showToast('Fullscreen off');
  }
}
```

- Triggered by `F` key (only when not in input or modal)
- `requestFullscreen()` errors are silently caught (e.g., iframe restrictions, user denial)
- Toast provides visual confirmation

---

## 13. Clipboard Handling

### 13.1 Two-Path Strategy

```mermaid
flowchart TD
    A[copyToClipboard called] --> B{navigator.clipboard<br/>available?}
    B -- Yes --> C[clipboard.writeText]
    C --> D{Promise resolved?}
    D -- Yes --> E[Toast: Copied]
    D -- No --> F[fallbackCopy]
    B -- No --> F
    F --> G[Create hidden textarea]
    G --> H[document.execCommand copy]
    H --> I{Success?}
    I -- Yes --> E
    I -- No --> J[Toast: Copy failed]
    F --> K[Remove textarea from DOM]
```

### 13.2 Fallback Details

The fallback creates a `<textarea>` with `position:fixed; opacity:0; top:0; left:0`, appends it to `<body>`, focuses, selects all, calls `execCommand('copy')`, then removes it. This works on `file://` origins where the Clipboard API is unavailable.

---

## 14. Toast Notification System

### 14.1 Specification

| Property | Value |
|----------|-------|
| Position | Fixed, bottom: 24px, horizontally centred |
| Shape | Pill (`border-radius: 999px`) |
| Background | `#1f2937` (dark gray, not theme-aware) |
| Text | `#fff`, 13px, font-weight 500 |
| Entry animation | `translateY(20px) → translateY(0)` + `opacity: 0 → 1` |
| Duration | 200ms transition |
| Auto-dismiss | 2000ms timeout |
| Stacking | Subsequent calls cancel previous timer and restart |
| Z-index | 200 (highest layer) |

---

## 15. Modal System

### 15.1 Specification

| Property | Value |
|----------|-------|
| Overlay | `rgba(0,0,0,.4)` + `backdrop-filter: blur(2px)` |
| Content | `max-width: 440px`, `var(--surface)` background |
| Animation | Scale from 0.95 → 1.0 + fade in, 180ms ease |
| Z-index | 100 |
| Close triggers | Close button, overlay click, `Escape` key |
| Focus management | Close button receives focus on open |
| Visibility | HTML `[hidden]` attribute (with explicit `[hidden] { display: none }`) |

### 15.2 Shortcut Rows

Each shortcut row has a fixed-width key column (`min-width: 140px`) and a description. `<kbd>` elements have a 3D key appearance: `border-bottom-width: 2px`, `height: 22px`, `min-width: 22px`.

---

## 16. URL Hash Routing

### 16.1 Write Path

On every `selectTechnique(id)` call:
```js
history.replaceState(null, '', `#${id}`);
```

Uses `replaceState` (not `pushState`) to avoid polluting the browser history stack.

### 16.2 Read Path

On page load in `init()`:
```js
const hash = window.location.hash.slice(1);
if (hash) {
  const t = TECHNIQUES.find(x => x.id === hash);
  if (t) selectTechnique(t.id);
}
```

No `hashchange` event listener — the hash is only read once at load time.

---

## 17. Search and Filter

### 17.1 Algorithm

```mermaid
flowchart TD
    A[Input event fires] --> B[Trim query string]
    B --> C{Query empty?}
    C -- Yes --> D["state.filtered = [...TECHNIQUES]"]
    C -- No --> E[Lowercase query]
    E --> F["Filter TECHNIQUES where<br/>name OR category OR tagline OR description<br/>includes query"]
    F --> G["state.filtered = result"]
    D --> H[state.focusedIndex = -1]
    G --> H
    H --> I[renderSidebar with filtered list]
```

### 17.2 Behaviour

- Triggered on `input` event (live, every keystroke)
- Always filters the **full** `TECHNIQUES` array, not the previously filtered set
- Resets `focusedIndex` to -1 after every filter
- Renders "No techniques found" when result is empty
- Clear button: `hidden` attribute toggled based on query presence

---

## 18. Security Considerations

### 18.1 XSS Prevention

| Context | Method |
|---------|--------|
| Text inserted as `innerHTML` | `escapeHtml()` — escapes `& < > " '` |
| Text inserted as attribute values | `escapeAttr()` — escapes `" '` |
| Template output displayed in UI | `textContent` assignment (auto-escapes) |
| User input in form fields | Never inserted as HTML; read via `.value` |

### 18.2 `escapeHtml` Implementation

```js
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
```

### 18.3 Content Security

- No `eval()` or `new Function()` usage
- Template functions are defined at data-layer author time, not by end users
- No external API calls or data loading at runtime

---

## 19. Responsive Design

### 19.1 Breakpoints

| Breakpoint | Target | Changes |
|------------|--------|---------|
| `> 768px` | Desktop | Default layout: 288px sidebar, 2-column about grid |
| `<= 768px` | Tablet/mobile | 240px sidebar, 1-column about grid, reduced padding |

### 19.2 Layout Strategy

```mermaid
graph LR
    subgraph "Desktop (> 768px)"
        S1["Sidebar 288px"] --- M1["Main (flex:1)"]
    end

    subgraph "Mobile (<= 768px)"
        S2["Sidebar 240px"] --- M2["Main (flex:1)"]
    end

    subgraph "Collapsed (any width)"
        S3["Sidebar 48px"] --- M3["Main (flex:1)"]
    end
```

### 19.3 Responsive Elements

| Element | Desktop | Mobile |
|---------|---------|--------|
| Sidebar width | 288px | 240px |
| Detail header padding | 24px 32px 0 | 18px 18px 0 |
| Tab content padding | 28px 32px 40px | 20px 18px 32px |
| About grid | 2 columns | 1 column |
| Form padding | 24px | 18px |
| Example input grid | auto-fill, min 260px | Same (responsive by nature) |

---

## 20. Animation and Transition Inventory

| Element | Properties | Duration | Easing |
|---------|-----------|----------|--------|
| `.sidebar` | `width`, `min-width` | 250ms | `cubic-bezier(.4,0,.2,1)` |
| `.search-input` | `border-color`, `box-shadow` | 150ms | linear |
| `.search-clear` | `color` | 150ms | linear |
| `.technique-item` | `background`, `color` | 120ms | linear |
| `.field-input/textarea/select` | `border-color`, `box-shadow` | 150ms | linear |
| `.tab` | `color`, `border-color` | 150ms | linear |
| `.btn-primary` | `background` 150ms, `transform` 100ms | — | linear |
| `.btn-ghost` | `background`, `color` | 150ms | linear |
| `.icon-btn` | `background`, `color` | 120ms | linear |
| `.step-dot-inner` | `background`, `color` | 200ms | linear |
| `.toast` | `opacity`, `transform` | 200ms | linear |
| `.modal` | `opacity`, `transform` | 180ms | ease |

---

## 21. Z-Index Layer Map

```mermaid
graph TB
    subgraph "Z-Index Stack"
        Z200["z-index: 200 — Toast"]
        Z100["z-index: 100 — Modal overlay"]
        Z0["z-index: auto — All other elements (in-flow)"]
    end

    Z200 --> Z100 --> Z0
```

| Layer | Z-index | Element |
|-------|---------|---------|
| Toast | 200 | `#toast` |
| Modal | 100 | `#modal-overlay` |
| Content | auto | Sidebar, main, detail view, step panels |

---

## 22. Browser Compatibility

### 22.1 Requirements

| Feature | Minimum Support |
|---------|----------------|
| CSS Custom Properties | Chrome 49, Firefox 31, Edge 15 |
| CSS Grid | Chrome 57, Firefox 52, Edge 16 |
| Template literals | Chrome 41, Firefox 34, Edge 12 |
| `Array.from` | Chrome 45, Firefox 32, Edge 12 |
| `navigator.clipboard` | Chrome 66, Firefox 63, Edge 79 |
| Fullscreen API | Chrome 71, Firefox 64, Edge 79 |
| `backdrop-filter` | Chrome 76, Firefox 103, Edge 79 |
| `localStorage` | All modern browsers |

### 22.2 Fallbacks

| Feature | Fallback |
|---------|----------|
| `navigator.clipboard.writeText` | `document.execCommand('copy')` via hidden textarea |
| `requestFullscreen()` | `.catch(() => {})` — silently ignored |

---

## 23. Extension Guide

This section describes how to adapt the architecture for a different domain (different catalogue content, different template types).

### 23.1 Adding a New Technique

1. Open `prompts-data.js`
2. Add a new object to the `TECHNIQUES` array following the schema in Section 4.1
3. Ensure the `category` matches one of the registered categories
4. The UI automatically renders the new entry — no other file changes needed

### 23.2 Adding a New Category

1. In `prompts-data.js`: use the new category name in technique objects
2. In `app.js`: add the category to `CATEGORY_CLASSES` (with a CSS badge class) and `CATEGORY_ORDER`
3. In `styles.css`: add two CSS custom properties (`--cat-<name>`, `--cat-<name>-bg`) and a `.badge-<name>` utility class

### 23.3 Adding a New Field Type

1. In `app.js` `buildFieldHTML()`: add an `else if (field.type === 'newtype')` branch
2. In `styles.css`: add any new CSS classes needed for the field
3. In `prompts-data.js`: use `type: 'newtype'` in field descriptors

### 23.4 Adapting for a Different Domain

To repurpose this architecture for a non-prompting catalogue (e.g., email templates, code snippets):

1. **Replace `prompts-data.js`** with your domain's data file, keeping the same schema shape
2. **Update category names** in `CATEGORY_CLASSES`, `CATEGORY_ORDER`, and CSS badge classes
3. **Update static text** in `index.html` (title, empty state message, heading)
4. **Customise colours** by editing the `:root` design tokens
5. **Keep `app.js` unchanged** — the rendering logic is domain-agnostic

### 23.5 Design Decision Rationale

| Decision | Rationale |
|----------|-----------|
| No framework | Eliminates build complexity; works on `file://`; sub-500ms load |
| Global `TECHNIQUES` array | Simplest possible data coupling; no import/export needed |
| CSS custom properties for theming | Single-point override; no JS class toggling per component |
| `replaceState` instead of `pushState` | Prevents unwanted back-button entries |
| Template functions (not template strings) | Supports conditional logic, loops, and complex formatting |
| `textContent` for output display | Prevents XSS from template-generated content |
| Single `keydown` listener | Centralised priority dispatch; easier to maintain than per-element listeners |
| DOM recreation instead of patching | Simpler code; acceptable performance for this scale of UI |
| `[hidden]` for modal, `.hidden` class for detail view | Works around CSS `display:flex` overriding the `[hidden]` attribute |
| Pill badges with utility classes | Keeps category colours declarative; easy to add new categories |
| Hardcoded tip/response colours | Semantic meaning (amber=warning, green=AI response) justifies not using generic tokens |
