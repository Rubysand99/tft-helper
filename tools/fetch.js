// node tools/fetch.js <file ra>: tải dữ liệu Data Dragon mới nhất
const fs = require('fs');
const BASE = 'https://ddragon.leagueoflegends.com';
const get = async url => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status + ' ' + url);
  return r.json();
};
(async () => {
  const version = (await get(BASE + '/api/versions.json'))[0];
  const result = { version };
  for (const n of ['champion', 'trait', 'item', 'augments']) result[n] = await get(`${BASE}/cdn/${version}/data/vi_VN/tft-${n}.json`);
  result.en = {};
  for (const n of ['champion', 'trait', 'item', 'augments']) result.en[n] = await get(`${BASE}/cdn/${version}/data/en_US/tft-${n}.json`);
  fs.writeFileSync(process.argv[2], JSON.stringify(result));
})().catch(e => { console.error(e); process.exit(1); });
