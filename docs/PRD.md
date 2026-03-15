# Product Requirements Document (PRD)

## Prompt Builder — Interactive Prompt Technique Explorer

| Field                | Value                                   |
| -------------------- | --------------------------------------- |
| **Document version** | 1.0                                     |
| **Status**           | Implemented                             |
| **Platform**         | Static web app (HTML / CSS / JS)        |
| **Runtime**          | Any modern browser, including `file://` |

---

## 1. Purpose

Prompt Builder is a zero-dependency, static single-page application that lets users **explore, understand, and generate** AI prompting technique prompts. Users browse a categorised catalogue of techniques, learn about each one through structured information, fill in a form to build a tailored prompt, and copy the result to their clipboard for use with any LLM.

This document is written to be **generic and reusable** — the same architecture can be adapted to any domain where a catalogue of parameterised templates needs an interactive builder UI (e.g., email templates, code snippet generators, legal clause builders).

---

## 2. User Personas

### 2.1 Prompt Learner (Primary)

- Discovering prompting techniques for the first time
- Reads the About tab, browses scenarios and tips
- Uses the Example tab to see a technique in action before trying it

### 2.2 Prompt Practitioner (Primary)

- Knows which technique they want and jumps straight to the Build tab
- Uses keyboard shortcuts for speed (`/` to search, `1/2/3` for tabs, `Ctrl+Enter` to generate)
- Copies generated prompts into their LLM tool

### 2.3 Prompt Curator (Secondary)

- Adds or edits technique definitions in the data file
- Needs a clear, self-documenting data schema
- Expects the UI to render new entries without touching HTML, CSS, or JS

---

## 3. High-Level User Flow

```mermaid
flowchart TD
    A[Open app] --> B{Technique selected?}
    B -- No --> C[Empty state: pick from sidebar]
    B -- Yes, via URL hash --> D[Detail view loads]
    C --> E[Browse / Search / Keyboard-navigate sidebar]
    E --> F[Select a technique]
    F --> D
    D --> G{Which tab?}
    G --> H[About tab: learn]
    G --> I[Build tab: fill form]
    G --> J[Example tab: see pre-filled demo]
    I --> K{Multi-step?}
    K -- No --> L[Generate prompt]
    K -- Yes --> M[Step wizard: generate, paste AI response, repeat]
    M --> L
    L --> N[Copy to clipboard]
    N --> O[Paste into LLM]
```

---

## 4. Feature Requirements

### 4.1 Catalogue Sidebar

| ID      | Requirement                                          | Priority |
| ------- | ---------------------------------------------------- | -------- |
| F-SB-01 | Display all techniques grouped by category           | Must     |
| F-SB-02 | Category groups appear in a fixed, defined order     | Must     |
| F-SB-03 | Show technique count in the sidebar footer           | Must     |
| F-SB-04 | Each technique item shows an icon and name           | Must     |
| F-SB-05 | Active (selected) technique is visually highlighted  | Must     |
| F-SB-06 | Keyboard-focused technique shows a distinct outline  | Must     |
| F-SB-07 | Sidebar is collapsible to a narrow strip (icon only) | Should   |
| F-SB-08 | Collapse/expand transition is smooth (animated)      | Should   |

### 4.2 Search

| ID      | Requirement                                                     | Priority |
| ------- | --------------------------------------------------------------- | -------- |
| F-SR-01 | Live search on every keystroke (no submit)                      | Must     |
| F-SR-02 | Match against name, category, tagline, and description          | Must     |
| F-SR-03 | Show "No techniques found" when filter yields zero results      | Must     |
| F-SR-04 | Clear button appears when search has text; clears and refocuses | Must     |
| F-SR-05 | Pressing `/` focuses the search input from anywhere in the app  | Should   |

### 4.3 Detail View — About Tab

