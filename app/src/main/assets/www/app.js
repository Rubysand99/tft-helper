const TABS = ['Tướng', 'Tộc hệ', 'Đội hình', 'Ghép đồ', 'Lõi', 'Kinh tế', 'Gợi ý'];
const SUGGEST = 6;
const TIER = ['Khác', 'Bạc', 'Vàng', 'Kim Cương'];
let data, teams, tab = 0, picked = [], tierFilter = 0, rankFilter = '', itemGroup = 0, listScroll = 0;

const $ = id => document.getElementById(id);
const plain = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const go = (type, key) => `data-go="${type}/${esc(encodeURIComponent(key))}"`;
const img = icon => icon ? `<img src="${esc(icon)}" alt="" loading="lazy">` : '';
const card = (icon, name, sub, body, link = '', cls = '') =>
  `<div class="card ${cls}" ${link}><div class="head">${img(icon)}
  <div><b>${esc(name)}</b><small>${esc(sub)}</small></div></div>${body ? `<p>${esc(body)}</p>` : ''}</div>`;
const row = (icon, name, sub, link) =>
  `<div class="row" ${link}>${img(icon)}<div><b>${esc(name)}</b><small>${esc(sub)}</small></div></div>`;
const box = (title, inner) => `<h3>${esc(title)}</h3><div class="card">${inner}</div>`;

const champion = name => data.champions.find(c => c.name === name);
const trait = name => data.traits.find(t => t.name === name);
const WAIT = 'Đang chờ nguồn dữ liệu cập nhật cho mùa mới.';
const waiting = title => card('', title, WAIT);
const traitSub = t => t.levels.length ? `Mốc ${t.levels.map(l => l.units).join(' / ')} · ${t.champions.length} tướng` : t.champions.join(', ');
const recipeNames = r => r.from.map(id => (data.components.find(c => c.id === id) || {}).name).join(' + ');
const rankText = x => x.rank ? `Hạng ${x.rank}` : '';
const champSub = c => [rankText(c), `${c.cost} vàng`, c.traits.join(', ')].filter(Boolean).join(' · ');
const champRow = c => row(c.icon, c.name, champSub(c), go('c', c.name));
const levelText = l => `(${l.units}) ${l.desc.replace(/^\(\d+\)\s*/, '')}`;
const itemRows = c => Advice.build(data, c).items.map(({ item, reason }) =>
  row(item.icon, item.name, [item.from ? recipeNames(item) : '', reason].filter(Boolean).join('. '),
    item.from ? go('i', item.id) : '')).join('');
const NOTE = '<p><small>Gợi ý tự động theo vai trò và tộc hệ, không phải số liệu thắng thua. Hãy đổi theo trận.</small></p>';
const SOURCE = '<p><small>Số liệu bản 19.1, chép ngày 4/12/2026 từ nguồn cộng đồng; có thể sai hoặc đã đổi.</small></p>';
const ITEM_NOTE = '<p><small>3 món được dùng nhiều nhất theo tft.ninja (không phải chắc chắn mạnh nhất).</small></p>';
const META_NOTE = '<p><small>Đội hình bản 19.1, chép ngày 4/12/2026 từ trang xếp hạng cộng đồng; meta đổi rất nhanh.</small></p>';

const RANK_NOTE = '<p><small>Hạng lấy từ trang thống kê cộng đồng ngày 5/12/2026, S mạnh nhất, C yếu nhất. Tướng khó mở thường được xếp cao vì chỉ ra ở đội đã mạnh.</small></p>';
const SPECIAL_NOTE = '<p><small>Chỉ ghi hiệu ứng, chưa gồm chỉ số cộng thêm. Chép ngày 5/12/2026 từ nguồn cộng đồng.</small></p>';

const table = (head, rows) => `<table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` +
  rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') + '</table>';
