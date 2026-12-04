def sub(f,a,b):
    s=open(f).read(); assert a in s,(f,a); open(f,'w').write(s.replace(a,b,1))
W='app/src/main/assets/www/'
f=W+'data.js'
sub(f,"  const api = { parse, parseDD, text, hash };","""  const ROLE = { tank: 'tank', ad_carry: 'adRange', ap_carry: 'apRange', ad_fighter: 'adMelee', ap_fighter: 'apMelee' };
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

  // Ghép dữ liệu bổ sung (khoá theo tên tiếng Anh) vào dữ liệu Data Dragon tiếng Việt
  function enrich(data, raw, extra) {
    data.noItemDesc = data.noTiers = true;
    if (!raw.en || data.set !== extra.set) return data;
    const english = n => {
      const map = {};
      for (const x of Object.values(raw.en[n].data)) map[x.id] = x.name;
      return map;
    };
    const keyed = o => new Map(Object.entries(o).map(([k, v]) => [norm(k), v]));
    const champs = keyed(extra.champions), traits = keyed(extra.traits);
    const champEn = english('champion'), traitEn = english('trait'), itemEn = english('item');

    const idByName = {};
    for (const x of Object.values(raw.trait.data)) idByName[x.name] = x.id;
    const traitName = {};
    for (const t of data.traits) {
      const key = norm(traitEn[idByName[t.name]]);
      traitName[key] = t.name;
      const more = traits.get(key);
      if (!more) continue;
      t.desc = more.desc;
      t.levels = more.levels.map(([units, desc]) => ({ units, desc }));
    }

    const items = [...data.components, ...data.recipes, ...data.others];
    const itemByName = new Map(items.map(i => [norm(itemEn[i.id]), i]));
    for (const c of data.champions) {
      const form = (c.name.match(/\\((.*)\\)$/) || [])[1] || '';
      const more = champs.get(norm(champEn[c.id] + form));
      if (!more) continue;
      c.cost = more.cost;
      c.role = ROLE[more.role];
      c.traits = more.traits.map(n => traitName[norm(n)]).filter(Boolean);
      c.stats = { hp: more.hp, damage: more.ad, armor: more.armor, magicResist: more.mr, attackSpeed: more.as, range: more.range };
      c.mana = more.mana;
      c.skill = more.skill;
      c.desc = more.desc;
      c.items = more.items.map(n => ({ name: n, item: itemByName.get(norm(n)) }));
    }
    for (const t of data.traits) t.champions = data.champions.filter(c => c.traits.includes(t.name)).map(c => c.name);
    data.champions.sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, 'vi'));
    data.partial = !data.champions.every(c => c.role);
    return data;
  }

  const api = { parse, parseDD, enrich, text, hash };""")