| ID      | Requirement                                              | Priority |
| ------- | -------------------------------------------------------- | -------- |
| F-AB-01 | Show technique description (2-4 sentences)               | Must     |
| F-AB-02 | Show "How it helps" benefit statement                    | Must     |
| F-AB-03 | Show use-case scenario list (bulleted)                   | Must     |
| F-AB-04 | Show tips section with distinct visual styling           | Must     |
| F-AB-05 | Two-column card grid on desktop, single column on mobile | Should   |

### 4.4 Detail View — Build Tab

| ID      | Requirement                                                           | Priority |
| ------- | --------------------------------------------------------------------- | -------- |
| F-BD-01 | Dynamically render form fields from the technique's field descriptors | Must     |
| F-BD-02 | Support field types: text, textarea, select, number                   | Must     |
| F-BD-03 | Required field validation with toast feedback and auto-focus          | Must     |
| F-BD-04 | Generate prompt by evaluating the technique's template function       | Must     |
| F-BD-05 | Display generated prompt in a styled output box                       | Must     |
| F-BD-06 | Copy generated prompt to clipboard                                    | Must     |
| F-BD-07 | Reset button clears form to defaults and hides output                 | Must     |
| F-BD-08 | Clear output button hides the output section                          | Should   |

### 4.5 Detail View — Example Tab

| ID      | Requirement                                                 | Priority |
| ------- | ----------------------------------------------------------- | -------- |
| F-EX-01 | Show pre-filled input values as read-only cards             | Must     |
| F-EX-02 | Auto-generate the example prompt from the template function | Must     |
| F-EX-03 | Copy example prompt to clipboard                            | Must     |
| F-EX-04 | Support multiple named examples with prev/next navigation   | Should   |
| F-EX-05 | Display example label or "Example N of M" in nav bar        | Should   |

### 4.6 Multi-Step Wizard

| ID      | Requirement                                                                   | Priority |
| ------- | ----------------------------------------------------------------------------- | -------- |
| F-MS-01 | Techniques with a `steps` array enter wizard mode on form submit              | Must     |
| F-MS-02 | Step indicator with dots (completed / active / pending states) and connectors | Must     |
| F-MS-03 | Each step renders its prompt via the step's template function                 | Must     |
| F-MS-04 | Non-final steps show a capture textarea for pasting AI responses              | Must     |
| F-MS-05 | Validate that capture textarea is non-empty before advancing                  | Must     |
| F-MS-06 | Back button preserves previously entered capture values                       | Must     |
| F-MS-07 | "Start Over" button exits wizard and resets the form                          | Must     |
| F-MS-08 | Final step's "Done" button shows the prompt in the standard output section    | Must     |
| F-MS-09 | Example tab renders all steps sequentially with mock AI response blocks       | Should   |

### 4.7 Theme

| ID      | Requirement                                                           | Priority |
| ------- | --------------------------------------------------------------------- | -------- |
| F-TH-01 | Dark and light themes available                                       | Must     |
| F-TH-02 | Toggle via sidebar button (icon changes to show target theme)         | Must     |
| F-TH-03 | Toggle via `T` keyboard shortcut                                      | Should   |
| F-TH-04 | Persist theme choice in `localStorage`, restore on load without flash | Must     |
| F-TH-05 | All components adapt via CSS custom property overrides                | Must     |

### 4.8 Fullscreen

| ID      | Requirement                                        | Priority |
| ------- | -------------------------------------------------- | -------- |
| F-FS-01 | Toggle fullscreen via `F` keyboard shortcut        | Should   |
| F-FS-02 | Show toast confirmation on enter/exit              | Should   |
| F-FS-03 | Graceful fallback if Fullscreen API is unavailable | Must     |

### 4.9 Keyboard Shortcuts

| ID      | Requirement                                                                                  | Priority |
| ------- | -------------------------------------------------------------------------------------------- | -------- |
| F-KB-01 | Shortcuts must not fire when focus is inside a form input, textarea, or select               | Must     |
| F-KB-02 | Shortcuts must not fire when a modal is open (except `Escape`)                               | Must     |
| F-KB-03 | Modifier shortcuts (`Ctrl+B`, `Ctrl+Enter`, `Ctrl+Shift+C`) work regardless of focus context | Must     |
| F-KB-04 | Keyboard shortcuts modal lists all shortcuts, accessible via `?` key or button               | Must     |