function economy() {
  const e = ECONOMY19;
  return box('Tỉ lệ ra tướng (%) theo cấp', table(['Cấp', '1 vàng', '2', '3', '4', '5'], e.odds.map(r => r.map(v => v || '–'))) +
      '<small>Cấp 11 chỉ có qua cơ chế đặc biệt. Tướng 7 vàng không nằm trong tỉ lệ, xem mục mở khóa.</small>') +
    box('Kinh nghiệm lên cấp', table(['Từ cấp', 'Cần'], e.xp.map(([l, x]) => [`${l} → ${l + 1}`, `${x} KN`])) +
      '<small>Mua 4 KN giá 4 vàng. Đổi cửa hàng giá 2 vàng.</small>') +
    box('Vàng lãi', '<p>Cứ giữ 10 vàng được thêm 1 vàng lãi, tối đa 5 vàng khi giữ từ 50.</p>') +
    box('Vàng chuỗi thắng hoặc thua', table(['Chuỗi', 'Vàng mỗi vòng'], e.streak) +
      '<small>Theo quy tắc các bản trước, Riot chưa nói Mùa 19 có đổi.</small>') +
    box('Số tướng trong kho', table(['Giá', 'Bản sao mỗi tướng', 'Số tướng'], e.pool)) +
    box('Mở khóa tướng 7 vàng', e.unlock.map(([n, c]) => `<p><b>${esc(n)}</b>: ${esc(c)}</p>`).join('') +
      '<small>Mở xong, tướng hiện ở ô ngoài cùng bên phải từ lần đổi cửa hàng sau.</small>') + SOURCE;
}

function avoidBox(c) {
  const bad = Advice.avoid(data, c);
  return bad ? box('Đồ nên tránh', `<small>${esc(bad.why)} Quy tắc chung, không phải số liệu.</small>` +
    bad.items.map(i => row(i.icon, i.name, '', go('i', i.id))).join('')) : '';
}

// Lõi hợp đội: lõi của tộc hệ chính, cộng lời khuyên theo lối chơi
function augmentBox(m) {
  const units = m.units.map(u => u.champion);
  const tip = /xoay lại|cầm cự/.test(m.name) ? 'Đội xoay lại: ưu tiên lõi cho lượt đổi cửa hàng hoặc vàng.'
    : /lên/.test(m.name) ? 'Đội lên cấp nhanh: ưu tiên lõi vàng hoặc kinh nghiệm.'
    : 'Giữa trận: ưu tiên lõi giúp đội mạnh ngay.';
  return box('Lõi hợp đội', `<p>${esc(tip)}</p>` + Advice.augments(data, units)
    .map(a => row(a.icon, a.name, a.tier ? 'Lõi ' + TIER[a.tier] : '', go('a', a.id))).join('') +
    '<small>Chọn theo tộc hệ và lối chơi, không dựa trên tỉ lệ thắng.</small>');
}

// Phương án đội hình ở từng cấp
let planLevel = 6;
function planBox(members) {
  const levels = Advice.plan(data, members);
  const p = levels.find(l => l.level === planLevel) || levels[levels.length - 1];
  return box('Phương án theo cấp', '<div class="filter">' + levels.map(l =>
      `<button data-level="${l.level}" class="${l === p ? 'on' : ''}">${l.level}</button>`).join('') + '</div>' +
    p.units.map(({ champion: c, temp }) =>
      row(c.icon, c.name, `${c.cost} vàng · ${temp ? 'giữ tạm, thay sau' : 'thuộc đội cuối'}`, go('c', c.name))).join('') +
    (p.holders.length ? `<p>${esc('Giữ đồ tạm: ' + p.holders.map(h => `${h.holder.name} (cho ${h.unit.name})`).join('; '))}</p>` : '') +
    (p.traits.length ? `<p>${esc('Tộc hệ bật: ' + p.traits.map(t => `${t.trait.name} (${t.count})`).join(', '))}</p>` : '') +
    '<small>Dựng tự động theo giá tướng và tộc hệ, không phải số liệu thắng thua.</small>');
}

// Xếp hạng lõi nên lấy theo bậc cho một đội
function rankBox(m) {
  const out = Advice.rankAugments(data, m);
  const rows = [1, 2, 3].map(t => `<b>Lõi ${TIER[t]}</b>` + (out[t].length ?
    out[t].map(r => row(r.aug.icon, `${out[t].indexOf(r) + 1}. ${r.aug.name}`, r.why, go('a', r.aug.id))).join('') :
    '<small>Chưa có lõi nào thật hợp.</small>')).join('<p></p>');
  return box('Lõi nên lấy theo bậc', rows +
    '<small>Xếp theo quy tắc từ mô tả lõi, lối chơi và đồ của chủ lực, không phải tỉ lệ thắng. Thứ tự là mức hợp đội, chưa tính lõi khác bạn đang có.</small>');
}

