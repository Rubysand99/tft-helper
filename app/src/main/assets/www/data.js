// Đọc file dữ liệu TFT của CommunityDragon. Dùng chung cho app và test.
(function (root) {
  const COMPONENTS = ['BFSword', 'RecurveBow', 'NeedlesslyLargeRod', 'TearOfTheGoddess', 'ChainVest',
    'NegatronCloak', 'GiantsBelt', 'SparringGloves', 'Spatula', 'FryingPan'].map(n => 'TFT_Item_' + n);

  // Một số khoá trong dữ liệu bị băm FNV-1a, dạng {1a2b3c4d}
  function hash(s) {
    let h = 0x811c9dc5;
    for (const c of s.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
    return '{' + h.toString(16).padStart(8, '0') + '}';
  }
  function lookup(vars, name) {
    const wanted = name.toLowerCase(), hashed = hash(name);
    for (const key in vars) if (key.toLowerCase() === wanted || key === hashed) return vars[key];
  }
  const round = n => String(Math.round(n * 100) / 100);

  function text(desc, vars) {
    return String(desc || '')
      .replace(/@([^@]+)@/g, (_, expr) => {
        const [name, factor] = expr.split('*');
        let v = lookup(vars || {}, name);
        if (v === undefined) return 'X';
        const k = factor ? Number(factor) : 1;
        if (Array.isArray(v)) {
          const stars = v.slice(1, 4).map(x => round(x * k));
          return new Set(stars).size === 1 ? stars[0] : stars.join('/');
        }
        return typeof v === 'number' ? round(v * k) : String(v);
      })
      .replace(/\r|\\n/g, '\n')
      .replace(/<br\s*\/?>|<\/?(row|li|rules)[^>]*>/gi, '\n')
      .replace(/<[^>]*>|%i:[^%]*%|\{\{[^}]*\}\}/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/\(\s*\)/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\s*\n\s*/g, '\n')
      .trim();
  }

  const image = path => path
    ? 'https://raw.communitydragon.org/latest/game/' + path.toLowerCase().replace(/\.(tex|dds)$/, '.png')
    : '';

  function currentSet(raw) {
    const sets = (raw.setData || []).filter(s => s.mutator === 'TFTSet' + s.number && s.champions.length);
    sets.sort((a, b) => b.number - a.number);
    if (!sets.length) throw new Error('Không tìm thấy mùa hiện tại trong dữ liệu');
    return sets[0];
  }

  // Mã bậc lõi trong dữ liệu: 1 Bạc, 2 Vàng, 3 Kim Cương
  const TIERS = { '{d11fd6d5}': 1, '{ce1fd21c}': 2, '{cf1fd3af}': 3 };
  const tier = tags => (tags || []).map(t => TIERS[t]).find(Boolean) || 0;

  // Vai trò suy ra từ chỉ số và mô tả kỹ năng
  function role(c) {
    const s = c.stats || {}, desc = (c.ability || {}).desc || '';
    const physical = desc.includes('sát thương vật lý') || !desc.includes('sát thương phép');
    if (s.range <= 1) {
      const frontline = (c.traits || []).some(t => ['Dũng Sĩ', 'Vệ Quân', 'Tiên Phong', 'Đấu Sĩ'].includes(t));
      if (s.initialMana >= 20 || (frontline && !c.traits.includes('Tàn Phá'))) return 'tank';
      return physical ? 'adMelee' : 'apMelee';
    }
    return physical ? 'adRange' : 'apRange';
  }

  function parse(raw) {
    const set = currentSet(raw);
    const byName = new Map(raw.items.map(i => [i.apiName, i]));
    const pick = names => (names || []).map(n => byName.get(n)).filter(Boolean);
    const pool = set.items && set.items.length ? pick(set.items) : raw.items;
    const named = i => i.name && !/^(tft_|game_)/i.test(i.name);
    const item = i => ({ id: i.apiName, name: i.name, icon: image(i.icon), desc: text(i.desc, i.effects) });

    const champions = set.champions
      .filter(c => c.name && c.traits && c.traits.length && c.cost >= 1 && c.cost <= 7)
      .map(c => {
        const a = c.ability || {};
        const vars = Object.fromEntries((a.variables || []).map(v => [v.name, v.value]));
        return {
          name: c.name, cost: c.cost, traits: c.traits, icon: image(c.tileIcon || c.squareIcon || c.icon),
          stats: c.stats || {}, role: role(c), skill: a.name || '', desc: text(a.desc, vars)
        };
      })
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name, 'vi'));

    const traits = set.traits.filter(t => t.name).map(t => ({
      name: t.name,
      icon: image(t.icon),
      // Phần mô tả theo mốc cần biến của từng mốc, nên hiển thị riêng từng dòng
      desc: text(String(t.desc || '').replace(/<(row|expandRow)>[\s\S]*?<\/\1>/gi, ''), (t.effects[0] || {}).variables),
      levels: levels(t),
      champions: champions.filter(c => c.traits.includes(t.name)).map(c => c.name)
    })).sort((a, b) => a.name.localeCompare(b.name, 'vi'));

    const components = COMPONENTS.map(id => byName.get(id)).filter(Boolean).map(item);
    const seen = new Set();
    const recipes = pool
      .filter(i => named(i) && i.composition && i.composition.length === 2 &&
        i.composition.every(c => COMPONENTS.includes(c)))
      // Ưu tiên đồ ghép chuẩn (TFT_Item_) hơn bản của chế độ khác
      .sort((a, b) => b.apiName.startsWith('TFT_Item_') - a.apiName.startsWith('TFT_Item_'))
      .filter(i => {
        const key = [...i.composition].sort().join('+');
        return !seen.has(key) && seen.add(key);
      })
      .map(i => Object.assign(item(i), { from: i.composition }));

    const augmentList = set.augments && set.augments.length
      ? pick(set.augments)
      : raw.items.filter(i => i.apiName.startsWith('TFT' + set.number + '_Augment'));
    const unique = new Map(augmentList.filter(named).map(i => Object.assign(item(i), { tier: tier(i.tags) })).map(a => [a.name + a.desc, a]));
    const augments = [...unique.values()].sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name, 'vi'));

    // Dòng mô tả thứ i ứng với mốc thứ i; chỉ có expandRow thì dùng chung cho mọi mốc
    function levels(t) {
      const desc = String(t.desc || '');
      const rows = [...desc.matchAll(/<row>([\s\S]*?)<\/row>/gi)].map(m => m[1]);
      const shared = (desc.match(/<expandRow>([\s\S]*?)<\/expandRow>/i) || [])[1];
      return (t.effects || []).map((e, i) => {
        const row = rows[i] || shared;
        return {
          units: e.minUnits,
          desc: row ? text(row, Object.assign({ MinUnits: e.minUnits }, e.variables)) : ''
        };
      });
    }

    return { set: set.number, champions, traits, components, recipes, augments };
  }

  // Dữ liệu Data Dragon của Riot: có tên, giá, ảnh; chưa có chỉ số và tộc hệ của tướng
  function parseDD(raw, recipeNames) {
    const list = n => Object.values(raw[n].data);
    const number = id => Number((id.match(/(\d+)(?=_|$)/) || [])[1] || 0);
    const set = Math.max(...list('champion').map(c => number(c.id)));
    const ofSet = x => number(x.id) === set;
    const icon = x => `https://ddragon.leagueoflegends.com/cdn/${raw.version}/img/${x.image.group}/${x.image.icon || x.image.full}`;
    const byName = (a, b) => a.name.localeCompare(b.name, 'vi');

    const source = list('champion').filter(ofSet);
    const champions = source.map(c => {
      let name = c.name;
      // Tướng có nhiều dạng thì ghi thêm tên dạng lấy từ mã
      if (source.filter(x => x.name === c.name).length > 1) {
        const form = c.id.replace(/^DA_/, '').replace(String(set), '').replace(c.name.replace(/\W/g, ''), '').replace(/_/g, ' ').trim();
        if (form) name += ` (${form})`;
      }
      return { id: c.id, name, cost: c.cost, icon: icon(c), traits: [] };
    });

    const traits = list('trait').filter(ofSet).map(t => {
      // Tộc hệ riêng: mã tộc hệ chứa mã tướng
      const owner = champions.find(c => t.id === c.id + '_UniqueTrait');
      if (owner) owner.traits.push(t.name);
      return { name: t.name, icon: icon(t), desc: '', levels: [], champions: owner ? [owner.name] : [] };
    }).sort(byName);

    const items = list('item').filter(i => !number(i.id) || ofSet(i))
      .map(i => ({ id: i.id, name: i.name, icon: icon(i), desc: '' }));
    const named = name => items.find(i => i.name === name);
    const components = [...new Set(Object.values(recipeNames).flat())].map(named).filter(Boolean);
    const recipes = Object.entries(recipeNames).map(([name, from]) => {
      const item = named(name), parts = from.map(named);
      return item && parts.every(Boolean) ? Object.assign({}, item, { from: parts.map(p => p.id) }) : null;
    }).filter(Boolean).sort(byName);
    const used = new Set([...components, ...recipes].map(i => i.id));
    const others = items.filter(i => !used.has(i.id)).sort(byName);

    const augments = list('augments').filter(a => a.name && (!number(a.id.replace(/^(DA_\d+)_.*/, '$1')) || a.id.startsWith(`DA_${set}_`)))
      .map(a => ({ id: a.id, name: a.name, icon: icon(a), desc: text(a.description), tier: 0 }))
      .sort(byName);

    champions.sort((a, b) => a.cost - b.cost || byName(a, b));
    return { partial: true, set, champions, traits, components, recipes, others, augments };
  }

  const ROLE = { tank: 'tank', ad_carry: 'adRange', ap_carry: 'apRange', ad_fighter: 'adMelee', ap_fighter: 'apMelee' };
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

  // Bậc lõi tra theo tên tiếng Anh; giữ dấu + vì "Tên" và "Tên+" là hai lõi khác nhau
  function addTiers(data, raw, augTiers) {
    if (!augTiers || !raw.en.augments) return;
    const loose = s => s.toLowerCase().replace(/[^a-z0-9+]/g, '');
    const exact = new Map(), close = new Map();
    for (const [tier, names] of Object.entries(augTiers)) {
      for (const n of names) {
        exact.set(n, Number(tier));
        const k = loose(n);
        close.set(k, close.has(k) && close.get(k) !== Number(tier) ? 0 : Number(tier));
      }
    }
    const en = {};
    for (const x of Object.values(raw.en.augments.data)) en[x.id] = x.name;
    for (const a of data.augments) a.en = en[a.id];
    for (const a of data.augments) a.tier = exact.get(en[a.id]) || close.get(loose(en[a.id] || '')) || 0;
    data.augments.sort((a, b) => (a.tier || 9) - (b.tier || 9) || a.name.localeCompare(b.name, 'vi'));
    data.noTiers = data.augments.filter(a => a.tier).length < data.augments.length * 0.8;
  }

  // Ghép dữ liệu bổ sung (khoá theo tên tiếng Anh) vào dữ liệu Data Dragon tiếng Việt
  function enrich(data, raw, extra, extraItems, augTiers, comps, specials) {
    data.noItemDesc = data.noTiers = true;
    if (!raw.en || data.set !== extra.set) return data;
    const english = n => {
      const map = {};
      for (const x of Object.values(raw.en[n].data)) map[x.id] = x.name;
      return map;
    };
    const keyed = o => new Map(Object.entries(o).map(([k, v]) => [norm(k), v]));
    addTiers(data, raw, augTiers);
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
    for (const i of items) i.en = itemEn[i.id];
    for (const t of data.traits) t.en = traitEn[idByName[t.name]];
    const itemByName = new Map(items.map(i => [norm(itemEn[i.id]), i]));

    // Có danh sách trang bị mùa này thì dùng thay công thức mượn
    const find = n => itemByName.get(norm(n));
    const list = Object.entries(extraItems || {}).map(([name, [a, b, desc]]) => ({ item: find(name), from: [find(a), find(b)], desc }));
    if (list.length && list.every(x => x.item && x.from.every(Boolean))) {
      data.recipes = list.map(x => Object.assign(x.item, { desc: x.desc, from: x.from.map(p => p.id) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      data.components = [...new Set(list.flatMap(x => x.from))];
      const used = new Set([...data.components, ...data.recipes].map(i => i.id));
      data.others = items.filter((i, n) => !used.has(i.id) && items.indexOf(i) === n);
      for (const i of data.others) delete i.from;
      data.noItemDesc = false;
    }
    // Đồ Ánh Sáng và Tạo Tác: tách khỏi nhóm đồ khác, kèm mô tả
    data.special = Object.entries(specials || {}).map(([group, list]) => ({
      group,
      items: Object.entries(list).map(([name, desc]) => find(name) && Object.assign(find(name), { desc, group }))
        .filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    }));
    const special = new Set(data.special.flatMap(g => g.items));
    data.others = data.others.filter(i => !special.has(i));

    for (const c of data.champions) {
      const form = (c.name.match(/\((.*)\)$/) || [])[1] || '';
      const more = champs.get(norm(champEn[c.id] + form));
      if (!more) continue;
      c.key = norm(champEn[c.id] + form);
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

    // Đội hình meta ghi theo tên tiếng Anh; chỉ giữ đội khớp đủ tướng và đồ
    const byKey = new Map(data.champions.map(c => [c.key, c]));
    data.meta = (comps || []).map(m => Object.assign({}, m, {
      units: m.units.map(([name, items, carry]) => ({ champion: byKey.get(norm(name)), items: items.map(find), carry: Boolean(carry) }))
    })).filter(m => m.units.every(u => u.champion && u.items.every(Boolean)));
    return data;
  }

  // Gắn hạng theo tên tiếng Anh cho tướng và đồ ghép
  function rank(data, ranks) {
    if (data.partial || !ranks) return data;
    for (const [list, group] of [[data.champions, ranks.champions], [data.recipes, ranks.items]]) {
      for (const [tier, names] of Object.entries(group)) {
        const wanted = new Set(names.map(norm));
        for (const x of list) if (wanted.has(x.key || norm(x.en || ''))) x.rank = tier;
      }
    }
    return data;
  }

  const api = { parse, parseDD, enrich, rank, text, hash };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TFT = api;
})(this);
