const TABS = ['Tướng', 'Tộc hệ', 'Đội hình', 'Ghép đồ', 'Lõi', 'Kinh tế'];
const TIER = ['Khác', 'Bạc', 'Vàng', 'Kim Cương'];
let data, teams, tab = 0, picked = [], tierFilter = 0, listScroll = 0;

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
const champSub = c => [`${c.cost} vàng`, c.traits.join(', ')].filter(Boolean).join(' · ');
const champRow = c => row(c.icon, c.name, champSub(c), go('c', c.name));
const levelText = l => `(${l.units}) ${l.desc.replace(/^\(\d+\)\s*/, '')}`;
const itemRows = c => Advice.build(data, c).items.map(({ item, reason }) =>
  row(item.icon, item.name, [item.from ? recipeNames(item) : '', reason].filter(Boolean).join('. '),
    item.from ? go('i', item.id) : '')).join('');
const NOTE = '<p><small>Gợi ý tự động theo vai trò và tộc hệ, không phải số liệu thắng thua. Hãy đổi theo trận.</small></p>';
const SOURCE = '<p><small>Số liệu bản 19.1, chép ngày 4/12/2026 từ nguồn cộng đồng; có thể sai hoặc đã đổi.</small></p>';
const ITEM_NOTE = '<p><small>3 món được dùng nhiều nhất theo tft.ninja (không phải chắc chắn mạnh nhất).</small></p>';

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
      SOURCE +
      box('Đồ nên dùng', `<b>${esc(build.name)}</b><small>${esc(build.why)}</small>${itemRows(c)}${ITEM_NOTE}`) +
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
    return card(a.icon, a.name, a.tier ? 'Lõi ' + TIER[a.tier] : 'Lõi', a.desc, '', 't' + a.tier);
  },
  i(key) {
    const r = data.recipes.find(x => x.id === key);
    if (data.noItemDesc) {
      const wanted = data.champions.filter(c => (c.items || []).some(x => x.item && x.item.id === key));
      return (wanted.length ? box('Tướng hay dùng', wanted.map(champRow).join('')) : '') +
        card(r.icon, r.name, recipeNames(r), 'Công thức mượn từ Mùa 18, mô tả hiệu ứng đang chờ cập nhật.');
    }
    const users = data.champions.filter(c => Advice.build(data, c).items.some(x => x.item.id === key));
    return card(r.icon, r.name, recipeNames(r), r.desc) +
      (users.length ? box('Hợp với', users.map(champRow).join('')) : '');
  },
  d(key) {
    const d = teams.find(x => x.name === key);
    const keyUnit = (title, c) => c ? box(`${title}: ${c.name}`,
      champRow(c) + `<p>${esc(Advice.build(data, c).why)}</p>` + itemRows(c)) : '';
    return card(trait(d.name).icon, 'Đội ' + d.name, '8 tướng',
      `Lấy tộc hệ ${d.name} làm trọng tâm, bù thêm hàng trước để đỡ đòn, chủ lực để gây sát thương và các tộc hệ phụ để có thêm hiệu ứng.`) +
      box('Đội hình', d.units.map(champRow).join('')) +
      box('Tộc hệ được kích hoạt', d.traits.map(({ trait: t, count, level }) =>
        row(t.icon, `${t.name} (${count})`, level.desc ? levelText(level) : t.desc, go('t', t.name))).join('')) +
      keyUnit('Chủ lực', d.carry) + keyUnit('Đỡ đòn chính', d.tank) + NOTE;
  }
};

function render() {
  [...$('tabs').children].forEach((b, i) => b.className = i === tab ? 'on' : '');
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
    $('list').innerHTML = card('', 'Vàng lãi', 'Nhận thêm mỗi vòng',
      'Cứ giữ 10 vàng được thêm 1 vàng lãi, tối đa 5 vàng khi giữ từ 50.\nMột số lõi có thể thay đổi quy tắc này.');
    return;
  }
  if (!data) return;
  const q = plain($('search').value.trim());
  const match = (...parts) => !q || plain(parts.join(' ')).includes(q);
  let html = '';
  if (tab === 0) {
    html = data.champions.filter(c => match(c.name, ...c.traits))
      .map(c => card(c.icon, c.name, champSub(c), '', go('c', c.name))).join('');
  } else if (tab === 1) {
    html = data.traits.filter(t => match(t.name, ...t.champions))
      .map(t => card(t.icon, t.name, traitSub(t), '', go('t', t.name))).join('');
  } else if (tab === 2 && data.partial) {
    html = waiting('Gợi ý đội hình');
  } else if (tab === 2) {
    html = teams.filter(d => match(d.name, ...d.units.map(u => u.name))).map(d => card(trait(d.name).icon, 'Đội ' + d.name,
      d.units.map(u => u.name).join(', '), '', go('d', d.name))).join('');
    if (html) html = NOTE + html;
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
        .map(r => card(r.icon, r.name, recipeNames(r), '', go('i', r.id))).join('');
    if (data.noItemDesc) {
      html = '<p><small>Công thức mượn từ Mùa 18, có thể khác ở mùa này.</small></p>' + html;
      if (!picked.length) {
        html += '<h3>Trang bị khác (chưa có công thức)</h3>' +
          data.others.filter(i => match(i.name)).map(i => card(i.icon, i.name, '')).join('');
      }
    }
  } else {
    const shown = data.augments.filter(a => (!tierFilter || a.tier === tierFilter) && match(a.name, a.desc));
    const filter = data.noTiers ? '<p><small>Chưa có dữ liệu bậc Bạc, Vàng, Kim Cương.</small></p>'
      : '<div class="filter">' + ['Tất cả', ...TIER.slice(1)].map((n, i) =>
        `<button data-tier="${i}" class="${tierFilter === i ? 'on' : ''}">${n}</button>`).join('') + '</div>';
    html = filter + shown.map(a => card(a.icon, a.name, data.noTiers ? '' : 'Lõi ' + TIER[a.tier], '', go('a', a.id), 't' + a.tier)).join('');
  }
  $('list').innerHTML = html || 'Không có kết quả';
}

async function load() {
  try {
    const response = await fetch('ddragon.json', { cache: 'no-store' });
    if (!response.ok) throw new Error();
    const raw = await response.json();
    data = TFT.enrich(TFT.parseDD(raw, RECIPES), raw, SET19);
    teams = data.partial ? [] : Advice.comps(data);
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
  b.textContent = name;
  b.onclick = () => { tab = i; $('search').value = ''; render(); scrollTo(0, 0); };
  $('tabs').append(b);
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
  if (b.dataset.tier) tierFilter = Number(b.dataset.tier);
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
