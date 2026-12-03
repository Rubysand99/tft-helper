const TABS = ['Tướng', 'Tộc hệ', 'Ghép đồ', 'Lõi', 'Kinh tế'];
let data, tab = 0, picked = [];

const $ = id => document.getElementById(id);
const plain = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const card = (icon, name, sub, body) =>
  `<div class="card"><div class="head">${icon ? `<img src="${esc(icon)}" alt="" loading="lazy">` : ''}
  <div><b>${esc(name)}</b><small>${esc(sub)}</small></div></div>${body ? `<p>${esc(body)}</p>` : ''}</div>`;

function render() {
  [...$('tabs').children].forEach((b, i) => b.className = i === tab ? 'on' : '');
  $('search').hidden = tab === 4;
  if (tab === 4) {
    $('list').innerHTML = card('', 'Vàng lãi', 'Nhận thêm mỗi vòng',
      'Cứ giữ 10 vàng được thêm 1 vàng lãi, tối đa 5 vàng khi giữ từ 50.\nMột số lõi có thể thay đổi quy tắc này.');
    return;
  }
  if (!data) return;
  const q = plain($('search').value.trim());
  const match = (...parts) => !q || plain(parts.join(' ')).includes(q);
  let html = '';
  if (tab === 0) {
    html = data.champions.filter(c => match(c.name, ...c.traits)).map(c => {
      const s = c.stats;
      const stats = [['Máu', s.hp], ['Công', s.damage], ['Giáp', s.armor], ['Kháng phép', s.magicResist], ['Tầm', s.range]]
        .filter(x => x[1] != null).map(x => x[0] + ' ' + Math.round(x[1])).join(' · ');
      return card(c.icon, c.name, `${c.cost} vàng · ${c.traits.join(', ')}`, `${stats}\n${c.skill}: ${c.desc}`);
    }).join('');
    if (html) html = '<p><small>X là số mà nguồn dữ liệu không cung cấp, xem trong game.</small></p>' + html;
  } else if (tab === 1) {
    html = data.traits.filter(t => match(t.name, ...t.champions)).map(t => card(t.icon, t.name,
      'Mốc ' + t.levels.map(l => l.units).join(' / '),
      [t.desc, ...t.levels.filter(l => l.desc).map(l => `(${l.units}) ${l.desc.replace(/^\(\d+\)\s*/, '')}`),
        'Tướng: ' + t.champions.join(', ')].filter(Boolean).join('\n'))).join('');
  } else if (tab === 2) {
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
        .map(r => card(r.icon, r.name, r.from.map(f => names[f]).join(' + '), r.desc)).join('');
  } else {
    html = data.augments.filter(a => match(a.name, a.desc)).map(a => card(a.icon, a.name, '', a.desc)).join('');
  }
  $('list').innerHTML = html || 'Không có kết quả';
}

async function load() {
  try {
    const response = await fetch('tft.json', { cache: 'no-store' });
    if (!response.ok) throw new Error();
    data = TFT.parse(await response.json());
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
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.id) picked = picked.length < 2 ? [...picked, b.dataset.id] : [b.dataset.id];
  else picked = [];
  render();
};
$('update').onclick = () => {
  if (!window.Android) return;
  $('update').disabled = true;
  $('update').textContent = 'Đang tải…';
  Android.update();
};
render();
load();
