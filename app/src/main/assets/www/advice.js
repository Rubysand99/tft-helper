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

  const api = { build, comps, avoid, augments };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Advice = api;
})(this);
