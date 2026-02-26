import { useState, useEffect } from 'react'
import './App.css'

interface ModuleStatus {
  healthy: boolean
  summary: string
  details?: any
  alerts?: Alert[]
}

interface Alert {
  severity: 'critical' | 'warning' | 'info'
  message: string
  source: string
}

interface ModuleInfo {
  name: string
  displayName: string
  description: string
  icon: string
}

const API_BASE = import.meta.env.VITE_API_URL || ''

function StatusBadge({ healthy }: { healthy: boolean | undefined }) {
  if (healthy === undefined) {
    return <span className="w-3 h-3 rounded-full bg-slate-500 animate-pulse"></span>
  }
  return (
    <span className={`w-3 h-3 rounded-full ${healthy ? 'bg-emerald-500' : 'bg-red-500'} ${healthy ? '' : 'animate-pulse'}`}></span>
  )
}

function ModuleCard({ module, status, loading }: { module: ModuleInfo, status?: ModuleStatus, loading: boolean }) {
  const alertCount = status?.alerts?.length || 0
  const criticalCount = status?.alerts?.filter(a => a.severity === 'critical').length || 0

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-2xl p-6 hover:border-slate-600/50 transition-all hover:shadow-xl hover:shadow-blue-500/5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{module.icon}</span>
          <div>
            <h3 className="font-semibold text-lg text-white">{module.displayName}</h3>
            <p className="text-sm text-slate-400">{module.description}</p>
          </div>
        </div>
        <StatusBadge healthy={loading ? undefined : status?.healthy} />
      </div>
      
      <div className="mt-4">
        {loading ? (
          <div className="h-6 bg-slate-700/50 rounded animate-pulse"></div>
        ) : (
          <p className="text-2xl font-bold text-white">{status?.summary || 'Unknown'}</p>
        )}
      </div>

      {alertCount > 0 && (
        <div className="mt-4 flex items-center gap-2">
          {criticalCount > 0 && (
            <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">
              {criticalCount} critical
            </span>
          )}
          {alertCount - criticalCount > 0 && (
            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
              {alertCount - criticalCount} warning
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function AlertPanel({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) return null

  const sorted = [...alerts].sort((a, b) => {
    const order = { critical: 0, warning: 1, info: 2 }
    return order[a.severity] - order[b.severity]
  })

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-2xl p-6 mb-8">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className="text-2xl">⚠️</span> Active Alerts
        <span className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full text-sm">{alerts.length}</span>
      </h2>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {sorted.slice(0, 10).map((alert, i) => (
          <div 
            key={i} 
            className={`p-3 rounded-lg flex items-center gap-3 ${
              alert.severity === 'critical' ? 'bg-red-500/10 border border-red-500/20' :
              alert.severity === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/20' :
              'bg-blue-500/10 border border-blue-500/20'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${
              alert.severity === 'critical' ? 'bg-red-500' :
              alert.severity === 'warning' ? 'bg-yellow-500' :
              'bg-blue-500'
            }`}></span>
            <span className="flex-1 text-sm">{alert.message}</span>
            <span className="text-xs text-slate-500 uppercase">{alert.source}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function App() {
  const [modules, setModules] = useState<ModuleInfo[]>([])
  const [statuses, setStatuses] = useState<Record<string, ModuleStatus>>({})
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [buildInfo, setBuildInfo] = useState<{ commit: string; buildTime: string } | null>(null)

  const fetchData = async () => {
    try {
      // Fetch module list
      const modulesRes = await fetch(`${API_BASE}/api/v1/modules`)
      const moduleList = await modulesRes.json()
      setModules(moduleList)

      // Fetch build info
      try {
        const buildRes = await fetch(`${API_BASE}/api/v1/build`)
        const buildData = await buildRes.json()
        setBuildInfo(buildData)
      } catch (e) {
        // Build endpoint may not exist in older versions
      }

      // Fetch all statuses
      const statusRes = await fetch(`${API_BASE}/api/v1/status`)
      const statusData = await statusRes.json()
      setStatuses(statusData.modules)
      setLastUpdate(new Date())
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000) // Refresh every 30s
    return () => clearInterval(interval)
  }, [])

  const allAlerts = Object.values(statuses).flatMap(s => s.alerts || [])
  const healthyCount = Object.values(statuses).filter(s => s.healthy).length
  const totalCount = Object.keys(statuses).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-xl">🖥️</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">Oswayo Tech Dashboard</h1>
                <p className="text-sm text-slate-400">System Health Overview</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <StatusBadge healthy={totalCount > 0 ? healthyCount === totalCount : undefined} />
                  <span className="text-sm font-medium">
                    {totalCount > 0 ? `${healthyCount}/${totalCount} Systems Healthy` : 'Loading...'}
                  </span>
                </div>
                {lastUpdate && (
                  <p className="text-xs text-slate-500">
                    Updated {lastUpdate.toLocaleTimeString()}
                  </p>
                )}
              </div>
              <button 
                onClick={fetchData}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                title="Refresh"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Alert Panel */}
        <AlertPanel alerts={allAlerts} />

        {/* Module Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map(module => (
            <ModuleCard 
              key={module.name}
              module={module}
              status={statuses[module.name]}
              loading={loading}
            />
          ))}
        </div>

        {modules.length === 0 && !loading && (
          <div className="text-center py-20">
            <p className="text-slate-500 text-lg">No modules loaded</p>
            <p className="text-slate-600 text-sm mt-2">Check backend connection</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <p className="text-center text-sm text-slate-600">
            Oswayo Valley School District • Technology Dashboard
          </p>
          {buildInfo && (
            <p className="text-center text-xs text-slate-700 mt-1 font-mono">
              Build: {buildInfo.commit?.substring(0, 7) || 'unknown'}
            </p>
          )}
        </div>
      </footer>
    </div>
  )
}

export default App
