// A synthetic units document for the hosted root Action contract.
globalThis.fetch = async url => {
  if (String(url) !== 'https://fixture.example/units.json') throw Error('fixture_url_not_enrolled');
  return new Response(JSON.stringify({data:[]}), {headers:{'Content-Type':'application/json'}});
};
