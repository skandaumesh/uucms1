import axios from 'axios';

// Get proxy config from environment variables
let proxyConfig: any = false;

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
    
    // Oxylabs Web Unblocker intercepts HTTPS and requires ignoring SSL verification.
    // Setting NODE_TLS_REJECT_UNAUTHORIZED = '0' globally in Node.js bypasses 
    // certificate checks without conflicting with axios-cookiejar-support's internal agent.
    if (parsed.hostname.includes('oxylabs.io') || process.env.IGNORE_SSL === 'true') {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
      console.log(`[Proxy] Set NODE_TLS_REJECT_UNAUTHORIZED = '0' globally for SSL-interception proxy`);
    }

    console.log(`[Proxy] Configured Axios proxy using ${parsed.hostname}`);
  } catch (e) {
    console.error('[Proxy] Failed to parse PROXY_URL:', e);
  }
}

// Create a pre-configured Axios client with proxy support
const axiosClient = axios.create({
  proxy: proxyConfig,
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
