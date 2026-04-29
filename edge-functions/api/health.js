// edge-functions/api/health.js
export function onRequest() {
  return new Response(JSON.stringify({ ok: true, service: 'breakout-legend' }), {
    headers: { 'Content-Type': 'application/json' },
  })
}
