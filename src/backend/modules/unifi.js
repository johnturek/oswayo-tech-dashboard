/**
 * UniFi Module - Monitor UniFi network devices and clients
 */

const UNIFI_API_KEY = process.env.UNIFI_API_KEY || '';
const UNIFI_HOST = process.env.UNIFI_HOST || 'https://172.16.1.150:443';

export const displayName = 'UniFi Network';
export const description = 'Network devices, clients, and alerts';
export const icon = '📡';

async function fetchUnifi(endpoint) {
  const response = await fetch(`${UNIFI_HOST}${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${UNIFI_API_KEY}`,
      'Accept': 'application/json'
    },
    // Skip SSL verification for local controller
    ...(process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ? {} : {})
  });
  if (!response.ok) throw new Error(`UniFi API error: ${response.status}`);
  return response.json();
}

export async function getStatus() {
  try {
    // Try to get device status
    const devices = await fetchUnifi('/proxy/network/api/s/default/stat/device');
    
    const deviceList = devices.data || [];
    const onlineDevices = deviceList.filter(d => d.state === 1);
    const offlineDevices = deviceList.filter(d => d.state !== 1);

    const alerts = offlineDevices.map(d => ({
      severity: 'critical',
      message: `${d.name || d.mac} is offline`,
      source: 'unifi'
    }));

    return {
      healthy: offlineDevices.length === 0,
      summary: `${onlineDevices.length}/${deviceList.length} devices online`,
      details: {
        devices: deviceList.map(d => ({
          name: d.name || d.mac,
          model: d.model,
          status: d.state === 1 ? 'online' : 'offline',
          ip: d.ip,
          uptime: d.uptime
        })),
        stats: {
          total: deviceList.length,
          online: onlineDevices.length,
          offline: offlineDevices.length
        }
      },
      alerts
    };
  } catch (err) {
    // Return degraded status if API fails
    return {
      healthy: false,
      summary: 'Unable to connect to UniFi',
      details: { error: err.message },
      alerts: [{
        severity: 'critical',
        message: `UniFi API error: ${err.message}`,
        source: 'unifi'
      }]
    };
  }
}

export default { displayName, description, icon, getStatus };