**Complete shortcut table:**

| Key             | Action                                      |
| --------------- | ------------------------------------------- |
| `/`             | Focus search input                          |
| `Up` / `Down`   | Navigate sidebar list                       |
| `Enter`         | Select focused technique                    |
| `1` / `2` / `3` | Switch tab (About / Build / Example)        |
| `Ctrl+Enter`    | Generate prompt or advance step             |
| `Ctrl+Shift+C`  | Copy generated prompt                       |
| `Ctrl+B`        | Toggle sidebar                              |
| `F`             | Toggle fullscreen                           |
| `T`             | Toggle dark / light theme                   |
| `Escape`        | Close modal > exit step mode > clear output |
| `?`             | Open shortcuts modal                        |

### 4.10 Navigation & Routing

| ID      | Requirement                                            | Priority |
| ------- | ------------------------------------------------------ | -------- |
| F-NV-01 | Selected technique is stored in the URL hash           | Must     |
| F-NV-02 | Opening the app with a hash restores that technique    | Must     |
| F-NV-03 | Selecting a technique always opens the About tab first | Must     |

### 4.11 Clipboard

| ID      | Requirement                                                             | Priority |
| ------- | ----------------------------------------------------------------------- | -------- |
| F-CL-01 | Primary path uses `navigator.clipboard.writeText`                       | Must     |
| F-CL-02 | Fallback path uses `document.execCommand('copy')` for `file://` origins | Must     |
| F-CL-03 | Toast notification on copy success or failure                           | Must     |

### 4.12 Toast Notifications

| ID      | Requirement                                                | Priority |
| ------- | ---------------------------------------------------------- | -------- |
| F-TO-01 | Fixed, centred pill at bottom of viewport                  | Must     |
| F-TO-02 | Slide-up animation on appear, auto-dismiss after 2 seconds | Must     |
| F-TO-03 | Subsequent toasts cancel and restart the timer             | Must     |

---

## 5. UX Principles

1. **Keyboard-first** — every action has a keyboard path; the mouse is optional.
2. **Instant feedback** — toast notifications, focus rings, animated transitions confirm every action.
3. **Zero latency** — no server calls, no loading spinners; everything is client-side.
4. **Progressive disclosure** — the About tab teaches, the Build tab does, the Example tab demonstrates.
5. **Data-driven UI** — the entire catalogue is rendered from a single data array. Adding a technique requires editing one file.

---

## 6. Information Architecture

```mermaid
graph LR
    subgraph Sidebar
        S1[Category Groups]
        S2[Technique Items]
        S3[Search Input]
        S4[Theme Toggle]
        S5[Shortcuts Button]
    end

    subgraph "Detail View"
        D1[Header: Icon + Title + Tagline + Category Badge]
        D2[Tab Bar: About / Build / Example]
        subgraph "About Tab"
            A1[Description Card]
            A2[How It Helps Card]
            A3[Scenarios List]
            A4[Tips Card]
        end
        subgraph "Build Tab"
            B1[Dynamic Form Fields]
            B2[Generate Button]
            B3[Output Box + Copy]
            B4[Step Wizard Panel]
        end
        subgraph "Example Tab"
            E1[Input Cards]
            E2[Example Nav Bar]
            E3[Output Box]
            E4[Multi-Step Blocks + AI Response Previews]
        end
    end

    subgraph Overlays
        O1[Keyboard Shortcuts Modal]
        O2[Toast Notification]
    end

    S2 --> D1
    S3 --> S2
```

---

## 7. Visual Design Decisions

### 7.1 Layout

- **Two-panel layout**: fixed-width sidebar (288px desktop, 240px mobile) + fluid main content area.
- **Full viewport height**: `height: 100vh` with `overflow: hidden` on the body; inner panels scroll independently.
- **Sidebar collapse**: shrinks to 48px, hiding all content except the hamburger toggle button.

### 7.2 Typography

