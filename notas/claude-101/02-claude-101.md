---
module: Claude 101
date: 2026-11-30
why: I want to use Claude as a daily partner, not a search box: know what it's built on and which feature fits which job.
color: #84d19a
color2: #4fb87e
---

# Key ideas
[K:Constitution] Constitutional AI: Claude is trained against a written set of principles (the Constitution), a guide on how to help humans in life and work: helpful, honest, and never discriminatory, toxic or illegal.
[K:Context Window] The context window = everything Claude can hold in one session: my messages, its replies, files and instructions, measured in tokens. Latest max (Nov 2026): 1M tokens on the newest models (Opus 5, Sonnet 5), default and max. Older or smaller models: 500K or 200K.
[K:Prompting] Writing a good prompt = 3 steps: 1) set the stage (role, context, objectives), 2) define the task (what actions Claude should take), 3) specify the rules (style, tone, constraints and examples).
[K:Evals] Evals (evaluations) show how capable AI is at the exact task we give it: run the prompt on cases where we already know the expected outcome, compare, then apply the same process to new data.
[K:Artifacts] Artifacts = the vivid piece of art of AI: standalone outputs (docs, slides, designs) built beside the chat, which I can keep, iterate on and share.
[K:Skills] Skills = folders with instructions, scripts and resources that teach Claude how to perform a specific workflow. They're the HOW of the matter.
[K:Search] Search = Claude looks things up instead of guessing. Research goes deep and wide; Enterprise search goes fast and in-house.

# Shocks
[!:Constitution] The model's values aren't just learned from data: they're written down first, and Claude learns to critique and revise its own answers against them.
[!:Context Window] A bigger window doesn't mean perfect recall: long conversations still get fuzzy (see Working Memory in AI Capabilities).
[!:Context Window] Part of the window is reserved for Claude's answer (up to 128K output tokens), so my usable space is a bit less than the full number.
[!:Evals] Our diligence tells us how much we can delegate to AI: no evals, no safe delegation.
[!:Artifacts] Pick by audience, not by looks: who's going to read it, and what will they do with it?
[!:Artifacts] Still AI output: Discernment applies before I share it.
[!:Skills] Claude only reads a skill's name and description up front, and loads the full thing when the task needs it. Lots of skills, little context spent.
[!:Skills] Write it once, reuse it forever: a skill turns "how we do it here" into something Claude follows every time.
[!:Search] Research = slow on purpose: many searches on its own (web + my connected tools), minutes not seconds, ends in a cited report. Paid plans, web search on.
[!:Search] Enterprise search = quick answers from my company's own stuff (Slack, Drive, Gmail, SharePoint), and only what I already have permission to see. Team and Enterprise plans only.

# Human bridges
[~:Prompting] A good prompt is like briefing a new colleague: who they are, what to do, and how you want it done.
[~:Prompting] The 3 steps are steerability in practice (see Steerability in AI Capabilities).
[~:Evals] Evals = the answer key: I already know the drill of my work and the expected outcomes, so I grade AI against them before automating some, most or all of it.
[~:Context Window] 200K tokens ≈ a 500-page book on the desk at once, so 1M ≈ five of them (~2,500 pages).
[~:Artifacts] Docs → text people keep editing (spec, plan, meeting notes). Pro: editable, commentable, easy to pass around. Pick it when the words are the product.
[~:Artifacts] Slides → a story to present. Pro: forces one idea per slide. Pick it when I'm the one talking.
[~:Artifacts] Design → something to look at or click (mockup, prototype, landing page). Pro: seeing beats reading. Pick it when the idea is visual.
[~:Skills] Skill = the recipe card; prompt = what I'm asking for today; MCP = access to the tools and the data. MCP gives the hands, the skill gives the know-how.
[~:Skills] Like onboarding docs for a new hire: a SKILL.md with the steps, plus the scripts and templates they'll need.
[~:Skills] Same idea as Working Memory in AI Capabilities: skills save context for the areas I work on often.
[~:Search] Research = hiring a researcher for the afternoon. Enterprise search = asking the coworker who knows where every file lives.
[~:Search] Rule of thumb: big question, need sources → Research. "Where's that doc / what did we decide?" → Enterprise search.
[~:Search] Search fixes the knowledge cutoff (see Knowledge in AI Capabilities).

