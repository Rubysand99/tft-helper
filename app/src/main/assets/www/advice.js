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

  function build(data, champion) {
    const role = ROLES[champion.role];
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
      const members = data.champions.filter(c => main.champions.includes(c.name));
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
          if (units.some(u => base(u) === base(c)) || c.name.startsWith('Lux (')) continue;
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

  const api = { build, comps };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Advice = api;
})(this);
