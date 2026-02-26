/**
 * Google Workspace Module - Users, Chromebooks, and domain health
 */

import { readFileSync } from 'fs';
import { SignJWT, importPKCS8 } from 'jose';

const CREDS_PATH = process.env.GOOGLE_CREDS_PATH || '/root/.openclaw/credentials/google-workspace.json';
const ADMIN_EMAIL = process.env.GOOGLE_ADMIN_EMAIL || 'jturek@oswayo.com';

export const displayName = 'Google Workspace';
export const description = 'Users, Chromebooks, and services';
export const icon = '🔷';

let cachedToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const creds = JSON.parse(readFileSync(CREDS_PATH, 'utf8'));
  
  const now = Math.floor(Date.now() / 1000);
  const privateKey = await importPKCS8(creds.private_key, 'RS256');
  
  const jwt = await new SignJWT({
    scope: 'https://www.googleapis.com/auth/admin.directory.user.readonly https://www.googleapis.com/auth/admin.directory.device.chromeos.readonly',
    sub: ADMIN_EMAIL
  })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .setIssuer(creds.client_email)
    .setAudience('https://oauth2.googleapis.com/token')
    .sign(privateKey);

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || 'Token error');
  
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

async function fetchGoogle(endpoint) {
  const token = await getAccessToken();
  const response = await fetch(`https://admin.googleapis.com/admin/directory/v1${endpoint}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error(`Google API error: ${response.status}`);
  return response.json();
}

export async function getStatus() {
  try {
    // Get users and chromebooks in parallel
    const [usersResp, chromebooksResp] = await Promise.all([
      fetchGoogle('/users?customer=my_customer&maxResults=200'),
      fetchGoogle('/customer/my_customer/devices/chromeos?maxResults=200')
    ]);

    const users = usersResp.users || [];
    const chromebooks = chromebooksResp.chromeosdevices || [];

    const activeUsers = users.filter(u => !u.suspended);
    const suspendedUsers = users.filter(u => u.suspended);
    
    const activeChromebooks = chromebooks.filter(c => c.status === 'ACTIVE');
    const provisionedChromebooks = chromebooks.filter(c => c.status === 'PROVISIONED');

    const alerts = [];
    if (suspendedUsers.length > 10) {
      alerts.push({
        severity: 'info',
        message: `${suspendedUsers.length} suspended users`,
        source: 'google'
      });
    }

    return {
      healthy: true,
      summary: `${activeUsers.length} users, ${chromebooks.length} Chromebooks`,
      details: {
        users: {
          total: users.length,
          active: activeUsers.length,
          suspended: suspendedUsers.length
        },
        chromebooks: {
          total: chromebooks.length,
          active: activeChromebooks.length,
          provisioned: provisionedChromebooks.length
        }
      },
      alerts
    };
  } catch (err) {
    return {
      healthy: false,
      summary: 'Unable to connect to Google',
      details: { error: err.message },
      alerts: [{
        severity: 'warning',
        message: `Google API error: ${err.message}`,
        source: 'google'
      }]
    };
  }
}

export default { displayName, description, icon, getStatus };
