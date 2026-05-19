import axios from 'axios';
import https from 'https';

// Get proxy config from environment variables
let proxyConfig: any = false;
let httpsAgent: any = undefined;

if (process.env.PROXY_URL) {
  try {
    const parsed = new URL(process.env.PROXY_URL);
    proxyConfig = {
      protocol: parsed.protocol.replace(':', ''),
      host: parsed.hostname,
      port: parseInt(parsed.port || '80'),
    };
    
    if (parsed.username || parsed.password) {
      proxyConfig.auth = {
        username: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
      };
    }
    
    // Oxylabs Web Unblocker intercepts HTTPS and requires ignoring SSL verification
    if (parsed.hostname.includes('oxylabs.io') || process.env.IGNORE_SSL === 'true') {
      httpsAgent = new https.Agent({
        rejectUnauthorized: false,
      });
      console.log(`[Proxy] Enabled rejectUnauthorized: false for SSL-interception proxy`);
    }

    console.log(`[Proxy] Configured Axios proxy using ${parsed.hostname}`);
  } catch (e) {
    console.error('[Proxy] Failed to parse PROXY_URL:', e);
  }
}

// Create a pre-configured Axios client with proxy support
const axiosClient = axios.create({
  proxy: proxyConfig,
  httpsAgent: httpsAgent,
  timeout: 25000, // 25s default timeout for government site requests
});

// Request interceptor to inject Oxylabs-specific geolocation headers
axiosClient.interceptors.request.use((config) => {
  if (process.env.PROXY_URL && process.env.PROXY_URL.includes('unblock.oxylabs.io')) {
    config.headers = config.headers || {};
    // Ensure all requests are routed through India to bypass government WAF
    config.headers['x-oxylabs-geo-location'] = 'India';
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default axiosClient;
