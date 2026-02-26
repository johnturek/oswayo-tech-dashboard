/**
 * Microsoft Defender Module - Security alerts and threat status
 */

const TENANT_ID = process.env.MS_TENANT_ID || '';
const CLIENT_ID = process.env.MS_CLIENT_ID || '';
const CLIENT_SECRET = process.env.MS_CLIENT_SECRET || '';

export const displayName = 'Microsoft Defender';
export const description = 'Security alerts and threats';
export const icon = '🛡️';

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
    // Get security alerts
    const alertsResponse = await fetchGraph('/security/alerts_v2?$top=50&$orderby=createdDateTime desc');
    const alertList = alertsResponse.value || [];

    const activeAlerts = alertList.filter(a => a.status !== 'resolved');
    const highSeverity = activeAlerts.filter(a => a.severity === 'high' || a.severity === 'critical');
    const mediumSeverity = activeAlerts.filter(a => a.severity === 'medium');

    const alerts = highSeverity.slice(0, 5).map(a => ({
      severity: a.severity === 'critical' ? 'critical' : 'warning',
      message: a.title,
      source: 'defender'
    }));

    return {
      healthy: highSeverity.length === 0,
      summary: activeAlerts.length === 0 
        ? 'No active alerts' 
        : `${activeAlerts.length} active alerts (${highSeverity.length} high)`,
      details: {
        alerts: alertList.slice(0, 10).map(a => ({
          title: a.title,
          severity: a.severity,
          status: a.status,
          category: a.category,
          created: a.createdDateTime
        })),
        stats: {
          total: alertList.length,
          active: activeAlerts.length,
          high: highSeverity.length,
          medium: mediumSeverity.length
        }
      },
      alerts
    };
  } catch (err) {
    return {
      healthy: false,
      summary: 'Unable to connect to Defender',
      details: { error: err.message },
      alerts: [{
        severity: 'warning',
        message: `Defender API error: ${err.message}`,
        source: 'defender'
      }]
    };
  }
}

export default { displayName, description, icon, getStatus };
