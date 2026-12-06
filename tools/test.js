// node tools/test.js [tft.json]  — không có tham số thì chạy trên dữ liệu mẫu
const assert = require('assert');
const fs = require('fs');
const TFT = require('../app/src/main/assets/www/data.js');

const RECIPES = require('../app/src/main/assets/www/recipes.js');

// Dữ liệu mẫu dạng Data Dragon
const x = (id, name, more) => [id, Object.assign({ id, name, image: { full: id + '.png', group: 'g' } }, more)];
const dd = pairs => ({ data: Object.fromEntries(pairs) });
const partial = TFT.parseDD({
  version: '1',
  champion: dd([x('DA_19_Ahri', 'Ahri', { cost: 4 }), x('DA_Sett19', 'Sett', { cost: 1 })]),
  trait: dd([x('DA_Sett19_UniqueTrait', 'Riêng')]),
  item: dd([x('DA_A', 'Mảnh'), x('DA_B', 'Đồ'), x('DA_C', 'Khác')]),
  augments: dd([x('DA_19_X', 'Mới'), x('DA_18_Y', 'Cũ'), x('DA_Z', 'Chung')])
}, { 'Đồ': ['Mảnh', 'Mảnh'] });
assert.strictEqual(partial.set, 19);
assert.deepStrictEqual(partial.champions.map(c => c.name), ['Sett', 'Ahri']);
assert.deepStrictEqual(partial.champions[0].traits, ['Riêng']);
assert.strictEqual(partial.recipes.length, 1);
assert.deepStrictEqual(partial.others.map(i => i.name), ['Khác']);
assert.deepStrictEqual(partial.augments.map(a => a.name), ['Chung', 'Mới']);