const DETAILS = {
  c(key) {
    const c = champion(key);
    if (data.partial) {
      return card(c.icon, c.name, champSub(c)) + waiting('Chỉ số, kỹ năng, đồ nên dùng') +
        (c.traits.length ? box('Tộc hệ riêng', c.traits.map(n => row(trait(n).icon, n, '', go('t', n))).join('')) : '');
    }
    const s = c.stats, build = Advice.build(data, c);
    const stats = [['Máu', s.hp], ['Công', s.damage], ['Giáp', s.armor], ['Kháng phép', s.magicResist],
      ['Tốc đánh', s.attackSpeed], ['Tầm', s.range],
      ['Năng lượng', c.mana && c.mana.map(m => m == null ? '?' : m).join('/')]]
      .filter(x => x[1] != null).map(x => x.join(' ')).join(' · ');
    return card(c.icon, c.name, champSub(c), `${stats}\n\n${c.skill}: ${c.desc}`) +
      SOURCE + (c.rank ? RANK_NOTE : '') +
      box('Đồ nên dùng', `<b>${esc(build.name)}</b><small>${esc(build.why)}</small>${itemRows(c)}${ITEM_NOTE}`) +
      avoidBox(c) +
      box('Tộc hệ', c.traits.map(n => trait(n)).filter(Boolean)
        .map(t => row(t.icon, t.name, 'Mốc ' + t.levels.map(l => l.units).join(' / '), go('t', t.name))).join(''));
  },
  t(key) {
    const t = trait(key);
    if (data.partial) {
      return card(t.icon, t.name, '') + waiting('Mô tả và các mốc') +
        (t.champions.length ? box('Tướng sở hữu', t.champions.map(champion).map(champRow).join('')) : '');
    }
    return card(t.icon, t.name, 'Mốc ' + t.levels.map(l => l.units).join(' / '),
      [t.desc, ...t.levels.filter(l => l.desc).map(levelText)].filter(Boolean).join('\n') || WAIT) +
      SOURCE +
      box('Tướng thuộc tộc hệ', t.champions.map(champion).map(champRow).join(''));
  },
  a(key) {
    const a = data.augments.find(x => x.id === key);
    return card(a.icon, a.name, a.tier ? 'Lõi ' + TIER[a.tier] : 'Lõi', a.desc, '', 't' + a.tier) +
      (a.tier ? SOURCE : '');
  },
  i(key) {
    const special = data.special.flatMap(g => g.items).find(x => x.id === key);
    if (special) {
      return card(special.icon, special.name, 'Trang bị ' + special.group, special.desc) + SPECIAL_NOTE;
    }
    const r = data.recipes.find(x => x.id === key);
    const wanted = data.champions.filter(c => Advice.build(data, c).items.some(x => x.item.id === key));
    return card(r.icon, r.name, [rankText(r), recipeNames(r)].filter(Boolean).join(' · '), r.desc || 'Công thức mượn từ Mùa 18, mô tả hiệu ứng đang chờ cập nhật.') +
      (r.rank ? RANK_NOTE : '') + (data.noItemDesc ? '' : SOURCE) +
      (wanted.length ? box('Tướng hay dùng', wanted.map(champRow).join('')) : '');
  },
  m(key) {
    const m = data.meta.find(x => x.name === key);
    const unit = u => champRow(u.champion) + (u.items.length ? `<small>Đồ: ${esc(u.items.map(i => i.name).join(', '))}</small>` : '');
    const counts = data.traits.map(t => ({ t, n: m.units.filter(u => u.champion.traits.includes(t.name)).length }))
      .filter(x => x.n > 1).sort((x, y) => y.n - x.n);
    return card(m.units[0].champion.icon, m.name, `Hạng ${m.tier}`, m.play) + META_NOTE +
      box('Lên cấp', `<p>${esc(m.level)}</p>`) + box('Đầu trận', `<p>${esc(m.early)}</p>`) + planBox(m.units) +
      box('Chủ lực và tướng cầm đồ', m.units.filter(u => u.items.length).map(u =>
        champRow(u.champion) + (u.carry ? '<small>Chủ lực</small>' : '') +
        u.items.map(i => row(i.icon, i.name, i.from ? recipeNames(i) : '', i.from ? go('i', i.id) : '')).join('')).join('')) +
      augmentBox(m) + rankBox(m) +
      box('Cả đội', m.units.map(u => champRow(u.champion)).join('')) +
      box('Tộc hệ (chưa tính Ấn)', counts.map(({ t, n }) => row(t.icon, `${t.name} (${n})`, '', go('t', t.name))).join('')) +
      box('Điểm mạnh', `<p>${esc(m.good)}</p>`) + box('Điểm yếu', `<p>${esc(m.bad)}</p>`);
  },
  d(key) {
    const d = teams.find(x => x.name === key);
    const keyUnit = (title, c) => c ? box(`${title}: ${c.name}`,
      champRow(c) + `<p>${esc(Advice.build(data, c).why)}</p>` + itemRows(c)) : '';
    return card(trait(d.name).icon, 'Đội ' + d.name, 'Tự tạo · 8 tướng',
      `Lấy tộc hệ ${d.name} làm trọng tâm, bù thêm hàng trước để đỡ đòn, chủ lực để gây sát thương và các tộc hệ phụ để có thêm hiệu ứng.`) +
      box('Đội hình', d.units.map(champRow).join('')) +
      planBox(d.units.map(c => ({ champion: c, carry: c === d.carry }))) +
      box('Tộc hệ được kích hoạt', d.traits.map(({ trait: t, count, level }) =>
        row(t.icon, `${t.name} (${count})`, level.desc ? levelText(level) : t.desc, go('t', t.name))).join('')) +
      rankBox(Advice.autoMeta(data, [d])[0]) +
      keyUnit('Chủ lực', d.carry) + keyUnit('Đỡ đòn chính', d.tank) + NOTE;
  }
};

