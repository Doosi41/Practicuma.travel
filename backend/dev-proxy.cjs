// Local dev proxy: forwards /api/* to the live backend so frontend can run
// without local PostgreSQL credentials. Usage: node dev-proxy.cjs
const http = require('http');

const TARGET = 'https://travel.practicuma.online';
const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);
const originFor = (req) => (allowedOrigins.has(req.headers.origin) ? req.headers.origin : 'http://localhost:3000');

const server = http.createServer(async (req, res) => {
  const origin = originFor(req);
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || 'Content-Type',
    });
    return res.end();
  }

  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = { ...req.headers };
    delete headers.host;
    delete headers.origin;
    delete headers.referer;
    delete headers['accept-encoding'];
    const upstream = await fetch(TARGET + req.url, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : body,
      redirect: 'manual',
    });
    const outHeaders = {};
    upstream.headers.forEach((value, key) => {
      if (!['content-encoding', 'transfer-encoding', 'connection', 'content-length'].includes(key)) {
        outHeaders[key] = value;
      }
    });
    outHeaders['access-control-allow-origin'] = origin;
    outHeaders['access-control-allow-credentials'] = 'true';
    const buf = Buffer.from(await upstream.arrayBuffer());
    outHeaders['content-length'] = buf.length;
    res.writeHead(upstream.status, outHeaders);
    res.end(buf);
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'proxy error', message: String(err) }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`API proxy: http://127.0.0.1:${PORT} -> ${TARGET}`);
});
