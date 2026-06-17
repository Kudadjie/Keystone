---
description: Generate a UI spec document for a feature or component, ready for designer/frontend handover.
argument-hint: '<feature-or-component>'
---

Generate a UI specification markdown document for a feature or component. The spec is suitable for handoff to a designer or another frontend developer.

## Step 1 — Gather the surface

Read the relevant source to extract the feature's surface:
- The component(s) under `src/components/` or the page under `src/app/`
- The tRPC procedures / route handlers that back it (inputs, outputs, auth requirements)
- Prop types and any Zod/validation schemas for the inputs
- Loading, empty, error, and success states the component can render

Read `ARCHITECTURE.md` and `CLAUDE.md` for behavioral invariants the UI must respect (e.g. data-layer boundaries, auth/session requirements).

## Step 2 — Create the spec directory

Ensure `docs/ui-specs/` exists. Create it if necessary.

## Step 3 — Generate the spec document

Write `docs/ui-specs/<feature-name>-ui-spec.md` with these sections:

### 1. Overview
One paragraph: what the feature does and who uses it.

### 2. States table
A table of every UI state (loading / empty / error / success / partial) with the trigger condition and what the user sees.

### 3. Data contract
The inputs the UI sends and the shape it receives back, drawn from the procedure signatures. Note auth/session requirements.

### 4. Interactions
Each user action → resulting behavior, including optimistic updates, validation messages, and disabled/guard conditions.

### 5. Edge cases & constraints
Boundary conditions, rate limits, and any invariant from `ARCHITECTURE.md` the UI must not violate.

## Step 4 — Report

Report the spec path written and a one-line summary of the states and interactions captured.
