/* ═══════════════════════════════════════════════════════════════
   Prompt Builder — app.js
   State management · Rendering · Event handling · Keyboard nav
═══════════════════════════════════════════════════════════════ */

// ── Category → CSS badge class ─────────────────────────────────
const CATEGORY_CLASSES = {
  'Reasoning':          'badge-reasoning',
  'Verification':       'badge-verification',
  'Knowledge':          'badge-knowledge',
  'Socratic':           'badge-socratic',
  'Refinement':         'badge-refinement',
  'Role & Persona':     'badge-role',
  'Shot-Based':         'badge-shot-based',
  'Structure & Output': 'badge-structure',
  'Interaction':        'badge-interaction',
  'Context':            'badge-context',
};

// Sidebar group render order
const CATEGORY_ORDER = [
  'Reasoning', 'Verification', 'Knowledge', 'Socratic', 'Refinement',
  'Role & Persona', 'Shot-Based', 'Structure & Output', 'Interaction', 'Context',
];

// ── Application state ──────────────────────────────────────────
const state = {
  selected: null,       // technique id string or null
  activeTab: 'about',   // 'about' | 'build' | 'example'
  generated: null,      // last generated prompt string or null
  focusedIndex: -1,     // keyboard-nav index into filtered list (-1 = none)
  filtered: [],         // current filtered TECHNIQUES array
  stepMode:    false,   // true when a multi-step technique is in step-flow
  currentStep: 0,       // 0-based index into t.steps[]
  stepValues:  {},      // { ...originalFormValues, ...accumulatedCaptureValues }
  exampleIndex: 0,      // which example is active in the Example tab
};

// ── DOM helpers ────────────────────────────────────────────────
const $  = (id) => document.getElementById(id);

// Create element: tag, optional className, optional innerHTML
const mk = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls)            e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

// ── Examples helper ────────────────────────────────────────────
// Always returns an array of example objects from a technique definition.
function getExamples(t) {
  if (t.examples && t.examples.length) return t.examples;
  if (t.example) return [t.example];
  return [{ inputs: {} }];
}

// ── Bootstrap ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);

function toggleSidebar() {
  $('sidebar').classList.toggle('sidebar--collapsed');
}

let _pseudoFullscreen = false;

function toggleFullscreen() {
  const isRealFS = !!document.fullscreenElement;
  const isAnyFS  = isRealFS || _pseudoFullscreen;

  if (!isAnyFS) {
    document.documentElement.requestFullscreen()
      .catch(() => {
        // Real fullscreen blocked — fall back to CSS maximize
        _pseudoFullscreen = true;
        document.body.classList.add('app--pseudo-fullscreen');
        showToast('Fullscreen on');
      });
    // Toast for real fullscreen fires via fullscreenchange event below
  } else if (isRealFS) {
    document.exitFullscreen().catch(() => {});
    // Toast fires via fullscreenchange event below
  } else {
    _pseudoFullscreen = false;
    document.body.classList.remove('app--pseudo-fullscreen');
    showToast('Fullscreen off');
  }
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  $('theme-icon').textContent = next === 'dark' ? 'light_mode' : 'dark_mode';
  localStorage.setItem('pb-theme', next);
}

function init() {
  // .detail-view has CSS display:flex which overrides the HTML [hidden] attribute.
  // Use the .hidden utility class (display:none !important) instead.
  $('detail-view').classList.add('hidden');

  state.filtered = [...TECHNIQUES];
  renderSidebar(TECHNIQUES);
  setupSearch();
  setupTabs();
  setupModal();
  setupKeyboard();
  $('sidebar-toggle-btn').addEventListener('click', toggleSidebar);

  // Restore saved theme
  const savedTheme = localStorage.getItem('pb-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    $('theme-icon').textContent = 'light_mode';
  }
  $('theme-toggle-btn').addEventListener('click', toggleTheme);

  // Restore technique from URL hash
  const hash = window.location.hash.slice(1);
  if (hash) {
    const t = TECHNIQUES.find(x => x.id === hash);
    if (t) selectTechnique(t.id);
  }
}

