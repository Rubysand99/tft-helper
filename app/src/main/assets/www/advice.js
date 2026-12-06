// Gợi ý đồ và đội hình theo quy tắc. Không dựa trên số liệu thắng thua.
(function (root) {
  const ROLES = {
    tank: {
      name: 'Đỡ đòn (hàng trước)',
      why: 'Đánh gần và trâu: việc chính là sống lâu để chủ lực phía sau gây sát thương.',
      items: [
        ['WarmogsArmor', 'Thêm nhiều máu, hữu ích trước mọi loại sát thương.'],
        ['BrambleVest', 'Thêm giáp, dùng khi địch đánh vật lý nhiều.'],
        ['DragonsClaw', 'Thêm kháng phép, dùng khi địch nhiều sát thương phép.']
      ]
    },
    adRange: {
      name: 'Chủ lực vật lý đánh xa',
      why: 'Đứng sau, gây sát thương vật lý: cần sát thương, chí mạng và xuyên giáp.',
      items: [
        ['InfinityEdge', 'Tăng sát thương vật lý và chí mạng.'],
        ['LastWhisper', 'Làm giảm giáp để cả đội đánh được hàng trước địch.'],
        ['GuinsoosRageblade', 'Càng đánh lâu càng nhanh.']
      ]
    },
    apRange: {
      name: 'Chủ lực phép đánh xa',
      why: 'Sát thương chủ yếu từ kỹ năng phép: cần hồi năng lượng để dùng chiêu nhiều và sức mạnh phép.',
      items: [
        ['SpearOfShojin', 'Hồi thêm năng lượng, dùng kỹ năng thường xuyên hơn.'],
        ['JeweledGauntlet', 'Cho kỹ năng khả năng chí mạng.'],
        ['RabadonsDeathcap', 'Tăng mạnh sát thương phép.']
      ]
    },
    adMelee: {
      name: 'Đấu sĩ vật lý cận chiến',
      why: 'Lao vào đánh gần bằng sát thương vật lý: cần vừa mạnh vừa trụ được.',
      items: [
        ['Bloodthirster', 'Hút máu và tạo lá chắn để không chết sớm.'],
        ['TitansResolve', 'Mạnh dần khi giao tranh kéo dài.'],
        ['SteraksGage', 'Thêm sức chống chịu khi bị mất nhiều máu.']
      ]
    },
    apMelee: {
      name: 'Đấu sĩ phép cận chiến',
      why: 'Đánh gần bằng sát thương phép: cần hút máu, chí mạng và độ bền.',
      items: [
        ['HextechGunblade', 'Tăng sát thương và hồi máu.'],
        ['JeweledGauntlet', 'Cho kỹ năng khả năng chí mạng.'],
        ['Crownguard', 'Lá chắn đầu trận giúp sống qua đợt đánh đầu.']
      ]
    }
  };

  // Tác dụng của từng món, khoá theo tên tiếng Anh
  const EFFECTS = {
    'Adaptive Helm': 'Tăng chống chịu hoặc sức mạnh tuỳ vai trò của tướng.',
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
    const items = role.items
      .map(([id, reason]) => ({ item: data.recipes.find(r => r.id === 'TFT_Item_' + id), reason }))
      .filter(x => x.item);
    return { name: role.name, why: role.why, items };
  }

  const isTank = c => c.role === 'tank';
  const base = c => c.name.replace(/ \(.*\)$/, ''); // các dạng của cùng một tướng

  function activeTraits(data, units) {
    return data.traits.map(t => {
      const count = units.filter(u => u.traits.includes(t.name)).length;
      const level = t.levels.filter(l => l.units <= count).pop();
      // Bỏ tộc hệ riêng của một tướng
      return level && t.champions.length > 1 ? { trait: t, count, level } : null;
    }).filter(Boolean).sort((a, b) => b.count - a.count);
  }

  // Mỗi đội 8 tướng: lấy một tộc hệ làm lõi rồi bù hàng trước, chủ lực và tộc hệ phụ
  function comps(data) {
    return data.traits.map(main => {
      const members = data.champions.filter(c => main.champions.includes(c.name) && c.cost <= 5);
      const units = [];
      const add = c => { if (units.length < 8 && !units.some(u => base(u) === base(c))) units.push(c); };
      members.sort((a, b) => b.cost - a.cost);
      const distinct = new Set(members.map(base)).size;
      const target = main.levels.map(l => l.units).filter(n => n <= Math.min(distinct, 6)).pop();
      if (!target || target < 3) return null;
      for (const c of members) if (units.length < target) add(c);
      // Cần một chủ lực 4–5 vàng: chọn tướng đánh sát thương hợp tộc hệ chính và các tướng đã có
      if (!units.some(u => u.cost >= 4 && !isTank(u))) {
        const pick = data.champions
          .filter(c => c.cost >= 4 && c.cost <= 5 && !isTank(c) && !c.name.startsWith('Lux (') && !units.some(u => base(u) === base(c)))
          .map(c => ({
            c, s: activeTraits(data, [...units, c]).length * 4 + c.cost +
              c.traits.filter(t => units.some(u => u.traits.includes(t))).length * 2 + (c.traits.includes(main.name) ? 3 : 0)
          })).sort((a, b) => b.s - a.s)[0];
        if (pick) add(pick.c);
      }
      while (units.length < 8) {
        const needTank = units.filter(isTank).length < 3;
        const needCarry = units.filter(u => !isTank(u)).length < 4;
        const before = activeTraits(data, units).length;
        let best, bestScore = -1;
        for (const c of data.champions) {
          // Tướng 7 vàng phải mở khoá nên không đưa vào đội gợi ý
          if (units.some(u => base(u) === base(c)) || c.name.startsWith('Lux (') || c.cost > 5) continue;
          const score = (activeTraits(data, [...units, c]).length - before) * 4 +
            ((needTank && isTank(c)) || (needCarry && !isTank(c)) ? 5 : 0) +
            (c.traits.includes(main.name) ? 2 : 0) + c.cost * 0.5;
          if (score > bestScore) { best = c; bestScore = score; }
        }
        if (!best) break;
        add(best);
      }
      const strongest = list => list.sort((a, b) => b.cost - a.cost || b.traits.includes(main.name) - a.traits.includes(main.name))[0];
      return {
        name: main.name, units: units.sort((a, b) => a.cost - b.cost),
        traits: activeTraits(data, units),
        carry: strongest(units.filter(u => !isTank(u))),
        tank: strongest(units.filter(isTank))
      };
    }).filter(Boolean);
  }

  // Đổi đội tự tạo sang dạng giống đội meta để chấm điểm chung trong tab Gợi ý
  function autoMeta(data, teams) {
    return teams.map(d => ({
      name: `Đội ${d.name} (tự tạo)`, key: d.name, auto: true, tier: '', early: '',
      units: d.units.map(c => ({
        champion: c, carry: c === d.carry,
        items: c === d.carry || c === d.tank ? build(data, c).items.map(x => x.item).filter(i => i.from) : []
      }))
    }));
  }

  // Đồ lệch vai trò, theo quy tắc chung
  const AVOID = {
    tank: ['Đồ thuần sát thương không giúp tướng đỡ đòn sống lâu hơn.',
      ['Deathblade', 'Infinity Edge', "Rabadon's Deathcap", "Kraken's Fury", 'Last Whisper']],
    adRange: ['Đồ phép không hợp sát thương vật lý; đồ đỡ đòn nên để cho hàng trước.',
      ["Rabadon's Deathcap", "Archangel's Staff", "Warmog's Armor", 'Gargoyle Stoneplate']],
    apRange: ['Đồ vật lý không hợp sát thương phép; đồ đỡ đòn nên để cho hàng trước.',
      ['Deathblade', "Kraken's Fury", "Warmog's Armor", 'Gargoyle Stoneplate']],
    adMelee: ['Đồ thuần phép không hợp sát thương vật lý.', ["Rabadon's Deathcap", "Archangel's Staff"]],
    apMelee: ['Đồ thuần vật lý không hợp sát thương phép.', ['Deathblade', "Kraken's Fury"]]
  };

  // Bỏ những món chính tướng đó đang được gợi ý hoặc được cầm trong đội meta
  function avoid(data, champion) {
    if (!AVOID[champion.role]) return null;
    const [why, names] = AVOID[champion.role];
    const used = new Set([
      ...(champion.items || []).map(x => x.item),
      ...(data.meta || []).flatMap(m => m.units.filter(u => u.champion === champion).flatMap(u => u.items))
    ]);
    const items = names.map(n => data.recipes.find(r => r.en === n)).filter(r => r && !used.has(r));
    return items.length ? { why, items } : null;
  }

  // Lõi cho thêm Ấn hoặc nhiệm vụ của tộc hệ chính (từ 4 tướng trở lên) trong đội
  function augments(data, units) {
    const main = data.traits.filter(t => t.en && units.filter(c => c.traits.includes(t.name)).length >= 4);
    const wanted = main.flatMap(t => ['Circlet', 'Crown', 'Prismatic Tour', 'Prismatic Tour+']
      .map(suffix => `${t.en} ${suffix}`.toLowerCase()).concat(`${t.en} prismatic tour`.toLowerCase()));
    return data.augments.filter(a => a.en && wanted.includes(a.en.toLowerCase()));
  }

  // Lõi gây hại hoặc rất kén lối chơi
  const RISKY = /Mất đi|không thể|Vô hiệu hóa|chỉ được triển khai|không còn lợi tức|không thể chọn/i;
  const STYLES = [[/xoay lại|cầm cự/, 'reroll'], [/lên 8/, 'fast8'], [/lên 9|lên cấp/, 'level']];

  // Xếp lõi nên lấy theo từng bậc cho một đội (dạng đội meta). Dựa trên mô tả lõi, lối chơi và đồ của chủ lực
  function rankAugments(data, comp) {
    const style = (STYLES.find(([re]) => re.test(comp.name)) || [0, 'normal'])[1];
    const carries = comp.units.filter(u => u.carry);
    const isAp = c => /^ap/.test(c.role || ''), isAd = c => /^ad/.test(c.role || '');
    const ap = carries.some(u => isAp(u.champion)), ad = carries.some(u => isAd(u.champion));
    const tanks = comp.units.filter(u => isTank(u.champion)).length;
    const need = new Set(carries.flatMap(u => u.items.flatMap(i => i.from || []))
      .map(id => (data.components.find(c => c.id === id) || {}).name).filter(Boolean));
    const costs = {};
    for (const u of comp.units) costs[u.champion.cost] = (costs[u.champion.cost] || 0) + 1;
    const carryCost = new Set(carries.map(u => u.champion.cost));
    const trait = new Set(augments(data, comp.units.map(u => u.champion)).map(a => a.id));
    const econ = { level: 3, fast8: 2, reroll: 1, normal: 1 }[style];
    const roll = { reroll: 4, fast8: 2, level: 0.5, normal: 1 }[style];

    const score = a => {
      const d = a.desc || '', why = [];
      let s = 0;
      const add = (n, text) => { s += n; if (n > 0 && text) why.push(text); };
      if (trait.has(a.id)) add(12, 'Ấn hoặc nhiệm vụ của tộc hệ chính');
      const parts = [...need].filter(n => d.includes(n));
      if (parts.length) add(Math.min(6, parts.length * 4), `Cho thêm ${parts.join(', ')} để ghép đồ chủ lực`);
      if (/trang bị (hoàn chỉnh|thành phần)/.test(d)) add(1.5, 'Thêm đồ cho chủ lực');
      if (/lượt đổi/.test(d)) add(roll, style === 'reroll' ? 'Đội xoay lại cần nhiều lượt đổi' : 'Thêm lượt đổi cửa hàng');
      if (/Nhận \d+ vàng|\d+ XP|lợi tức|Tích trữ vàng/.test(d)) add(econ, style === 'level' ? 'Đội lên cấp cần vàng và kinh nghiệm' : 'Thêm vàng hoặc kinh nghiệm');
      const unit = d.match(/tướng (\d) vàng/);
      if (unit && !/Mất đi/.test(d)) {
        const c = Number(unit[1]);
        if (carryCost.has(c)) add(3, `Cho tướng ${c} vàng, cùng giá với chủ lực`);
        else if (costs[c] >= 2) add(1.5, `Cho tướng ${c} vàng, đội đang dùng`);
      }
      if (/Sức Mạnh Phép Thuật/.test(d) && ap) add(2.5, 'Tăng sức mạnh phép cho chủ lực phép');
      if (/Sức Mạnh Công Kích/.test(d) && ad) add(2.5, 'Tăng sức mạnh công kích cho chủ lực vật lý');
      if (/Sức Mạnh Công Kích/.test(d) && !/Sức Mạnh Phép Thuật/.test(d) && !ad) s -= 2;
      if (/Sức Mạnh Phép Thuật/.test(d) && !/Sức Mạnh Công Kích/.test(d) && !ap) s -= 2;
      if (/Khuếch Đại Sát Thương/.test(d)) add(2, 'Tăng sát thương cả đội');
      if (/Tốc Độ Đánh/.test(d) && ad) add(1.5, 'Hợp chủ lực đánh thường');
      if (/Năng Lượng/.test(d) && ap) add(1.5, 'Giúp chủ lực phép dùng chiêu sớm');
      if (/Chí Mạng/.test(d)) add(1, 'Thêm chí mạng');
      if (/Hút Máu/.test(d)) add(1, 'Thêm hút máu');
      if (tanks >= 3 && /(\d|%) ?(Giáp(?! Lưới)|Kháng Phép|Máu(?! Người))/.test(d)) add(1.5, 'Đội có nhiều hàng trước');
      if (RISKY.test(d)) s -= 6;
      return { aug: a, score: s, why: why.slice(0, 2).join('; ') };
    };
    // Bản có dấu + gộp chung một nhóm, chỉ giữ bản điểm cao nhất
    const best = new Map();
    for (const r of data.augments.filter(a => a.tier).map(score)) {
      const key = r.aug.tier + (r.aug.en || r.aug.name).replace(/\++$/, '');
      if (!best.has(key) || best.get(key).score < r.score) best.set(key, r);
    }
    const out = { 1: [], 2: [], 3: [] };
    for (const r of [...best.values()].sort((a, b) => b.score - a.score)) {
      if (r.score >= 2 && out[r.aug.tier] && out[r.aug.tier].length < 5) out[r.aug.tier].push(r);
    }
    return out;
  }

  // Chấm các đội meta theo thứ đang có: tướng, đồ (mảnh hoặc đã ghép), lõi
  function suggest(data, have) {
    const bonus = { S: 1, A: 0.5 };
    return [...(data.meta || []), ...(data.auto || [])].map(m => {
      let score = 0;
      const units = m.units.map(u => u.champion);
      const owned = m.units.filter(u => have.champions.includes(u.champion));
      for (const u of owned) score += u.carry ? 4 : u.items.length ? 3 : 2;
      // Tướng giữ đồ đầu trận được nhắc trong lời khuyên của đội
      const holders = have.champions.filter(c => !units.includes(c) && (m.early || '').includes(c.name));
      score += holders.length * 2;

      const pool = [...have.items];
      const take = item => { const i = pool.indexOf(item); return i >= 0 && Boolean(pool.splice(i, 1)); };
      // Chủ lực được ưu tiên nhận đồ trước
      const wanted = [...m.units].sort((a, b) => b.carry - a.carry)
        .flatMap(u => u.items.map(item => ({ item, unit: u.champion, weight: u.carry ? 3 : 2 })));
      const ready = [], craft = [], parts = [];
      let rest = wanted.filter(w => {
        if (!take(w.item)) return true;
        score += w.weight;
        ready.push(w);
        return false;
      });
      const component = id => data.components.find(c => c.id === id);
      rest = rest.filter(w => {
        const [a, b] = (w.item.from || []).map(component);
        const copy = [...pool];
        if (!a || !take(a)) return true;
        if (!take(b)) { pool.splice(0, pool.length, ...copy); return true; }
        score += w.weight;
        craft.push(w);
        return false;
      });
      for (const w of rest) {
        const part = (w.item.from || []).map(component).find(c => pool.includes(c));
        if (!part) continue;
        take(part);
        score += w.weight / 3;
        parts.push(Object.assign({ part }, w));
      }
      const fits = augments(data, units);
      const augs = have.augments.filter(a => fits.includes(a));
      score += augs.length * 6;
      const matched = score > 0;
      const missing = m.units.filter(u => u.carry && !have.champions.includes(u.champion)).map(u => u.champion);
      return { comp: m, score: score + (bonus[m.tier] || 0), matched, owned: owned.map(u => u.champion), holders, ready, craft, parts, augs, missing };
    }).filter(r => r.matched).sort((a, b) => b.score - a.score);
  }

  // Đội tạm theo từng cấp, dựng theo quy tắc: giá tướng tối đa của đội chính và của tướng giữ tạm
  const CAPS = { 4: [2, 2], 5: [3, 3], 6: [3, 3], 7: [4, 4], 8: [7, 4], 9: [7, 5], 10: [7, 5] };

  // Tướng mở khoá cần đủ cấp mới có
  const MIN_LEVEL = { Smeech: 9, Rakan: 8, Sona: 10 };

  // members: [{ champion, carry, items }] của đội hình cuối
  function plan(data, members) {
    const top = Math.max(8, Math.min(members.length, 10));
    const final = members.map(m => m.champion);
    const goal = new Set(final.flatMap(c => c.traits));
    const levels = [];
    for (let level = 4; level <= top; level++) {
      const [core, filler] = CAPS[level];
      const units = [];
      const free = c => !units.some(u => base(u) === base(c));
      while (units.length < level) {
        const before = activeTraits(data, units).length;
        const needTank = units.filter(isTank).length < Math.floor(level / 2);
        const score = c => {
          const m = members.find(x => x.champion === c);
          return (m ? 100 + (m.carry ? 30 : 0) + (m.items && m.items.length ? 15 : 0) : 0) +
            (activeTraits(data, [...units, c]).length - before) * 8 +
            c.traits.filter(t => goal.has(t)).length * 3 +
            (isTank(c) === needTank ? 5 : 0) + c.cost;
        };
        let best, bestScore = -1;
        for (const c of data.champions) {
          const mine = final.includes(c);
          if (!free(c) || c.cost > (mine ? core : filler) || level < (MIN_LEVEL[c.name] || 0) || (!mine && c.name.startsWith('Lux ('))) continue;
          const s = score(c);
          if (s > bestScore) { best = c; bestScore = s; }
        }
        if (!best) break;
        units.push(best);
      }
      // Chủ lực chưa lên sân thì nhờ tướng tạm cùng vai trò giữ đồ
      const spare = units.filter(c => !final.includes(c));
      const holders = [];
      for (const m of members) {
        if (!m.items || !m.items.length || units.includes(m.champion)) continue;
        const i = spare.findIndex(c => c.role === m.champion.role);
        if (i >= 0) holders.push({ holder: spare.splice(i, 1)[0], unit: m.champion });
      }
      levels.push({
        level, holders, traits: activeTraits(data, units),
        units: units.sort((a, b) => a.cost - b.cost).map(c => ({ champion: c, temp: !final.includes(c) }))
      });
    }
    return levels;
  }

  const api = { build, comps, autoMeta, rankAugments, avoid, augments, suggest, plan };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Advice = api;
})(this);
