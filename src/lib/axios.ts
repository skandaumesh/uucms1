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

export default axiosClient;