if (process.argv[2]) {
  const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const SET19 = require('../app/src/main/assets/www/set19.js');
  const Advice = require('../app/src/main/assets/www/advice.js');
  const ITEMS19 = require('../app/src/main/assets/www/items19.js');
  const AUG = require('../app/src/main/assets/www/augments19.js');
  const COMPS = require('../app/src/main/assets/www/comps19.js');
  const SPECIAL = require('../app/src/main/assets/www/special19.js');
  const d = TFT.enrich(TFT.parseDD(raw, RECIPES), raw, SET19, ITEMS19, AUG, COMPS, SPECIAL);
  console.log('Đồ đặc biệt:', d.special.map(g => `${g.group} ${g.items.length}/${Object.keys(SPECIAL[g.group]).length}`).join(', '));
  assert(d.special.every(g => g.items.length === Object.keys(SPECIAL[g.group]).length), 'Đồ đặc biệt chưa khớp tên');
  const noTier = d.augments.filter(a => !a.tier);
  console.log('Lõi:', d.augments.length, 'chưa rõ bậc:', noTier.length, noTier.map(a => a.id).join(', '));
  for (const m of d.meta) console.log('Lõi hợp', m.name, ':', Advice.augments(d, m.units.map(u => u.champion)).map(a => a.en).join(', '));
  const lux = d.champions.filter(c => Advice.avoid(d, c));
  console.log('Tướng có đồ nên tránh:', lux.length);
  assert(lux.length > 80 && d.meta.some(m => Advice.augments(d, m.units.map(u => u.champion)).length));
  const RANK = require('../app/src/main/assets/www/rank19.js');
  TFT.rank(d, RANK);
  const ranked = [d.champions, d.recipes].map(l => l.filter(x => x.rank).length);
  console.log('Đã xếp hạng: tướng', ranked[0], 'đồ', ranked[1]);
  assert.deepStrictEqual(ranked, [RANK.champions, RANK.items].map(g => Object.values(g).flat().length));
  const first = d.meta[0], carry = first.units.find(u => u.carry);
  const have = { champions: [carry.champion], items: carry.items[0].from.map(id => d.components.find(c => c.id === id)), augments: [] };
  const best = Advice.suggest(d, have);
  const mineResult = best.find(r => r.comp === first);
  console.log('Gợi ý thử:', best.slice(0, 3).map(r => `${r.comp.name} ${r.score.toFixed(1)}`).join(' | '));
  assert(mineResult.craft.length === 1 && mineResult.owned.length === 1 && !mineResult.parts.length);
  assert.deepStrictEqual(Advice.suggest(d, { champions: [], items: [], augments: [] }), []);
  for (const m of d.meta) {
    const levels = Advice.plan(d, m.units);
    for (const p of levels) {
      assert.strictEqual(p.units.length, p.level, `${m.name} cấp ${p.level} thiếu tướng`);
      assert(p.level > 7 || p.units.every(u => u.champion.cost <= p.level - 3 || u.champion.cost <= 3));
    }
    console.log('Cấp', m.name, levels.map(p => `[${p.level}] ${p.units.map(u => u.champion.name + (u.temp ? '*' : '')).join(', ')}`).join(' '));
  }
  console.log('Đội meta:', d.meta.length, '/', COMPS.length);
  assert.strictEqual(d.meta.length, COMPS.length);
  if (raw.en.augments) assert(!d.noTiers, 'Bậc lõi khớp quá ít');
  const en = {};
  for (const x of Object.values((raw.en || { item: { data: {} } }).item.data)) en[x.name.toLowerCase().replace(/[^a-z0-9]/g, '')] = x.id;
  const lost = [...new Set(Object.entries(ITEMS19).flatMap(([n, v]) => [n, v[0], v[1]]))].filter(n => !en[n.toLowerCase().replace(/[^a-z0-9]/g, '')]);
  console.log('Đồ Mùa 19 không khớp tên: [' + lost + ']', 'công thức:', d.recipes.length, 'có mô tả:', d.recipes.filter(r => r.desc).length);
  const vn = Object.fromEntries([...d.components, ...d.recipes].map(i => [i.id, i.name]));
  console.log('Khác công thức Mùa 18:', d.recipes.filter(r => RECIPES[r.name] && String([...RECIPES[r.name]].sort()) !== String(r.from.map(f => vn[f]).sort())).map(r => r.name).join(', '));
  assert(!lost.length && d.recipes.every(r => r.desc), 'Danh sách trang bị Mùa 19 chưa khớp');
  if (d.set === SET19.set) {
    const missing = d.champions.filter(c => !c.role).map(c => c.name);
    const described = d.traits.filter(t => t.levels.length).length;
    console.log('Ghép: thiếu tướng [' + missing + '] tộc hệ có mô tả', described);
    console.log('Tộc hệ chưa có mô tả:', d.traits.filter(t => !t.levels.length).map(t => t.name).join(', '));
    console.log('Đồ không khớp:', [...new Set(d.champions.flatMap(c => (c.items || []).filter(x => !x.item).map(x => x.name)))].join(', '));
    const teams = Advice.comps(d);
    for (const t of teams) console.log('Đội', t.name, ':', t.units.map(u => u.name).join(', '));
    for (const m of d.meta) {
      const out = Advice.rankAugments(d, m);
      console.log('Lõi nên lấy', m.name, ':', [1, 2, 3].map(t => out[t].map(r => r.aug.en).join(', ')).join(' | '));
      assert([1, 2, 3].every(t => out[t].every((r, i) => r.aug.tier === t && (!i || out[t][i - 1].score >= r.score))) &&
        [1, 2, 3].some(t => out[t].length), 'Xếp hạng lõi sai ở ' + m.name);
    }
    const auto = Advice.autoMeta(d, teams);
    assert.strictEqual(auto.length, teams.length);
    console.log('Đội tự tạo có chủ lực 4–5 vàng:', teams.filter(t => t.units.some(u => u.cost >= 4 && !(u.role === 'tank'))).length, '/', teams.length);
    const pick = auto.find(a => a.units.some(u => u.carry && u.items.length));
    if (pick) {
      const u = pick.units.find(x => x.carry && x.items.length);
      const got = Advice.suggest(Object.assign({}, d, { meta: [], auto }), { champions: [u.champion], items: [], augments: [] });
      assert(got.some(r => r.comp === pick), 'Gợi ý không thấy đội tự tạo');
    }
    assert(!missing.length && described >= 45 && teams.length >= 10, 'Ghép dữ liệu Mùa 19 chưa khớp');
  }
  const count = {
    champions: d.champions.length, traits: d.traits.length, components: d.components.length,
    recipes: d.recipes.length, others: d.others.length, augments: d.augments.length
  };
  console.log('Mùa', d.set, JSON.stringify(count));
  console.log('Thiếu công thức:', Object.keys(RECIPES).filter(n => !d.recipes.some(r => r.name === n)).join(', '));
  console.log('Tên có dạng:', d.champions.filter(c => c.name.includes('(')).map(c => c.name).join(', '));
  console.log('Tộc hệ riêng:', d.champions.filter(c => c.traits.length).map(c => c.name + '=' + c.traits).join(', '));
  assert(d.set >= 19 && count.champions >= 50 && count.traits >= 20 && count.components >= 8 && count.recipes >= 20 && count.augments >= 50,
    'Dữ liệu thật không đúng cấu trúc mong đợi');
} else {
  const d = TFT.parse(require('./sample.js'));
  assert.strictEqual(d.champions[0].role, 'apRange');
  assert.strictEqual(d.augments[0].tier, 2);
  assert.deepStrictEqual(require('../app/src/main/assets/www/advice.js').comps(d), []);
  assert.strictEqual(d.set, 2);
  assert.strictEqual(d.champions.length, 1);
  assert.strictEqual(d.champions[0].desc, 'Gây 100/150/225 sát thương phép');
  assert.strictEqual(d.traits[0].levels[1].desc, '(4) +40 Giáp');
  assert.strictEqual(d.recipes.length, 1);
  assert.strictEqual(d.augments[0].desc, 'Nhận 25% máu');
  assert.strictEqual(TFT.text('@Gold@ vàng', { [TFT.hash('Gold')]: 3 }), '3 vàng');
}
const tiers = require('../app/src/main/assets/www/augments19.js');
assert.deepStrictEqual(Object.values(tiers).map(x => x.length), [92, 149, 124]);
for (const r of require('../app/src/main/assets/www/economy19.js').odds) assert.strictEqual(r.slice(1).reduce((a, b) => a + b), 100);
console.log('OK');
