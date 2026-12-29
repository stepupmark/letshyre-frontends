# 0029 · Candidates land on a home page

Accepted 2026-12-28.

## Context

Signing in opened Find jobs, so a candidate had no page that showed what to do next, the jobs they
had applied for or their latest scorecard. Employers have had a dashboard from the start.

## Decision

`/candidate/home` is the candidate's first page: the next step (take the interview, or apply), the
jobs they applied for, new jobs and the latest scorecard. It reuses the existing queries and needs no
new endpoint. `homeFor` in `@workspace/auth`, the bare `/candidate` and error screens all lead there.

## Consequences

- Find jobs stays at `/candidate/jobs`, so saved links and searches keep working.
- The page only shows stages the applications list shows, so changing `SHOWN_STAGES` affects both.
