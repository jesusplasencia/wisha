---
module: Prompting & Task Execution
date: 2026-12-02
why: A vague prompt caps everything else. I'm learning to describe the work so well that the first answer is already close.
---

# Key ideas
[K:Description] Description is the term the course uses for prompting, and it's one of the 4 pillars of AI Fluency (the 4Ds). Everything else in this module is how to do it well.
[K:Role] Role: who I want Claude to be on this task.
[K:Context] Context: the audience, the situation, prior decisions and the source material Claude needs.
[K:Task] Task: the specific action, under clear instructions. No ambiguity.
[K:Constraints] Constraints: the rules and edges: length, tone, what to leave out, what to avoid.
[K:Output Format] Output Format: the shape of the result. It saves one iteration.
[K:Task Type] Task Type = the kind of work I'm asking for: Analysis, Research, Drafting or Brainstorming. Each one deserves a different weighting of the five components, and real tasks are often a mix.

# Shocks
[!:Description] None of the other Ds works without a proper Description: a vague prompt caps the quality of everything downstream.
[!:Role] A role doesn't make Claude smarter; it changes the lens, the vocabulary and the level of the answer.
[!:Context] Claude only knows what's on the page. Whatever is in my head and not in the prompt doesn't exist.
[!:Task] A fuzzy task invites confabulation (see Next Token in AI Capabilities): when I leave gaps, the model fills them with plausible detail.
[!:Constraints] Telling Claude what to leave out and what to avoid is as valuable as telling it what to do.
[!:Output Format] Skipping the format is the cheapest mistake to make and the most expensive to fix: I end up asking for a rewrite.
[!:Task Type] There's no universal best prompt. The same five components get a different emphasis depending on the task.

# Human bridges
[~:Description] The 3 steps from Claude 101 map onto these five: set the stage = Role + Context, define the task = Task, specify the rules = Constraints + Output Format.
[~:Role] Casting an actor: same script, different performance.
[~:Context] Briefing a contractor who has never seen my project: audience, situation, what we've already decided, and the documents.
[~:Task] A work order: one clear verb and one clear deliverable.
[~:Constraints] The guardrails on the road: they keep the answer on track without choosing the destination.
[~:Output Format] The mold: I decide whether I get a table, a memo, bullet points or a script before Claude pours anything in.
[~:Task Type] Analysis → lean on Context and Output Format. Claude needs the data or source material and a structure to report back in (findings, table, ranked list).
[~:Task Type] Research → lean on Task and Constraints. A sharp question plus scope: time frame, source types, what I already know, and what to exclude.
[~:Task Type] Drafting → lean on Role, Context and Constraints. Who's writing, for which audience, in what tone and at what length. The format is usually the document itself.
[~:Task Type] Brainstorming → lean on Role and Task, with light Constraints. Too many rules kill ideas; at most, ask for quantity and tell it what to avoid so I don't get the obvious ones.
[~:Task Type] Mixing is normal: research, then analyze, then draft. Re-weight the components at each step, and don't reuse the same prompt.

# Gaps
[?:Task Type] Does the course define these four task types and tie them to specific components? The emphasis above is my own judgment. Use the course's wording on the exam.
[?:Output Format] Does the exam list the components in this order and with these exact names? Learn them as written: Role, Context, Task, Constraints, Output Format.

## Script
### Intro
ME: Prompting is Description, the D that decides the quality of everything else.
WISHA: Why is it that important?
ME: Because a vague prompt caps whatever comes after it. If I describe the work well, the first answer is already close.
WISHA: What goes into a good description?
ME: Five parts: Role, Context, Task, Constraints and Output Format, weighted by the type of task.

### Description
ME: Description is the term the course uses for prompting, and it's one of the four pillars of AI Fluency, the 4Ds.
WISHA: Why does it sit at the center?
ME: Because none of the other Ds works without a proper Description: a vague prompt caps the quality of everything downstream.
WISHA: How do you do it well?
ME: With five components. The three steps from Claude 101 map onto them: set the stage is Role plus Context, define the task is Task, and specify the rules is Constraints plus Output Format.

### Role
ME: Role is who I want Claude to be on this task.
WISHA: Does a role make it smarter?
ME: No. It changes the lens, the vocabulary and the level of the answer. It's like casting an actor: same script, different performance.

### Context
ME: Context is the audience, the situation, prior decisions and the source material Claude needs.
WISHA: What if I leave something out?
ME: Then it doesn't exist. Claude only knows what's on the page, and whatever stays in my head isn't in the prompt.
WISHA: What's a good picture of it?
ME: Briefing a contractor who has never seen my project.

### Task
ME: Task is the specific action, under clear instructions. No ambiguity.
WISHA: What happens if the task is fuzzy?
ME: It invites confabulation: when I leave gaps, the model fills them with plausible detail.
WISHA: What does a clear one look like?
ME: A work order: one clear verb and one clear deliverable.

### Constraints
ME: Constraints are the rules and edges: length, tone, what to leave out and what to avoid.
WISHA: Isn't saying what to do enough?
ME: No. Telling Claude what to leave out and what to avoid is as valuable as telling it what to do.
WISHA: Why call them guardrails?
ME: Because they keep the answer on track without choosing the destination.

### Output Format
ME: Output Format is the shape of the result, and it saves one iteration.
WISHA: Why is skipping it such a big deal?
ME: It's the cheapest mistake to make and the most expensive to fix, because I end up asking for a rewrite.
WISHA: How do I picture it?
ME: A mold: I decide whether I get a table, a memo, bullet points or a script before Claude pours anything in.

### Task Type
ME: Task Type is the kind of work I'm asking for: Analysis, Research, Drafting or Brainstorming. Each deserves a different weighting of the five components.
WISHA: Give me the weighting.
ME: Analysis leans on Context and Output Format. Research leans on Task and Constraints. Drafting leans on Role, Context and Constraints. Brainstorming leans on Role and Task, with light Constraints.
WISHA: And a task that doesn't fit one box?
ME: Mixing is normal: research, then analyze, then draft. I re-weight the components at each step instead of reusing the same prompt. There's no universal best prompt.

## Cold recall
