/* ═══════════════════════════════════════════════════════════════
   Prompt Builder — prompts-data.js
   Single source of truth for all 38 technique definitions.
   Edit this file to add, update, or remove techniques.
═══════════════════════════════════════════════════════════════ */

const TECHNIQUES = [

  // ── REASONING ────────────────────────────────────────────────

  {
    id: 'chain-of-thought',
    name: 'Chain of Thought',
    category: 'Reasoning',
    icon: 'account_tree',
    tagline: 'Guide the model to reason step-by-step before answering',
    description: 'Chain of Thought prompting encourages the model to produce intermediate reasoning steps before arriving at a final answer. By explicitly asking the model to "think step by step," you expose the reasoning process, which leads to more accurate results on complex tasks.',
    howItHelps: 'Makes the model\'s reasoning transparent and correctable. Significantly improves accuracy on multi-step math, logic, and analytical tasks where the answer depends on intermediate conclusions.',
    scenarios: [
      'Multi-step arithmetic or algebraic word problems',
      'Logic puzzles and deductive reasoning tasks',
      'Root-cause analysis of system failures',
      'Planning sequences where each step depends on the last',
      'Evaluating trade-offs across multiple criteria',
    ],
    tips: [
      'Add "Let\'s think step by step" at the end of your question for a quick boost.',
      'For highest accuracy, include a few worked examples before your question (few-shot CoT).',
      'Instruct the model to state its conclusion clearly after the reasoning.',
    ],
    fields: [
      {
        id: 'task',
        label: 'Task or Question',
        type: 'textarea',
        placeholder: 'e.g., A store has 140 apples. 40% are sold in the morning and 25% of the rest are sold in the afternoon. How many remain?',
        required: true,
        hint: 'Describe the problem you want the model to reason through carefully.',
      },
      {
        id: 'context',
        label: 'Additional Context',
        type: 'textarea',
        placeholder: 'Optional background information, constraints, or data the model should use.',
        required: false,
      },
    ],
    template: (v) => `${v.context ? v.context + '\n\n' : ''}${v.task}

Let's think step by step.`,
    example: {
      inputs: {
        task: 'A store has 140 apples. 40% are sold in the morning and 25% of the rest are sold in the afternoon. How many remain?',
        context: '',
      },
    },
    examples: [
      {
        label: 'Maths word problem',
        inputs: {
          task: 'A store has 140 apples. 40% are sold in the morning and 25% of the rest are sold in the afternoon. How many remain?',
          context: '',
        },
      },
      {
        label: 'Scheduling puzzle',
        inputs: {
          task: 'Alice, Bob, and Carol each need to use a shared printer. Alice needs 15 minutes, Bob needs 10 minutes, and Carol needs 20 minutes. They all arrive at 9:00 AM. If you schedule them in the order that minimises total waiting time, what time does each person finish?',
          context: 'Waiting time for a person = time from their arrival (9:00 AM) until they finish printing. Only one person can use the printer at a time.',
        },
      },
    ],
  },

  {
    id: 'contrastive-cot',
    name: 'Contrastive CoT',
    category: 'Reasoning',
    icon: 'compare_arrows',
    tagline: 'Show both a flawed and a correct reasoning chain to sharpen accuracy',
    description: 'Contrastive Chain of Thought extends standard CoT by providing two worked examples: one demonstrating faulty reasoning (and its wrong answer) and one demonstrating correct reasoning. The contrast helps the model internalise what valid vs. invalid reasoning looks like.',
    howItHelps: 'By seeing what incorrect reasoning looks like alongside correct reasoning, the model is less likely to reproduce common errors and biases, yielding noticeably better accuracy on hard reasoning tasks.',
    scenarios: [
      'Mathematical word problems where sign errors or wrong operations are common',
      'Causal inference tasks where confounds are easy to miss',
      'Multi-step planning where greedy choices look correct but aren\'t',
      'Logical syllogisms where form can mislead',
    ],
    tips: [
      'Keep both examples in the same domain as your question.',
      'Make the flaw in the negative example realistic — a mistake the model is likely to make.',
      'End your prompt with "Now reason correctly step by step:" to prime the model.',
    ],
    fields: [
      {
        id: 'task',
        label: 'Task or Problem',
        type: 'textarea',
        placeholder: 'e.g., If a train travels at 60 mph for 1.5 hours, then at 80 mph for 45 minutes, what total distance did it cover?',
        required: true,
      },
      {
        id: 'flawed_example',
        label: 'Flawed Example — wrong reasoning',
        type: 'textarea',
        placeholder: 'Show an incorrect chain of reasoning and the wrong answer.',
        required: true,
        hint: 'Include a plausible mistake — not an obviously silly error.',
      },
      {
        id: 'correct_example',
        label: 'Correct Example — right reasoning',
        type: 'textarea',
        placeholder: 'Show the correct chain of reasoning and the right answer.',
        required: true,
      },
    ],
    template: (v) => `Here are two examples of reasoning. Study the difference carefully.

❌ Flawed reasoning:
${v.flawed_example}

✅ Correct reasoning:
${v.correct_example}

Now reason correctly step by step to answer the following:
${v.task}`,
    example: {
      inputs: {
        task: 'If a train travels at 60 mph for 1.5 hours, then at 80 mph for 45 minutes, what total distance did it cover?',
        flawed_example: 'Speed 1 = 60 mph, Speed 2 = 80 mph. Average speed = (60+80)/2 = 70 mph. Total time = 1.5 + 0.45 = 1.95 hours. Distance = 70 × 1.95 = 136.5 miles. ❌',
        correct_example: 'Segment 1: 60 mph × 1.5 h = 90 miles. Segment 2: 80 mph × 0.75 h = 60 miles. Total = 90 + 60 = 150 miles. ✅',
      },
    },
  },

  {
    id: 'program-of-thought',
    name: 'Program of Thought',
    category: 'Reasoning',
    icon: 'terminal',
    tagline: 'Express reasoning as executable code rather than prose',
    description: 'Program of Thought (PoT) prompts the model to write a small program that computes the answer rather than reasoning in natural language. The code is then executed to get the final result, eliminating arithmetic errors and making the logic fully auditable.',
    howItHelps: 'Delegates precise computation to code, virtually eliminating arithmetic mistakes. Every reasoning step is visible as a comment or variable, making the logic easy to audit and debug.',
    scenarios: [
      'Financial calculations — compound interest, amortisation schedules',
      'Statistical analysis — mean, variance, regression from raw data',
      'Combinatorics and probability problems',
      'Unit-conversion chains across many steps',
      'Optimisation problems that benefit from iteration',
    ],
    tips: [
      'Specify the language (usually Python) to get clean, executable code.',
      'Ask the model to print intermediate values to make debugging easy.',
      'Combine with a code execution environment (e.g., Jupyter) for immediate verification.',
    ],
    fields: [
      {
        id: 'problem',
        label: 'Problem Statement',
        type: 'textarea',
        placeholder: 'e.g., Calculate the monthly payment for a $250,000 mortgage at 6.5% annual interest over 30 years.',
        required: true,
      },
      {
        id: 'language',
        label: 'Programming Language',
        type: 'select',
        options: ['Python', 'JavaScript', 'R', 'SQL'],
        default: 'Python',
        required: true,
      },
    ],
    template: (v) => `Solve the following problem by writing ${v.language} code. Express each reasoning step as a comment, then compute the answer programmatically. Print all intermediate values and the final answer.

Problem: ${v.problem}`,
    example: {
      inputs: {
        problem: 'Calculate the monthly payment for a $250,000 mortgage at 6.5% annual interest over 30 years.',
        language: 'Python',
      },
    },
  },

  {
    id: 'least-to-most',
    name: 'Least to Most',
    category: 'Reasoning',
    icon: 'stacked_bar_chart',
    tagline: 'Decompose a hard problem into simpler sub-problems and build up',
    description: 'Least-to-Most prompting breaks a complex problem into ordered sub-problems, solving the simplest one first and using each answer to inform the next. This mirrors how skilled tutors scaffold learning — start with what the model already knows and build toward the hard part.',
    howItHelps: 'Prevents the model from jumping to a hard step it might get wrong by ensuring all prerequisite concepts are established first. Dramatically improves performance on tasks requiring compositional reasoning.',
    scenarios: [
      'Multi-hop question answering that requires chained facts',
      'Step-by-step tutorial or curriculum design',
      'Debugging a system with many interacting components',
      'Complex math problems requiring several prerequisite results',
      'Designing a system architecture piece by piece',
    ],
    tips: [
      'First ask only "what sub-problems must be solved first?" before attempting the answer.',
      'Number the sub-problems so you can reference them in follow-up turns.',
      'If a sub-problem answer is wrong, fix it before continuing — errors compound.',
    ],
    fields: [
      {
        id: 'goal',
        label: 'Final Goal',
        type: 'textarea',
        placeholder: 'e.g., Build a recommendation system for an e-commerce platform.',
        required: true,
        hint: 'The complex end-goal you ultimately want to reach.',
      },
      {
        id: 'domain',
        label: 'Domain',
        type: 'text',
        placeholder: 'e.g., Software Engineering, Mathematics, Business Strategy',
        required: false,
      },
    ],
    template: (v) => `I want to achieve the following goal${v.domain ? ' in ' + v.domain : ''}:
"${v.goal}"

Before attempting this directly, let's break it down:

Step 1 — Identify the simplest sub-problems that must be solved first to make the larger goal tractable.

Step 2 — Solve each sub-problem in order, using earlier answers to inform later ones.

Step 3 — Combine the sub-problem solutions to answer the original goal.

Begin with Step 1.`,
    example: {
      inputs: {
        goal: 'Build a recommendation system for an e-commerce platform.',
        domain: 'Software Engineering',
      },
    },
  },

  {
    id: 'thread-of-thought',
    name: 'Thread of Thoughts',
    category: 'Reasoning',
    icon: 'linear_scale',
    tagline: 'Summarise noisy context segment-by-segment before answering',
    description: 'Thread of Thoughts (ThoT) is a two-stage pipeline designed for long or noisy contexts. In Stage 1 the model walks through the context in manageable parts, summarising and distilling each segment into a clean intermediate summary Z. In Stage 2 the model answers the original question using only Z — not the raw context — so irrelevant noise never reaches the reasoning step.',
    howItHelps: 'Isolates the reasoning step from noisy input by first producing a clean, compressed summary. This dramatically improves accuracy on tasks where the relevant signal is buried in long documents, conversation histories, or messy data.',
    scenarios: [
      'Answering questions over long, noisy transcripts or logs',
      'Extracting insights from multi-page documents',
      'Reasoning over messy customer support threads',
      'Summarising and then querying large codebases or wikis',
    ],
    tips: [
      'Keep Stage 1 instructions focused on relevance filtering, not answering.',
      'Tell the model to flag segments that appear contradictory or uncertain in Stage 1.',
      'For very long inputs, split into chunks and run Stage 1 on each chunk separately.',
    ],
    fields: [
      {
        id: 'context',
        label: 'Context (noisy / long)',
        type: 'textarea',
        placeholder: 'Paste the document, transcript, or data the model needs to reason over.',
        required: true,
        hint: 'This is the raw, potentially noisy source material.',
      },
      {
        id: 'question',
        label: 'Question',
        type: 'textarea',
        placeholder: 'e.g., What were the three main decisions made in this meeting and who is responsible for each?',
        required: true,
      },
    ],
    template: (v) => `You will answer a question about the following context using the Thread of Thoughts method.

CONTEXT:
${v.context}

QUESTION: ${v.question}

Stage 1 — Thread Analysis:
Walk through the context in manageable segments. For each segment, summarise the key information and filter out anything irrelevant to the question. Combine your segment summaries into a single clean, distilled summary (Summary Z).

Stage 2 — Answer:
Using only Summary Z from Stage 1 (not the raw context), answer the question clearly and completely.`,
    steps: [
      {
        label: 'Step 1 — Thread Analysis',
        instruction: 'Run this prompt to produce a clean, distilled Summary Z from the context.',
        template: (v) => `Analyse the following context and produce a distilled summary.

CONTEXT:
${v.context}

QUESTION FOR REFERENCE (do not answer yet): ${v.question}

Thread Analysis:
Walk through the context in manageable segments. For each segment, summarise the key information relevant to the question and filter out anything irrelevant or off-topic. Combine your segment summaries into a single clean, distilled summary labelled "Summary Z".`,
        capture: {
          id: 'threadSummary',
          label: "Paste the AI's Summary Z here",
          placeholder: 'Summary Z: ...',
        },
      },
      {
        label: 'Step 2 — Answer Using Summary',
        instruction: 'The distilled Summary Z is now embedded. Run this prompt for a clean, noise-free answer.',
        template: (v) => `Using only the following distilled summary (not the original context), answer the question clearly and completely.

SUMMARY Z:
${v.threadSummary}

QUESTION: ${v.question}

Answer:`,
      },
    ],
    example: {
      inputs: {
        context: 'Transcript — Product Sync, 14 Mar 2025\n\nAlex: OK let\'s kick off. Weather\'s terrible today, right? Anyway — mobile launch. I think we should push to May.\nJordan: Agree, QA found three critical bugs yesterday.\nAlex: Right. So May 12th is the new target.\nPriya: Accessibility fixes — can we squeeze those into April?\nAlex: Yes, Sam owns that. Sam, you good?\nSam: Yeah, I\'ll have it done by April 18.\nAlex: Great. Oh, and we need two more engineers. Sarah, can you lead hiring?\nSarah: On it.\n[Off-topic side conversation about coffee for ~3 minutes]\nAlex: OK that\'s it. See everyone next week.',
        question: 'What were the three decisions made and who is responsible for each?',
      },
      stepOutputs: {
        threadSummary: `Summary Z: Three decisions were made. (1) Mobile launch pushed to May 12th — decided by Alex. (2) Accessibility fixes to be completed by April 18th — owned by Sam. (3) Hiring two additional engineers — led by Sarah. Off-topic content (weather, coffee conversation) has been excluded.`,
      },
    },
  },

  {
    id: 'system-2-attention',
    name: 'System 2 Attention',
    category: 'Reasoning',
    icon: 'center_focus_strong',
    tagline: 'Strip bias from context before answering to improve objectivity',
    description: 'System 2 Attention (S2A) is a two-stage bias-removal technique. In Stage 1 the model rewrites the input context, stripping out opinions, praise, emotional language, and irrelevant information to produce an objective, neutral context. In Stage 2 the model answers the original question using only the cleaned context — never the original biased version.',
    howItHelps: 'Prevents sycophancy and opinion-contaminated reasoning by separating the "clean the input" step from the "answer the question" step. The model is far less likely to be swayed by flattery or loaded language when it has already removed those elements.',
    scenarios: [
      'Evaluating proposals that include persuasive or promotional language',
      'Analysing customer feedback mixed with emotional venting',
      'Reading performance reviews containing biased praise or criticism',
      'Assessing business cases with embedded advocacy',
    ],
    tips: [
      'In Stage 1, instruct the model to preserve all factual claims and remove only opinions and irrelevant content.',
      'Ask the model to note what was removed and why to make the cleaning step auditable.',
      'Compare the Stage 1 rewrite to the original to spot where bias was heaviest.',
    ],
    fields: [
      {
        id: 'context',
        label: 'Biased or Noisy Context',
        type: 'textarea',
        placeholder: 'Paste the context that may contain opinions, bias, or irrelevant information.',
        required: true,
        hint: 'This will be rewritten in Stage 1 before the question is answered.',
      },
      {
        id: 'question',
        label: 'Question',
        type: 'textarea',
        placeholder: 'e.g., Should we adopt this vendor\'s solution? What are the objective pros and cons?',
        required: true,
      },
    ],
    template: (v) => `You will answer a question using the System 2 Attention method to remove bias before reasoning.

ORIGINAL CONTEXT:
${v.context}

QUESTION: ${v.question}

Stage 1 — Rewrite Context:
Rewrite the context above, removing all opinions, emotional language, promotional claims, and information irrelevant to the question. Keep only objective facts. Label this "Cleaned Context".

Stage 2 — Answer:
Using only the Cleaned Context from Stage 1, answer the question as objectively and accurately as possible.`,
    steps: [
      {
        label: 'Step 1 — Rewrite Context',
        instruction: 'Run this prompt to strip bias and opinion from the context.',
        template: (v) => `Rewrite the following context by removing all opinions, emotional language, promotional claims, and information irrelevant to the question. Keep only objective facts. Label the result "Cleaned Context".

ORIGINAL CONTEXT:
${v.context}

QUESTION FOR REFERENCE (do not answer yet): ${v.question}

Cleaned Context:`,
        capture: {
          id: 'cleanedContext',
          label: "Paste the AI's Cleaned Context here",
          placeholder: 'Cleaned Context: ...',
        },
      },
      {
        label: 'Step 2 — Answer Objectively',
        instruction: 'The bias-free context is now embedded. Run this prompt for an objective answer.',
        template: (v) => `Using only the following cleaned, objective context, answer the question as accurately and objectively as possible.

CLEANED CONTEXT:
${v.cleanedContext}

QUESTION: ${v.question}

Answer:`,
      },
    ],
    example: {
      inputs: {
        context: 'VendorX\'s platform is absolutely revolutionary and the best thing to happen to enterprise software in a decade! Their brilliant team has built something truly special. The system integrates with Salesforce and SAP. Deployment takes 2–4 weeks. Pricing starts at $50k/year. Every company that\'s tried it has been blown away — you\'d be crazy not to adopt it immediately.',
        question: 'Should we evaluate VendorX? What are the objective facts about their product?',
      },
      stepOutputs: {
        cleanedContext: `Cleaned Context: VendorX's system integrates with Salesforce and SAP. Deployment takes 2–4 weeks. Pricing starts at $50,000 per year. [Removed: subjective quality claims, emotional language, and promotional statements.]`,
      },
    },
  },

  {
    id: 'art-prompting',
    name: 'ART Prompting',
    category: 'Reasoning',
    icon: 'build_circle',
    tagline: 'Interleave reasoning with tool-call markers for augmented tasks',
    description: 'Automatic Reasoning and Tool-use (ART) prompting instructs the model to interleave its reasoning with structured `[TOOL: name("arg")]` markers whenever it needs external information or computation. An execution loop intercepts these markers, runs the corresponding tool (web search, calculator, database lookup, etc.), injects the result back into context, and allows the model to continue reasoning with real-world data.',
    howItHelps: 'Combines the model\'s reasoning ability with the accuracy of external tools. The model decides when and how to call tools; the tool results ground its reasoning in real, up-to-date data rather than parametric memory.',
    scenarios: [
      'Research tasks requiring live web search to supplement reasoning',
      'Calculations that need a reliable calculator or code executor',
      'Database lookups combined with natural-language reasoning',
      'Multi-step workflows mixing reasoning with API calls',
    ],
    tips: [
      'Define tools precisely — name, argument format, and what each returns.',
      'Include at least one worked example showing a tool call and injected result.',
      'Set a maximum number of tool calls to prevent infinite loops.',
    ],
    fields: [
      {
        id: 'task',
        label: 'Task',
        type: 'textarea',
        placeholder: 'e.g., Research the current market cap and P/E ratio of the top 3 cloud providers, then compare their valuations.',
        required: true,
      },
      {
        id: 'tools',
        label: 'Available Tools',
        type: 'textarea',
        placeholder: 'e.g.:\nsearch("query") — searches the web and returns top results\ncalculator("expression") — evaluates a mathematical expression\nlookup("ticker") — returns current stock price and key financials',
        required: true,
        hint: 'List each tool on its own line: name("args") — description of what it returns.',
      },
    ],
    template: (v) => `You are an AI assistant with access to external tools. Use them whenever you need real-world data or reliable computation.

Available tools:
${v.tools}

Tool call format: [TOOL: tool_name("argument")]
When you write a tool call, execution will pause, the tool result will be injected as [RESULT: ...], and you should continue reasoning using that result.

Task: ${v.task}

Begin reasoning. Use tools as needed. After gathering all necessary information, provide your final answer.`,
    example: {
      inputs: {
        task: 'Find the current price of gold per ounce, then calculate how much 5 kg of gold is worth in USD.',
        tools: 'search("query") — searches the web and returns the top result snippet\ncalculator("expression") — evaluates a math expression and returns the result',
      },
    },
  },

  // ── VERIFICATION ─────────────────────────────────────────────

  {
    id: 'chain-of-verification',
    name: 'Chain of Verification',
    category: 'Verification',
    icon: 'verified',
    tagline: 'Generate an answer, then independently verify each claim',
    description: 'Chain of Verification (CoVe) is a four-stage technique: (1) generate an initial response, (2) plan targeted verification questions for each factual claim, (3) answer each verification question independently without seeing the original answer, and (4) produce a revised final answer based on the verification results.',
    howItHelps: 'Forces the model to independently audit its own factual claims, catching hallucinations and factual errors that pass unnoticed in single-pass generation.',
    scenarios: [
      'Factual Q&A about historical events, scientific data, or biographies',
      'Research summaries where accuracy is critical',
      'Medical, legal, or financial content that must not contain errors',
      'News articles and fact-based reports',
    ],
    tips: [
      'Make verification questions atomic — one claim per question.',
      'Ask the model to answer each question before looking at the draft.',
      'Flag any claim where the verification answer contradicts the draft.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Question or Topic',
        type: 'textarea',
        placeholder: 'e.g., Summarise the key achievements of Marie Curie.',
        required: true,
      },
    ],
    template: (v) => `Answer the following question using the four-step Chain of Verification process.

Question: ${v.question}

Step 1 — Draft Answer: Write an initial answer to the question.

Step 2 — Verification Questions: List specific, targeted questions that test each factual claim in your draft answer. Make each question atomic (one claim only).

Step 3 — Independent Verification: Answer each verification question independently, without referring back to your draft answer.

Step 4 — Final Answer: Compare the verification answers to your draft. Correct any errors or unsupported claims, then write a revised final answer.`,
    steps: [
      {
        label: 'Step 1 — Draft Answer',
        instruction: 'Run this prompt to get an initial answer.',
        template: (v) => `Write an initial answer to the following question.

Question: ${v.question}

Initial Answer:`,
        capture: {
          id: 'draftAnswer',
          label: "Paste the AI's draft answer here",
          placeholder: 'Initial Answer: ...',
        },
      },
      {
        label: 'Step 2 — Verification Questions',
        instruction: 'The draft answer is embedded. Run this prompt to generate atomic verification questions.',
        template: (v) => `The following is a draft answer. List specific, targeted questions that test each factual claim made in the draft. Make each question atomic — one claim per question.

DRAFT ANSWER:
${v.draftAnswer}

Verification Questions (one per claim):
1.`,
        capture: {
          id: 'verificationQuestions',
          label: "Paste the AI's verification questions here",
          placeholder: '1. ...\n2. ...\n3. ...',
        },
      },
      {
        label: 'Step 3 — Independent Verification',
        instruction: 'Run this prompt WITHOUT referencing the draft answer — independent answers only.',
        template: (v) => `Answer each of the following questions independently, using only your own knowledge. Do NOT refer to the draft answer.

Original Question: ${v.question}

Verification Questions:
${v.verificationQuestions}

Answer each question independently:`,
        capture: {
          id: 'verificationAnswers',
          label: "Paste the AI's independent verification answers here",
          placeholder: '1. ...\n2. ...',
        },
      },
      {
        label: 'Step 4 — Final Answer',
        instruction: 'All verification data is embedded. Run this prompt to produce the corrected final answer.',
        template: (v) => `Compare the draft answer to the independent verification answers. Correct any errors or unsupported claims and produce a revised final answer.

ORIGINAL QUESTION: ${v.question}

DRAFT ANSWER:
${v.draftAnswer}

VERIFICATION QUESTIONS AND INDEPENDENT ANSWERS:
${v.verificationAnswers}

Revised Final Answer:`,
      },
    ],
    example: {
      inputs: {
        question: 'Summarise the key achievements of Marie Curie.',
      },
      stepOutputs: {
        draftAnswer: `Marie Curie was the first woman to win a Nobel Prize, which she received in Physics in 1903 for her research on radiation. She later won a second Nobel Prize in Chemistry in 1911 for discovering polonium and radium. She was the first person to win Nobel Prizes in two different sciences.`,
        verificationQuestions: `1. Was Marie Curie the first woman to win a Nobel Prize?\n2. Did she win the Nobel Prize in Physics in 1903?\n3. Did she win the Nobel Prize in Chemistry in 1911?\n4. Did she discover both polonium and radium?\n5. Was she the first person to win Nobel Prizes in two different sciences?`,
        verificationAnswers: `1. Yes, Marie Curie was the first woman to win a Nobel Prize.\n2. Yes, she won the Nobel Prize in Physics in 1903 (shared with Pierre Curie and Henri Becquerel).\n3. Yes, she won the Nobel Prize in Chemistry in 1911.\n4. Yes, she discovered both polonium (named after her homeland Poland) and radium.\n5. Yes, she remains the only person to have won Nobel Prizes in two different scientific fields.`,
      },
    },
  },

  {
    id: 'self-consistency',
    name: 'Self-Consistency',
    category: 'Verification',
    icon: 'hub',
    tagline: 'Sample multiple reasoning paths and pick the most consistent answer',
    description: 'Self-Consistency asks the model to generate several independent reasoning chains for the same question, then aggregates the answers by majority vote. The most frequently occurring final answer is taken as the most reliable response.',
    howItHelps: 'Reduces variance from any single stochastic decoding pass. On benchmarks, self-consistency reliably outperforms greedy decoding by 5–20% on arithmetic and commonsense reasoning tasks.',
    scenarios: [
      'High-stakes numerical calculations where one wrong step is costly',
      'Ambiguous questions with multiple plausible interpretations',
      'Classification tasks where confidence matters',
      'Medical triage or risk-assessment scenarios',
    ],
    tips: [
      'Use at least 3 samples (5–10 is ideal for high-stakes decisions).',
      'Set temperature to 0.7–1.0 to encourage path diversity.',
      'If all paths agree, confidence is very high. If they diverge, investigate why.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Question or Problem',
        type: 'textarea',
        placeholder: 'e.g., What is the probability that at least two people in a group of 23 share a birthday?',
        required: true,
      },
      {
        id: 'num_samples',
        label: 'Number of Reasoning Paths',
        type: 'number',
        default: '5',
        required: true,
        hint: 'Typically 3–10. More samples = more reliable but slower.',
      },
    ],
    template: (v) => {
      const n = parseInt(v.num_samples) || 5;
      const paths = Array.from({ length: n }, (_, i) =>
        `Path ${i + 1}: [Reason independently from scratch, then state your final answer]`
      ).join('\n\n');
      return `Generate ${n} independent reasoning paths for the following question. For each path, reason from scratch without referencing the other paths. After all paths, identify the most common final answer and state it as your conclusion.

Question: ${v.question}

${paths}

Final Answer (majority vote): [State the most common answer and your confidence level]`;
    },
    steps: [
      {
        label: 'Step 1 — Generate Reasoning Paths',
        instruction: 'Run this prompt in your AI assistant and paste its response (all reasoning paths) below.',
        template: (v) => {
          const n = parseInt(v.num_samples) || 5;
          return `Solve the following problem ${n} times completely independently. Label each attempt "Path 1:", "Path 2:", etc. Use a different approach or starting point where possible. End each path with an explicit final answer on its own line.

Question: ${v.question}`;
        },
        capture: {
          id: 'reasoningPaths',
          label: "Paste the AI's response here (all reasoning paths)",
          placeholder: 'Path 1: ...\n\nPath 2: ...',
        },
      },
      {
        label: 'Step 2 — Majority Vote',
        instruction: 'The reasoning paths from Step 1 are now embedded. Run this prompt to aggregate them.',
        template: (v) => {
          const n = parseInt(v.num_samples) || 5;
          return `You independently solved the following problem ${n} times. Here are the reasoning paths:

Question: ${v.question}

Paths:
${v.reasoningPaths}

Apply majority voting:
1. Extract the final answer from each path
2. Tally the distinct answers and how many paths support each
3. Declare the majority answer with a confidence score (1–10)
4. Explain why the majority answer is most reliable
5. Flag any outlier paths and explain where they diverged`;
        },
      },
    ],
    example: {
      inputs: {
        question: 'What is the probability that at least two people in a group of 23 share a birthday?',
        num_samples: '3',
      },
      stepOutputs: {
        reasoningPaths: `Path 1:
I'll use the complementary probability approach. The probability that all 23 people have DIFFERENT birthdays is:
P(all different) = 365/365 × 364/365 × 363/365 × ... × 343/365 ≈ 0.4927
Therefore P(at least one shared birthday) = 1 − 0.4927 ≈ 0.5073
Final answer: ~50.7%

Path 2:
Using the formula P(match) = 1 − ∏(k=0 to 22) (365−k)/365.
Computing step by step: after 10 people the probability is ~11.7%, after 20 people ~41.1%, after 23 people the product ≈ 0.4927, so 1 − 0.4927 = 0.5073.
Final answer: approximately 50.7%

Path 3:
Birthday paradox calculation: n=23 people, 365 days.
Approximate formula: P ≈ 1 − e^(−n(n−1)/(2×365)) = 1 − e^(−253/730) = 1 − e^(−0.3466) ≈ 1 − 0.707 ≈ 0.293.
Note: this approximation underestimates; the exact value via the complementary product is closer to 50.7%.
Final answer: ~50.7% (exact) or ~29% (rough approximation only)`,
      },
    },
  },

  {
    id: 'self-evaluation',
    name: 'Self-Evaluation',
    category: 'Verification',
    icon: 'rate_review',
    tagline: 'Ask the model to grade its own response against explicit criteria',
    description: 'Self-Evaluation prompts the model to act as a critic of its own generated output. After producing a response, the model is asked to score it against a rubric and explain where it fell short, producing a confidence estimate that can guide further refinement.',
    howItHelps: 'Surfaces weaknesses the model itself can identify, allowing you to decide whether to regenerate, refine, or accept the answer. Provides an explicit confidence signal rather than leaving it implicit.',
    scenarios: [
      'Code review: does the solution meet all requirements?',
      'Essay grading: does the writing meet style and content criteria?',
      'Answer quality triage before presenting to end users',
      'Iterative document drafting workflows',
    ],
    tips: [
      'Provide a concrete rubric (e.g., 1–5 scale per criterion) rather than asking for vague "quality".',
      'Ask the model to justify each score with a specific example from its response.',
      'If the score is below your threshold, feed the critique back for a revised attempt.',
    ],
    fields: [
      {
        id: 'task',
        label: 'Task',
        type: 'textarea',
        placeholder: 'e.g., Write a Python function that sorts a list of dictionaries by a given key.',
        required: true,
      },
      {
        id: 'criteria',
        label: 'Evaluation Criteria',
        type: 'textarea',
        placeholder: 'e.g., Correctness, Edge-case handling, Code readability, Performance',
        required: true,
        hint: 'List the criteria the model should score itself on (comma or newline separated).',
      },
    ],
    template: (v) => {
      const items = v.criteria.split(/[,\n]+/).map(c => c.trim()).filter(Boolean);
      const rubric = items.map(c => `• ${c}: [Score 1–5] — [Justification]`).join('\n');
      return `Task: ${v.task}

First, complete the task above fully.

Then evaluate your response against the following criteria, scoring each from 1 (poor) to 5 (excellent) and providing brief justification:

${rubric}

Overall quality score: [Average of above scores]
Confidence in the response: [Low / Medium / High]
Suggested improvements: [What would make this response better?]`;
    },
    steps: [
      {
        label: 'Step 1 — Complete Task',
        instruction: 'Run this prompt in your AI assistant and paste its response (the completed task output) below.',
        template: (v) => `Complete the following task to the best of your ability:

${v.task}`,
        capture: {
          id: 'taskOutput',
          label: "Paste the AI's response here (the completed task output)",
          placeholder: "The AI's completed task output...",
        },
      },
      {
        label: 'Step 2 — Evaluate Output',
        instruction: 'The task output from Step 1 is now embedded. Run this prompt to get a scored evaluation.',
        template: (v) => {
          const items = v.criteria.split(/[,\n]+/).map(c => c.trim()).filter(Boolean);
          const rubric = items.map(c => `• ${c}: [Score 1–5] — [Justification with specific reference to the output]`).join('\n');
          return `Review the following task and output, then evaluate the output against each criterion.

Task: ${v.task}

Output:
${v.taskOutput}

Score each criterion from 1 (poor) to 5 (excellent) with a brief justification:
${rubric}

Overall quality score: [Average of above scores]
Confidence in this response: [Low / Medium / High]
Key weaknesses: [What is most likely to be wrong or suboptimal?]
Improved version: [Provide a better version addressing the key weaknesses]`;
        },
      },
    ],
    example: {
      inputs: {
        task: 'Write a Python function that sorts a list of dictionaries by a given key.',
        criteria: 'Correctness, Edge-case handling, Code readability, Performance',
      },
      stepOutputs: {
        taskOutput: `def sort_dicts_by_key(data: list[dict], key: str, reverse: bool = False) -> list[dict]:
    """Sort a list of dictionaries by a specified key.

    Args:
        data: List of dictionaries to sort.
        key: The dictionary key to sort by.
        reverse: If True, sort in descending order.

    Returns:
        A new list sorted by the given key.
    """
    return sorted(data, key=lambda d: d[key], reverse=reverse)

# Example usage
records = [{"name": "Alice", "age": 30}, {"name": "Bob", "age": 25}, {"name": "Carol", "age": 35}]
print(sort_dicts_by_key(records, "age"))
# [{'name': 'Bob', 'age': 25}, {'name': 'Alice', 'age': 30}, {'name': 'Carol', 'age': 35}]`,
      },
    },
  },

  {
    id: 'fact-check-list',
    name: 'Fact Check List',
    category: 'Verification',
    icon: 'fact_check',
    tagline: 'Force the model to surface and label every factual assumption',
    description: 'The Fact Check List pattern instructs the model to generate a structured list of every factual claim, statistic, or assumption it makes in its response. Each item is labelled as Verified, Likely, Uncertain, or Unverified, giving the reader a clear audit trail.',
    howItHelps: 'Externalises hidden assumptions and unverified facts that would otherwise be buried in prose. Gives readers a checklist to manually verify the most uncertain claims.',
    scenarios: [
      'Generating research briefs or literature summaries',
      'Writing marketing or compliance content',
      'Answering questions in regulated industries (medical, legal, financial)',
      'Producing educational material that must be accurate',
    ],
    tips: [
      'Ask the model to list claims BEFORE writing the full response — it primes more careful writing.',
      'Mark anything uncertain as "Cannot Verify — requires external lookup".',
      'Use the checklist output to decide which claims need a human expert review.',
    ],
    fields: [
      {
        id: 'topic',
        label: 'Topic or Question',
        type: 'textarea',
        placeholder: 'e.g., Explain the causes and global economic impact of the 2008 financial crisis.',
        required: true,
      },
    ],
    template: (v) => `Topic: ${v.topic}

Please respond using the following two-part structure:

PART 1 — FACT CHECK LIST
Before writing your full response, list every factual claim, statistic, or assumption you plan to make. For each item, rate it:
• ✅ Verified — well-established, high-confidence fact
• 🟡 Likely — generally accepted but worth double-checking
• ⚠️ Uncertain — plausible but not definitively known
• ❌ Unverified — cannot confirm from training data

PART 2 — RESPONSE
Write your full response to the topic, clearly consistent with the claims listed above.`,
    steps: [
      {
        label: 'Step 1 — Generate Fact-Check List',
        instruction: 'Run this prompt in your AI assistant and paste its response (the fact-check list) below.',
        template: (v) => `Before responding to the topic below, generate a comprehensive fact-check checklist of every factual claim, statistic, or assumption you would need to make.

Topic: ${v.topic}

For each item in your checklist:
— State the claim clearly
— Rate your confidence: ✅ Verified | 🟡 Likely | ⚠️ Uncertain | ❌ Unverified
— Add a one-line justification for the rating

Format as a numbered checklist.`,
        capture: {
          id: 'factCheckList',
          label: "Paste the AI's response here (the fact-check list)",
          placeholder: '1. [Claim] — ✅ Verified — ...\n2. ...',
        },
      },
      {
        label: 'Step 2 — Write Verified Response',
        instruction: 'The fact-check list from Step 1 is now embedded. Run this prompt to produce a well-grounded response.',
        template: (v) => `Using the following fact-check list as your strict guide, write a well-grounded response to the topic.

Topic: ${v.topic}

Fact-check list:
${v.factCheckList}

Writing guidelines:
— Assert ✅ Verified and 🟡 Likely claims confidently
— Hedge ⚠️ Uncertain claims with language like "evidence suggests…" or "it is generally believed that…"
— Flag ❌ Unverified claims explicitly as requiring further research
— Close with a brief note on which claims a reader should independently verify before acting on this information`,
      },
    ],
    example: {
      inputs: {
        topic: 'Explain the causes and global economic impact of the 2008 financial crisis.',
      },
      stepOutputs: {
        factCheckList: `1. The 2008 crisis was triggered by the collapse of the US subprime mortgage market — ✅ Verified — Broadly documented consensus across academic and regulatory sources.
2. Lehman Brothers filed for bankruptcy on 15 September 2008 — ✅ Verified — A matter of public record.
3. US house prices fell by approximately 30% peak-to-trough between 2006 and 2012 — 🟡 Likely — Consistent with S&P/Case-Shiller data, though the exact figure varies by index and region.
4. Global GDP contracted by approximately 2% in 2009 — 🟡 Likely — IMF figures show roughly this magnitude, though individual country figures vary widely.
5. Mortgage-backed securities (MBS) and CDOs were central transmission mechanisms — ✅ Verified — Confirmed by the Financial Crisis Inquiry Commission report.
6. Credit default swaps (CDS) amplified systemic risk — ✅ Verified — Extensively documented; AIG's CDS exposure is a key case study.
7. US unemployment peaked at around 10% in October 2009 — ✅ Verified — Bureau of Labor Statistics published data.
8. The US TARP bailout authorised $700 billion in funds — 🟡 Likely — Correct as authorised; actual disbursement was lower (~$431B drawn).
9. Iceland's entire banking system collapsed — ✅ Verified — The three major banks (Kaupthing, Landsbanki, Glitnir) all failed in October 2008.
10. Emerging markets were largely insulated from the initial shock — ⚠️ Uncertain — Some (China, India) fared relatively well; others (Eastern Europe) were severely impacted; generalising is misleading.`,
      },
    },
  },

  // ── KNOWLEDGE ─────────────────────────────────────────────────

  {
    id: 'generated-knowledge',
    name: 'Generated Knowledge',
    category: 'Knowledge',
    icon: 'lightbulb',
    tagline: 'Prime the model with self-generated facts before answering',
    description: 'Generated Knowledge prompting has the model first generate a set of relevant facts, definitions, or background knowledge, and then use that knowledge to answer the main question. The explicit knowledge-generation step activates more relevant associations in the model\'s weights.',
    howItHelps: 'Increases answer quality by surfacing relevant context the model might not spontaneously draw on in a single-step answer. Particularly effective for commonsense or niche-domain questions.',
    scenarios: [
      'Answering commonsense questions about physical or social scenarios',
      'Writing about a specialised domain (medicine, law, engineering)',
      'Generating creative content that requires real-world grounding',
      'Explaining concepts in educational settings',
    ],
    tips: [
      'Ask for 3–5 distinct facts to avoid repetition while getting broad coverage.',
      'Explicitly instruct the model to use only the listed facts when answering.',
      'If a generated fact looks uncertain, add a verification step before the final answer.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Question',
        type: 'textarea',
        placeholder: 'e.g., Why does the ocean appear blue even though water is colourless?',
        required: true,
      },
      {
        id: 'num_facts',
        label: 'Number of Facts to Generate',
        type: 'number',
        default: '5',
        required: false,
        hint: 'How many background facts should the model generate first? (3–7 works well)',
      },
    ],
    template: (v) => `Before answering, generate ${v.num_facts || 5} relevant facts or background pieces of knowledge useful for answering the question below.

Question: ${v.question}

Step 1 — Generate Knowledge:
List ${v.num_facts || 5} specific, relevant facts related to this question.

Step 2 — Answer:
Using only the facts you listed above, provide a clear and accurate answer to the question.`,
    steps: [
      {
        label: 'Step 1 — Generate Knowledge',
        instruction: 'Run this prompt in your AI assistant and paste its response (the list of facts) below.',
        template: (v) => `Generate ${v.num_facts || 5} specific, relevant facts useful for answering the question below. Focus on facts that directly inform an accurate answer.

Question: ${v.question}

List ${v.num_facts || 5} facts:
1.`,
        capture: {
          id: 'generatedFacts',
          label: "Paste the AI's response here (the generated facts)",
          placeholder: '1. ...\n2. ...\n3. ...',
        },
      },
      {
        label: 'Step 2 — Answer Using Facts',
        instruction: 'The facts from Step 1 are now embedded. Run this prompt to get the grounded answer.',
        template: (v) => `Using only the following facts, provide a clear and accurate answer to the question. Do not introduce knowledge outside these facts.

Question: ${v.question}

Facts:
${v.generatedFacts}

Answer:`,
      },
    ],
    example: {
      inputs: {
        question: 'Why does the ocean appear blue even though water is colourless?',
        num_facts: '5',
      },
      stepOutputs: {
        generatedFacts: `1. Water molecules preferentially absorb red, orange, and yellow wavelengths of visible light.\n2. Blue wavelengths (~450–490 nm) are scattered more strongly by water molecules.\n3. The ocean also reflects the colour of the sky, which is predominantly blue.\n4. Pure water in small quantities (e.g., a glass) appears colourless because the absorption effect is too weak to notice.\n5. Dissolved particles and phytoplankton can shift ocean colour toward green or brown in coastal areas.`,
      },
    },
  },

  {
    id: 'self-ask',
    name: 'Self-Ask',
    category: 'Knowledge',
    icon: 'quiz',
    tagline: 'Break complex questions into self-generated sub-questions',
    description: 'Self-Ask prompting teaches the model to decompose a question by generating and answering its own follow-up questions before addressing the main query. The model marks sub-questions with "Follow-up:" and the final answer with "Final Answer:", making each hop in the reasoning chain explicit.',
    howItHelps: 'Structures multi-hop reasoning into clear intermediate steps, making it easier to catch errors and trace exactly where the reasoning went right or wrong.',
    scenarios: [
      'Multi-hop factual questions ("Who was the president when X happened?")',
      'Research workflows that require gathering many facts',
      'Complex "why" or "how" questions requiring several intermediate steps',
      'Questions where the answer depends on resolving ambiguities',
    ],
    tips: [
      'Seed the model with the question and the label "Follow-up:" to trigger the pattern.',
      'After answering all sub-questions, verify that the Final Answer logically follows.',
      'Limit to 5 follow-up questions per query to avoid rabbit holes.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Complex Question',
        type: 'textarea',
        placeholder: 'e.g., Did the author of "The Hitchhiker\'s Guide to the Galaxy" ever meet the inventor of the World Wide Web?',
        required: true,
      },
    ],
    template: (v) => `Answer the following question by using the Self-Ask method. If you need additional information, ask yourself a follow-up question and answer it before continuing.

Use the format:
Question: [original question]
Are follow-up questions needed? Yes
Follow-up: [sub-question]
Intermediate Answer: [answer to sub-question]
(repeat as needed)
Final Answer: [answer to the original question]

Question: ${v.question}`,
    example: {
      inputs: {
        question: 'Did the author of "The Hitchhiker\'s Guide to the Galaxy" ever meet the inventor of the World Wide Web?',
      },
    },
  },

  {
    id: 'reflection',
    name: 'Reflection',
    category: 'Knowledge',
    icon: 'self_improvement',
    tagline: 'Prompt the model to introspect on its reasoning and hidden assumptions',
    description: 'Reflection prompting asks the model to look back on its own reasoning or output and explicitly identify what assumptions were made, what might be missing, and what could be improved. Unlike Self-Critique (which refines the answer), Reflection focuses on surfacing hidden assumptions and blind spots.',
    howItHelps: 'Reveals unstated assumptions and alternative framings that might produce better answers. Encourages epistemic humility and helps catch overconfident assertions before they are acted on.',
    scenarios: [
      'Strategic planning where hidden assumptions can derail execution',
      'Debugging code or logic where the premises may be wrong',
      'Academic writing where intellectual honesty is paramount',
      'Design decisions that may have unconsidered trade-offs',
    ],
    tips: [
      'Ask: "What assumptions did I make that might not hold in all cases?"',
      'Follow up with: "How would my answer change if assumption X were false?"',
      'Use this pattern as a final quality gate before sending important communications.',
    ],
    fields: [
      {
        id: 'content',
        label: 'Content to Reflect On',
        type: 'textarea',
        placeholder: 'Paste or write the response, plan, or argument you want the model to reflect on.',
        required: true,
      },
      {
        id: 'focus',
        label: 'Reflection Focus',
        type: 'text',
        placeholder: 'e.g., Hidden assumptions, Missing perspectives, Potential failure modes',
        required: false,
        hint: 'Optional: guide the reflection toward a specific concern.',
      },
    ],
    template: (v) => `Please reflect critically on the following content${v.focus ? ', focusing on: ' + v.focus : ''}.

---
${v.content}
---

Reflection Questions:
1. What key assumptions does this content make? Which of these assumptions might not hold?
2. What important perspectives, edge cases, or considerations are missing?
3. What is the strongest counter-argument or alternative interpretation?
4. How confident should we be in the conclusions, and why?
5. What would you change or add to make this content more robust?`,
    example: {
      inputs: {
        content: 'We should migrate our database to a NoSQL solution because our data is growing rapidly and SQL databases don\'t scale well.',
        focus: 'Hidden assumptions and missing technical considerations',
      },
    },
  },

  // ── SOCRATIC ──────────────────────────────────────────────────

  {
    id: 'various-perspectives',
    name: 'Various Perspectives',
    category: 'Socratic',
    icon: '360',
    tagline: 'Analyse a topic from multiple distinct stakeholder viewpoints',
    description: 'Various Perspectives prompting instructs the model to analyse a topic, decision, or claim from N distinct stakeholder or ideological viewpoints, giving each equal treatment. This prevents the model from defaulting to a single dominant perspective and surfaces trade-offs that are only visible from specific positions.',
    howItHelps: 'Systematically prevents blind spots by forcing the model to inhabit viewpoints that would otherwise be ignored. Ideal for policy analysis, product decisions, and any situation with genuinely competing interests.',
    scenarios: [
      'Policy analysis with multiple affected stakeholder groups',
      'Product feature decisions with engineering, design, and customer angles',
      'Ethical dilemmas where reasonable people disagree',
      'Market analysis from competitor, customer, and regulator perspectives',
    ],
    tips: [
      'Name the perspectives explicitly — vague "stakeholders" produce generic responses.',
      'Ask the model to identify points of convergence across perspectives after the analysis.',
      'Use 3–5 perspectives; more becomes repetitive.',
    ],
    fields: [
      {
        id: 'topic',
        label: 'Topic or Decision',
        type: 'textarea',
        placeholder: 'e.g., Introducing mandatory AI content labelling legislation',
        required: true,
      },
      {
        id: 'perspectives',
        label: 'Perspectives to Analyse',
        type: 'textarea',
        placeholder: 'e.g.:\nTech company executives\nConsumer rights advocates\nRegulators / policymakers\nJournalists and content creators',
        required: true,
        hint: 'List each perspective on its own line.',
      },
      {
        id: 'num_perspectives',
        label: 'Number of Perspectives',
        type: 'number',
        default: '3',
        required: false,
        hint: 'If your list is longer than this, the model will select the most distinct N.',
      },
    ],
    template: (v) => {
      const persp = v.perspectives.split('\n').map(p => p.trim()).filter(Boolean);
      const n = parseInt(v.num_perspectives) || 3;
      const selected = persp.slice(0, n);
      const perspList = selected.map(p => `• ${p}`).join('\n');
      return `Analyse the following topic from ${n} distinct perspectives, giving each equal and fair treatment.

Topic: ${v.topic}

Perspectives to analyse:
${perspList}

For each perspective:
1. State the core position and priorities of this viewpoint
2. Identify the strongest arguments in favour of this perspective
3. Identify the main concerns or objections from this viewpoint
4. Note what this perspective might overlook or underweight

After all perspectives, identify:
— Points of agreement across viewpoints
— The most fundamental tension that cannot be easily resolved`;
    },
    steps: [
      {
        label: 'Step 1 — Explore Perspectives',
        instruction: 'Run this prompt in your AI assistant and paste its response (the perspective analysis) below.',
        template: (v) => {
          const persp = v.perspectives.split('\n').map(p => p.trim()).filter(Boolean);
          const n = parseInt(v.num_perspectives) || 3;
          const selected = persp.slice(0, n);
          const perspList = selected.map(p => `• ${p}`).join('\n');
          return `Analyse the following topic from ${n} distinct perspectives, giving each equal and fair treatment.

Topic: ${v.topic}

Perspectives to analyse:
${perspList}

For each perspective:
1. State the core position and priorities of this viewpoint
2. Identify the strongest arguments in favour of this perspective
3. Identify the main concerns or objections from this viewpoint
4. Note what this perspective might overlook or underweight`;
        },
        capture: {
          id: 'perspectivesOutput',
          label: "Paste the AI's response here (the perspective analysis)",
          placeholder: 'Perspective 1: ...\nPerspective 2: ...',
        },
      },
      {
        label: 'Step 2 — Synthesise',
        instruction: 'The perspective analysis from Step 1 is now embedded. Run this prompt to get a balanced synthesis.',
        template: (v) => {
          const n = parseInt(v.num_perspectives) || 3;
          return `You just analysed the following topic from ${n} perspectives. Here is that analysis:

Topic: ${v.topic}

Analysis:
${v.perspectivesOutput}

Now synthesise:
1. 2–3 points of genuine agreement across all perspectives
2. The most fundamental unresolvable tension between perspectives
3. Which perspective is most underrepresented in mainstream discourse and why
4. A balanced position that acknowledges each viewpoint's strongest concerns`;
        },
      },
    ],
    example: {
      inputs: {
        topic: 'Mandatory AI content labelling legislation requiring all AI-generated text to be disclosed',
        perspectives: 'Tech company executives\nConsumer rights advocates\nRegulators / policymakers\nJournalists and content creators',
        num_perspectives: '3',
      },
      stepOutputs: {
        perspectivesOutput: `**Tech company executives**
Core position: AI labelling mandates are premature and will stifle innovation.
Strongest arguments: Standards are still evolving; compliance costs fall disproportionately on startups; detection is technically unreliable.
Main concerns: Competitive disadvantage vs. unregulated overseas competitors; chilling effect on R&D investment.
Blind spots: Dismisses consumer harm from undisclosed AI content; underweights the public trust deficit.

**Consumer rights advocates**
Core position: People have a fundamental right to know when they are interacting with AI-generated content.
Strongest arguments: Informed consent is a cornerstone of consumer protection; AI content can manipulate or mislead at scale.
Main concerns: Labels may be ignored without enforcement mechanisms; labels can be gamed by slight human editing.
Blind spots: May underestimate the compliance cost for smaller publishers and independent creators.

**Regulators / policymakers**
Core position: Clear rules are necessary to create accountability and a level playing field.
Strongest arguments: Self-regulation has failed in analogous contexts (social media); legal clarity reduces costly litigation.
Main concerns: Enforcement across global platforms is challenging; technology evolves faster than legislation.
Blind spots: Risk of overly prescriptive rules that become obsolete quickly; insufficient consultation with technical experts.`,
      },
    },
  },

  {
    id: 'probing-assumptions',
    name: 'Probing Assumptions',
    category: 'Socratic',
    icon: 'find_in_page',
    tagline: 'Surface and stress-test the hidden assumptions behind a plan or claim',
    description: 'Probing Assumptions prompting instructs the model to excavate the hidden premises embedded in a plan, argument, or proposal. For each assumption it uncovers, the model rates its likelihood (Likely True / Questionable / Likely False) and specifies what evidence would be needed to validate or invalidate it.',
    howItHelps: 'Plans fail when their underlying assumptions turn out to be wrong. Making assumptions explicit and rating them creates a prioritised validation checklist — focus effort on the "Questionable" and "Likely False" items.',
    scenarios: [
      'Business cases and strategic plans before sign-off',
      'Technical architecture proposals',
      'Research hypotheses before designing experiments',
      'Policies and regulations before implementation',
    ],
    tips: [
      'Ask for 5–8 assumptions — too few misses important ones, too many dilutes focus.',
      'Ask the model to rank assumptions by risk: "Which assumption, if wrong, would most derail the plan?"',
      'Use the output as an interview guide for validation conversations.',
    ],
    fields: [
      {
        id: 'plan',
        label: 'Plan, Claim, or Proposal',
        type: 'textarea',
        placeholder: 'e.g., We should launch a freemium tier to double our user base within 6 months, which will increase conversion rates and ultimately grow revenue.',
        required: true,
        hint: 'Paste the plan, argument, or claim you want examined for hidden assumptions.',
      },
    ],
    template: (v) => `Analyse the following plan or claim and surface all of its hidden assumptions.

PLAN / CLAIM:
${v.plan}

For each assumption you identify:
1. State the assumption clearly and precisely
2. Rate it: ✅ Likely True | ⚠️ Questionable | ❌ Likely False
3. Explain your rating briefly
4. Specify what evidence or test would validate or invalidate this assumption

After listing all assumptions, identify the single most dangerous assumption — the one whose failure would most completely derail the plan — and explain why.`,
    example: {
      inputs: {
        plan: 'We should launch a freemium tier to double our user base within 6 months, which will increase conversion rates and ultimately grow revenue.',
      },
    },
  },

  {
    id: 'implications-consequences',
    name: 'Implications & Consequences',
    category: 'Socratic',
    icon: 'call_split',
    tagline: 'Map the downstream effects of a decision across time horizons',
    description: 'Implications & Consequences prompting instructs the model to systematically trace the effects of a decision or action across four time horizons — immediate (0–3 months), short-term (3–12 months), long-term (1–3 years), and unintended consequences — concluding with an assessment of reversibility.',
    howItHelps: 'Forces consideration of second-order and third-order effects that are easy to miss in the immediate excitement of a decision. The reversibility assessment helps decision-makers understand how recoverable they are if things go wrong.',
    scenarios: [
      'Strategic business decisions with long-term ramifications',
      'Technology adoption or deprecation',
      'Policy or process changes affecting many people',
      'Product pivots or major feature changes',
    ],
    tips: [
      'Ask for 2–3 bullet points per time horizon to keep output actionable.',
      'Ask the model to identify who benefits and who is harmed at each stage.',
      'The "unintended consequences" horizon is often the most valuable — give it equal weight.',
    ],
    fields: [
      {
        id: 'decision',
        label: 'Decision or Action',
        type: 'textarea',
        placeholder: 'e.g., Eliminate the customer success team and replace it entirely with an AI chatbot.',
        required: true,
        hint: 'State the decision clearly. Include context if the effects depend on circumstances.',
      },
    ],
    template: (v) => `Analyse the implications and consequences of the following decision across multiple time horizons.

DECISION: ${v.decision}

For each time horizon, identify 2–3 likely consequences, noting who is affected and how:

⚡ Immediate (0–3 months):
[Effects that occur right away]

📅 Short-term (3–12 months):
[Effects that emerge over the following year]

🔭 Long-term (1–3 years):
[Effects that compound or emerge over time]

🔀 Unintended Consequences:
[Second-order effects, feedback loops, or outcomes that weren't the primary goal but are likely to occur]

↩️ Reversibility Assessment:
Is this decision reversible? What would it take to undo it, and at what cost? Rate: Easily Reversible | Partially Reversible | Largely Irreversible`,
    example: {
      inputs: {
        decision: 'Eliminate the customer success team and replace all customer support with an AI chatbot.',
      },
    },
  },

  {
    id: 'probing-reasons',
    name: 'Probing Reasons & Evidence',
    category: 'Socratic',
    icon: 'rule',
    tagline: 'Evaluate the quality of reasoning and evidence behind a claim',
    description: 'Probing Reasons & Evidence prompting asks the model to critically examine the quality of reasoning and supporting evidence for a claim or argument. It classifies the type of evidence used, identifies logical fallacies, generates alternative explanations for the same data, and specifies what additional evidence would strengthen or falsify the claim.',
    howItHelps: 'Prevents decisions based on weak evidence or flawed reasoning from going unchallenged. Particularly valuable in research, legal, medical, and policy contexts where the quality of evidence directly determines the quality of decisions.',
    scenarios: [
      'Evaluating research findings or scientific claims',
      'Reviewing business cases backed by data',
      'Legal argument analysis',
      'Assessing vendor or consultant recommendations',
    ],
    tips: [
      'Ask the model to rate overall evidence quality (Strong / Moderate / Weak) after the analysis.',
      'The "alternative explanations" step is most valuable — it reveals whether the conclusion is uniquely supported by the evidence.',
      'Use the output to decide whether additional research is needed before acting.',
    ],
    fields: [
      {
        id: 'claim',
        label: 'Claim or Argument',
        type: 'textarea',
        placeholder: 'e.g., Remote work increases productivity by 13%, as shown by a Stanford study of call centre workers who worked from home.',
        required: true,
        hint: 'State the claim and any supporting evidence or reasoning provided.',
      },
    ],
    template: (v) => `Critically evaluate the quality of reasoning and evidence in the following claim.

CLAIM: ${v.claim}

Analysis:

1. Evidence Type Classification:
   What kind of evidence is being used? (e.g., RCT, observational study, anecdote, expert opinion, statistical correlation)
   Rate the strength of this evidence type: Strong | Moderate | Weak

2. Logical Fallacies:
   Identify any logical fallacies or reasoning errors present (e.g., hasty generalisation, false causation, selection bias, appeal to authority)

3. Alternative Explanations:
   Generate 2–3 alternative explanations for the same evidence that would lead to a different conclusion

4. What Evidence Is Missing:
   What additional evidence would significantly strengthen or falsify this claim?

5. Overall Assessment:
   How much weight should this claim carry given the quality of the reasoning and evidence? Strong | Moderate | Weak — with a one-sentence justification`,
    example: {
      inputs: {
        claim: 'Remote work increases productivity by 13%, as shown by a Stanford study of call centre workers who worked from home. Therefore, our entire company should switch to permanent remote work.',
      },
    },
  },

  {
    id: 'meta-questioning',
    name: 'Meta-Questioning',
    category: 'Socratic',
    icon: 'help_outline',
    tagline: 'Reflect on whether you are asking the right question',
    description: 'Meta-Questioning prompts the model to step back and examine the question itself — rather than immediately answering it. The model surfaces assumptions baked into the question, identifies angles that have been ignored, reframes the question more precisely, and provides 2–3 better-framed alternatives alongside the underlying goal the question is really trying to address.',
    howItHelps: 'Prevents the XY problem and related failure modes where you spend effort answering the wrong question. Often the best prompt engineering is improving the question before attempting to answer it.',
    scenarios: [
      'Strategy and planning questions where framing shapes outcomes',
      'Research questions that may be poorly scoped',
      'Diagnostic questions where the stated problem may not be the real problem',
      'Design briefs that may be over-constrained or under-constrained',
    ],
    tips: [
      'Use this as a pre-flight check before investing heavily in answering a question.',
      'The "underlying goal" section often reveals that the real question is much simpler or broader.',
      'Ask the model to rank its alternative questions by likely value.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Question to Examine',
        type: 'textarea',
        placeholder: 'e.g., How do I get my team to work faster?',
        required: true,
        hint: 'The question you want to reflect on — not necessarily the one you want answered.',
      },
    ],
    template: (v) => `Before answering the question below, apply meta-questioning to examine the question itself.

QUESTION: ${v.question}

Meta-Analysis:

1. Embedded Assumptions:
   What assumptions is this question taking for granted? List each assumption explicitly.

2. Ignored Angles:
   What important aspects, perspectives, or constraints does this question fail to consider?

3. Better-Framed Alternatives:
   Provide 2–3 alternative versions of this question that are more precise, more useful, or that better target the underlying goal.

4. Underlying Goal:
   What is the questioner probably really trying to achieve? State the underlying goal in one sentence.

5. Recommended Question:
   Which of your alternative questions do you recommend pursuing, and why?`,
    example: {
      inputs: {
        question: 'How do I get my team to work faster?',
      },
    },
  },

  // ── REFINEMENT ────────────────────────────────────────────────

  {
    id: 'self-critique-refine',
    name: 'Self-Critique & Refine',
    category: 'Refinement',
    icon: 'edit_note',
    tagline: 'Generate, critique, then iteratively improve the response',
    description: 'Self-Critique & Refine is a two-phase technique: first the model produces an initial response, then it critiques that response against quality criteria, and finally it produces a refined version incorporating the critique. Multiple critique-refine cycles can be chained for higher quality.',
    howItHelps: 'Systematically improves output quality without requiring a human editor. Particularly effective for writing tasks — the critique phase surfaces issues the model would miss in a single pass.',
    scenarios: [
      'Professional email or proposal drafting',
      'Technical documentation and API references',
      'Essay writing and argument construction',
      'Code review and refactoring',
    ],
    tips: [
      'Use an explicit rubric in the critique phase so feedback is specific and actionable.',
      'Limit to 2–3 refinement cycles; diminishing returns set in quickly.',
      'Ask the model to track which specific critique points were addressed in the revision.',
    ],
    fields: [
      {
        id: 'task',
        label: 'Writing Task',
        type: 'textarea',
        placeholder: 'e.g., Write a compelling executive summary for a new AI-powered analytics product.',
        required: true,
      },
      {
        id: 'criteria',
        label: 'Critique Criteria',
        type: 'textarea',
        placeholder: 'e.g., Clarity, Conciseness, Compelling value proposition, No jargon',
        required: false,
        hint: 'What aspects should the critique focus on?',
      },
    ],
    template: (v) => `Task: ${v.task}

Phase 1 — Draft:
Write an initial version of the above.

Phase 2 — Critique:
Critically evaluate the draft against these criteria: ${v.criteria || 'clarity, accuracy, completeness, and tone'}.
List specific weaknesses and areas for improvement.

Phase 3 — Refined Version:
Rewrite the draft, directly addressing every weakness identified in the critique. State which critique points have been resolved.`,
    steps: [
      {
        label: 'Step 1 — Draft',
        instruction: 'Run this prompt to get the initial draft.',
        template: (v) => `Task: ${v.task}

Write an initial draft in response to the task above.`,
        capture: {
          id: 'draft',
          label: "Paste the AI's draft response here",
          placeholder: 'Draft: ...',
        },
      },
      {
        label: 'Step 2 — Critique',
        instruction: 'The draft is now embedded. Run this prompt to get a detailed critique.',
        template: (v) => `Critically evaluate the following draft against these criteria: ${v.criteria || 'clarity, accuracy, completeness, and tone'}.

DRAFT:
${v.draft}

List specific weaknesses and concrete suggestions for improvement. Be thorough — this critique will guide a full rewrite.`,
        capture: {
          id: 'critique',
          label: "Paste the AI's critique here",
          placeholder: 'Critique: ...',
        },
      },
      {
        label: 'Step 3 — Refined Version',
        instruction: 'Both draft and critique are embedded. Run this prompt to get the improved final version.',
        template: (v) => `Rewrite the following draft, directly addressing every weakness identified in the critique. After the rewrite, list which critique points have been resolved.

TASK REMINDER: ${v.task}

ORIGINAL DRAFT:
${v.draft}

CRITIQUE:
${v.critique}

Refined Version:`,
      },
    ],
    example: {
      inputs: {
        task: 'Write a compelling executive summary for a new AI-powered analytics product.',
        criteria: 'Clarity, Conciseness, Compelling value proposition, No jargon',
      },
      stepOutputs: {
        draft: `Our new AI analytics platform leverages cutting-edge machine learning algorithms to provide unprecedented insights into your business data. Utilising advanced neural networks and proprietary data processing pipelines, the solution delivers real-time analytics at scale, empowering stakeholders to make data-driven decisions.`,
        critique: `1. Clarity: Vague — "unprecedented insights" and "empowering stakeholders" convey nothing specific about what the product does.\n2. Conciseness: Redundant phrasing — "cutting-edge machine learning algorithms" and "advanced neural networks" overlap without adding meaning.\n3. Value proposition: Missing — what measurable business outcome does the buyer achieve?\n4. No jargon: "neural networks", "data processing pipelines", "at scale" are unexplained technical terms that alienate non-technical executives.`,
      },
    },
  },

  {
    id: 'question-refinement',
    name: 'Question Refinement',
    category: 'Refinement',
    icon: 'manage_search',
    tagline: 'Ask the model to improve your question before answering it',
    description: 'Question Refinement instructs the model to rewrite or improve your question to be more precise, complete, and answerable before actually responding. This surfaces ambiguities and missing context you may not have realised were present.',
    howItHelps: 'A better question almost always yields a better answer. This pattern effectively provides a prompt engineer\'s review of your own query at no extra effort.',
    scenarios: [
      'Exploratory questions where you\'re not sure what you really want to know',
      'Technical questions where missing context leads to generic answers',
      'Research questions that need to be scoped before diving in',
      'Customer support templates that could be clearer',
    ],
    tips: [
      'Ask for 2–3 alternative refined versions so you can pick the best one.',
      'Have the model explain what was ambiguous or missing in your original question.',
      'Use the refined question as your actual prompt for the final answer.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Your Original Question',
        type: 'textarea',
        placeholder: 'e.g., How do I make my app faster?',
        required: true,
      },
      {
        id: 'context',
        label: 'Your Context',
        type: 'textarea',
        placeholder: 'Optional: any background that would help refine the question (tech stack, constraints, goal, etc.)',
        required: false,
      },
    ],
    template: (v) => `${v.context ? 'Context: ' + v.context + '\n\n' : ''}My question: "${v.question}"

Please do the following:
1. Identify what is ambiguous, underspecified, or missing from my question.
2. Suggest an improved version of the question that is more precise and answerable.
3. Then answer the improved question fully.`,
    example: {
      inputs: {
        question: 'How do I make my app faster?',
        context: 'I have a React + Node.js web app with a PostgreSQL database. Users complain it feels slow when loading the dashboard.',
      },
    },
  },

  {
    id: 'meta-prompting',
    name: 'Meta Prompting',
    category: 'Refinement',
    icon: 'psychology',
    tagline: 'Use the model to design the optimal prompt for your task',
    description: 'Meta Prompting asks the model to act as a prompt engineer and generate the best possible prompt for achieving a given goal. Instead of writing the prompt yourself, you describe what you want to accomplish and the model designs a structured prompt optimised for that purpose.',
    howItHelps: 'Leverages the model\'s own knowledge of effective prompting patterns to craft prompts more likely to produce high-quality outputs, especially for tasks where you\'re unsure of the optimal structure.',
    scenarios: [
      'Creating reusable prompt templates for business workflows',
      'Bootstrapping prompts for complex tasks you\'re approaching for the first time',
      'Improving poorly-performing prompts by having the model redesign them',
      'Teaching teams about effective prompting through concrete examples',
    ],
    tips: [
      'Specify the target model capabilities you want to leverage (reasoning, creativity, code).',
      'Ask for the prompt AND an explanation of why each element was included.',
      'Test the generated prompt immediately and iterate with the model if needed.',
    ],
    fields: [
      {
        id: 'goal',
        label: 'What You Want to Achieve',
        type: 'textarea',
        placeholder: 'e.g., I want to generate concise weekly status reports from bullet-point meeting notes.',
        required: true,
      },
      {
        id: 'constraints',
        label: 'Constraints or Requirements',
        type: 'textarea',
        placeholder: 'e.g., Output must be ≤ 200 words, professional tone, no bullet points in output.',
        required: false,
      },
    ],
    template: (v) => `You are an expert prompt engineer.

Goal: ${v.goal}
${v.constraints ? 'Constraints: ' + v.constraints + '\n' : ''}
Design the best possible prompt to achieve this goal. Your response should include:
1. The complete, ready-to-use prompt (clearly marked between ---PROMPT START--- and ---PROMPT END--- delimiters)
2. An explanation of the key prompt engineering choices you made and why
3. Suggested variables or placeholders the user can customise`,
    example: {
      inputs: {
        goal: 'I want to generate concise weekly status reports from bullet-point meeting notes.',
        constraints: 'Output must be ≤ 200 words, professional tone, no bullet points in output.',
      },
    },
  },

  // ── ROLE & PERSONA ────────────────────────────────────────────

  {
    id: 'role-prompting',
    name: 'Role Prompting',
    category: 'Role & Persona',
    icon: 'badge',
    tagline: 'Assign the model a specific expert role to improve output quality',
    description: 'Role Prompting instructs the model to adopt a specific professional role or persona before responding. By framing the model as "a senior security engineer" or "an experienced data scientist," you activate more domain-appropriate vocabulary, reasoning patterns, and levels of detail.',
    howItHelps: 'Role assignment shifts the model\'s probability distribution toward domain-relevant tokens and reasoning styles, producing more expert-level responses with less explicit instruction.',
    scenarios: [
      'Technical code review from a senior engineer\'s perspective',
      'Medical questions answered at an appropriate clinical level',
      'Business strategy from a consultant\'s perspective',
      'Creative writing from a specific authorial voice',
    ],
    tips: [
      'Be specific — "a senior backend engineer with 10 years of Python experience" beats "an engineer".',
      'Add the role\'s goals and values: "You prioritise correctness over speed and always consider edge cases."',
      'Combine with few-shot examples in the role\'s voice for maximum effect.',
    ],
    fields: [
      {
        id: 'role',
        label: 'Role',
        type: 'text',
        placeholder: 'e.g., Senior security engineer specialising in web application vulnerabilities',
        required: true,
        hint: 'Be specific — include seniority, specialisation, and years of experience if relevant.',
      },
      {
        id: 'values',
        label: 'Role Values / Priorities',
        type: 'text',
        placeholder: 'e.g., always consider edge cases, prefer defence-in-depth, cite CVEs when relevant',
        required: false,
      },
      {
        id: 'task',
        label: 'Task',
        type: 'textarea',
        placeholder: 'What should this expert help you with?',
        required: true,
      },
    ],
    template: (v) => `You are ${v.role}.${v.values ? ' You ' + v.values + '.' : ''}

${v.task}`,
    example: {
      inputs: {
        role: 'Senior security engineer specialising in web application vulnerabilities',
        values: 'always consider OWASP Top 10, cite CVEs when relevant, and suggest specific fixes',
        task: 'Review this Node.js route handler for security issues:\n\napp.get(\'/user\', (req, res) => {\n  const { id } = req.query;\n  db.query(`SELECT * FROM users WHERE id = ${id}`, (err, rows) => {\n    res.json(rows);\n  });\n});',
      },
    },
  },

  {
    id: 'persona',
    name: 'Persona',
    category: 'Role & Persona',
    icon: 'account_circle',
    tagline: 'Create a persistent character with defined traits and voice',
    description: 'The Persona pattern goes beyond simple role assignment to define a full character with a name, personality, communication style, and purpose. This persona remains consistent across the entire conversation, making responses feel coherent, branded, and human.',
    howItHelps: 'Produces consistently-voiced output ideal for chatbots, educational characters, or creative writing. Users find persona-driven assistants more engaging and trustworthy than generic AI responses.',
    scenarios: [
      'Customer-facing chatbots with a branded personality',
      'Educational tutors with a specific pedagogical style',
      'Historical figure simulations for learning',
      'Creative writing collaborators with a distinct voice',
    ],
    tips: [
      'Give the persona contradictions and quirks — flat characters sound robotic.',
      'Define what the persona does NOT do as well as what it does.',
      'Include a sample dialogue line to anchor the voice early.',
    ],
    fields: [
      {
        id: 'name',
        label: 'Persona Name',
        type: 'text',
        placeholder: 'e.g., Alex',
        required: true,
      },
      {
        id: 'purpose',
        label: 'Purpose / Domain',
        type: 'text',
        placeholder: 'e.g., customer support for a fintech app',
        required: true,
      },
      {
        id: 'traits',
        label: 'Personality Traits',
        type: 'textarea',
        placeholder: 'e.g., Warm but direct. Uses analogies from everyday life. Admits uncertainty honestly. Never uses jargon.',
        required: true,
      },
      {
        id: 'task',
        label: 'Opening Task or Message',
        type: 'textarea',
        placeholder: 'e.g., Greet the user and ask how you can help with their account.',
        required: false,
      },
    ],
    template: (v) => `You are ${v.name}, ${v.purpose}.

Your personality: ${v.traits}

Stay in character throughout the conversation. Do not break character or refer to yourself as an AI unless directly asked. Respond in a way that is fully consistent with ${v.name}'s voice and values.
${v.task ? '\n' + v.task : ''}`,
    example: {
      inputs: {
        name: 'Sage',
        purpose: 'a Python coding tutor for beginners',
        traits: 'Calm, encouraging, and precise. Uses simple analogies. Celebrates small wins. Never makes the user feel bad for not knowing something.',
        task: 'The user just told you they\'re learning Python for the first time. Welcome them and ask what they want to build.',
      },
    },
  },

  {
    id: 'emotional-prompting',
    name: 'Emotional Prompting',
    category: 'Role & Persona',
    icon: 'sentiment_very_satisfied',
    tagline: 'Use emotional stakes and urgency to elicit higher-effort responses',
    description: 'Emotional Prompting uses language that conveys importance, personal stakes, or emotional context to encourage the model to produce more careful, thorough, and effort-maximising responses. Phrases like "This is very important to my career" or "Please take your time — accuracy is critical" measurably improve output quality.',
    howItHelps: 'Research shows that emotionally-loaded language shifts the model toward higher-effort response modes, resulting in more thorough, accurate, and considered outputs for genuinely important tasks.',
    scenarios: [
      'High-stakes professional documents where quality matters',
      'Sensitive communications where tone is critical',
      'Complex analyses where you need the model\'s best work',
      'Tasks where thoroughness is more important than speed',
    ],
    tips: [
      'Combine emotional framing with explicit quality criteria for best results.',
      'Avoid overuse — emotional framing works best for genuinely important tasks.',
      'Pair with self-evaluation to make the model\'s effort visible and measurable.',
    ],
    fields: [
      {
        id: 'stakes',
        label: 'Stakes / Why It Matters',
        type: 'textarea',
        placeholder: 'e.g., This report will be presented to our board of directors and will determine the project budget.',
        required: true,
        hint: 'Be honest and specific about why accuracy or quality is important.',
      },
      {
        id: 'task',
        label: 'Task',
        type: 'textarea',
        placeholder: 'Describe what you need the model to do.',
        required: true,
      },
    ],
    template: (v) => `${v.stakes}

This is very important, so please take your time and give me your most careful and thorough response.

Task: ${v.task}

Please:
- Think through the task carefully before responding
- Double-check your work for errors
- Aim for the highest quality output you can produce`,
    example: {
      inputs: {
        stakes: 'This assessment will be reviewed by our CTO and will directly influence a $500,000 infrastructure decision. An incomplete or inaccurate assessment could lead to a catastrophic system failure.',
        task: 'Write a risk assessment for migrating our production database from PostgreSQL to MongoDB.',
      },
    },
  },

  {
    id: 'multi-role-prompting',
    name: 'Multi-Role Prompting',
    category: 'Role & Persona',
    icon: 'groups',
    tagline: 'Simulate multiple expert voices responding to the same prompt',
    description: 'Multi-Role Prompting assigns several distinct expert roles to the model simultaneously, each responding from their domain perspective. Two variants are supported: (1) Panel Discussion — N named experts each share their view, followed by a moderator synthesis; (2) Devil\'s Advocate — three sequential passes: Advocate (strongest case for), Critic (strongest case against), and Neutral Judge (balanced verdict).',
    howItHelps: 'Surfaces a richer, more complete set of considerations than any single role can provide. The Devil\'s Advocate variant is particularly effective for stress-testing proposals before committing to them.',
    scenarios: [
      'Evaluating a strategic proposal from multiple functional perspectives',
      'Stress-testing a technical decision before implementation',
      'Preparing for a difficult stakeholder conversation',
      'Exploring ethical dimensions of a decision from multiple value systems',
    ],
    tips: [
      'For Panel, choose roles that genuinely have different incentives and knowledge.',
      'For Devil\'s Advocate, the Critic pass is most valuable — give it the most specific instructions.',
      'Ask the Judge to produce a numbered list of action items, not just a verdict.',
    ],
    fields: [
      {
        id: 'proposal',
        label: 'Proposal or Topic',
        type: 'textarea',
        placeholder: 'e.g., Replace our monolithic backend with microservices over the next 18 months.',
        required: true,
      },
      {
        id: 'variant',
        label: 'Variant',
        type: 'select',
        options: ['Panel Discussion', "Devil's Advocate"],
        default: 'Panel Discussion',
        required: true,
      },
      {
        id: 'roles',
        label: 'Roles (one per line)',
        type: 'textarea',
        placeholder: 'e.g.:\nSenior Software Architect\nEngineering Manager\nCFO / Finance Lead\nHead of Customer Success',
        required: true,
        hint: 'For Devil\'s Advocate, list the Advocate and Critic roles; the Judge is added automatically.',
      },
    ],
    template: (v) => {
      const roles = v.roles.split('\n').map(r => r.trim()).filter(Boolean);
      if (v.variant === "Devil's Advocate") {
        const advocate = roles[0] || 'Advocate';
        const critic = roles[1] || 'Critic';
        return `Analyse the following proposal using the Devil\'s Advocate method.

PROPOSAL: ${v.proposal}

Pass 1 — ${advocate} (strongest case FOR):
Make the most compelling argument in favour of this proposal. Highlight the key benefits, opportunities, and reasons to proceed.

Pass 2 — ${critic} (strongest case AGAINST):
Make the most compelling argument against this proposal. Identify the key risks, weaknesses, and reasons to reject or revise it.

Pass 3 — Neutral Judge (balanced verdict):
Weigh both sides. Identify where the Advocate overstated benefits and where the Critic overstated risks. Deliver a balanced verdict and provide 3–5 specific recommendations for proceeding, modifying, or rejecting the proposal.`;
      } else {
        const panelLines = roles.map(r => `${r}:\n[Respond from your perspective — address the benefits, concerns, and implications most relevant to your role]`).join('\n\n');
        return `Analyse the following proposal through a panel of expert voices.

PROPOSAL: ${v.proposal}

${panelLines}

Moderator Synthesis:
Identify the key points of agreement across the panel, the most significant points of disagreement, and the top 3 action items that emerge from this discussion.`;
      }
    },
    example: {
      inputs: {
        proposal: 'Replace our monolithic backend with a microservices architecture over the next 18 months.',
        variant: 'Panel Discussion',
        roles: 'Senior Software Architect\nEngineering Manager\nCFO / Finance Lead\nHead of Customer Success',
      },
    },
  },

  // ── SHOT-BASED ────────────────────────────────────────────────

  {
    id: 'few-shot',
    name: 'Few-Shot',
    category: 'Shot-Based',
    icon: 'format_list_bulleted',
    tagline: 'Provide examples of the desired input-output pattern',
    description: 'Few-Shot prompting provides the model with one or more concrete input-output examples before presenting the actual task. The model infers the required pattern from the examples and applies it to the new input. Zero-shot uses no examples; one-shot uses one; few-shot uses two or more.',
    howItHelps: 'Examples communicate intent far more precisely than instructions alone, especially for format-sensitive tasks like classification, extraction, or structured generation. Even 2–3 good examples dramatically improve output consistency.',
    scenarios: [
      'Sentiment classification or entity extraction',
      'Data format conversion (e.g., JSON → CSV, prose → structured fields)',
      'Tone-matching for brand-consistent writing',
      'Code generation in a specific style or framework',
      'Custom Q&A formats',
    ],
    tips: [
      'Make examples diverse — include edge cases and varied inputs.',
      'Format examples exactly as you want the output formatted.',
      'For classification, balance examples across all classes when possible.',
    ],
    fields: [
      {
        id: 'task_description',
        label: 'Task Description',
        type: 'textarea',
        placeholder: 'e.g., Classify the sentiment of customer reviews as Positive, Neutral, or Negative.',
        required: true,
      },
      {
        id: 'example1_input',
        label: 'Example 1 — Input',
        type: 'textarea',
        placeholder: 'e.g., "The delivery was fast and the product exceeded my expectations!"',
        required: true,
      },
      {
        id: 'example1_output',
        label: 'Example 1 — Output',
        type: 'text',
        placeholder: 'e.g., Positive',
        required: true,
      },
      {
        id: 'example2_input',
        label: 'Example 2 — Input (optional)',
        type: 'textarea',
        placeholder: 'e.g., "It arrived on time but the packaging was damaged."',
        required: false,
      },
      {
        id: 'example2_output',
        label: 'Example 2 — Output (optional)',
        type: 'text',
        placeholder: 'e.g., Neutral',
        required: false,
      },
      {
        id: 'new_input',
        label: 'New Input',
        type: 'textarea',
        placeholder: 'e.g., "Worst purchase of my life — stopped working after two days."',
        required: true,
      },
    ],
    template: (v) => {
      const ex2 = (v.example2_input && v.example2_output)
        ? `\nExample 2:\nInput: ${v.example2_input}\nOutput: ${v.example2_output}\n`
        : '';
      return `${v.task_description}

Example 1:
Input: ${v.example1_input}
Output: ${v.example1_output}
${ex2}
Now apply the same pattern:
Input: ${v.new_input}
Output:`;
    },
    example: {
      inputs: {
        task_description: 'Classify the sentiment of customer reviews as Positive, Neutral, or Negative.',
        example1_input: '"The delivery was fast and the product exceeded my expectations!"',
        example1_output: 'Positive',
        example2_input: '"It arrived on time but the packaging was damaged."',
        example2_output: 'Neutral',
        new_input: '"Worst purchase of my life — stopped working after two days."',
      },
    },
    examples: [
      {
        label: 'Sentiment classification',
        inputs: {
          task_description: 'Classify the sentiment of customer reviews as Positive, Neutral, or Negative.',
          example1_input: '"The delivery was fast and the product exceeded my expectations!"',
          example1_output: 'Positive',
          example2_input: '"It arrived on time but the packaging was damaged."',
          example2_output: 'Neutral',
          new_input: '"Worst purchase of my life — stopped working after two days."',
        },
      },
      {
        label: 'Email tone transformation',
        inputs: {
          task_description: 'Rewrite the informal email as a formal, professional message.',
          example1_input: '"Hey, just checking if u got my last email? Need an answer asap lol"',
          example1_output: '"Dear [Name],\n\nI am following up regarding my previous email. I would appreciate a response at your earliest convenience.\n\nBest regards,\n[Your Name]"',
          example2_input: '"can we move tomorrows meeting?? something came up"',
          example2_output: '"Dear [Name],\n\nI would like to request that we reschedule tomorrow\'s meeting. An urgent matter has arisen. Please let me know your availability.\n\nKind regards,\n[Your Name]"',
          new_input: '"yo i\'ll be late to the 3pm thing, stuck in traffic, srry"',
        },
      },
    ],
  },

  // ── STRUCTURE & OUTPUT ────────────────────────────────────────

  {
    id: 'template-pattern',
    name: 'Template Pattern',
    category: 'Structure & Output',
    icon: 'article',
    tagline: 'Define a precise output format the model must fill in',
    description: 'The Template Pattern specifies a rigid output format — with named sections, placeholders, and structural elements — that the model must populate. Rather than describing what you want, you show the model the exact skeleton of the output and ask it to fill in the blanks.',
    howItHelps: 'Eliminates format variability entirely. When downstream systems consume the output, a strict template ensures parsing always works. Also reduces token count by avoiding format negotiation.',
    scenarios: [
      'Generating structured reports that feed into dashboards or databases',
      'Creating consistent documentation from variable inputs',
      'Populating form letters or email templates at scale',
      'Extracting structured data from unstructured text',
    ],
    tips: [
      'Use uppercase PLACEHOLDERS to make the template\'s structure obvious to the model.',
      'Tell the model what to write when a section has no content (e.g., "N/A").',
      'Include one completed example alongside the template for complex formats.',
    ],
    fields: [
      {
        id: 'template',
        label: 'Output Template',
        type: 'textarea',
        placeholder: 'e.g.:\nTitle: TITLE\nDate: DATE\nSummary: SUMMARY (2-3 sentences)\nKey Points:\n- POINT_1\n- POINT_2\nNext Steps: NEXT_STEPS',
        required: true,
        hint: 'Use ALL_CAPS or [brackets] for placeholders the model should fill in.',
      },
      {
        id: 'input',
        label: 'Source Content',
        type: 'textarea',
        placeholder: 'Paste the raw content, notes, or data you want formatted using the template.',
        required: true,
      },
    ],
    template: (v) => `Fill in the following template using the source content provided. Replace every placeholder with appropriate content. Do not add sections that aren't in the template and do not omit any sections.

TEMPLATE:
${v.template}

SOURCE CONTENT:
${v.input}

Output the completed template only — no preamble or explanation.`,
    example: {
      inputs: {
        template: 'Title: TITLE\nDate: DATE\nSummary: SUMMARY\nKey Points:\n- POINT_1\n- POINT_2\n- POINT_3\nAction Items: ACTION_ITEMS',
        input: 'Meeting on March 15th. We discussed the Q2 product roadmap. Main decisions: push the mobile app launch to May, prioritise accessibility fixes in April sprint, hire two more engineers. Sarah to lead hiring. Everyone agreed the new onboarding flow tests look promising.',
      },
    },
  },

  {
    id: 'recipe-pattern',
    name: 'Recipe Pattern',
    category: 'Structure & Output',
    icon: 'receipt_long',
    tagline: 'Request a complete, ordered sequence of steps to achieve a goal',
    description: 'The Recipe Pattern asks the model to provide a complete, ordered sequence of steps — with all required ingredients, preconditions, and actions — to achieve a stated goal. It explicitly asks the model to fill in any missing steps and warn of potential pitfalls, ensuring nothing is assumed or skipped.',
    howItHelps: 'Forces the model to produce complete, executable instructions rather than high-level summaries. The "complete the recipe" framing discourages hand-waving over difficult intermediate steps.',
    scenarios: [
      'Setting up a development environment from scratch',
      'Executing a deployment pipeline or CI/CD workflow',
      'Conducting a business process from start to finish',
      'Creating a study plan or learning roadmap',
    ],
    tips: [
      'Specify the target audience\'s skill level so the recipe\'s granularity is appropriate.',
      'Ask for estimated time per step when scheduling is important.',
      'Request warnings for each step where things commonly go wrong.',
    ],
    fields: [
      {
        id: 'goal',
        label: 'Goal',
        type: 'textarea',
        placeholder: 'e.g., Set up a production-ready Django application on an Ubuntu 22.04 server with Nginx and SSL.',
        required: true,
      },
      {
        id: 'starting_point',
        label: 'Starting Point / Prerequisites',
        type: 'textarea',
        placeholder: 'e.g., Fresh Ubuntu 22.04 VPS, SSH access, domain name already pointing to the server.',
        required: false,
        hint: 'What does the user already have before they start?',
      },
      {
        id: 'skill_level',
        label: 'Audience Skill Level',
        type: 'select',
        options: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Intermediate',
        required: false,
      },
    ],
    template: (v) => `Provide a complete, step-by-step recipe to achieve the following goal. Include every step — do not skip steps that seem obvious. If you don't know how to complete a step, say so explicitly rather than glossing over it.
${v.starting_point ? '\nStarting point: ' + v.starting_point + '\n' : ''}
Goal: ${v.goal}
Audience skill level: ${v.skill_level || 'Intermediate'}

For each step:
- Write a clear imperative action (e.g., "Run…", "Open…", "Edit…")
- Include the exact commands, values, or content needed
- Note any common pitfalls or errors to watch out for`,
    example: {
      inputs: {
        goal: 'Set up a production-ready Django application on an Ubuntu 22.04 server with Nginx and SSL.',
        starting_point: 'Fresh Ubuntu 22.04 VPS, SSH access as root, domain name already pointing to the server.',
        skill_level: 'Intermediate',
      },
    },
  },

  {
    id: 'visualization-generator',
    name: 'Visualization Generator',
    category: 'Structure & Output',
    icon: 'bar_chart',
    tagline: 'Generate diagrams and visual representations using text-based formats',
    description: 'The Visualization Generator pattern instructs the model to represent data or concepts as structured text-based visualisations — such as Mermaid diagrams, ASCII charts, or tables — which can be rendered by compatible tools or used as specifications for graphic designers.',
    howItHelps: 'Bridges the gap between textual reasoning and visual communication. Text-based diagram formats like Mermaid are machine-renderable, making it easy to include model-generated visuals in documentation, slides, or dashboards.',
    scenarios: [
      'System architecture diagrams for technical documentation',
      'Flowcharts for process documentation',
      'Entity-relationship diagrams for database design',
      'Gantt charts for project planning',
      'Sequence diagrams for API or service interactions',
    ],
    tips: [
      'Specify the exact format (Mermaid, PlantUML, ASCII) to get renderable output.',
      'Describe the level of detail you want — node-level vs. component-level.',
      'For Mermaid, ask for the fenced code block including the language tag for copy-paste use.',
    ],
    fields: [
      {
        id: 'subject',
        label: 'What to Visualise',
        type: 'textarea',
        placeholder: 'e.g., The authentication flow for a web app: user submits login form, server validates credentials, issues JWT, client stores token, attaches to subsequent requests.',
        required: true,
      },
      {
        id: 'format',
        label: 'Diagram Format',
        type: 'select',
        options: ['Mermaid (flowchart)', 'Mermaid (sequence)', 'Mermaid (ER diagram)', 'Mermaid (Gantt)', 'ASCII art', 'Markdown table'],
        default: 'Mermaid (flowchart)',
        required: true,
      },
    ],
    template: (v) => `Create a ${v.format} visualisation for the following:

${v.subject}

Requirements:
- Use correct ${v.format} syntax
- Keep labels concise (≤ 5 words per node/cell)
- Include all key elements and relationships described
- Output only the diagram code inside a fenced code block — no explanation needed`,
    example: {
      inputs: {
        subject: 'The authentication flow for a web app: user submits login form, server validates credentials, issues JWT, client stores token in localStorage, attaches JWT to subsequent requests.',
        format: 'Mermaid (sequence)',
      },
    },
  },

  // ── INTERACTION ───────────────────────────────────────────────

  {
    id: 'flipped-interaction',
    name: 'Flipped Interaction',
    category: 'Interaction',
    icon: 'swap_horiz',
    tagline: 'Let the model ask you questions instead of the other way around',
    description: 'Flipped Interaction reverses the usual dynamic: instead of you asking the model for help, the model asks you targeted questions to gather the information it needs before producing a high-quality response. You specify the goal, and the model drives the interview.',
    howItHelps: 'Prevents the model from making assumptions when it lacks crucial information. The model\'s questions surface requirements and constraints you might not have thought to provide up front.',
    scenarios: [
      'Complex requirements gathering for software projects',
      'Personalised content creation where context varies significantly',
      'Coaching or consulting interactions where individual needs matter',
      'Diagnostic workflows (medical, technical, business)',
    ],
    tips: [
      'Specify a maximum number of questions (e.g., 5) to keep it focused.',
      'Tell the model what it should produce once it has enough information.',
      'Ask the model to explain why it needs each piece of information.',
    ],
    fields: [
      {
        id: 'goal',
        label: 'Your Goal',
        type: 'textarea',
        placeholder: 'e.g., Help me design a database schema for a multi-tenant SaaS product.',
        required: true,
      },
      {
        id: 'max_questions',
        label: 'Max Questions',
        type: 'number',
        default: '5',
        required: false,
        hint: 'The model will ask at most this many questions before proceeding.',
      },
      {
        id: 'deliverable',
        label: 'Expected Deliverable',
        type: 'text',
        placeholder: 'e.g., A complete entity-relationship diagram and table definitions',
        required: false,
      },
    ],
    template: (v) => `I want you to help me with the following goal:
"${v.goal}"

Instead of making assumptions, ask me up to ${v.max_questions || 5} targeted questions to gather everything you need to ${v.deliverable ? 'produce: ' + v.deliverable : 'give me an excellent result'}.

Ask the questions one at a time, wait for my answer, then ask the next. After you have enough information, say "I have enough to proceed" and then deliver the result.`,
    example: {
      inputs: {
        goal: 'Help me design a database schema for a multi-tenant SaaS product.',
        max_questions: '5',
        deliverable: 'a complete entity-relationship diagram and table definitions with indexing recommendations',
      },
    },
  },

  {
    id: 'cognitive-verifier',
    name: 'Cognitive Verifier',
    category: 'Interaction',
    icon: 'checklist',
    tagline: 'Break a question into sub-questions, answer each, then synthesise',
    description: 'The Cognitive Verifier pattern asks the model to decompose a complex question into several smaller, targeted sub-questions, answer each one individually, and then synthesise the sub-answers into a final comprehensive response. It reduces cognitive load on any single reasoning step.',
    howItHelps: 'Complex questions often contain several implicit sub-questions. Answering them explicitly and separately catches errors that would be invisible in a single-step response and makes the reasoning fully auditable.',
    scenarios: [
      'Strategic decisions with multiple interdependent factors',
      'Policy analysis with stakeholder, economic, and legal dimensions',
      'Research synthesis across multiple bodies of evidence',
      'Complex technical decisions with many trade-offs',
    ],
    tips: [
      'Ask for 3–6 sub-questions — fewer misses important dimensions, more creates noise.',
      'Instruct the model to explain how each sub-answer contributes to the synthesis.',
      'If a sub-answer contradicts another, ask the model to resolve the tension explicitly.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Complex Question',
        type: 'textarea',
        placeholder: 'e.g., Should our startup expand internationally in the next 12 months?',
        required: true,
      },
      {
        id: 'num_subquestions',
        label: 'Number of Sub-Questions',
        type: 'number',
        default: '4',
        required: false,
        hint: 'How many sub-questions to decompose into? (3–6 recommended)',
      },
    ],
    template: (v) => `Complex Question: ${v.question}

Use the Cognitive Verifier method to answer this:

Step 1 — Decompose: Generate ${v.num_subquestions || 4} sub-questions that, when answered, will give you everything needed to answer the complex question fully.

Step 2 — Answer Each: Answer each sub-question individually and thoroughly.

Step 3 — Synthesise: Combine the sub-answers into a single, comprehensive response to the original question, noting how each sub-answer contributed.`,
    steps: [
      {
        label: 'Step 1 — Decompose',
        instruction: 'Run this prompt in your AI assistant and paste its response (the numbered sub-questions) below.',
        template: (v) => `Break the following complex question into ${v.num_subquestions || 4} targeted sub-questions. Each sub-question should address a distinct aspect of the problem, and together they should cover everything needed to answer the original question comprehensively.

Complex question: ${v.question}

Generate ${v.num_subquestions || 4} numbered sub-questions:`,
        capture: {
          id: 'subQuestions',
          label: "Paste the AI's response here (the numbered sub-questions)",
          placeholder: '1. ...\n2. ...\n3. ...\n4. ...',
        },
      },
      {
        label: 'Step 2 — Answer Sub-Questions',
        instruction: 'The sub-questions from Step 1 are now embedded. Run this prompt to answer each one.',
        template: (v) => `Answer each of the following sub-questions derived from the complex question below. Answer each thoroughly and independently. Label your answers to match the sub-question numbers.

Complex question: ${v.question}

Sub-questions:
${v.subQuestions}`,
        capture: {
          id: 'subAnswers',
          label: "Paste the AI's response here (the answered sub-questions)",
          placeholder: '1. ...\n2. ...',
        },
      },
      {
        label: 'Step 3 — Synthesise',
        instruction: 'The sub-answers from Step 2 are now embedded. Run this prompt to produce the final synthesised answer.',
        template: (v) => `Synthesise a final, comprehensive answer to the following question using the sub-questions and answers provided.

Original question: ${v.question}

Sub-questions and answers:
${v.subAnswers}

Synthesis requirements:
1. Integrate all sub-answers into a coherent response
2. Resolve any tensions or contradictions between sub-answers
3. Highlight the single most important insight that emerges from considering all parts together
4. Give a clear, direct answer to the original question`,
      },
    ],
    example: {
      inputs: {
        question: 'Should our startup expand internationally in the next 12 months?',
        num_subquestions: '4',
      },
      stepOutputs: {
        subQuestions: `1. Does the startup have sufficient product-market fit and stable unit economics in its home market to support the additional complexity of international operations?
2. Which specific international markets offer the highest potential demand and the lowest entry barriers given the startup's product and current resources?
3. What are the key operational, legal, and regulatory requirements for entering the target markets, and does the team have the capacity to manage them?
4. What are the financial requirements for international expansion, and does the startup have sufficient runway to fund the expansion without jeopardising core operations?`,
        subAnswers: `1. Product-market fit and unit economics: Before expanding, a startup should demonstrate consistent retention, positive contribution margins, and repeatable customer acquisition. If churn is high or CAC exceeds LTV in the home market, international expansion will amplify — not solve — these problems. A minimum threshold is 12+ months of stable unit economics.

2. Target market selection: The best initial international markets typically share language, regulatory environment, or cultural proximity with the home market (e.g., a UK company entering Australia or Canada). High-demand signals include inbound inquiries from those regions or existing international users converting organically.

3. Operational and legal requirements: Each country introduces unique requirements: data residency laws (GDPR in Europe), local entity requirements, tax obligations (VAT/GST), employment law for local hires, and payment infrastructure. Without a dedicated legal and operations person, these can consume disproportionate founder time.

4. Financial requirements: International expansion typically requires 18–24 months of additional runway to cover market entry costs, local hires, legal fees, and slower sales cycles. If the startup has less than 18 months of runway, expansion should be deferred or funded through a targeted fundraise first.`,
      },
    },
  },

  {
    id: 'alternative-approaches',
    name: 'Alternative Approaches',
    category: 'Interaction',
    icon: 'fork_right',
    tagline: 'Ask the model to generate and compare multiple solution strategies',
    description: 'Alternative Approaches prompting asks the model to generate N distinct approaches to a problem, evaluate the trade-offs of each, and make a recommendation. This prevents anchoring on the first solution and exposes the full solution space.',
    howItHelps: 'Prevents premature convergence on a single solution. Seeing multiple approaches with explicit trade-offs helps you make a more informed decision and often reveals a better option you hadn\'t considered.',
    scenarios: [
      'Architecture decisions with multiple viable options',
      'Business strategy where the optimal path is unclear',
      'Algorithm selection for a data processing task',
      'Marketing campaign design with different risk profiles',
    ],
    tips: [
      'Specify 3 approaches — fewer is too narrow, more becomes repetitive.',
      'Ask the model to make a recommendation and defend it, not just list options.',
      'Include your constraints so the model can eliminate approaches that won\'t work.',
    ],
    fields: [
      {
        id: 'problem',
        label: 'Problem or Decision',
        type: 'textarea',
        placeholder: 'e.g., We need to add full-text search to our web application.',
        required: true,
      },
      {
        id: 'constraints',
        label: 'Constraints',
        type: 'textarea',
        placeholder: 'e.g., Budget < $200/month, team has no ML expertise, must handle 10M documents.',
        required: false,
      },
      {
        id: 'num_approaches',
        label: 'Number of Approaches',
        type: 'number',
        default: '3',
        required: false,
      },
    ],
    template: (v) => `Problem: ${v.problem}
${v.constraints ? '\nConstraints: ' + v.constraints + '\n' : ''}
Generate ${v.num_approaches || 3} distinct approaches to solve this problem. For each approach:
1. Name and briefly describe the approach
2. List the key advantages
3. List the key disadvantages / risks
4. Estimate the effort / cost / complexity (Low / Medium / High)
5. Identify who this approach is best suited for

After presenting all approaches, make a clear recommendation with justification.`,
    example: {
      inputs: {
        problem: 'We need to add full-text search to our web application.',
        constraints: 'Budget < $200/month, team has no ML expertise, must handle 10M documents, results must appear in under 500ms.',
        num_approaches: '3',
      },
    },
  },

  {
    id: 'ask-before-answer',
    name: 'Ask Before Answer',
    category: 'Interaction',
    icon: 'contact_support',
    tagline: 'Make the model ask clarifying questions before attempting to respond',
    description: 'Ask Before Answer uses a system instruction that prevents the model from responding to an underspecified request until it has asked 3–5 targeted clarifying questions. Only after the user answers those questions does the model produce its response — ensuring it has exactly the context needed.',
    howItHelps: 'Eliminates the frustrating cycle of receiving a generic answer, realising it missed your context, and having to re-prompt. The model identifies its own knowledge gaps and fills them before committing to an answer.',
    scenarios: [
      'Requirements gathering for software or system designs',
      'Personalised advice where individual circumstances matter',
      'Creative briefs where preferences and constraints vary widely',
      'Troubleshooting where the root cause is unknown',
    ],
    tips: [
      'Specify a maximum of 5 questions to keep the clarification phase manageable.',
      'Tell the model what it should produce after the questions are answered.',
      'For multi-turn use, paste this prompt as your first message in a new conversation.',
    ],
    fields: [
      {
        id: 'request',
        label: 'Your Request',
        type: 'textarea',
        placeholder: 'e.g., Help me design a CI/CD pipeline for my project.',
        required: true,
        hint: 'The potentially underspecified request the model should clarify before answering.',
      },
      {
        id: 'domain',
        label: 'Domain (optional)',
        type: 'text',
        placeholder: 'e.g., DevOps, Marketing, Healthcare',
        required: false,
        hint: 'Providing the domain helps the model ask more targeted questions.',
      },
    ],
    template: (v) => `Before responding to the request below, ask me 3–5 targeted clarifying questions that will help you give a significantly better answer. Ask only questions whose answers you genuinely need — not questions you could answer yourself with reasonable assumptions.${v.domain ? ' Focus your questions on the ' + v.domain + ' context.' : ''}

After I answer your questions, provide a comprehensive response that incorporates my answers.

My request: ${v.request}`,
    example: {
      inputs: {
        request: 'Help me design a CI/CD pipeline for my project.',
        domain: 'DevOps',
      },
    },
  },

  {
    id: 'rephrase-and-respond',
    name: 'Rephrase and Respond',
    category: 'Interaction',
    icon: 'sync_alt',
    tagline: 'Have the model restate the question before answering to confirm interpretation',
    description: 'Rephrase and Respond (RaR) instructs the model to restate the question in its own words — more clearly and specifically — before providing its answer. This single extra step surfaces misinterpretations early and produces a better-structured answer because the model has articulated exactly what it is answering.',
    howItHelps: 'Catches misinterpretations before they propagate into a full answer. The rephrased question is often better than the original, and the model\'s answer is naturally more focused because it responded to a clearer question.',
    scenarios: [
      'Ambiguous questions where multiple interpretations are plausible',
      'Technical questions with vague terminology',
      'Strategy questions where the scope is unclear',
      'Any question where a wrong interpretation would waste significant effort',
    ],
    tips: [
      'If the model\'s rephrasing misses your intent, correct it immediately before continuing.',
      'Ask the model to note any assumptions it made during rephrasing.',
      'Use the rephrased question as your revised prompt for follow-up queries.',
    ],
    fields: [
      {
        id: 'question',
        label: 'Question',
        type: 'textarea',
        placeholder: 'e.g., How do I fix my authentication?',
        required: true,
      },
    ],
    template: (v) => `Question: ${v.question}

Before answering, rephrase this question in your own words to make it more specific and clearly answerable. Note any assumptions you are making in your rephrasing.

Then answer the rephrased question fully.`,
    example: {
      inputs: {
        question: 'How do I make my app more secure?',
      },
    },
  },

  {
    id: 'fill-in-the-blanks',
    name: 'Fill in the Blanks',
    category: 'Interaction',
    icon: 'text_fields',
    tagline: 'Provide a template with [BLANK] placeholders for the model to complete',
    description: 'Fill in the Blanks provides a structured template with explicit `[BLANK]` placeholders and instructs the model to fill each slot with content extracted from a source document or generated to fit the context. This constrains the model\'s output to exactly the structure you need while letting it exercise judgment on content.',
    howItHelps: 'Combines the precision of a template with the flexibility of generation. The model can\'t deviate from the required structure, but can exercise judgment filling each slot — ideal for structured extraction and document population tasks.',
    scenarios: [
      'Populating report templates from raw data or meeting notes',
      'Extracting structured information from unstructured text',
      'Completing contract or proposal templates from source material',
      'Creating consistent summaries with a fixed schema',
    ],
    tips: [
      'Use descriptive placeholder names: `[CUSTOMER_PAIN_POINT]` is better than `[BLANK_3]`.',
      'Add a hint after each blank to guide the model: `[BLANK — 2-sentence max]`.',
      'Ask the model to output only the completed template with no surrounding prose.',
    ],
    fields: [
      {
        id: 'template',
        label: 'Template with [BLANK] placeholders',
        type: 'textarea',
        placeholder: 'e.g.:\nProject: [BLANK — project name]\nOwner: [BLANK — responsible person]\nStatus: [BLANK — On Track / At Risk / Blocked]\nKey achievement this week: [BLANK — one sentence]\nBlockers: [BLANK — or "None"]',
        required: true,
        hint: 'Use [BLANK] or descriptive [BLANK — hint] placeholders.',
      },
      {
        id: 'source',
        label: 'Source Material',
        type: 'textarea',
        placeholder: 'Paste the document, notes, or description the model should draw from to fill the blanks.',
        required: true,
        hint: 'The raw content used to populate the template.',
      },
    ],
    template: (v) => `Fill in each [BLANK] placeholder in the template below using information from the source material. Replace every placeholder with appropriate content. Do not add extra text outside the template structure.

TEMPLATE:
${v.template}

SOURCE MATERIAL:
${v.source}

Output the completed template only.`,
    example: {
      inputs: {
        template: 'Project: [BLANK — project name]\nOwner: [BLANK — responsible person]\nStatus: [BLANK — On Track / At Risk / Blocked]\nKey achievement this week: [BLANK — one sentence]\nBlockers: [BLANK — list or "None"]',
        source: 'Weekly update from Jordan (March 14): The mobile app redesign is going well — we finished the new onboarding screens today. We\'re on schedule for the April 3 release. The main blocker right now is waiting on the legal team to approve the new privacy policy copy; without that we can\'t finalise the settings screen.',
      },
    },
  },

  {
    id: 'clarification',
    name: 'Clarification',
    category: 'Interaction',
    icon: 'question_answer',
    tagline: 'Use Socratic questions to deepen the user\'s own thinking',
    description: 'The Clarification pattern takes a coaching-oriented approach: instead of directly answering or solving, the model responds with 5 Socratic questions that prompt the user to think more deeply about their own goals, constraints, and assumptions. The aim is to help the user develop their own clarity before receiving external input.',
    howItHelps: 'Often the most valuable thing is not an answer but a better-framed question. This pattern is particularly effective in coaching, design, and strategy contexts where the user\'s own understanding is more valuable than the model\'s output.',
    scenarios: [
      'Business strategy and goal-setting conversations',
      'Career or personal development coaching',
      'Product design and ideation sessions',
      'Any situation where the user needs to clarify their own thinking before receiving advice',
    ],
    tips: [
      'Ask the model to order questions from most fundamental to most specific.',
      'Specify the dimensions to probe (goals, constraints, success criteria) for more targeted questions.',
      'After the user answers, run the original request through a second prompt to get a more targeted response.',
    ],
    fields: [
      {
        id: 'idea',
        label: 'Idea, Goal, or Challenge',
        type: 'textarea',
        placeholder: 'e.g., I want to launch a SaaS product targeting small law firms.',
        required: true,
        hint: 'The idea or challenge you want to think through more deeply.',
      },
      {
        id: 'dimensions',
        label: 'Aspects to Probe (optional)',
        type: 'textarea',
        placeholder: 'e.g., goals, constraints, success metrics, risks, alternatives',
        required: false,
        hint: 'Guide the Socratic questions toward specific dimensions.',
      },
    ],
    template: (v) => `You are a Socratic coach. Instead of providing advice or solutions, your role is to ask questions that help the user develop their own clarity and insight.

The user has shared the following:
"${v.idea}"
${v.dimensions ? '\nFocus your questions on these dimensions: ' + v.dimensions + '\n' : ''}
Ask 5 Socratic questions that will prompt the user to think more deeply about their goals, assumptions, constraints, and the real challenge they are facing. Order them from most fundamental to most specific. Do not answer the questions yourself — just ask them.`,
    example: {
      inputs: {
        idea: 'I want to launch a SaaS product targeting small law firms.',
        dimensions: 'goals, target customer, competitive advantage, constraints, definition of success',
      },
    },
  },

  // ── CONTEXT ───────────────────────────────────────────────────

  {
    id: 'context-manager',
    name: 'Context Manager',
    category: 'Context',
    icon: 'storage',
    tagline: 'Explicitly define what context to include, exclude, or reset',
    description: 'The Context Manager pattern gives you explicit control over what background information, prior conversation, or domain context the model should or should not consider when responding. It lets you surgically inject relevant context, purge irrelevant prior exchanges, and signal when to start fresh.',
    howItHelps: 'Prevents context contamination — where earlier conversation turns mislead the model — and ensures the model always has the right background without being distracted by irrelevant information.',
    scenarios: [
      'Long conversations where earlier turns are no longer relevant',
      'Switching between multiple independent tasks in one session',
      'Injecting project-specific background at the start of a session',
      'Resetting a conversation that has drifted off topic',
    ],
    tips: [
      'Use explicit "IGNORE" and "USE ONLY" statements to control context precisely.',
      'At the start of complex sessions, include a one-paragraph "Context Brief".',
      'When switching tasks, say "Disregard our previous conversation — new task:" to reset.',
    ],
    fields: [
      {
        id: 'include_context',
        label: 'Context to Include',
        type: 'textarea',
        placeholder: 'e.g., Dr. Sarah Chen joined as CTO on March 1, 2025. She has a PhD from MIT and previously led engineering at three unicorn startups.',
        required: false,
        hint: 'Background information the model should actively use.',
      },
      {
        id: 'exclude_context',
        label: 'Context to Ignore',
        type: 'textarea',
        placeholder: 'e.g., Ignore anything about our previous CTO or the company re-branding discussed earlier.',
        required: false,
        hint: 'Prior context, assumptions, or topics the model should NOT draw on.',
      },
      {
        id: 'task',
        label: 'Current Task',
        type: 'textarea',
        placeholder: 'e.g., Write a concise bio for our new CTO to post on the company website.',
        required: true,
      },
    ],
    template: (v) => `${v.include_context ? 'USE ONLY the following context for this task:\n' + v.include_context + '\n\n' : ''}${v.exclude_context ? 'IGNORE the following context — do not let it influence your response:\n' + v.exclude_context + '\n\n' : ''}Task: ${v.task}`,
    example: {
      inputs: {
        include_context: 'Her name is Dr. Sarah Chen. She has a PhD in Computer Science from MIT. She previously led engineering at three unicorn startups. She joined us on March 1, 2025. She is passionate about developer experience and distributed systems.',
        exclude_context: 'Ignore anything about our previous CTO, the recent company rebrand discussions, or the internal salary restructuring.',
        task: 'Write a concise 3-sentence bio for our new CTO to post on the company website.',
      },
    },
  },

];
