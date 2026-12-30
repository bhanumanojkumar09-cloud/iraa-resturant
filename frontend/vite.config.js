import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import https from 'node:https';
import { Resolver } from 'node:dns';

function createSupabaseDevProxy(supabaseUrl) {
  let targetUrl;
  try {
    targetUrl = new URL(supabaseUrl);
  } catch {
    return null;
  }

  const resolver = new Resolver();
  resolver.setServers(['1.1.1.1', '8.8.8.8']);
  let cachedIp = null;
  let cachedAt = 0;

  const resolveTargetIp = (hostname, callback) => {
    const now = Date.now();
    if (cachedIp && now - cachedAt < 300_000) {
      return callback(null, cachedIp, 4);
    }
    resolver.resolve4(hostname, (err, addresses) => {
      if (!err && addresses?.length) {
        cachedIp = addresses[0];
        cachedAt = now;
        return callback(null, cachedIp, 4);
      }
      return callback(err || new Error('DNS resolution failed'));
    });
  };

  const agent = new https.Agent({
    keepAlive: true,
    lookup: (hostname, options, cb) => {
      if (typeof options === 'function') {
        cb = options;
      }
      if (hostname === targetUrl.hostname) {
        return resolveTargetIp(hostname, (err, address, family) => {
          if (err) return cb(err);
          if (options && typeof options === 'object' && options.all) {
            return cb(null, [{ address, family }]);
          }
          return cb(null, address, family);
        });
      }
      return cb(new Error(`Unexpected host ${hostname}`));
    },
  });

  return {
    name: 'supabase-dev-dns-proxy',
    configureServer(server) {
      server.middlewares.use('/sb', (req, res) => {
        const forwardPath = req.url && req.url.startsWith('/') ? req.url : `/${req.url || ''}`;
        const headers = { ...req.headers };
        delete headers.host;
        delete headers.origin;
        delete headers.referer;
        headers.host = targetUrl.host;

        const proxyReq = https.request(
          {
            hostname: targetUrl.hostname,
            port: 443,
            path: forwardPath,
            method: req.method,
            headers,
            agent,
            servername: targetUrl.hostname,
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
          }
        );

        proxyReq.on('error', (err) => {
          if (!res.headersSent) {
            res.writeHead(502, { 'Content-Type': 'application/json' });
          }
          res.end(JSON.stringify({ error: `Supabase proxy error: ${err.message}` }));
        });

        req.pipe(proxyReq, { end: true });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawUrl = (env.VITE_SUPABASE_URL || '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  const proxyPlugin = mode === 'development' && rawUrl ? createSupabaseDevProxy(rawUrl) : null;

  return {
    plugins: [react(), tailwindcss(), ...(proxyPlugin ? [proxyPlugin] : [])],
    server: {
      host: true,
      port: 5173,
    },
  };
});
