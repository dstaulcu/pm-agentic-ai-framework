// Generates data/components.json from the compact table below (transcribed from the original infographic).
// After first generation, components.json is hand-edited (maturity, expressions); do NOT re-run blindly.
import { writeFileSync, existsSync } from 'node:fs';
const out = new URL('../data/components.json', import.meta.url);
if (existsSync(out) && !process.argv.includes('--force')) { console.error('components.json exists; pass --force to overwrite'); process.exit(1); }

const rings = [
  { id: 'ai-ml', label: 'AI & ML', tagline: 'Turn your data into decisions', color: '#1f3fa8' },
  { id: 'deep-learning', label: 'Deep Learning', tagline: 'Multi-layered neural networks for complex tasks', color: '#1f9d55' },
  { id: 'gen-ai', label: 'Gen AI', tagline: 'Create new content', color: '#e08a1e' },
  { id: 'ai-agents', label: 'AI Agents', tagline: 'Autonomous tasks', color: '#c62828' },
  { id: 'agentic-ai', label: 'Agentic AI', tagline: 'Automate entire processes with automation', color: '#222222' },
];
const groups = {
  foundation: 'Foundation', outputs: 'Outputs & Interfaces', creation: 'Creation',
  'core-systems': 'Core Systems', capabilities: 'Agent Capabilities',
  management: 'Agent Management', governance: 'Governance & Future',
};
// [id, label, ring, group]
const t = [
  ['nlp','Natural Language Processing','ai-ml','foundation'],
  ['reasoning','Reasoning & Problem Solving','ai-ml','foundation'],
  ['supervised','Supervised Learning','ai-ml','foundation'],
  ['reinforcement','Reinforcement Learning','ai-ml','foundation'],
  ['unsupervised','Unsupervised Learning','ai-ml','foundation'],

  ['attention','Attention Mechanisms','deep-learning','foundation'],
  ['transfer-learning','Transfer Learning','deep-learning','foundation'],
  ['llm','Large Language Models (LLMs)','deep-learning','foundation'],
  ['transformers','Transformers','deep-learning','foundation'],
  ['deep-belief','Deep Belief Networks','deep-learning','foundation'],
  ['rnn-lstm','Recurrent Networks & LSTMs','deep-learning','foundation'],
  ['cnn','Convolutional Neural Networks (CNNs)','deep-learning','foundation'],

  ['personalisation','Personalisation','gen-ai','creation'],
  ['summarisation','Summarisation','gen-ai','creation'],
  ['multimodal','Multimodal Generation (text, image, audio)','gen-ai','creation'],
  ['hallucination','Hallucination Mitigation','gen-ai','creation'],
  ['tool-use','Tool Use & Function Calling','gen-ai','creation'],
  ['prompt-eng','Prompt Engineering','gen-ai','creation'],
  ['rag','Retrieval-Augmented Generation (RAG)','gen-ai','creation'],
  ['speech','Speech Interfaces (TTS & ASR)','gen-ai','outputs'],
  ['audio-music','Audio/Music Generation','gen-ai','outputs'],
  ['video-gen','Video Generation','gen-ai','outputs'],
  ['image-gen','Image Generation','gen-ai','outputs'],
  ['code-gen','Code Generation','gen-ai','outputs'],
  ['frameworks-runtimes','Frameworks & Runtimes','gen-ai','outputs'],
  ['output-validation','Output Validation','gen-ai','outputs'],

  ['goal-decomposition','Goal Decomposition','ai-agents','core-systems'],
  ['tool-orchestration','Tool Orchestration (actions/plugins)','ai-agents','core-systems'],
  ['context-mgmt','Context Management (state & history)','ai-agents','core-systems'],
  ['human-in-loop','Human-in-the-Loop Oversight','ai-agents','core-systems'],
  ['memory-systems','Memory Systems (short-term & long-term)','ai-agents','core-systems'],
  ['self-reflection','Self-reflection & Error Recovery','ai-agents','core-systems'],
  ['autonomous-execution','Autonomous Execution','ai-agents','core-systems'],
  ['dynamic-tooling','Dynamic Tooling','ai-agents','core-systems'],
  ['failure-recovery','Failure Recovery & Replanning','ai-agents','core-systems'],

  ['agent-protocol','Agent Protocol','agentic-ai','capabilities'],
  ['intent-preservation','Intent Preservation','agentic-ai','capabilities'],
  ['self-improving','Self-Improving Agents','agentic-ai','capabilities'],
  ['agent-coordination','Agent Coordination & Communication','agentic-ai','capabilities'],
  ['multi-agent','Multi-agent Collaboration','agentic-ai','capabilities'],
  ['state-persistence','State Persistence','agentic-ai','capabilities'],
  ['planning','Planning (ReAct, CoT, ToT)','agentic-ai','capabilities'],
  ['task-scheduling','Task Scheduling & Prioritisation','agentic-ai','management'],
  ['rollback','Rollback Mechanisms','agentic-ai','management'],
  ['feedback-loops','Feedback Loops & Evaluators','agentic-ai','management'],
  ['cost-resource','Cost & Resource Management','agentic-ai','management'],
  ['long-term-autonomy','Long-term Autonomy & Goal Chaining','agentic-ai','governance'],
  ['governance-safety','Governance, Safety & Guardrails','agentic-ai','governance'],
  ['memory-governance','Memory Governance & Retention Policies','agentic-ai','governance'],
  ['observability','Observability & Tracing','agentic-ai','governance'],
  ['delegation-handoff','Delegation & Handoff Protocol','agentic-ai','governance'],
  ['risk-mgmt','Risk Management & Constraints','agentic-ai','governance'],
  ['agent-marketplaces','Agent Marketplaces & Contracts','agentic-ai','governance'],
];
const components = t.map(([id,label,ring,group]) => ({ id, label, ring, group, maturity: 0, description: '', expressions: [] }));
const doc = {
  _readme: 'maturity: 0 unassessed/not started, 1 idea/prototype, 2 pilot/partial, 3 production. expressions[]: {name, url?, owner?, note?}. GitHub issues link via label component:<id>.',
  rings, groups, components,
};
writeFileSync(out, JSON.stringify(doc, null, 2) + '\n');
console.log(`wrote ${components.length} components`);