- **Font**: Inter (Google Fonts), with system-ui fallback.
- **Monospace output**: Fira Code > Cascadia Code > Consolas for prompt display.
- **Base size**: 16px root; component sizes range from 10px (category labels) to 20px (titles).
- **Negative letter-spacing**: -0.3px on title and logo for tighter headings.

### 7.3 Colour System

- **Design tokens**: all colours are CSS custom properties on `:root`, overridden wholesale on `[data-theme="dark"]`.
- **Neutral palette**: Tailwind CSS gray scale (gray-50 through gray-900).
- **Primary**: Indigo-500 (`#6366f1`) with lighter and darker variants.
- **Category badges**: 10 distinct hue pairs (foreground + background), implemented as utility classes.
- **Hardcoded accent areas**: Tips card (amber), AI response blocks (green) — overridden individually for dark theme.

### 7.4 Spacing and Radius

- **Border radii**: 6px (small), 8px (medium, default for inputs and cards), 12px (large, for panels).
- **Pill shapes**: `border-radius: 999px` on badges and toast.
- **Consistent padding pattern**: sidebar header 16px, card interiors 18-20px, tab content 28-32px.

### 7.5 Elevation

- Two shadow levels (sm and md), both redefined with higher opacity in dark mode.
- Modal uses backdrop blur (`backdrop-filter: blur(2px)`) on the overlay.

### 7.6 Animations

| Element                 | Duration  | Easing                                        |
| ----------------------- | --------- | --------------------------------------------- |
| Sidebar collapse/expand | 250ms     | `cubic-bezier(.4,0,.2,1)` (Material standard) |
| Input focus ring        | 150ms     | linear (CSS default)                          |
| Button hover/active     | 120-150ms | linear                                        |
| Toast slide-up          | 200ms     | linear                                        |
| Modal scale-in          | 180ms     | ease                                          |
| Step dot colour         | 200ms     | linear                                        |

### 7.7 Icons

- **Material Icons** via Google Fonts CDN (ligature-based, not SVG).
- Icon sizes: 14-22px depending on context, always set via `font-size`.

---

## 8. Data Model Overview

The application is entirely data-driven. The UI never hard-codes technique-specific content.

```mermaid
erDiagram
    TECHNIQUE {
        string id PK "kebab-case"
        string name
        string category FK "one of 10 categories"
        string icon "Material Icons ligature"
        string tagline
        string description
        string howItHelps
        string[] scenarios
        string[] tips
    }

    FIELD {
        string id PK
        string label
        string type "textarea | text | select | number"
        string placeholder
        boolean required
        string hint
        string[] options "select only"
        string default
    }

    STEP {
        string label
        string instruction
        function template
    }

    CAPTURE {
        string id "key in stepValues"
        string label
        string placeholder
    }

    EXAMPLE {
        string label
        map inputs "field.id -> value"
        map stepOutputs "capture.id -> AI text"
    }

    TECHNIQUE ||--o{ FIELD : "has fields"
    TECHNIQUE ||--o{ STEP : "has steps (optional)"
    TECHNIQUE ||--o{ EXAMPLE : "has examples"
    STEP ||--o| CAPTURE : "has capture (optional)"
```

---

## 9. Out of Scope

The following are explicitly **not** included in this version:

- Server-side rendering or API calls
- User accounts, authentication, or saved prompts
- Technique reordering or drag-and-drop customisation
- Import/export of technique definitions
- Internationalisation (i18n)
- Analytics or telemetry
- Mobile-native or PWA features (service worker, manifest)
- Automated testing infrastructure

---

## 10. Success Criteria

| Metric                         | Target                                                  |
| ------------------------------ | ------------------------------------------------------- |
| Time to first meaningful paint | < 500ms (static files, no network API)                  |
| Keyboard-only task completion  | All features accessible without mouse                   |
| Technique addition effort      | Single file edit (`prompts-data.js`), zero code changes |
| Browser support                | Chrome, Edge, Firefox (latest 2 versions)               |
| Offline support                | Fully functional from `file://` with no network         |
