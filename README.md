# Prompt Builder

A static, single-page web app for exploring and building prompts using 38 AI prompting techniques across 10 categories. No server, no build step — open `index.html` directly in any modern browser.

---

## Features

- **38 prompting techniques** grouped into 10 categories
- **About tab** — description, benefits, use-case scenarios, and tips for each technique
- **Build tab** — dynamic form that generates a ready-to-copy prompt; supports multi-step wizard flows
- **Example tab** — pre-filled example inputs with rendered prompt; supports multiple examples with navigation and multi-step AI response previews
- **Dark / light theme** — toggle via button or keyboard, persisted across sessions
- **Fullscreen mode** — immersive presentation via keyboard shortcut
- **Live search** — filters techniques by name, category, tagline, or description
- **Keyboard-first navigation** — full shortcut set, no mouse required
- **URL hash routing** — share or bookmark a specific technique (e.g. `index.html#chain-of-thought`)
- **Collapsible sidebar** — maximise workspace with a single click or `Ctrl+B`
- **Zero dependencies** — plain HTML, CSS, and vanilla JS; works on `file://`

---

## Getting Started

```bash
# No installation needed — just open the file
open prompt-builder/index.html        # macOS
start prompt-builder/index.html       # Windows
xdg-open prompt-builder/index.html    # Linux
```

Or drag `index.html` into any browser window.

---

## Techniques

| Category               | Techniques                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reasoning**          | Chain of Thought, Contrastive CoT, Program of Thought, Least to Most, Thread of Thoughts, System 2 Attention, ART Prompting                 |
| **Verification**       | Chain of Verification, Self-Consistency, Self-Evaluation, Fact Check List                                                                   |
| **Knowledge**          | Generated Knowledge, Self-Ask, Reflection                                                                                                   |
| **Socratic**           | Various Perspectives, Probing Assumptions, Implications & Consequences, Probing Reasons & Evidence, Meta-Questioning                        |
| **Refinement**         | Self-Critique & Refine, Question Refinement, Meta Prompting                                                                                 |
| **Role & Persona**     | Role Prompting, Persona, Emotional Prompting, Multi-Role Prompting                                                                          |
| **Shot-Based**         | Few-Shot                                                                                                                                    |
| **Structure & Output** | Template Pattern, Recipe Pattern, Visualization Generator                                                                                   |
| **Interaction**        | Flipped Interaction, Cognitive Verifier, Alternative Approaches, Ask Before Answer, Rephrase and Respond, Fill in the Blanks, Clarification |
| **Context**            | Context Manager                                                                                                                             |

---

## Keyboard Shortcuts

| Key             | Action                                      |
| --------------- | ------------------------------------------- |
| `/`             | Focus search input                          |
| `Up` / `Down`   | Navigate technique list                     |
| `Enter`         | Select highlighted technique                |
| `1` / `2` / `3` | Switch to About / Build / Example tab       |
| `Ctrl+Enter`    | Generate prompt (or advance multi-step)     |
| `Ctrl+Shift+C`  | Copy generated prompt to clipboard          |
| `Ctrl+B`        | Toggle sidebar                              |
| `F`             | Toggle fullscreen                           |
| `T`             | Toggle dark / light theme                   |
| `Esc`           | Clear output / close modal / exit step mode |
| `?`             | Open keyboard shortcuts dialog              |

---

## File Structure

```
prompt-builder/
├── index.html        # App shell — HTML structure, tabs, modal, toast
├── styles.css        # Design system — tokens, layout, all components
├── prompts-data.js   # Data layer — 38 technique definitions (edit here to add techniques)
├── app.js            # Logic layer — rendering, events, keyboard navigation
├── README.md         # This file
├── PRD.md            # Product Requirements Document
└── SRS.md            # Software Requirements Specification
```

### Adding or editing a technique

All technique data lives in `prompts-data.js`. Each entry follows this schema:

```js
{
  id: 'my-technique',          // kebab-case; becomes the URL hash
  name: 'My Technique',
  category: 'Reasoning',       // must match one of the 10 categories
  icon: 'account_tree',        // Material Icons ligature name
  tagline: '...',              // one-line subtitle
  description: '...',          // 2-4 sentence explanation
  howItHelps: '...',           // 1-2 sentences on benefit
  scenarios: ['...', '...'],   // 4-6 use-case bullets
  tips: ['...', '...'],        // 2-3 actionable tips
  fields: [
    {
      id: 'task',              // used as form input name and template key
      label: 'Task',
      type: 'textarea',        // textarea | text | select | number
      placeholder: '...',
      required: true,
      hint: '...',             // optional helper text
      options: ['a', 'b'],     // only for type=select
      default: '3',            // optional pre-filled value
    }
  ],
  template: (v) => `...${v.task}...`,   // pure function -> prompt string
  example: {
    inputs: { task: '...' },             // pre-filled values for Example tab
  },
  // Optional: multi-step wizard
  steps: [
    {
      label: 'Step 1',
      instruction: 'Send this prompt and paste the response below.',
      template: (v) => `...`,
      capture: { id: 'step1Response', label: 'AI Response', placeholder: '...' }
    },
    {
      label: 'Step 2 (Final)',
      template: (v) => `...${v.step1Response}...`
      // No capture on the last step
    }
  ],
  // Optional: multiple examples
  examples: [
    { label: 'Example A', inputs: { task: '...' }, stepOutputs: { step1Response: '...' } },
    { label: 'Example B', inputs: { task: '...' }, stepOutputs: { step1Response: '...' } }
  ]
}
```

The 10 valid categories are: `Reasoning`, `Verification`, `Knowledge`, `Socratic`, `Refinement`, `Role & Persona`, `Shot-Based`, `Structure & Output`, `Interaction`, `Context`.

---

## Dark / Light Theme

The theme system uses CSS custom property overrides on the `[data-theme="dark"]` selector. All component styles reference design tokens (`var(--bg)`, `var(--surface)`, etc.), so switching the attribute on `<html>` recolours the entire app instantly. The preference is persisted to `localStorage` under key `pb-theme`.

---

## Browser Compatibility

Tested in Chrome, Edge, and Firefox. Requires ES2018+ (template literals, `Array.from`, `navigator.clipboard`). A `document.execCommand` fallback handles clipboard on older browsers and `file://` origins. The Fullscreen API requires a user gesture and is silently ignored if unavailable.
