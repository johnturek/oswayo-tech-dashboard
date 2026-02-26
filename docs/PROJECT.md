# Oswayo Technology Dashboard

**Domain:** https://dashboard.oswayo.com  
**Deployment:** Coolify (oswayo.com server)  
**Status:** 🚧 In Development

## Vision
A beautiful, dark-mode technology reporting portal giving IT staff a heads-up view of all managed systems. Modular architecture allows adding new monitoring sources via simple configuration.

## Key Requirements
- **Dark mode UI** - Modern, clean, graphical dashboard
- **No auth initially** - Read-only public view
- **Future auth** - For write actions (restart services, remediation)
- **Modular design** - Add new monitors without redeploying
- **Real-time updates** - Live status indicators

## Systems to Monitor (Initial)

| System | Data Source | Priority |
|--------|-------------|----------|
| UniFi Network | UniFi API | P1 |
| Google Workspace | Admin SDK | P1 |
| Microsoft Intune | Graph API | P1 |
| Microsoft Defender | Security Graph API | P1 |
| Coolify Server | Coolify API | P1 |
| Proxmox Servers | Proxmox API | P2 |
| PaperCut Server | PaperCut API | P2 |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│         Dark Mode Dashboard with Live Updates            │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│                   Backend API (Node.js)                  │
│              /api/v1/{module}/status                     │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│              Module System (Plugin Architecture)         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │  UniFi  │ │ Google  │ │ Intune  │ │Defender │ ...   │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘       │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack
- **Frontend:** React + Vite + TailwindCSS + Recharts
- **Backend:** Node.js + Express
- **Deployment:** Docker on Coolify
- **Updates:** WebSocket for real-time

## Credentials Available (from TOOLS.md)
- UniFi Cloud API ✅
- Google Workspace Service Account ✅
- Microsoft Graph API (Intune/Defender) ✅
- Coolify API ✅
- Atera API ✅

## Future Features
- 🔐 Authentik SSO integration
- 🔧 Remediation actions (restart, clear alerts)
- 📱 Mobile-responsive view
- 🔔 Alert notifications
- 📊 Historical trends
