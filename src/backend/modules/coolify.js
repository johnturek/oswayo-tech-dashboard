/**
 * Coolify Module - Monitor Coolify applications and services
 */

const COOLIFY_URL = process.env.COOLIFY_URL || 'http://localhost:8000';
const COOLIFY_TOKEN = process.env.COOLIFY_TOKEN || '';

export const displayName = 'Coolify';
export const description = 'Docker containers and services';
export const icon = '🐳';

async function fetchCoolify(endpoint) {
  const response = await fetch(`${COOLIFY_URL}/api/v1${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${COOLIFY_TOKEN}`,
      'Accept': 'application/json'
    }
  });
  if (!response.ok) throw new Error(`Coolify API error: ${response.status}`);
  return response.json();
}

export async function getStatus() {
  const [applications, services] = await Promise.all([
    fetchCoolify('/applications'),
    fetchCoolify('/services')
  ]);

  const apps = applications.map(app => ({
    name: app.name,
    status: app.status,
    url: app.fqdn,
    healthy: app.status?.includes('running') && !app.status?.includes('unhealthy')
  }));

  const svcs = services.map(svc => ({
    name: svc.name,
    status: svc.status,
    healthy: svc.status?.includes('running') && svc.status?.includes('healthy')
  }));

  const allItems = [...apps, ...svcs];
  const healthyCount = allItems.filter(i => i.healthy).length;
  const unhealthyItems = allItems.filter(i => !i.healthy);

  const alerts = unhealthyItems.map(item => ({
    severity: 'warning',
    message: `${item.name} is ${item.status || 'unknown'}`,
    source: 'coolify'
  }));

  return {
    healthy: unhealthyItems.length === 0,
    summary: `${healthyCount}/${allItems.length} healthy`,
    details: {
      applications: apps,
      services: svcs,
      stats: {
        total: allItems.length,
        healthy: healthyCount,
        unhealthy: unhealthyItems.length
      }
    },
    alerts
  };
}

export default { displayName, description, icon, getStatus };
