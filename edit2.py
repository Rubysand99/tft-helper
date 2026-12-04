def sub(f,a,b):
    s=open(f).read(); assert a in s,(f,a); open(f,'w').write(s.replace(a,b,1))
W='app/src/main/assets/www/'
f=W+'app.js'
sub(f,"""    if (data.partial) {
      return card(r.icon, r.name, recipeNames(r), 'Công thức""","""    if (data.noItemDesc) {
      const wanted = data.champions.filter(c => (c.items || []).some(x => x.item && x.item.id === key));
      return (wanted.length ? box('Tướng hay dùng', wanted.map(champRow).join('')) : '') +
        card(r.icon, r.name, recipeNames(r), 'Công thức""")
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
