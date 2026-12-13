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
// [id, label, ring, group, registry tag] (tags are <facet>/<name> from the shared tag registry; check with scripts/check-tags.mjs)
const t = [
  ['nlp','Natural Language Processing','ai-ml','foundation','technique/natural-language-processing'],
  ['reasoning','Reasoning & Problem Solving','ai-ml','foundation','technique/reasoning'],
  ['supervised','Supervised Learning','ai-ml','foundation','technique/supervised-learning'],
  ['reinforcement','Reinforcement Learning','ai-ml','foundation','technique/reinforcement-learning'],
  ['unsupervised','Unsupervised Learning','ai-ml','foundation','technique/unsupervised-learning'],

  ['attention','Attention Mechanisms','deep-learning','foundation','technique/attention-mechanisms'],
  ['transfer-learning','Transfer Learning','deep-learning','foundation','technique/transfer-learning'],
  ['llm','Large Language Models (LLMs)','deep-learning','foundation','technique/large-language-models'],
  ['transformers','Transformers','deep-learning','foundation','technique/transformers'],
  ['deep-belief','Deep Belief Networks','deep-learning','foundation','technique/deep-belief-networks'],
  ['rnn-lstm','Recurrent Networks & LSTMs','deep-learning','foundation','technique/recurrent-networks'],
  ['cnn','Convolutional Neural Networks (CNNs)','deep-learning','foundation','technique/convolutional-networks'],

  ['personalisation','Personalisation','gen-ai','creation','technique/personalization'],
  ['summarisation','Summarisation','gen-ai','creation','technique/summarization'],
  ['multimodal','Multimodal Generation (text, image, audio)','gen-ai','creation','technique/multimodal-generation'],
  ['hallucination','Hallucination Mitigation','gen-ai','creation','technique/hallucination-mitigation'],
  ['tool-use','Tool Use & Function Calling','gen-ai','creation','technique/tool-use'],
  ['prompt-eng','Prompt Engineering','gen-ai','creation','technique/prompt-engineering'],
  ['rag','Retrieval-Augmented Generation (RAG)','gen-ai','creation','technique/retrieval-augmented-generation'],
  ['speech','Speech Interfaces (TTS & ASR)','gen-ai','outputs','technique/speech-interfaces'],
  ['audio-music','Audio/Music Generation','gen-ai','outputs','technique/audio-generation'],
  ['video-gen','Video Generation','gen-ai','outputs','technique/video-generation'],
  ['image-gen','Image Generation','gen-ai','outputs','technique/image-generation'],
  ['code-gen','Code Generation','gen-ai','outputs','technique/code-generation'],
  ['frameworks-runtimes','Frameworks & Runtimes','gen-ai','outputs','technique/ai-frameworks'],
  ['output-validation','Output Validation','gen-ai','outputs','technique/output-validation'],

  ['goal-decomposition','Goal Decomposition','ai-agents','core-systems','technique/goal-decomposition'],
  ['tool-orchestration','Tool Orchestration (actions/plugins)','ai-agents','core-systems','technique/tool-orchestration'],
  ['context-mgmt','Context Management (state & history)','ai-agents','core-systems','technique/context-management'],
  ['human-in-loop','Human-in-the-Loop Oversight','ai-agents','core-systems','technique/human-in-the-loop'],
  ['memory-systems','Memory Systems (short-term & long-term)','ai-agents','core-systems','technique/agent-memory'],
  ['self-reflection','Self-reflection & Error Recovery','ai-agents','core-systems','technique/self-reflection'],
  ['autonomous-execution','Autonomous Execution','ai-agents','core-systems','technique/autonomous-execution'],
  ['dynamic-tooling','Dynamic Tooling','ai-agents','core-systems','technique/dynamic-tooling'],
  ['failure-recovery','Failure Recovery & Replanning','ai-agents','core-systems','technique/failure-recovery'],

  ['agent-protocol','Agent Protocol','agentic-ai','capabilities','technique/agent-protocols'],
  ['intent-preservation','Intent Preservation','agentic-ai','capabilities','technique/intent-preservation'],
  ['self-improving','Self-Improving Agents','agentic-ai','capabilities','technique/self-improving-agents'],
  ['agent-coordination','Agent Coordination & Communication','agentic-ai','capabilities','technique/agent-coordination'],
  ['multi-agent','Multi-agent Collaboration','agentic-ai','capabilities','technique/multi-agent-collaboration'],
  ['state-persistence','State Persistence','agentic-ai','capabilities','technique/state-persistence'],
  ['planning','Planning (ReAct, CoT, ToT)','agentic-ai','capabilities','technique/agent-planning'],
  ['task-scheduling','Task Scheduling & Prioritisation','agentic-ai','management','technique/agent-scheduling'],
  ['rollback','Rollback Mechanisms','agentic-ai','management','technique/rollback'],
  ['feedback-loops','Feedback Loops & Evaluators','agentic-ai','management','technique/feedback-loops'],
  ['cost-resource','Cost & Resource Management','agentic-ai','management','technique/cost-management'],
  ['long-term-autonomy','Long-term Autonomy & Goal Chaining','agentic-ai','governance','technique/goal-chaining'],
  ['governance-safety','Governance, Safety & Guardrails','agentic-ai','governance','technique/ai-guardrails'],
  ['memory-governance','Memory Governance & Retention Policies','agentic-ai','governance','technique/memory-governance'],
  ['observability','Observability & Tracing','agentic-ai','governance','technique/observability'],
  ['delegation-handoff','Delegation & Handoff Protocol','agentic-ai','governance','technique/agent-handoff'],
  ['risk-mgmt','Risk Management & Constraints','agentic-ai','governance','technique/risk-management'],
  ['agent-marketplaces','Agent Marketplaces & Contracts','agentic-ai','governance','technique/agent-marketplaces'],
];
const components = t.map(([id,label,ring,group,tag]) => ({ id, label, ring, group, tags: [tag], maturity: 0, description: '', expressions: [] }));
const doc = {
  _readme: 'maturity: 0 unassessed/not started, 1 idea/prototype, 2 pilot/partial, 3 production. expressions[]: {name, url?, owner?, note?}. GitHub issues link via label component:<id>.',
  rings, groups, components,
};
writeFileSync(out, JSON.stringify(doc, null, 2) + '\n');
console.log(`wrote ${components.length} components`);