function itemChips() {
  if (!data.special.length) return '';
  return '<div class="filter">' + ['Đồ ghép', ...data.special.map(g => g.group)].map((n, i) =>
    `<button data-group="${i}" class="${itemGroup === i ? 'on' : ''}">${n}</button>`).join('') + '</div>';
}

// Những thứ đang có trong trận, lưu theo mã để mở lại app vẫn còn
let mine = { champions: [], items: [], augments: [] }, mineView = 0;
try { Object.assign(mine, JSON.parse(localStorage.getItem('mine'))); } catch (e) { /* chưa lưu gì */ }
const saveMine = () => { try { localStorage.setItem('mine', JSON.stringify(mine)); } catch (e) { /* bỏ qua */ } };

// Số lần đã chọn, giữ qua các trận để đưa thứ hay chọn lên đầu
let used = { champions: {}, items: {} };
try { Object.assign(used, JSON.parse(localStorage.getItem('used'))); } catch (e) { /* chưa lưu gì */ }
const saveUsed = () => { try { localStorage.setItem('used', JSON.stringify(used)); } catch (e) { /* bỏ qua */ } };

// Xếp theo số lần bạn chọn, bằng nhau thì theo số lần xuất hiện trong đội meta
function favorites(kind, list) {
  const meta = x => data.meta.flatMap(m => m.units).reduce((n, u) =>
    n + (kind === 'champions' ? Number(u.champion === x) : u.items.filter(i => i === x).length), 0);
  return list.map(x => ({ x, mine: used[kind][x.id] || 0, meta: meta(x) }))
    .filter(r => r.mine || r.meta)
    .sort((a, b) => b.mine - a.mine || b.meta - a.meta)
    .slice(0, 8).map(r => r.x);
}
const favoriteTiles = (kind, list) => `<h3>Hay chọn</h3>` + tiles(kind, favorites(kind, list));

const pools = () => ({
  champions: data.champions,
  items: [...data.components, ...data.recipes],
  augments: data.augments
});
function having() {
  const all = pools();
  return Object.fromEntries(Object.entries(mine).map(([kind, ids]) =>
    [kind, ids.map(id => all[kind].find(x => x.id === id)).filter(Boolean)]));
}
const tile = (kind, x) =>
  `<button data-add="${kind}" data-key="${esc(x.id)}" class="${kind !== 'items' && mine[kind].includes(x.id) ? 'on' : ''}">
  ${img(x.icon)}<span>${esc(x.name)}</span></button>`;
const tiles = (kind, list) => `<div class="tiles">${list.map(x => tile(kind, x)).join('')}</div>`;