f=W+'advice.js'
sub(f,"  function build(data, champion) {\n    const role = ROLES[champion.role];\n","""  // Tác dụng của từng món, khoá theo tên tiếng Anh
  const EFFECTS = {
    'Adaptive Helm': 'Tăng chống chịu hoặc sức mạnh phép tuỳ vị trí đứng.',
    "Archangel's Staff": 'Sức mạnh phép tăng dần khi giao tranh kéo dài.',
    "Bard's Horn of the Traveler": 'Đồ riêng của Bard.',
    'Bloodthirster': 'Hút máu và tạo lá chắn khi máu thấp.',
    'Blue Buff': 'Giúp dùng kỹ năng nhiều hơn.',
    'Crownguard': 'Có lá chắn đầu giao tranh.',
    'Deathblade': 'Tăng mạnh sát thương vật lý.',
    'Edge of Night': 'Giúp thoát khỏi sự chú ý của địch khi máu thấp.',
    'Gargoyle Stoneplate': 'Càng nhiều địch nhắm vào càng trâu.',
    'Giant Slayer': 'Thêm sát thương, mạnh khi đánh mục tiêu trâu.',
    "Guinsoo's Rageblade": 'Càng đánh lâu càng nhanh.',
    'Hand of Justice': 'Vừa tăng sát thương vừa hồi máu.',
    'Hextech Gunblade': 'Gây sát thương thì hồi máu cho đồng minh.',
    'Infinity Edge': 'Tăng sát thương vật lý và chí mạng.',
    'Jeweled Gauntlet': 'Cho kỹ năng khả năng chí mạng.',
    "Kraken's Fury": 'Sát thương vật lý tăng dần khi đánh liên tục.',
    'Last Whisper': 'Làm giảm giáp địch.',
    'Morellonomicon': 'Gây thiêu đốt và giảm hồi máu của địch.',
    "Protector's Vow": 'Giúp đỡ đòn dùng chiêu sớm và trụ tốt hơn.',
    "Rabadon's Deathcap": 'Tăng mạnh sức mạnh phép.',
    'Scroll of the Beast': 'Cuộn giấy riêng của tộc hệ Gu Feng.',
    'Spear of Shojin': 'Hồi thêm năng lượng khi đánh.',
    'Spirit Visage': 'Tăng khả năng hồi phục cho đỡ đòn.',
    "Sterak's Gage": 'Thêm sức chống chịu khi bị mất nhiều máu.',
    "Striker's Flail": 'Chí mạng giúp tăng thêm sát thương.',
    'Sunfire Cape': 'Thiêu đốt địch đứng gần.',
    "Thief's Gloves": 'Cho 2 món đồ ngẫu nhiên mỗi vòng.',
    "Titan's Resolve": 'Mạnh dần khi giao tranh kéo dài.',
    'Void Staff': 'Làm giảm kháng phép địch.',
    "Warmog's Armor": 'Thêm nhiều máu.'
  };

  function build(data, champion) {
    const role = ROLES[champion.role];
    if (champion.items) {
      return {
        name: role.name, why: role.why,
        items: champion.items.map(x => ({
          item: x.item || { name: x.name, icon: '' }, reason: EFFECTS[x.name] || ''
        }))
      };
    }
""")
sub(f,"if (units.some(u => base(u) === base(c)) || c.name.startsWith('Lux (')) continue;","// Tướng 7 vàng phải mở khoá nên không đưa vào đội gợi ý\n          if (units.some(u => base(u) === base(c)) || c.name.startsWith('Lux (') || c.cost > 5) continue;")
sub(f,"const members = data.champions.filter(c => main.champions.includes(c.name));","const members = data.champions.filter(c => main.champions.includes(c.name) && c.cost <= 5);")

f=W+'app.js'
sub(f,"""const itemRows = c => Advice.build(data, c).items.map(({ item, reason }) =>
  row(item.icon, item.name, `${recipeNames(item)}. ${reason}`, go('i', item.id))).join('');""","""const itemRows = c => Advice.build(data, c).items.map(({ item, reason }) =>
  row(item.icon, item.name, [item.from ? recipeNames(item) : '', reason].filter(Boolean).join('. '),
    item.from ? go('i', item.id) : '')).join('');""")
sub(f,"const NOTE = '<p><small>Gợi ý tự động theo chỉ số và tộc hệ, không phải số liệu thắng thua. Hãy đổi theo trận.</small></p>';",
"const NOTE = '<p><small>Gợi ý tự động theo vai trò và tộc hệ, không phải số liệu thắng thua. Hãy đổi theo trận.</small></p>';\nconst SOURCE = '<p><small>Số liệu bản 19.1, chép ngày 4/12/2026 từ nguồn cộng đồng; có thể sai hoặc đã đổi.</small></p>';\nconst ITEM_NOTE = '<p><small>3 món được dùng nhiều nhất theo tft.ninja (không phải chắc chắn mạnh nhất).</small></p>';")
sub(f,"""    const stats = [['Máu', s.hp], ['Công', s.damage], ['Giáp', s.armor], ['Kháng phép', s.magicResist], ['Tầm', s.range],
      ['Năng lượng', s.mana]].filter(x => x[1] != null).map(x => x[0] + ' ' + Math.round(x[1])).join(' · ');""","""    const stats = [['Máu', s.hp], ['Công', s.damage], ['Giáp', s.armor], ['Kháng phép', s.magicResist],
      ['Tốc đánh', s.attackSpeed], ['Tầm', s.range],
      ['Năng lượng', c.mana && c.mana.map(m => m == null ? '?' : m).join('/')]]
      .filter(x => x[1] != null).map(x => x.join(' ')).join(' · ');""")
