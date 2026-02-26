/**
 * Microsoft Intune Module - Device compliance and enrollment
 */

const TENANT_ID = process.env.MS_TENANT_ID || '';
const CLIENT_ID = process.env.MS_CLIENT_ID || '';
const CLIENT_SECRET = process.env.MS_CLIENT_SECRET || '';

export const displayName = 'Microsoft Intune';
export const description = 'Device compliance and enrollment';
export const icon = '💻';

let cachedToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const response = await fetch(`https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials'
    })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || 'Token error');
  
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

async function fetchGraph(endpoint) {
  const token = await getAccessToken();
  const response = await fetch(`https://graph.microsoft.com/v1.0${endpoint}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error(`Graph API error: ${response.status}`);
  return response.json();
}

export async function getStatus() {
  try {
    // Get managed devices
    const devices = await fetchGraph('/deviceManagement/managedDevices?$top=100');
    const deviceList = devices.value || [];

    const compliant = deviceList.filter(d => d.complianceState === 'compliant');
    const nonCompliant = deviceList.filter(d => d.complianceState === 'noncompliant');
    const unknown = deviceList.filter(d => !['compliant', 'noncompliant'].includes(d.complianceState));

    const alerts = nonCompliant.map(d => ({
      severity: 'warning',
      message: `${d.deviceName} is non-compliant`,
      source: 'intune'
    }));

    return {
      healthy: nonCompliant.length === 0,
      summary: `${compliant.length}/${deviceList.length} compliant`,
      details: {
        devices: deviceList.slice(0, 20).map(d => ({
          name: d.deviceName,
          os: d.operatingSystem,
          compliance: d.complianceState,
          lastSync: d.lastSyncDateTime,
          user: d.userPrincipalName
        })),
        stats: {
          total: deviceList.length,
          compliant: compliant.length,
          nonCompliant: nonCompliant.length,
          unknown: unknown.length
        }
      },
      alerts
    };
  } catch (err) {
    return {
      healthy: false,
      summary: 'Unable to connect to Intune',
      details: { error: err.message },
      alerts: [{
        severity: 'critical',
        message: `Intune API error: ${err.message}`,
        source: 'intune'
      }]
    };
  }
}

export default { displayName, description, icon, getStatus };