function resultCard(r, i) {
  const names = list => list.map(x => x.name).join(', ');
  const lines = [
    r.owned.length && `Tướng đã có: ${names(r.owned)}`,
    r.holders.length && `Giữ đồ tạm được: ${names(r.holders)}`,
    r.ready.length && `Đồ đã có: ${r.ready.map(w => `${w.item.name} → ${w.unit.name}`).join('; ')}`,
    r.craft.length && `Ghép được ngay: ${r.craft.map(w => `${w.item.name} → ${w.unit.name}`).join('; ')}`,
    r.parts.length && `Mảnh để dành: ${r.parts.map(w => `${w.part.name} (cho ${w.item.name})`).join('; ')}`,
    r.augs.length && `Lõi hợp: ${names(r.augs)}`,
    (() => {
      const top = Advice.rankAugments(data, r.comp);
      const parts = [1, 2, 3].filter(t => top[t].length).map(t => `${TIER[t]}: ${top[t].slice(0, 2).map(x => x.aug.name).join(', ')}`);
      return parts.length && `Lõi nên lấy: ${parts.join(' · ')}`;
    })(),
    r.missing.length && `Cần tìm chủ lực: ${names(r.missing)}`
  ].filter(Boolean);
  return card(r.comp.units[0].champion.icon, `${i + 1}. ${r.comp.name}`, r.comp.auto ? 'Tự tạo, chưa kiểm chứng · chạm để xem' : `Hạng ${r.comp.tier} · chạm để xem cách chơi`,
    lines.join('\n'), r.comp.auto ? go('d', r.comp.key) : go('m', r.comp.name));
}

function suggestView() {
  const have = having(), results = Advice.suggest(data, have).slice(0, 5);
  const chips = Object.entries(have).flatMap(([kind, list]) => list.map((x, i) =>
    `<button data-drop="${kind}" data-at="${i}">${img(x.icon)}${esc(x.name)} ✕</button>`)).join('');
  const views = ['Tướng', 'Đồ', 'Lõi', 'Kết quả'];
  let html = '<div class="chips">' + (chips || '<small>Chưa chọn gì. Chạm vào tướng, đồ, lõi bạn đang có.</small>') + '</div>' +
    (chips ? `<p><small>${results.length ? 'Đang hợp nhất: ' + esc(results[0].comp.name) : 'Chưa đội meta nào dùng những thứ này.'}</small></p>
      <button data-reset>Trận mới (xoá hết)</button>` : '') +
    '<div class="filter">' + views.map((n, i) => `<button data-view="${i}" class="${mineView === i ? 'on' : ''}">${n}</button>`).join('') + '</div>';
  const q = plain($('search').value.trim());
  const match = x => !q || plain(x.name).includes(q);
  if (mineView === 0) {
    const list = data.champions.filter(c => q ? match(c) : c.cost <= 3);
    html += (q ? '' : favoriteTiles('champions', data.champions)) +
      '<small>Bên dưới là tướng 1–3 vàng; gõ tên để tìm tướng khác.</small>' +
      (q ? tiles('champions', list) : [1, 2, 3].map(n => `<h3>${n} vàng</h3>` + tiles('champions', list.filter(c => c.cost === n))).join(''));
  } else if (mineView === 1) {
    html += '<h3>Mảnh đồ</h3>' + tiles('items', data.components.filter(match)) +
      (q ? '' : favoriteTiles('items', data.recipes)) +
      '<h3>Đồ đã ghép</h3>' + tiles('items', data.recipes.filter(match));
  } else if (mineView === 2) {
    const list = data.augments.filter(match);
    html += q ? tiles('augments', list.slice(0, 60)) : '<p>Gõ tên lõi vào ô tìm kiếm ở trên (không dấu cũng được).</p>';
    html += '<p><small>Chỉ lõi gắn với tộc hệ (Vòng Tròn, Vương Miện, Nhạc Hội) mới làm đổi kết quả.</small></p>';
  } else {
    html += results.length ? results.map(resultCard).join('') : '<p>Chọn thêm tướng hoặc đồ để có gợi ý.</p>';
    html += '<p><small>Xếp theo số thứ khớp với đội meta và đội tự tạo, không phải tỉ lệ thắng. Đầu trận cứ giữ linh hoạt 2–3 hướng.</small></p>';
  }
  return html;
}

