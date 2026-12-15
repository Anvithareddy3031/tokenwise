# CUSTOMER_CONVERSATIONS.md

> **STATUS: NOT DONE. This file is intentionally a template.**
>
> The brief requires three *real* 10–15 minute conversations with people who pay for LLM APIs, and says invented interviews are an instant rejection. I (the AI coding assistant that scaffolded this repo) cannot hold those conversations, and I will not write plausible-sounding ones. Anything below that looks like a quote is a prompt for you, not a record of what anyone said.
>
> **Before submitting:** do the three conversations, then replace each section with your real notes, and delete this banner.

## How to get three conversations in a day

- Message 10 people from: your own network, a founder Slack/Discord you're in, people on X who've posted about an LLM bill. Ask for 15 minutes, not an "interview": "I built a thing that estimates LLM savings. Can I watch you try it on your real setup and ask 5 questions?"
- Good targets: a developer at a startup, a founder shipping an AI feature, an engineering lead who owns the bill. Anyone who is the one paying the invoice.
- Ask permission before quoting them; use initials if they prefer.

## Question script (10–15 minutes)

1. What do you spend on LLM APIs each month, roughly? Which providers and models?
2. When did you last look at that bill closely? What triggered it?
3. What have you already tried to reduce it (caching, cheaper models, batch)? What stopped you from doing more?
4. *(Show the tool, let them use it on their own numbers. Say nothing.)* Where did you hesitate? What did you not believe?
5. Would you enter your email to save the report? What would make you say no?
6. If this told you you could save $X/month, who would you show it to, and what would you do next?
7. What would make you trust a recommendation to switch models?

## Template per conversation (150–300 words each)

### Conversation 1
- **Who:** initials · role · company stage · approx. monthly LLM spend
- **Date and length:**
- **Direct quotes (3+, verbatim):**
  1. "…"
  2. "…"
  3. "…"
- **Most surprising thing they said:**
- **What it changed in the product (be specific: file, copy, or feature changed, and the commit):**

### Conversation 2
*(same fields)*

### Conversation 3
*(same fields)*

## Hypotheses to test in these conversations (mine, unvalidated)

These are the places I expect to be wrong. If a conversation contradicts one, that is the "surprising thing" worth writing down:
1. Visitors know their token counts. (I assumed they don't, and built the plain-English intake for that.)
2. A flat "good enough / frontier / cheapest" quality control is enough. (Engineers may want to name a specific eval or benchmark instead.)
3. People will trust a recommendation to move providers. (They may only trust same-provider downgrades.)
4. Asking for email *after* results is the right place. (They may want the report link only, with no email at all.)
