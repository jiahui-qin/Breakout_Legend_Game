// edge-functions/api/leaderboard.js
// EdgeOne Pages Edge Function — KV Storage leaderboard
// KV namespace variable: BREAKOUT_KV (global, set in EdgeOne Pages console)

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  })
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export async function onRequest(context) {
  const { request } = context

  // Preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  // GET /api/leaderboard — return top 10
  if (request.method === 'GET') {
    try {
      const raw = await BREAKOUT_KV.get('leaderboard', 'json')
      const entries = raw || []
      const top10 = entries.slice(0, 10).map((e, i) => ({
        name: e.name,
        time: e.time,
        displayTime: formatTime(e.time),
        rank: i + 1,
      }))
      return jsonResponse({ ok: true, data: top10 })
    } catch (err) {
      return jsonResponse({ ok: false, error: 'Failed to read leaderboard' }, 500)
    }
  }

  // POST /api/leaderboard — submit new score
  if (request.method === 'POST') {
    let body
    try {
      body = await request.json()
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400)
    }

    // Validate name
    const name = String(body.name || '').replace(/<[^>]*>/g, '').trim()
    if (!name || name.length > 20) {
      return jsonResponse({ ok: false, error: 'Name must be 1–20 characters' }, 400)
    }

    // Validate time
    const time = parseInt(body.time, 10)
    if (isNaN(time) || time <= 0) {
      return jsonResponse({ ok: false, error: 'Invalid time value' }, 400)
    }

    try {
      // Read current leaderboard
      const raw = await BREAKOUT_KV.get('leaderboard', 'json')
      const entries = raw || []

      // Append new entry
      entries.push({ name, time, submittedAt: Date.now() })

      // Sort ascending by time (fastest first)
      entries.sort((a, b) => a.time - b.time)

      // Keep top 50
      const trimmed = entries.slice(0, 50)

      // Write back
      await BREAKOUT_KV.put('leaderboard', JSON.stringify(trimmed))

      // Find rank of this submission
      const rank = trimmed.findIndex(e => e.name === name && e.time === time) + 1

      // Return top 10 with rank
      const top10 = trimmed.slice(0, 10).map((e, i) => ({
        name: e.name,
        time: e.time,
        displayTime: formatTime(e.time),
        rank: i + 1,
      }))

      return jsonResponse({ ok: true, rank, data: top10 }, 201)
    } catch (err) {
      return jsonResponse({ ok: false, error: 'Failed to save score' }, 500)
    }
  }

  return jsonResponse({ ok: false, error: 'Method not allowed' }, 405)
}
