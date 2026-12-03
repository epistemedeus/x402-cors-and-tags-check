const origin = 'https://consumer.example';
const base = 'https://fixture.example';
const encoded = Buffer.from(JSON.stringify({
  x402Version: 2,
  resource: { url: base + '/challenge', tags: ['fixture'] },
  extensions: { bazaar: { info: { input: { type: 'http', method: 'GET' } },
    schema: { type: 'object' } } },
})).toString('base64');

globalThis.fetch = async (url, options) => {
  const headers = new Headers(options.headers);
  if (headers.get('x-pilot-qa') !== '1') throw Error('qa_header_missing');
  if (String(url) === base + '/units.json' && options.method === 'GET') {
    return Response.json({ data: [] });
  }
  if (![base + '/pass', base + '/refuse', base + '/recover'].includes(String(url)) ||
      headers.get('origin') !== origin) throw Error('unexpected_fixture_target');
  if (headers.has('payment-signature') || headers.has('authorization')) throw Error('credential_present');
  if (options.method === 'OPTIONS') {
    if (headers.get('access-control-request-method') !== 'GET' ||
        !headers.get('access-control-request-headers')?.includes('PAYMENT-SIGNATURE')) {
      throw Error('preflight_headers_missing');
    }
    return new Response(null, { status: 204, headers: {
      'access-control-allow-origin': origin,
      'access-control-allow-headers': 'PAYMENT-SIGNATURE, Content-Type',
      'access-control-allow-methods': 'GET, OPTIONS',
    } });
  }
  if (options.method !== 'GET') throw Error('unexpected_fixture_method');
  return Response.json({}, { status: 402, headers: {
    'access-control-allow-origin': origin,
    'access-control-expose-headers': String(url).endsWith('/refuse') ? '*' : 'PAYMENT-REQUIRED, PAYMENT-RESPONSE',
    'payment-required': encoded,
  } });
};
