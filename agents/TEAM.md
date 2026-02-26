# Agent Team - Oswayo Dashboard Project

## Project Manager (Orchestrator)
- **Role:** Coordinates agents, tracks progress, handles blockers
- **Session:** pm-oswayo-dashboard

## UI/Frontend Agent
- **Role:** React components, TailwindCSS styling, dashboard layout
- **Session:** ui-oswayo-dashboard
- **Tasks:** DASH-001, DASH-010, DASH-014

## Backend Agent
- **Role:** Node.js API, module system, integrations
- **Session:** backend-oswayo-dashboard
- **Tasks:** DASH-002, DASH-005 through DASH-009, DASH-011, DASH-012, DASH-013

## DevOps Agent
- **Role:** Docker, Coolify deployment, CI/CD
- **Session:** devops-oswayo-dashboard
- **Tasks:** DASH-003, DASH-004

---

## Communication Protocol

1. Agents report progress to PM via file updates in `/backlog/`
2. PM monitors progress and resolves blockers
3. Cross-agent dependencies handled via shared `/src/` directory
4. PM reports summary to JT on request or at milestones

## File Structure

```
~/projects/oswayo-dashboard/
├── backlog/
│   ├── SPRINT-1.md          # Current sprint tasks
│   └── COMPLETED.md         # Done items
├── docs/
│   └── PROJECT.md           # Project overview
├── src/
│   ├── frontend/            # React app
│   ├── backend/             # Node.js API
│   └── modules/             # Monitor modules
├── docker-compose.yml
├── Dockerfile
└── agents/
    └── TEAM.md              # This file
```
