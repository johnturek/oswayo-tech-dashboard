# Sprint Backlog - Oswayo Dashboard

## Sprint 1: Foundation (Current)

### P0 - Critical Path

- [ ] **DASH-001**: Project scaffolding - Create React+Vite+Tailwind frontend structure
  - Assignee: UI Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-002**: Backend API scaffolding - Create Node.js Express backend with module loader
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-003**: Docker configuration - Create Dockerfile and docker-compose for Coolify
  - Assignee: DevOps Agent
  - Status: TODO
  - Est: 30m

- [ ] **DASH-004**: Deploy to Coolify - Initial deployment with placeholder dashboard
  - Assignee: DevOps Agent
  - Depends: DASH-001, DASH-002, DASH-003
  - Status: TODO
  - Est: 30m

### P1 - Core Modules

- [ ] **DASH-005**: Module: Coolify Status - Monitor Coolify applications and services
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-006**: Module: UniFi Network - Device status, clients, alerts
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1.5h

- [ ] **DASH-007**: Module: Microsoft Intune - Device compliance, enrollment status
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1.5h

- [ ] **DASH-008**: Module: Microsoft Defender - Security alerts, threat status
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-009**: Module: Google Workspace - User status, Chromebook health
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1.5h

- [ ] **DASH-010**: Dashboard UI - Main dashboard layout with module cards
  - Assignee: UI Agent
  - Depends: DASH-001
  - Status: TODO
  - Est: 2h

### P2 - Enhancement

- [ ] **DASH-011**: Module: Proxmox - VM status, resource usage
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1.5h

- [ ] **DASH-012**: Module: PaperCut - Print queue status, usage stats
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-013**: WebSocket real-time updates
  - Assignee: Backend Agent
  - Status: TODO
  - Est: 1h

- [ ] **DASH-014**: Alert summary panel - Aggregate critical alerts across all systems
  - Assignee: UI Agent
  - Status: TODO
  - Est: 1h

---

## Completed

(None yet)

---

## Sprint Notes

- All modules follow same interface: `getStatus()` returns `{ healthy: bool, summary: string, details: object, alerts: array }`
- Frontend auto-discovers available modules from `/api/v1/modules`
- Dark mode only for v1
- No auth for v1 (read-only)
