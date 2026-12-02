/* Öğrenci gelişim sayfası: hem masaüstü programda hem veli portalında kullanılır.
   renderStudent(el, d, {actions: html, onReady(el), karneBtn: bool}) */
function renderStudent(el, d, o) {
  o = o || {};
  const esc = C.esc, fmt = C.fmt;
  const PALc = () => ({ blue: C.css("--blue"), pink: C.css("--pink"), grey: C.css("--grey"), green: C.css("--green") });
  const sign = v => v > 0 ? "+" + fmt(v) : fmt(v);
  const cls = v => v > 0 ? "up" : v < 0 ? "down" : "mute";
  const initials = s => (s || "?").split(" ").filter(Boolean).slice(0, 2).map(x => x[0]).join("");
  const shortDate = x => { const [y, m, dd] = (x || "").split("-"); return dd ? `${+dd}.${+m}.${y}` : x; };
  const oo = d.ogrenci, h = d.gecmis, pal = PALc();
  const last = h[h.length - 1], first = h[0];
  const kv = d.konu && d.konu.var;
  el.innerHTML = `<div class="who"><div class="avatar">${esc(initials(oo.ad + " " + oo.soyad))}</div><div style="flex:1"><h1>${esc(oo.ad)} ${esc(oo.soyad)}</h1><span class="mute">Sınıf ${esc(oo.sinif)}${oo.no ? " · No " + esc(oo.no) : ""}${oo.aktif === false ? " · pasif" : ""}</span></div>
    <div class="row">${o.actions || ""}</div></div>
  ${!last ? `<div class="card empty"><h3>Henüz sınav sonucu yok</h3><p>Bir sınava girip formu okutulduğunda gelişim grafikleri burada görünür.</p></div>` : `
  <div class="card hero" style="margin-bottom:16px"><div class="top">
    <div><div class="from">Nereden nereye</div><div class="big">${fmt(first.net)} <span class="mute" style="font-size:28px">→</span> ${fmt(last.net)}</div></div>
    <div><div class="from">Değişim</div><div class="big ${cls(last.net - first.net)}" style="font-size:30px">${h.length > 1 ? sign(last.net - first.net) : "-"}</div></div>
    <div><div class="from">Genel sıra</div><div class="big" style="font-size:30px">${last.genel_sira}<span class="mute" style="font-size:16px"> / ${last.genel_n}</span></div></div>
    <div><div class="from">${esc(last.sinav_ad)}</div><div class="big" style="font-size:30px">${fmt(last.puan)}<span class="mute" style="font-size:16px"> puan</span></div></div></div>
    <div id="sv-hero"></div></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card pad"><h3>Bölümlere göre net</h3><div id="sv-bol"></div></div><div class="card pad"><h3>Sıra değişimi</h3><p class="mute" style="margin:0 0 4px">Yukarısı daha iyi sıra</p><div id="sv-sira"></div></div></div>
  ${kv ? `<div class="card pad" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><div><h3>Konu analizi</h3><p class="mute" style="margin:2px 0 0">Çubuk öğrencinin başarısı, çizgi okul ortalaması. En zayıf konu en üstte.</p></div>
    <div class="seg" id="sv-seg"><button data-m="son" class="on">Son sınav</button><button data-m="tum">Tüm sınavlar</button></div></div><div id="sv-konu" style="margin-top:12px"></div></div>` : ""}
  <div class="grid g2" style="margin-bottom:16px;align-items:start"><div class="card pad"><h3>Doğru, yanlış, boş</h3><div id="sv-dyb"></div></div><div class="card pad"><h3>Değerlendirme</h3>${d.degerlendirme.map(i => `<div class="ins ${i.tip}"><span class="dot"></span><div><b>${esc(i.baslik)}</b><span>${esc(i.metin)}</span></div></div>`).join("")}</div></div>
  <div class="grid g-21" style="margin-bottom:16px"><div class="card"><div class="pad" style="padding-bottom:8px"><h3>Sınav geçmişi</h3></div><div class="tw"><table><thead><tr><th>Sınav</th><th>Tarih</th><th class="num">Net</th><th class="num">D/Y/B</th><th class="num">Okul ort.</th><th class="num">Fark</th><th class="num">Genel</th><th class="num">Düzey</th><th class="num">Sınıf</th>${o.karneBtn ? "<th></th>" : ""}</tr></thead><tbody>${h.slice().reverse().map((x, i, a) => { const prev = a[i + 1]; const f = prev ? x.net - prev.net : null; return `<tr><td style="white-space:nowrap">${o.examLink ? `<a href="#/sinav/${x.exam_id}">${esc(x.sinav_ad)}</a>` : esc(x.sinav_ad)}</td><td>${shortDate(x.tarih)}</td><td class="num"><b>${fmt(x.net)}</b></td><td class="num mute">${x.d}/${x.y}/${x.b}</td><td class="num">${x.okul_ort ? fmt(x.okul_ort.net) : "-"}</td><td class="num ${cls(f)}">${f == null ? "-" : sign(f)}</td><td class="num">${x.genel_sira}/${x.genel_n}</td><td class="num">${x.seviye_sira}/${x.seviye_n}</td><td class="num">${x.sinif_sira}/${x.sinif_n}</td>${o.karneBtn ? `<td><button class="btn sm" data-kx="${x.exam_id}">Karne</button></td>` : ""}</tr>`; }).join("")}</tbody></table></div></div>
  <div class="card pad"><h3>Son sınav cevapları</h3><p class="mute" style="margin:0 0 10px">Her daire bir soru: <span class="up">doğru</span>, <span class="down">yanlış</span>, boş (içi boş). Soldan sağa 1-80.</p><div class="bubbles">${[...d.son_cevaplar.durum].map((c, i) => `<span class="${c}" title="Soru ${i + 1}: ${d.son_cevaplar.cevaplar[i] === "-" ? "boş" : d.son_cevaplar.cevaplar[i]}${d.son_cevaplar.anahtar ? " (anahtar " + d.son_cevaplar.anahtar[i] + ")" : ""}"></span>`).join("")}</div></div></div>`}`;
  if (!last) { o.onReady && o.onReady(el); return; }
  const labels = h.map(x => x.sinav_ad), tt = i => h[i].sinav_ad + " · " + shortDate(h[i].tarih);
  lineChart(el.querySelector("#sv-hero"), { labels, height: 300, nonneg: true, tipTitle: tt, title: "Net gelişimi", series: [
    { name: "Öğrenci", values: h.map(x => x.net), color: pal.blue, main: true },
    { name: "Sınıf düzeyi ort.", values: h.map(x => x.seviye_ort ? x.seviye_ort.net : null), color: pal.pink },
    { name: "Okul ort.", values: h.map(x => x.okul_ort ? x.okul_ort.net : null), color: pal.grey, dash: true }] });
  lineChart(el.querySelector("#sv-bol"), { labels, height: 220, nonneg: true, tipTitle: tt, valueLabels: false, series: [
    { name: "Matematik", values: h.map(x => x.mat_net), color: pal.blue, main: true }, { name: "IQ", values: h.map(x => x.iq_net), color: pal.pink, main: true }] });
  lineChart(el.querySelector("#sv-sira"), { labels, height: 220, tipTitle: tt, invert: true, min: 1, int: true, fmt: v => fmt(v, 0), valueLabels: true, series: [
    { name: "Genel sıra", values: h.map(x => x.genel_sira), color: pal.blue, main: true }, { name: "Sınıf sırası", values: h.map(x => x.sinif_sira), color: pal.green }] });
  stackChart(el.querySelector("#sv-dyb"), h.map(x => ({ label: x.sinav_ad.length > 10 ? x.sinav_ad.slice(0, 9) + "…" : x.sinav_ad, d: x.d, y: x.y, b: x.b })));
  if (kv) {
    const draw = m => {
      const rows = d.konu[m];
      el.querySelector("#sv-konu").innerHTML = rows.length ? rows.map(t => {
        const col = t.yuzde >= 70 ? "var(--green)" : t.yuzde >= 50 ? "var(--blue)" : "var(--red)";
        return `<div style="display:grid;grid-template-columns:minmax(120px,200px) 1fr minmax(120px,170px);gap:12px;align-items:center;margin:9px 0"><div><b style="font-size:14px">${esc(t.konu)}</b><div class="mute" style="font-size:12px">${t.soru} soru · ${t.d} D / ${t.y} Y / ${t.b} B</div></div>
          <div style="position:relative;height:12px;background:var(--surface-2);border-radius:99px"><i style="position:absolute;left:0;top:0;bottom:0;width:${t.yuzde}%;background:${col};border-radius:99px"></i>${t.okul_yuzde != null ? `<i title="Okul ortalaması %${fmt(t.okul_yuzde, 0)}" style="position:absolute;top:-4px;bottom:-4px;left:calc(${t.okul_yuzde}% - 1px);width:2px;background:var(--ink)"></i>` : ""}</div>
          <div class="num" style="text-align:left"><b>%${fmt(t.yuzde, 0)}</b> <span class="mute">okul %${t.okul_yuzde == null ? "-" : fmt(t.okul_yuzde, 0)}</span></div></div>`;
      }).join("") : '<p class="mute">Bu sınav için konu girilmemiş.</p>';
    };
    draw("son");
    el.querySelector("#sv-seg").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; el.querySelectorAll("#sv-seg button").forEach(x => x.classList.toggle("on", x === b)); draw(b.dataset.m); };
  }
  o.onReady && o.onReady(el);
}