// ── Sidebar rendering ──────────────────────────────────────────
function renderSidebar(techniques) {
  const list = $('technique-list');
  list.innerHTML = '';

  if (!techniques.length) {
    list.appendChild(mk('div', 'no-results', 'No techniques found'));
    $('technique-count').textContent = '0 techniques';
    return;
  }

  // Group by category
  const grouped = {};
  CATEGORY_ORDER.forEach(cat => { grouped[cat] = []; });
  techniques.forEach(t => {
    if (grouped[t.category]) grouped[t.category].push(t);
  });

  CATEGORY_ORDER.forEach(cat => {
    const items = grouped[cat];
    if (!items.length) return;

    const group = mk('div', 'category-group');
    group.appendChild(mk('span', 'category-label', escapeHtml(cat)));

    items.forEach(t => {
      const btn = mk('button', 'technique-item');
      btn.dataset.id = t.id;
      btn.setAttribute('type', 'button');
      if (t.id === state.selected) btn.classList.add('active');

      btn.appendChild(mk('span', 'material-icons', escapeHtml(t.icon)));
      btn.appendChild(mk('span', 'technique-item-name', escapeHtml(t.name)));

      btn.addEventListener('click', () => {
        state.focusedIndex = state.filtered.findIndex(x => x.id === t.id);
        selectTechnique(t.id);
      });

      group.appendChild(btn);
    });

    list.appendChild(group);
  });

  const n = techniques.length;
  $('technique-count').textContent = `${n} technique${n !== 1 ? 's' : ''}`;

  updateFocusedItem();
}

