# Decisions

## 2026-05-14 — Commander.js for CLI parsing

Chose Commander.js over yargs or meow. Commander ships with solid TypeScript support, has a clean subcommand API, and requires no extra config to produce `--help` output. `requiredOption` gives us a hard error on missing `--stack` without any manual validation code.