sub(f,"""      '<small>X là số mà nguồn dữ liệu không cung cấp, xem trong game.</small>' +
""","""      SOURCE +
""")
sub(f,"${itemRows(c)}${NOTE}`) +","${itemRows(c)}${ITEM_NOTE}`) +")
sub(f,"[t.desc, ...t.levels.filter(l => l.desc).map(levelText)].filter(Boolean).join('\\n')) +","[t.desc, ...t.levels.filter(l => l.desc).map(levelText)].filter(Boolean).join('\\n') || WAIT) +\n      SOURCE +")
sub(f,"""    if (data.partial) {
      return card(r.icon, r.name, recipeNames(r), 'Công thức""","""    if (data.noItemDesc) {
      const wanted = data.champions.filter(c => (c.items || []).some(x => x.item && x.item.id === key));
      return (wanted.length ? box('Tướng hay dùng', wanted.map(champRow).join('')) : '') +
        card(r.icon, r.name, recipeNames(r), 'Công thức""")
sub(f,"""    if (html) html = '<p><small>X là số mà nguồn dữ liệu không cung cấp, xem trong game.</small></p>' + html;
""","")
sub(f,"""    if (data.partial) {
      html = '<p><small>Công thức""","""    if (data.noItemDesc) {
      html = '<p><small>Công thức""")
s=open(f).read()
assert "data.partial\n      ? '<p><small>Chưa" in s or "data.partial ? '<p><small>Chưa" in s
s=s.replace("const filter = data.partial ?","const filter = data.noTiers ?").replace("data.partial ? '' : 'Lõi '","data.noTiers ? '' : 'Lõi '")
s=s.replace("data = TFT.parseDD(await response.json(), RECIPES);\n    teams = [];","const raw = await response.json();\n    data = TFT.enrich(TFT.parseDD(raw, RECIPES), raw, SET19);\n    teams = data.partial ? [] : Advice.comps(data);")
open(f,'w').write(s)
sub(W+'index.html','<script src="recipes.js"></script>','<script src="recipes.js"></script>\n<script src="set19.js"></script>')

sub('tools/fetch.js',"  fs.writeFileSync","  result.en = {};\n  for (const n of ['champion', 'trait', 'item']) result.en[n] = await get(`${BASE}/cdn/${version}/data/en_US/tft-${n}.json`);\n  fs.writeFileSync")
f='app/src/main/java/com/ruby/tfthelper/MainActivity.kt'
sub(f,'File(filesDir, "ddragon.json")','File(filesDir, "ddragon-v2.json")')
sub(f,"        val temp = File","""        // Tên tiếng Anh dùng để ghép dữ liệu bổ sung
        val english = JSONObject()
        for (name in listOf("champion", "trait", "item")) {
            english.put(name, JSONObject(read("$DDRAGON/cdn/$version/data/en_US/tft-$name.json")))
        }
        result.put("en", english)
        val temp = File""")
f='tools/test.js'
sub(f,"  const d = TFT.parseDD(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), RECIPES);\n","""  const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const SET19 = require('../app/src/main/assets/www/set19.js');
  const Advice = require('../app/src/main/assets/www/advice.js');
  const d = TFT.enrich(TFT.parseDD(raw, RECIPES), raw, SET19);
  if (d.set === SET19.set) {
    const missing = d.champions.filter(c => !c.role).map(c => c.name);
    const described = d.traits.filter(t => t.levels.length).length;
    console.log('Ghép: thiếu tướng [' + missing + '] tộc hệ có mô tả', described);
    console.log('Tộc hệ chưa có mô tả:', d.traits.filter(t => !t.levels.length).map(t => t.name).join(', '));
    console.log('Đồ không khớp:', [...new Set(d.champions.flatMap(c => (c.items || []).filter(x => !x.item).map(x => x.name)))].join(', '));
    const teams = Advice.comps(d);
    for (const t of teams) console.log('Đội', t.name, ':', t.units.map(u => u.name).join(', '));
    assert(!missing.length && described >= 45 && teams.length >= 10, 'Ghép dữ liệu Mùa 19 chưa khớp');
  }
""")
sub('README.md',"Lấy từ Data Dragon của Riot. Hiện chưa có chỉ số, kỹ năng, tộc hệ của tướng nên tạm tắt gợi ý đồ và đội hình.","Tên và ảnh lấy từ Data Dragon của Riot. Chỉ số, kỹ năng, tộc hệ, đồ gợi ý nằm trong `set19.js`\n(chép từ nguồn cộng đồng, bản 19.1, không tự cập nhật).")