function render() {
  [...$('tabs').children].forEach(b => b.className = Number(b.dataset.i) === tab ? 'on' : '');
  const [type, encoded] = location.hash.slice(1).split('/');
  const detail = Boolean(data && DETAILS[type] && encoded);
  $('search').hidden = detail || tab === 5;
  $('tabs').hidden = detail;
  if (detail) {
    try {
      $('list').innerHTML = '<button class="back" data-back>‹ Quay lại</button>' + DETAILS[type](decodeURIComponent(encoded));
    } catch (e) {
      $('list').innerHTML = '<button class="back" data-back>‹ Quay lại</button><p>Không tìm thấy mục này.</p>';
    }
    return;
  }
  if (tab === 5) {
    $('list').innerHTML = economy();
    return;
  }
  if (!data) return;
  if (tab === SUGGEST) {
    $('list').innerHTML = data.partial ? waiting('Gợi ý đội hình') : suggestView();
    return;
  }
  const q = plain($('search').value.trim());
  const match = (...parts) => !q || plain(parts.join(' ')).includes(q);
  let html = '';
  if (tab === 0) {
    const shown = data.champions.filter(c => (!rankFilter || c.rank === rankFilter) && match(c.name, ...c.traits))
      .map(c => card(c.icon, c.name, champSub(c), '', go('c', c.name))).join('');
    html = '<div class="filter">' + ['', 'S', 'A', 'B', 'C'].map(r =>
      `<button data-rank="${r}" class="${rankFilter === r ? 'on' : ''}">${r ? 'Hạng ' + r : 'Tất cả'}</button>`).join('') +
      '</div>' + (rankFilter ? RANK_NOTE : '') + (shown || 'Không có kết quả');
  } else if (tab === 1) {
    html = data.traits.filter(t => match(t.name, ...t.champions))
      .map(t => card(t.icon, t.name, traitSub(t), '', go('t', t.name))).join('');
  } else if (tab === 2 && data.partial) {
    html = waiting('Gợi ý đội hình');
  } else if (tab === 2) {
    html = teams.filter(d => match(d.name, ...d.units.map(u => u.name))).map(d => card(trait(d.name).icon, 'Đội ' + d.name,
      'Tự tạo · ' + d.units.map(u => u.name).join(', '), '', go('d', d.name))).join('');
    if (html) html = '<h3>Tự tạo theo tộc hệ (chưa kiểm chứng)</h3>' + NOTE + html;
    const meta = data.meta.filter(m => match(m.name, ...m.units.map(u => u.champion.name)));
    if (meta.length) {
      html = '<h3>Đội hình meta</h3>' + META_NOTE + meta.map(m => card(m.units[0].champion.icon, `${m.tier} · ${m.name}`,
        m.units.map(u => u.champion.name).join(', '), '', go('m', m.name))).join('') + html;
    }
  } else if (tab === 3 && itemGroup && data.special[itemGroup - 1]) {
    html = itemChips() + SPECIAL_NOTE + data.special[itemGroup - 1].items.filter(i => match(i.name, i.desc))
      .map(i => card(i.icon, i.name, '', i.desc, go('i', i.id))).join('');
  } else if (tab === 3) {
    const names = Object.fromEntries(data.components.map(c => [c.id, c.name]));
    const fits = r => {
      const rest = [...r.from];
      return picked.every(p => rest.includes(p) && rest.splice(rest.indexOf(p), 1));
    };
    html = '<small>Chạm 1 hoặc 2 mảnh đồ (chạm 2 lần nếu ghép hai mảnh giống nhau)</small><div class="pick">' +
      data.components.map(c => `<button data-id="${esc(c.id)}" class="${picked.includes(c.id) ? 'on' : ''}">
      <img src="${esc(c.icon)}" alt="${esc(c.name)}"></button>`).join('') + '</div>' +
      (picked.length ? `<button data-clear>Bỏ chọn: ${esc(picked.map(p => names[p]).join(' + '))}</button><p></p>` : '') +
      data.recipes.filter(r => fits(r) && match(r.name, ...r.from.map(f => names[f])))
        .map(r => card(r.icon, r.name, [rankText(r), recipeNames(r)].filter(Boolean).join(' · '), '', go('i', r.id))).join('');
    html = itemChips() + html;
    if (data.noItemDesc) html = '<p><small>Công thức mượn từ Mùa 18, có thể khác ở mùa này.</small></p>' + html;
    if (data.others && !picked.length) {
      html += '<h3>Trang bị khác (chưa có mô tả)</h3>' +
        data.others.filter(i => match(i.name)).map(i => card(i.icon, i.name, '')).join('');
    }
  } else {
    const shown = data.augments.filter(a => (!tierFilter || a.tier === tierFilter) && match(a.name, a.desc));
    const filter = data.noTiers ? '<p><small>Chưa có dữ liệu bậc Bạc, Vàng, Kim Cương.</small></p>'
      : '<div class="filter">' + ['Tất cả', ...TIER.slice(1)].map((n, i) =>
        `<button data-tier="${i}" class="${tierFilter === i ? 'on' : ''}">${n}</button>`).join('') + '</div>';
    html = filter + shown.map(a => card(a.icon, a.name, data.noTiers ? '' : a.tier ? 'Lõi ' + TIER[a.tier] : 'Chưa rõ bậc', '', go('a', a.id), 't' + a.tier)).join('');
  }
  $('list').innerHTML = html || 'Không có kết quả';
}