function updateFocusedItem() {
  document.querySelectorAll('.technique-item').forEach(btn => btn.classList.remove('focused'));
  if (state.focusedIndex >= 0 && state.focusedIndex < state.filtered.length) {
    const id = state.filtered[state.focusedIndex].id;
    const btn = document.querySelector(`.technique-item[data-id="${id}"]`);
    if (btn) {
      btn.classList.add('focused');
      btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

// ── Search ─────────────────────────────────────────────────────
function setupSearch() {
  const input    = $('search');
  const clearBtn = $('search-clear');

  input.addEventListener('input', () => {
    const q = input.value.trim();
    clearBtn.hidden = !q;
    filterTechniques(q);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.hidden = true;
    filterTechniques('');
    input.focus();
  });
}

function filterTechniques(query) {
  const q = query.toLowerCase();
  state.filtered = q
    ? TECHNIQUES.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      )
    : [...TECHNIQUES];

  state.focusedIndex = -1;
  renderSidebar(state.filtered);
}

// ── Select technique ───────────────────────────────────────────
function selectTechnique(id) {
  const t = TECHNIQUES.find(x => x.id === id);
  if (!t) return;

  state.selected     = id;
  state.generated    = null;
  state.stepMode     = false;
  state.currentStep  = 0;
  state.stepValues   = {};
  state.exampleIndex = 0;

  // Update URL hash (no page jump)
  history.replaceState(null, '', `#${id}`);

  // Show detail view (use .hidden class — CSS display:flex overrides [hidden] attr)
  $('empty-state').classList.add('hidden');
  $('detail-view').classList.remove('hidden');

  // Populate header
  $('detail-icon').textContent = t.icon;
  $('detail-title').textContent = t.name;
  $('detail-tagline').textContent = t.tagline;
  const badge = $('detail-category');
  badge.textContent = t.category;
  badge.className = `category-badge ${CATEGORY_CLASSES[t.category] || ''}`;

  // Always start on About tab
  setTab('about');

  // Render all three panels
  renderAboutTab(t);
  renderBuildTab(t);
  renderExampleTab(t);

  // Update sidebar active state
  document.querySelectorAll('.technique-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.id === id);
  });
}

// ── Tabs ───────────────────────────────────────────────────────
function setupTabs() {
  ['about', 'build', 'example'].forEach(name => {
    $(`tab-${name}`).addEventListener('click', () => setTab(name));
  });
}

function setTab(name) {
  state.activeTab = name;
  ['about', 'build', 'example'].forEach(n => {
    $(`tab-${n}`).classList.toggle('active', n === name);
    $(`tab-${n}`).setAttribute('aria-selected', String(n === name));
    $(`panel-${n}`).classList.toggle('hidden', n !== name);
  });
}

// ── About tab ──────────────────────────────────────────────────
function renderAboutTab(t) {
  $('about-description').textContent  = t.description;
  $('about-how-it-helps').textContent = t.howItHelps;

  const scenList = $('about-scenarios');
  scenList.innerHTML = '';
  (t.scenarios || []).forEach(s => {
    const li = document.createElement('li');
    li.textContent = s;
    scenList.appendChild(li);
  });

  const tipsList = $('about-tips');
  tipsList.innerHTML = '';
  (t.tips || []).forEach(tip => {
    const div  = mk('div', 'tip-item');
    const icon = mk('span', 'material-icons', 'tips_and_updates');
    const span = document.createElement('span');
    span.textContent = tip;
    div.appendChild(icon);
    div.appendChild(span);
    tipsList.appendChild(div);
  });
}

// ── Build tab ──────────────────────────────────────────────────
function renderBuildTab(t) {
  // Tear down any previous step panel (safe no-op if not in step mode)
  exitStepMode(t);

  // Rebuild form fields
  const formFields = $('form-fields');
  formFields.innerHTML = '';
  t.fields.forEach(field => {
    formFields.insertAdjacentHTML('beforeend', buildFieldHTML(field));
  });

  // Hide output
  $('output-section').hidden = true;
  $('output-box').textContent = '';
  state.generated = null;

  // Form submit
  $('prompt-form').onsubmit = (e) => {
    e.preventDefault();
    generatePrompt(t);
  };

  // Reset
  $('reset-btn').onclick = () => {
    if (state.stepMode) {
      exitStepMode(t);
    } else {
      $('prompt-form').reset();
      // Re-apply JS-side defaults (for fields whose default is set programmatically)
      t.fields.forEach(f => {
        if (f.default !== undefined) {
          const inp = $('prompt-form').elements[f.id];
          if (inp) inp.value = f.default;
        }
      });
      $('output-section').hidden = true;
      state.generated = null;
    }
  };

  // Copy
  $('copy-btn').onclick = () => {
    if (state.generated) copyToClipboard(state.generated);
  };

  // Clear output
  $('clear-output-btn').onclick = () => {
    $('output-section').hidden = true;
    state.generated = null;
  };
}

function buildFieldHTML(field) {
  const requiredMark = field.required
    ? '<span class="field-required">*</span>'
    : '';
  const hintHTML = field.hint
    ? `<span class="field-hint">${escapeHtml(field.hint)}</span>`
    : '';

  let inputHTML = '';

  if (field.type === 'textarea') {
    inputHTML = `<textarea
      class="field-textarea"
      id="field-${field.id}"
      name="${field.id}"
      placeholder="${escapeAttr(field.placeholder || '')}"
      rows="4"
      ${field.required ? 'required' : ''}
    >${escapeHtml(field.default || '')}</textarea>`;

  } else if (field.type === 'select') {
    const opts = (field.options || []).map(o =>
      `<option value="${escapeAttr(o)}"${o === field.default ? ' selected' : ''}>${escapeHtml(o)}</option>`
    ).join('');
    inputHTML = `<div class="field-select-wrap">
      <select class="field-select" id="field-${field.id}" name="${field.id}" ${field.required ? 'required' : ''}>
        ${opts}
      </select>
    </div>`;

  } else if (field.type === 'number') {
    inputHTML = `<input
      type="number"
      class="field-input field-number"
      id="field-${field.id}"
      name="${field.id}"
      value="${escapeAttr(field.default || '')}"
      placeholder="${escapeAttr(field.placeholder || '')}"
      min="1" max="20"
      ${field.required ? 'required' : ''}
    >`;

  } else {
    // text (default)
    inputHTML = `<input
      type="text"
      class="field-input"
      id="field-${field.id}"
      name="${field.id}"
      value="${escapeAttr(field.default || '')}"
      placeholder="${escapeAttr(field.placeholder || '')}"
      ${field.required ? 'required' : ''}
    >`;
  }

  return `<div class="field-group">
    <label class="field-label" for="field-${field.id}">
      ${escapeHtml(field.label)} ${requiredMark}
      ${hintHTML}
    </label>
    ${inputHTML}
  </div>`;
}

// ── Generate prompt ────────────────────────────────────────────
function generatePrompt(t) {
  const form   = $('prompt-form');
  const values = {};

  t.fields.forEach(f => {
    const inp = form.elements[f.id];
    values[f.id] = inp ? inp.value.trim() : '';
  });

  // Validate required fields
  const missing = t.fields.filter(f => f.required && !values[f.id]);
  if (missing.length) {
    const firstInp = form.elements[missing[0].id];
    if (firstInp) firstInp.focus();
    showToast(`Please fill in: ${missing.map(f => f.label).join(', ')}`);
    return;
  }

  // Multi-step branch
  if (t.steps && t.steps.length > 0) {
    state.stepValues  = { ...values };
    state.currentStep = 0;
    renderStepPanel(t);
    return;
  }

  try {
    const prompt = t.template(values);
    state.generated = prompt;
    $('output-box').textContent = prompt;
    $('output-section').hidden = false;
    $('output-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    showToast('Error generating prompt — check your inputs.');
    console.error(err);
  }
}

// ── Example tab ────────────────────────────────────────────────
function renderExampleTab(t) {
  // Remove any existing nav bar before re-rendering
  const existingNav = $('example-nav');
  if (existingNav) existingNav.remove();

  const allExamples    = getExamples(t);
  const currentExample = allExamples[state.exampleIndex] || allExamples[0];
  const inputs         = currentExample.inputs || {};

  // Inject nav bar when there are multiple examples
  if (allExamples.length > 1) {
    const section = $('example-inputs').closest('.example-inputs-section') ||
                    $('example-inputs').parentElement;
    const h3 = section.querySelector('h3.section-label');

    const nav     = mk('div', 'example-nav');
    nav.id        = 'example-nav';

    const prevBtn = mk('button', 'icon-btn example-nav-btn');
    prevBtn.type  = 'button';
    prevBtn.title = 'Previous example';
    prevBtn.innerHTML = '<span class="material-icons">chevron_left</span>';
    prevBtn.disabled  = state.exampleIndex === 0;
    prevBtn.addEventListener('click', () => {
      state.exampleIndex--;
      renderExampleTab(t);
    });

    const label = currentExample.label
      ? currentExample.label
      : `Example ${state.exampleIndex + 1} of ${allExamples.length}`;
    const info  = mk('span', 'example-nav-info', escapeHtml(label));

    const nextBtn = mk('button', 'icon-btn example-nav-btn');
    nextBtn.type  = 'button';
    nextBtn.title = 'Next example';
    nextBtn.innerHTML = '<span class="material-icons">chevron_right</span>';
    nextBtn.disabled  = state.exampleIndex === allExamples.length - 1;
    nextBtn.addEventListener('click', () => {
      state.exampleIndex++;
      renderExampleTab(t);
    });

    nav.appendChild(prevBtn);
    nav.appendChild(info);
    nav.appendChild(nextBtn);

    // Insert after the h3 heading, before #example-inputs
    if (h3 && h3.nextSibling) {
      section.insertBefore(nav, h3.nextSibling);
    } else {
      section.appendChild(nav);
    }
  }

  // Render input cards
  const container = $('example-inputs');
  container.innerHTML = '';

  t.fields.forEach(field => {
    const val = inputs[field.id];
    if (val === undefined || val === '') return;

    const card  = mk('div', 'example-field');
    const label = mk('div', 'example-field-label', escapeHtml(field.label));
    const value = mk('div', 'example-field-value');
    value.textContent = String(val);   // textContent preserves whitespace, safe from XSS
    card.appendChild(label);
    card.appendChild(value);
    container.appendChild(card);
  });

  // Multi-step branch
  if (t.steps && t.steps.length > 0) {
    renderMultiStepExample(t, currentExample);
    return;
  }

  // Single-step path — ensure output section is visible
  const singleOutput = $('panel-example').querySelector('.output-section');
  if (singleOutput) singleOutput.hidden = false;

  // Generate and display the example prompt
  try {
    const prompt = t.template(inputs);
    $('example-output-box').textContent = prompt;
  } catch (err) {
    $('example-output-box').textContent = '(Example could not be generated)';
  }

  // Copy example prompt
  $('copy-example-btn').onclick = () => {
    const text = $('example-output-box').textContent;
    if (text) copyToClipboard(text);
  };
}

// ── Multi-step flow ────────────────────────────────────────────

// Full teardown: remove panel, reset step state, reset form to defaults
function exitStepMode(t) {
  const panel = $('step-section');
  if (panel) panel.remove();
  state.stepMode    = false;
  state.currentStep = 0;
  state.stepValues  = {};
  $('output-section').hidden = true;
  state.generated = null;
  if (t) {
    const form = $('prompt-form');
    if (form) {
      form.reset();
      t.fields.forEach(f => {
        if (f.default !== undefined) {
          const inp = form.elements[f.id];
          if (inp) inp.value = f.default;
        }
      });
    }
  }
}

// Build and inject the step panel for the current step
function renderStepPanel(t) {
  const existing = $('step-section');
  if (existing) existing.remove();

  const step   = t.steps[state.currentStep];
  const isLast = state.currentStep === t.steps.length - 1;

  let prompt;
  try {
    prompt = step.template(state.stepValues);
  } catch (err) {
    prompt = '(Error generating prompt — check your inputs.)';
    console.error(err);
  }

  const section = mk('div', 'step-section');
  section.id = 'step-section';

  // Step indicator
  section.appendChild(buildStepIndicator(t));

  // Header row: step label + Start Over button
  const headerRow = mk('div', 'step-header-row');
  const stepLabel = mk('h3', 'step-label', escapeHtml(step.label));
  const startOverBtn = mk('button', 'step-start-over-btn btn-ghost');
  startOverBtn.type = 'button';
  startOverBtn.innerHTML = '<span class="material-icons">restart_alt</span> Start Over';
  startOverBtn.onclick = () => exitStepMode(t);
  headerRow.appendChild(stepLabel);
  headerRow.appendChild(startOverBtn);
  section.appendChild(headerRow);

  // Italic instruction
  if (step.instruction) {
    section.appendChild(mk('p', 'step-instruction', escapeHtml(step.instruction)));
  }

  // Prompt output box
  const promptOutput = mk('div', 'output-section');
  promptOutput.style.marginBottom = '0';
  const promptHeader = mk('div', 'output-header');
  const promptLabel  = mk('span', 'output-label');
  promptLabel.innerHTML = '<span class="material-icons">code</span> Generated Prompt';
  const copyBtn = mk('button', 'icon-btn');
  copyBtn.type  = 'button';
  copyBtn.title = 'Copy prompt';
  copyBtn.innerHTML = '<span class="material-icons">content_copy</span>';
  const promptText = prompt;
  copyBtn.onclick = () => copyToClipboard(promptText);
  promptHeader.appendChild(promptLabel);
  promptHeader.appendChild(copyBtn);
  promptOutput.appendChild(promptHeader);
  const pre = mk('pre', 'output-box');
  pre.textContent = prompt;
  promptOutput.appendChild(pre);
  section.appendChild(promptOutput);

  // Capture area (non-last steps only)
  if (!isLast && step.capture) {
    const captureSection = mk('div', 'step-capture-section');
    const captureLabel   = mk('label', 'step-capture-label', escapeHtml(step.capture.label));
    captureLabel.htmlFor = 'step-capture-textarea';
    const textarea = mk('textarea', 'step-capture-textarea field-textarea');
    textarea.id          = 'step-capture-textarea';
    textarea.rows        = 6;
    textarea.placeholder = step.capture.placeholder || '';
    // Re-populate from previously stored value (Back navigation)
    if (state.stepValues[step.capture.id]) {
      textarea.value = state.stepValues[step.capture.id];
    }
    captureSection.appendChild(captureLabel);
    captureSection.appendChild(textarea);
    section.appendChild(captureSection);
  }

  // Navigation row
  const navRow = mk('div', 'step-nav-row');

  if (state.currentStep > 0) {
    const backBtn = mk('button', 'step-back-btn btn-ghost');
    backBtn.type = 'button';
    backBtn.innerHTML = '<span class="material-icons">arrow_back</span> Back';
    backBtn.onclick = () => goToPrevStep(t);
    navRow.appendChild(backBtn);
  } else {
    navRow.appendChild(mk('span', '')); // spacer to keep Done/Next right-aligned
  }

  if (isLast) {
    const doneBtn = mk('button', 'step-done-btn btn-primary');
    doneBtn.type = 'button';
    doneBtn.innerHTML = '<span class="material-icons">check</span> Done';
    const finalPrompt = prompt;
    doneBtn.onclick = () => finishStepMode(t, finalPrompt);
    navRow.appendChild(doneBtn);
  } else {
    const nextBtn = mk('button', 'step-next-btn btn-primary');
    nextBtn.type = 'button';
    nextBtn.innerHTML = 'Next Step <span class="material-icons">arrow_forward</span>';
    nextBtn.onclick = () => goToNextStep(t);
    navRow.appendChild(nextBtn);
  }

  section.appendChild(navRow);

  // Insert after #prompt-form
  const form = $('prompt-form');
  form.parentNode.insertBefore(section, form.nextSibling);
  state.stepMode = true;
  section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Dot + connector step indicator
function buildStepIndicator(t) {
  const indicator = mk('div', 'step-indicator');

  t.steps.forEach((step, i) => {
    const dot = mk('div', 'step-dot');
    if      (i < state.currentStep)  dot.classList.add('step-dot--completed');
    else if (i === state.currentStep) dot.classList.add('step-dot--active');
    else                             dot.classList.add('step-dot--pending');

    const inner = mk('div', 'step-dot-inner');
    if (i < state.currentStep) {
      inner.innerHTML = '<span class="material-icons">check</span>';
    } else {
      inner.textContent = String(i + 1);
    }
    dot.appendChild(inner);
    dot.appendChild(mk('div', 'step-dot-label', escapeHtml(step.label)));
    indicator.appendChild(dot);

    if (i < t.steps.length - 1) {
      const connector = mk('div', 'step-connector');
      if (i < state.currentStep) connector.classList.add('step-connector--completed');
      indicator.appendChild(connector);
    }
  });

  return indicator;
}

// Validate capture, store value, advance to next step
function goToNextStep(t) {
  const step = t.steps[state.currentStep];
  if (step.capture) {
    const textarea = $('step-capture-textarea');
    const value    = textarea ? textarea.value.trim() : '';
    if (!value) {
      showToast('Please paste the AI response before continuing.');
      if (textarea) textarea.focus();
      return;
    }
    state.stepValues[step.capture.id] = value;
  }
  state.currentStep++;
  renderStepPanel(t);
}

// Save current capture value (even if empty), go back one step
function goToPrevStep(t) {
  const step = t.steps[state.currentStep];
  if (step.capture) {
    const textarea = $('step-capture-textarea');
    if (textarea) state.stepValues[step.capture.id] = textarea.value;
  }
  state.currentStep--;
  renderStepPanel(t);
}

// Remove panel and show the final prompt in the standard output section
function finishStepMode(t, finalPrompt) {
  const panel = $('step-section');
  if (panel) panel.remove();
  state.stepMode    = false;
  state.currentStep = 0;
  state.stepValues  = {};
  state.generated   = finalPrompt;
  $('output-box').textContent = finalPrompt;
  $('output-section').hidden  = false;
  $('output-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Render sequential multi-step display in the Example tab
function renderMultiStepExample(t, exampleObj) {
  if (!exampleObj) {
    exampleObj = t.example || { inputs: {}, stepOutputs: {} };
  }
  const panel = $('panel-example');

  // Hide the single-output section (contains #example-output-box)
  const singleOutput = panel.querySelector('.output-section');
  if (singleOutput) singleOutput.hidden = true;

  // Remove any previously rendered step blocks
  panel.querySelectorAll('.example-step-block').forEach(el => el.remove());

  const inputs      = exampleObj.inputs      || {};
  const stepOutputs = exampleObj.stepOutputs || {};

  let accum = { ...inputs };

  t.steps.forEach((step, i) => {
    const isLast = i === t.steps.length - 1;

    let prompt;
    try {
      prompt = step.template(accum);
    } catch (err) {
      prompt = '(Error generating prompt)';
    }

    const block = mk('div', 'example-step-block');

    // Step header: label + copy button
    const header  = mk('div', 'example-step-header');
    const label   = mk('span', 'example-step-label', escapeHtml(step.label));
    const copyBtn = mk('button', 'icon-btn');
    copyBtn.type  = 'button';
    copyBtn.title = 'Copy step prompt';
    copyBtn.innerHTML = '<span class="material-icons">content_copy</span>';
    const pc = prompt;
    copyBtn.onclick = () => copyToClipboard(pc);
    header.appendChild(label);
    header.appendChild(copyBtn);
    block.appendChild(header);

    // Prompt box
    const promptBox = mk('div', 'output-section');
    const pre       = mk('pre', 'output-box');
    pre.textContent = prompt;
    promptBox.appendChild(pre);
    block.appendChild(promptBox);

    // AI response block (non-last steps with a stepOutput)
    if (!isLast && step.capture && stepOutputs[step.capture.id]) {
      const responseVal   = stepOutputs[step.capture.id];
      const responseBlock = mk('div', 'example-ai-response-block');
      const responseLabel = mk('div', 'example-ai-response-label');
      responseLabel.innerHTML = '<span class="material-icons">smart_toy</span> EXAMPLE AI RESPONSE';
      const responsePre   = mk('pre', 'example-ai-response-pre');
      responsePre.textContent = responseVal;
      responseBlock.appendChild(responseLabel);
      responseBlock.appendChild(responsePre);
      block.appendChild(responseBlock);

      // Accumulate for the next step's template call
      accum = { ...accum, [step.capture.id]: responseVal };
    }

    panel.appendChild(block);
  });
}

// ── Clipboard & toast ──────────────────────────────────────────
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Copied to clipboard'))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  // Works on file:// origins and older browsers
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    showToast('Copied to clipboard');
  } catch {
    showToast('Copy failed — please copy manually');
  }
  document.body.removeChild(ta);
}

let _toastTimer = null;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('visible');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('visible'), 2000);
}

// ── Modal ──────────────────────────────────────────────────────
function setupModal() {
  $('shortcuts-btn').addEventListener('click', openModal);
  $('modal-close').addEventListener('click', closeModal);
  $('modal-overlay').addEventListener('click', (e) => {
    if (e.target === $('modal-overlay')) closeModal();
  });
}

function openModal()  { $('modal-overlay').hidden = false; $('modal-close').focus(); }
function closeModal() { $('modal-overlay').hidden = true; }

// ── Keyboard shortcuts ─────────────────────────────────────────
function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    const tag       = document.activeElement ? document.activeElement.tagName : '';
    const inInput   = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const modalOpen = !$('modal-overlay').hidden;

    // ── Ctrl+B — toggle sidebar ────────────────────────────────
    if (e.ctrlKey && !e.shiftKey && e.key === 'b') {
      e.preventDefault();
      toggleSidebar();
      return;
    }

    // ── Ctrl+Enter — advance step or generate prompt ───────────
    if (e.ctrlKey && !e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      if (state.selected) {
        const t = TECHNIQUES.find(x => x.id === state.selected);
        if (t) {
          if (state.stepMode) {
            const isLast = state.currentStep === t.steps.length - 1;
            if (isLast) {
              const promptEl = $('step-section') && $('step-section').querySelector('.output-box');
              finishStepMode(t, promptEl ? promptEl.textContent : '');
            } else {
              goToNextStep(t);
            }
          } else {
            setTab('build');
            generatePrompt(t);
          }
        }
      }
      return;
    }

    // ── Ctrl+Shift+C — copy generated prompt ───────────────────
    if (e.ctrlKey && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      if (state.generated) copyToClipboard(state.generated);
      return;
    }

    // ── Escape ─────────────────────────────────────────────────
    if (e.key === 'Escape') {
      if (modalOpen) {
        closeModal();
      } else if (state.stepMode) {
        const t = TECHNIQUES.find(x => x.id === state.selected);
        if (t) exitStepMode(t);
      } else if (!$('output-section').hidden) {
        $('output-section').hidden = true;
        state.generated = null;
      }
      return;
    }

    // Remaining shortcuts are skipped when inside an input field or modal
    if (inInput || modalOpen) return;

    // ── ? — open shortcuts modal ───────────────────────────────
    if (e.key === '?') {
      e.preventDefault();
      openModal();
      return;
    }

    // ── F — toggle fullscreen ──────────────────────────────────
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    // ── T — toggle theme ───────────────────────────────────────
    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      toggleTheme();
      return;
    }

    // ── / — focus search ───────────────────────────────────────
    if (e.key === '/') {
      e.preventDefault();
      const inp = $('search');
      inp.focus();
      inp.select();
      return;
    }

    // ── 1 / 2 / 3 — switch tabs (only when a technique is open) ─
    if (state.selected) {
      if (e.key === '1') { e.preventDefault(); setTab('about');   return; }
      if (e.key === '2') { e.preventDefault(); setTab('build');   return; }
      if (e.key === '3') { e.preventDefault(); setTab('example'); return; }
    }

    // ── Arrow keys — navigate sidebar ──────────────────────────
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.focusedIndex = Math.min(state.focusedIndex + 1, state.filtered.length - 1);
      if (state.focusedIndex < 0 && state.filtered.length) state.focusedIndex = 0;
      updateFocusedItem();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.focusedIndex = Math.max(state.focusedIndex - 1, 0);
      updateFocusedItem();
      return;
    }

    // ── Enter — select focused item ────────────────────────────
    if (e.key === 'Enter') {
      if (state.focusedIndex >= 0 && state.focusedIndex < state.filtered.length) {
        e.preventDefault();
        selectTechnique(state.filtered[state.focusedIndex].id);
      }
      return;
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      showToast('Fullscreen on');
    } else if (!_pseudoFullscreen) {
      showToast('Fullscreen off');
    }
  });
}

// ── Utilities ──────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}

function escapeAttr(str) {
  return String(str)
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
