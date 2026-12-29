const allowedOrigins = new Set([
  'https://training-request-th.github.io'
]);

function json(data, status, origin) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type'
  });
  if (origin && allowedOrigins.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.append('Vary', 'Origin');
  }
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (origin && !allowedOrigins.has(origin)) {
      return json({ error: 'origin_not_allowed' }, 403, '');
    }
    if (request.method === 'OPTIONS') return json({}, 204, origin);
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/next') {
      return json({ error: 'not_found' }, 404, origin);
    }

    try {
      const gregorianYear = Number(new Intl.DateTimeFormat('en', {
        timeZone: 'Asia/Bangkok', year: 'numeric'
      }).format(new Date()));
      const buddhistYear = String((gregorianYear + 543) % 100).padStart(2, '0');
      const result = await env.DB.prepare(`
        INSERT INTO document_sequences (buddhist_year, last_number)
        VALUES (?1, 1)
        ON CONFLICT (buddhist_year)
        DO UPDATE SET last_number = document_sequences.last_number + 1
        RETURNING last_number
      `).bind(buddhistYear).first();

      if (!result || !Number.isInteger(result.last_number)) {
        throw new Error('sequence_not_returned');
      }
      return json({
        documentNumber: `TRQ ${buddhistYear}-${String(result.last_number).padStart(3, '0')}`
      }, 200, origin);
    } catch {
      return json({ error: 'numbering_unavailable' }, 503, origin);
    }
  }
};