async function load() {
  try {
    const response = await fetch('ddragon.json', { cache: 'no-store' });
    if (!response.ok) throw new Error();
    const raw = await response.json();
    data = TFT.enrich(TFT.parseDD(raw, RECIPES), raw, SET19, ITEMS19, AUGMENTS19, COMPS19, SPECIAL19);
    TFT.rank(data, RANK19);
    data.meta = data.meta || [];
    data.special = data.special || [];
    teams = data.partial ? [] : Advice.comps(data);
    data.auto = Advice.autoMeta(data, teams);
    $('title').textContent = 'TFT Mùa ' + data.set;
    render();
  } catch (e) {
    $('list').textContent = 'Chưa đọc được dữ liệu. Bật mạng rồi bấm "Cập nhật dữ liệu".';
  }
}

function onUpdated(ok) {
  $('update').disabled = false;
  $('update').textContent = ok ? 'Đã cập nhật' : 'Lỗi, thử lại';
  if (ok) load();
}

TABS.forEach((name, i) => {
  const b = document.createElement('button');
  b.dataset.i = i;
  b.textContent = name;
  b.onclick = () => { tab = i; $('search').value = ''; render(); scrollTo(0, 0); };
  if (i === SUGGEST) $('tabs').prepend(b);
  else $('tabs').append(b);
});
$('search').oninput = render;
$('list').onclick = e => {
  const link = e.target.closest('[data-go]');
  if (link) {
    if (!location.hash) listScroll = scrollY;
    location.hash = link.dataset.go;
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  if ('back' in b.dataset) return history.back();
  const d = b.dataset;
  if (d.add || d.drop || 'reset' in d || d.view) {
    if (d.add) {
      const list = mine[d.add], at = list.indexOf(d.key);
      // Đồ có thể có nhiều món giống nhau; tướng và lõi thì chạm lần nữa để bỏ
      if (d.add !== 'items' && at >= 0) list.splice(at, 1);
      else list.push(d.key);
      if (used[d.add] && (d.add === 'items' || at < 0)) {
        used[d.add][d.key] = (used[d.add][d.key] || 0) + 1;
        saveUsed();
      }
      $('search').value = '';
    } else if (d.drop) {
      mine[d.drop].splice(mine[d.drop].indexOf(having()[d.drop][Number(d.at)].id), 1);
    } else if (d.view) {
      mineView = Number(d.view);
      $('search').value = '';
    } else {
      mine = { champions: [], items: [], augments: [] };
      mineView = 0;
    }
    saveMine();
    return render();
  }
  if (b.dataset.level) planLevel = Number(b.dataset.level);
  else if (b.dataset.tier) tierFilter = Number(b.dataset.tier);
  else if ('rank' in b.dataset) rankFilter = b.dataset.rank;
  else if (b.dataset.group) itemGroup = Number(b.dataset.group);
  else if (b.dataset.id) picked = picked.length < 2 ? [...picked, b.dataset.id] : [b.dataset.id];
  else picked = [];
  render();
};
onhashchange = () => { render(); scrollTo(0, location.hash ? 0 : listScroll); };
$('update').onclick = () => {
  if (!window.Android) return;
  $('update').disabled = true;
  $('update').textContent = 'Đang tải…';
  Android.update();
};
render();
load();
