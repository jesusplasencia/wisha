---
module: AI Capabilities & Limitations
date: 2026-11-29
why: I'm learning this to know when to trust AI and when to check it, so I can delegate real work without getting burned.
---

# Key ideas
[K:4Ds] Using AI well = mastering the 4Ds: Delegation, Description, Discernment, Diligence.
[K:Training] Pre-training + fine-tuning is what turns a raw model into an assistant. "Generative AI" (per the course) = new systems built this way to power customized applications.
[K:Core Props] The 4 core props: next token prediction, knowledge, working memory, steerability.
[K:Next Token] Next token prediction is the whole core of a response: the confidence is always there, but the ground it stands on depends on how good the knowledge and training are. Niche or novel situations → hallucinations or inaccurate answers.
[K:Knowledge] AI's knowledge is broader than any human could absorb in a lifetime, but it's bounded: watch out for outdated, niche and very recent info. Bounds = CAPABILITY and LIMITATION.
[K:Working Memory] Working memory: in long conversations, AI gets fuzzy recalling what you said at the beginning.
[K:Steerability] Steerability = I steer the model: instructions, system prompts, examples and format rules shape how it answers. Same model, different driver, different output.

# Shocks
[!:Next Token] Fluency does not mean accuracy.
[!:Next Token] Continuation does not rule out hallucination.
[!:Next Token] Drifting off topic can introduce inconsistency.
[!:Next Token] Fuzzy requests can lead to confabulation.
[!:Next Token] Every model has known fingerprints: sycophancy, over-caution, verbosity and loose confidence. Watch for them when assessing the output.
[!:Training] An AI's character is up to the company that builds it: the Constitution + pre-training + fine-tuning, all aimed at making it as helpful as possible.
[!:4Ds] None of them exists without a proper Description.
[!:Steerability] Vague in, generic out. The model doesn't read my mind; it follows what I actually wrote.
[!:Steerability] Steering is not controlling: a clear prompt raises the odds, it doesn't guarantee the result. I still check it (Discernment).

# Human bridges
[~:4Ds] Delegation = deciding which piece of the work I give AI the chance to solve (and what I keep).
[~:4Ds] Description = what I expect AI to solve: the context, how it used to work, my likely path, or an open question so it can propose a solution.
[~:4Ds] Discernment = checking the answer against how we solved it before AI; without experience, I can't tell a lazy solution from a good one.
[~:4Ds] Diligence = owning what I ship with AI: test it (pre-AI data gives X → AI must give X, otherwise re-prompt), verify before sharing, and be transparent and ethical.
[~:Working Memory] Paying attention = context window.
[~:Working Memory] Summaries or CLAUDE.md docs = compacting the conversation; skills = saving context for the areas I work on often.
[~:Knowledge] Search, MCP, tool use and an explicit cutoff disclosure = asking AI to show its assumptions before I fully trust a response.
[~:Steerability] The model is the car, the prompt is the steering wheel: same engine, but the driver picks the route.

# Notes
The goal of this course: understand how AI produces its output.

## Script
### Intro
ME: This course is about how AI produces its answers, so I know when to trust it and when to check it.
WISHA: Why does that matter, if the answers usually sound right?
ME: Because sounding right is the trap. Once I understand how it works, I can delegate real work without getting burned.
WISHA: Then start with the part you control: the 4Ds.

### 4Ds
ME: The 4Ds are Delegation, Description, Discernment and Diligence. They're how I work with AI without handing over my judgment.
WISHA: Fine, but why four? Why not just "write a good prompt"?
ME: Because a good prompt only covers Description. I also decide what to delegate, check the answer against how we solved it before AI, and own what I ship.
WISHA: And if one of them is missing?
ME: Without Description none of the others works, and without Discernment AI can hand me a lazy solution I can't even recognise.

### Training
ME: Pre-training and fine-tuning are what turn a raw model into an assistant.
WISHA: So where does the model's character come from?
ME: From the company that builds it: the Constitution plus pre-training plus fine-tuning, all aimed at making it as helpful as possible.
WISHA: And "Generative AI", in the course's words?
ME: New systems built that way, to power customized applications.

### Core Props
ME: There are four core props: next token prediction, knowledge, working memory and steerability.
WISHA: Why do they matter more than a feature list?
ME: Because each one explains a way AI can go wrong, or be steered: how it answers, what it knows, what it remembers, and how I direct it.
WISHA: So when an answer goes wrong...
ME: I ask which prop it was: shaky ground, outdated knowledge, fuzzy memory, or a prompt that steered badly.

### Next Token
ME: Next token prediction is the whole core of a response. The confidence is always there, but the ground it stands on depends on how good the knowledge and training are.
WISHA: So a fluent answer can still be wrong?
ME: Yes. Fluency does not mean accuracy, and continuing smoothly doesn't rule out hallucination. In a niche or novel situation it can simply be inaccurate.
WISHA: What makes it worse?
ME: Drifting off topic can introduce inconsistency, and fuzzy requests can lead to confabulation. I also watch for its fingerprints: sycophancy, over-caution, verbosity and loose confidence.

### Knowledge
ME: AI's knowledge is broader than any human could absorb in a lifetime, but it's bounded.
WISHA: Bounded how?
ME: By capability and limitation: it can be outdated, miss niche topics, or not know very recent information.
WISHA: How do you get around that?
ME: Search, MCP, tool use and an explicit cutoff disclosure, so it shows me its assumptions before I fully trust the answer.

### Working Memory
ME: Working memory is the context window: it's where the AI pays attention.
WISHA: What goes wrong in a long conversation?
ME: It gets fuzzy recalling what I said at the beginning.
WISHA: And your fix?
ME: Summaries or a CLAUDE.md to compact the conversation, and skills to save context for the areas I work on often.

### Steerability
ME: Steerability means I steer the model: instructions, system prompts, examples and format rules shape how it answers.
WISHA: So same model, different result?
ME: Same model, different driver, different output. Vague in, generic out, because it follows what I actually wrote, not what I meant.
WISHA: Does a clear prompt guarantee the result?
ME: No. Steering is not controlling: it raises the odds, and I still check the answer with Discernment.

## Cold recall
