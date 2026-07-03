const http = require('http');

const config = {
  title: "Test",
  fps: 30,
  resolution: "1080p",
  theme: "dark_minimal",
  scenes: [{
    id: "scene_1",
    title: "Test Scene",
    description: "A test",
    duration: 2,
    transition: "fade",
    background: { type: "solid", value: "#050505" },
    elements: [{ type: "heading", text: "Hello World 🚀", level: "h1", alignment: "center" }]
  }]
};

const postData = JSON.stringify(config);
const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/start-render',
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) }
}, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    const data = JSON.parse(body);
    console.log('Render started:', JSON.stringify(data));
    if (data.renderId) {
      // Connect to SSE
      const http = require('http');
      const sse = http.get(`http://localhost:3000/api/render-logs?renderId=${data.renderId}`, (sseRes) => {
        sseRes.on('data', (chunk) => {
          const lines = chunk.toString().split('\n').filter(l => l.startsWith('data:'));
          for (const line of lines) {
            try {
              const msg = JSON.parse(line.replace('data: ', ''));
              console.log(`[${msg.progress}%] ${msg.message}`);
            } catch {}
          }
        });
        sseRes.on('end', () => {
          console.log('SSE stream ended');
          process.exit(0);
        });
      });
      sse.on('error', (e) => { console.error('SSE error:', e.message); process.exit(1); });
      setTimeout(() => { console.log('Timeout'); process.exit(1); }, 30000);
    }
  });
});
req.on('error', (e) => { console.error('Error:', e.message); process.exit(1); });
req.write(postData);
req.end();
