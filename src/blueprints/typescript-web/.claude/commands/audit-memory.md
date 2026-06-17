---
description: Read every file in memory/ and produce a consolidated report of outstanding work.
argument-hint: '[keyword]'
---

Read every `.md` file in the `memory/` directory of the current project and produce a consolidated report of outstanding work.

**Arguments:** $ARGUMENTS — if provided, filter results to items containing this keyword (case-insensitive).

**What counts as "done":**
- Item uses ~~strikethrough~~ markdown
- Item contains the word DONE, FIXED, SHIPPED, SKIPPED, DEFERRED (with a note), or DROPPED
- Item is under a heading like `## Completed`, `## Done`, `## Shipped`, or a phase marked complete
- Item is in the `memory/archive/` subdirectory (treat entire file as historical)

**What to collect:**
For each memory file, find all items that are NOT done:
- Numbered list items (`1.`, `2.`, etc.)
- Bullet items (`-`, `*`) that describe tasks or decisions to make
- Open questions or "pending" notes
- Anything explicitly marked `[TODO]`, `[OPEN]`, or `[PENDING]`
- Phase or section headings that haven't been marked complete

**Output format:**

```
## Outstanding items by category

### [File name] — [one-line description from frontmatter]
**Section:** [heading the item appears under]
- [item text]
- [item text]

### [Next file]
...

---
## Summary
- Total outstanding: N items across M files
- Explicitly deferred: X items (listed separately below)
- Open questions: Y items

## Deferred items
- [item] — [file]

## Open questions
- [item] — [file]
```

Do NOT include items from `memory/archive/`. Do NOT include completed items. Flag anything marked "deferred" or "skipped" separately from truly outstanding work.

If $ARGUMENTS is provided, filter all output to only items whose text contains that keyword (case-insensitive match).