# Gaps
[?:Context Window] Does the exam use the old 200K figure or the current 1M? Learn both and say which model.
[?:Artifacts] Which artifact types and features does the exam actually cover? Check the course.
[?:Skills] Where can skills be used (Claude apps, Claude Code, API), and how is a skill different from a Project? Check the course.

## Script
### Intro
ME: Claude 101 is about using Claude as a partner, not a search box.
WISHA: What's the difference in practice?
ME: Knowing what it's built on and which feature fits which job.
WISHA: Then let's start with what it's built on.

### Constitution
ME: Constitutional AI means Claude is trained against a written set of principles, a guide on how to help humans in life and work.
WISHA: What do those principles ask for?
ME: Helpful, honest, and never discriminatory, toxic or illegal.
WISHA: What's the surprising part?
ME: The values aren't just learned from data: they're written down first, and Claude learns to critique and revise its own answers against them.

### Context Window
ME: The context window is everything Claude can hold in one session: my messages, its replies, files and instructions, measured in tokens.
WISHA: How big is it?
ME: As of November 2026, 1M tokens on the newest models, Opus 5 and Sonnet 5. Older or smaller models have 500K or 200K, and 200K is around 500 pages.
WISHA: So bigger always means better recall?
ME: No. Long conversations still get fuzzy, and part of the window is reserved for Claude's answer, so my usable space is a bit less than the full number. For the exam I'll learn both figures and say which model I mean.

### Prompting
ME: A good prompt has three steps: set the stage with role, context and objectives; define the task; specify the rules, like style, tone, constraints and examples.
WISHA: Why not just ask the question?
ME: Because a good prompt is like briefing a new colleague: who they are, what to do, and how I want it done.
WISHA: Is there a link to steerability?
ME: Yes. The three steps are steerability in practice.

### Evals
ME: Evals show how capable AI is at the exact task I give it: I run the prompt on cases where I already know the expected outcome, and compare.
WISHA: Why not just trust a good-looking answer?
ME: Because evals are the answer key. I know the drill of my work, so I grade AI against it before automating some, most or all of it, and then I apply the same process to new data.
WISHA: What decides how much you can delegate?
ME: My diligence. No evals, no safe delegation.

### Artifacts
ME: Artifacts are the vivid piece of art of AI: standalone outputs like docs, slides and designs, built beside the chat, that I can keep, iterate on and share.
WISHA: How do you choose between them?
ME: By audience, not by looks. Docs when the words are the product, slides when I'm the one talking, design when the idea is visual.
WISHA: Anything to watch for before sharing?
ME: It's still AI output, so Discernment applies before I share it.

### Skills
ME: Skills are folders with instructions, scripts and resources that teach Claude how to perform a specific workflow. They're the how of the matter.
WISHA: How is that different from a prompt, or from MCP?
ME: A skill is the recipe card, a prompt is what I'm asking for today, and MCP is access to the tools and the data. MCP gives the hands, the skill gives the know-how.
WISHA: Doesn't loading all that burn your context?
ME: No. Claude only reads a skill's name and description up front and loads the rest when the task needs it. I write it once and reuse it forever.

### Search
ME: Search means Claude looks things up instead of guessing. Research goes deep and wide, Enterprise search goes fast and in-house.
WISHA: What's Research like?
ME: Slow on purpose: many searches on its own, across the web and my connected tools, minutes instead of seconds, ending in a cited report.
WISHA: And Enterprise search?
ME: Quick answers from my company's own stuff, only what I already have permission to see, on Team and Enterprise plans. A big question that needs sources is Research; "where's that doc?" is Enterprise search.

## Cold recall
