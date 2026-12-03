// node tools/test.js [tft.json]  — không có tham số thì chạy trên dữ liệu mẫu
const assert = require('assert');
const fs = require('fs');
const TFT = require('../app/src/main/assets/www/data.js');

if (process.argv[2]) {
  const d = TFT.parse(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  const count = {
    champions: d.champions.length, traits: d.traits.length, components: d.components.length,
    recipes: d.recipes.length, augments: d.augments.length
  };
  console.log('Mùa', d.set, JSON.stringify(count));
  console.log(JSON.stringify([d.champions[0], d.traits[0], d.recipes[0], d.augments[0]], null, 1));
  assert(count.champions >= 30 && count.traits >= 10 && count.components >= 8 && count.recipes >= 30 && count.augments >= 20,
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
console.log('OK');
