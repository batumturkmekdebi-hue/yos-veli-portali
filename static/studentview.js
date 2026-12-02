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
    <div class="row">${o.actions || ""}${last && !o.karneBtn ? `<button class="btn primary" type="button" id="sv-gtop">Genel rapor (tüm sınavlar) – PDF</button>` : ""}</div></div>
  ${!last ? `<div class="card empty"><h3>Henüz sınav sonucu yok</h3><p>Bir sınava girip formu okutulduğunda gelişim grafikleri burada görünür.</p></div>` : `
  <section class="sv-sec"><div class="sv-hd"><h2>${h.length} sınav sonucu bulundu</h2><p class="mute">Ayrıntılarını görmek için bir sınav seçin.</p></div><div class="sv-cards" id="sv-cards"></div></section>
  <div id="sv-detay"></div>
  <div class="sv-hd" style="margin:26px 0 12px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><div><h2>Gelişim</h2><p class="mute" style="margin:2px 0 0">Tüm sınavların karşılaştırması</p></div><button class="btn primary" type="button" id="sv-gpdf">Gelişim raporunu PDF olarak kaydet / yazdır</button></div>
  <div class="card hero" style="margin-bottom:16px"><div class="top">
    <div><div class="from">Nereden nereye</div><div class="big">${fmt(first.net)} <span class="mute" style="font-size:28px">→</span> ${fmt(last.net)}</div></div>
    <div><div class="from">Değişim</div><div class="big ${cls(last.net - first.net)}" style="font-size:30px">${h.length > 1 ? sign(last.net - first.net) : "-"}</div></div>
    <div><div class="from">Genel sıra</div><div class="big" style="font-size:30px">${last.genel_sira}<span class="mute" style="font-size:16px"> / ${last.genel_n}</span></div></div>
    <div><div class="from">${esc(last.sinav_ad)}</div><div class="big" style="font-size:30px">${fmt(last.puan)}<span class="mute" style="font-size:16px"> TR-YÖS puanı (tahmini)</span></div></div></div>
    <div id="sv-hero"></div></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card pad"><h3>Bölümlere göre net</h3><div id="sv-bol"></div></div><div class="card pad"><h3>Sıra değişimi</h3><p class="mute" style="margin:0 0 4px">Yukarısı daha iyi sıra</p><div id="sv-sira"></div></div></div>
  ${kv ? `<div class="card pad" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><div><h3>Konu analizi</h3><p class="mute" style="margin:2px 0 0">Çubuk öğrencinin başarısı, çizgi okul ortalaması. En zayıf konu en üstte.</p></div>
    <div class="seg" id="sv-seg"><button data-m="son" class="on">Son sınav</button><button data-m="tum">Tüm sınavlar</button></div></div><div id="sv-konu" style="margin-top:12px"></div></div>` : ""}
  <div class="grid g2" style="margin-bottom:16px;align-items:start"><div class="card pad"><h3>Doğru, yanlış, boş</h3><div id="sv-dyb"></div></div><div class="card pad"><h3>Değerlendirme</h3>${d.degerlendirme.map(i => `<div class="ins ${i.tip}"><span class="dot"></span><div><b>${esc(i.baslik)}</b><span>${esc(i.metin)}</span></div></div>`).join("")}</div></div>
  ${o.karneBtn ? `  <div class="grid g-21" style="margin-bottom:16px"><div class="card"><div class="pad" style="padding-bottom:8px"><h3>Sınav geçmişi</h3></div><div class="tw"><table><thead><tr><th>Sınav</th><th>Tarih</th><th class="num">Net</th><th class="num">D/Y/B</th><th class="num">Okul ort.</th><th class="num">Fark</th><th class="num">Genel</th><th class="num">Düzey</th><th class="num">Sınıf</th>${o.karneBtn ? "<th></th>" : ""}</tr></thead><tbody>${h.slice().reverse().map((x, i, a) => { const prev = a[i + 1]; const f = prev ? x.net - prev.net : null; return `<tr><td style="white-space:nowrap">${o.examLink ? `<a href="#/sinav/${x.exam_id}">${esc(x.sinav_ad)}</a>` : esc(x.sinav_ad)}</td><td>${shortDate(x.tarih)}</td><td class="num"><b>${fmt(x.net)}</b></td><td class="num mute">${x.d}/${x.y}/${x.b}</td><td class="num">${x.okul_ort ? fmt(x.okul_ort.net) : "-"}</td><td class="num ${cls(f)}">${f == null ? "-" : sign(f)}</td><td class="num">${x.genel_sira}/${x.genel_n}</td><td class="num">${x.seviye_sira}/${x.seviye_n}</td><td class="num">${x.sinif_sira}/${x.sinif_n}</td>${o.karneBtn ? `<td><button class="btn sm" data-kx="${x.exam_id}">Karne</button></td>` : ""}</tr>`; }).join("")}</tbody></table></div></div>
  </div>` : ""}`}`;
  if (!last) { o.onReady && o.onReady(el); return; }
  const labels = h.map(x => x.sinav_ad), tt = i => h[i].sinav_ad + " · " + shortDate(h[i].tarih);
  lineChart(el.querySelector("#sv-hero"), { labels, height: 300, nonneg: true, tipTitle: tt, title: "Net gelişimi", series: [
    { name: "Öğrenci", values: h.map(x => x.net), color: pal.blue, main: true },
    { name: "Sınıf düzeyi ort.", values: h.map(x => x.seviye_ort ? x.seviye_ort.net : null), color: pal.pink },
    { name: "Okul ort.", values: h.map(x => x.okul_ort ? x.okul_ort.net : null), color: pal.grey, dash: true }] });
  lineChart(el.querySelector("#sv-bol"), { labels, height: 220, nonneg: true, tipTitle: tt, valueLabels: false, series: [
    { name: "Temel Matematik", values: h.map(x => x.mat_net), color: pal.blue, main: true }, { name: "Sayısal Yetenek", values: h.map(x => x.iq_net), color: pal.pink, main: true }] });
  lineChart(el.querySelector("#sv-sira"), { labels, height: 220, tipTitle: tt, invert: true, min: 1, int: true, fmt: v => fmt(v, 0), valueLabels: true, series: [
    { name: "Genel sıra", values: h.map(x => x.genel_sira), color: pal.blue, main: true }, { name: "Sınıf sırası", values: h.map(x => x.sinif_sira), color: pal.green }] });
  stackChart(el.querySelector("#sv-dyb"), h.map(x => ({ label: x.sinav_ad.length > 10 ? x.sinav_ad.slice(0, 9) + "…" : x.sinav_ad, d: x.d, y: x.y, b: x.b })));
  const cevOf = id => (d.sinav_cevaplari || []).find(c => c.exam_id === id);
  let cur = last.exam_id;
  const durumRenk = { D: "var(--green)", Y: "var(--red)", B: "var(--grey)" };
  const drawCards = () => {
    el.querySelector("#sv-cards").innerHTML = h.slice().reverse().map(x => `<div class="svc${x.exam_id === cur ? " on" : ""}" data-x="${x.exam_id}">
      <div class="svc-t">${esc(x.sinav_ad)}</div><div class="svc-d">${shortDate(x.tarih)}</div>
      <div class="svc-chips"><span class="chip g">Doğru ${x.d}</span><span class="chip r">Yanlış ${x.y}</span><span class="chip n">Net ${fmt(x.net)}</span></div>
      <button class="btn sm${x.exam_id === cur ? " primary" : ""}" type="button">${x.exam_id === cur ? "Görüntüleniyor" : "İncele"}</button></div>`).join("");
  };
  const donut = (dd, yy, bb) => {
    const t = dd + yy + bb || 1, R = 52, C = 2 * Math.PI * R; let off = 0;
    const seg = (v, col) => { const len = v / t * C; const e = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${col}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"></circle>`; off += len; return e; };
    return `<svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label="Doğru ${dd}, yanlış ${yy}, boş ${bb}">${seg(dd, "var(--green)")}${seg(yy, "var(--red)")}${seg(bb, "var(--grey)")}<text x="70" y="66" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">${dd + yy + bb}</text><text x="70" y="84" text-anchor="middle" font-size="11" fill="var(--mute)">soru</text></svg>`;
  };
  const drawDetay = id => {
    const c = cevOf(id), x = h.find(q => q.exam_id === id), box = el.querySelector("#sv-detay");
    if (!x) { box.innerHTML = ""; return; }
    const okul = x.okul_ort, sev = x.seviye_ort;
    const rk = (ad, sira, n, ort, ortAd) => `<div class="rk"><div><span class="mute">${ad}</span><b>${sira != null ? sira + " <small class='mute'>/ " + n + "</small>" : "-"}</b></div><div class="rk-r"><span class="mute">${ortAd}</span><b>${ort != null ? fmt(ort) : "-"}</b></div></div>`;
    const test = (ad, dd, yy, bb, net, okNet) => `<tr><td><b>${ad}</b></td><td class="num">40</td><td class="num up">${dd}</td><td class="num down">${yy}</td><td class="num">${bb}</td><td class="num"><b>${fmt(net)}</b></td><td class="num mute">${okNet == null ? "-" : fmt(okNet)}</td></tr>`;
    const kons = (d.sinav_konulari && d.sinav_konulari[String(id)]) || [];
    const part = (a, b2, ad) => !c ? "" : `<table class="kt"><thead><tr><th colspan="5">${ad}</th></tr><tr><th>Soru</th><th>Cevabınız</th><th>Doğru</th><th></th><th>Okul %</th></tr></thead><tbody>${Array.from({ length: b2 - a }, (_, k) => { const q = a + k, cv = c.cevaplar[q], an = c.anahtar[q], st = c.durum[q]; return `<tr class="${st}"><td title="${esc(c.konu && c.konu[q] || "")}">${q + 1}</td><td>${cv === "-" || cv === "" ? "–" : cv === "*" ? "çoklu" : cv}</td><td>${an === "X" ? "iptal" : an}</td><td>${an === "X" || st === "D" ? "✓" : st === "Y" ? "✗" : ""}</td><td class="mute">${c.okul_oran ? "%" + c.okul_oran[q] : ""}</td></tr>`; }).join("")}</tbody></table>`;
    box.innerHTML = `<div class="card pad dt pdoc" id="sv-karne">
      <div class="khead"><div><h2 style="font-size:20px">${esc(x.sinav_ad)}</h2><div class="mute">${shortDate(x.tarih)} · ${esc(oo.ad)} ${esc(oo.soyad)} · Sınıf ${esc(oo.sinif)}${oo.no ? " · No " + esc(oo.no) : ""}</div></div>
        <button class="btn primary noprint" type="button" id="sv-pdf">Bu sınavın karnesini PDF olarak kaydet / yazdır</button></div>
      <div class="dt-top">
        <div class="dt-box"><h3>Genel sonuç</h3><div class="dt-net"><span>Net</span><b>${fmt(x.net)}</b></div>
          <div class="dt-tiles"><div class="t g"><span>Doğru</span><b>${x.d}</b></div><div class="t r"><span>Yanlış</span><b>${x.y}</b></div><div class="t n"><span>Boş</span><b>${x.b}</b></div><div class="t"><span>Soru</span><b>${x.d + x.y + x.b}</b></div></div></div>
        <div class="dt-box dt-donut">${donut(x.d, x.y, x.b)}<div class="dt-leg"><span><i style="background:var(--green)"></i>Doğru ${x.d}</span><span><i style="background:var(--red)"></i>Yanlış ${x.y}</span><span><i style="background:var(--grey)"></i>Boş ${x.b}</span></div></div>
        <div class="dt-box"><h3>Puan ve sıralamanız</h3><div class="dt-puan"><span>TR-YÖS puanı (tahmini)</span><b>${x.puan != null ? fmt(x.puan) : "-"}</b></div>
          ${rk("Okulda", x.genel_sira, x.genel_n, okul && okul.puan, "okul ort. puan")}${rk("Sınıf düzeyinde", x.seviye_sira, x.seviye_n, sev && sev.net, "düzey ort. net")}${rk("Sınıfta", x.sinif_sira, x.sinif_n, null, "")}</div></div>
      <h3 style="margin:18px 0 8px">Testlere göre</h3>
      <div class="tw"><table><thead><tr><th>Test</th><th class="num">Soru</th><th class="num">Doğru</th><th class="num">Yanlış</th><th class="num">Boş</th><th class="num">Net</th><th class="num">Okul ort. net</th></tr></thead><tbody>
        ${test("Temel Matematik", x.mat_d, x.mat_y, x.mat_b, x.mat_net, okul && okul.mat)}${test("Sayısal Yetenek", x.iq_d, x.iq_y, x.iq_b, x.iq_net, okul && okul.iq)}</tbody></table></div>
      ${kons.length ? `<h3 style="margin:18px 0 8px">Konulara göre (en zayıf üstte)</h3><div class="tw"><table><thead><tr><th>Konu</th><th>Sorular</th><th class="num">D</th><th class="num">Y</th><th class="num">B</th><th class="num">Başarı</th><th class="num">Okul</th></tr></thead><tbody>${kons.map(t => `<tr><td><b>${esc(t.konu)}</b></td><td class="mute">${(t.sorular || []).join(", ")}</td><td class="num up">${t.d}</td><td class="num down">${t.y}</td><td class="num">${t.b}</td><td class="num"><b>%${fmt(t.yuzde, 0)}</b></td><td class="num mute">${t.okul_yuzde == null ? "-" : "%" + fmt(t.okul_yuzde, 0)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${c ? `<h3 style="margin:18px 0 8px">Cevap anahtarı ve cevaplarınız</h3><div class="kcols">${part(0, 40, "Temel Matematik (1-40)")}${part(40, 80, "Sayısal Yetenek (41-80)")}</div>` : ""}
      <p class="mute" style="font-size:11.5px;margin:10px 0 0">Net = doğru − yanlış/4. Bir soruda birden çok şık işaretlenirse yanlış sayılır; iptal edilen sorular herkese doğru sayılır. TR-YÖS puanı bu sınava giren öğrencilere göre hesaplanan bir tahmindir; resmî (ÖSYM) sonuç değildir.</p></div>`;
    box.querySelector("#sv-pdf").onclick = () => printDoc(box.querySelector("#sv-karne"));
  };
  // Tek A4 sayfaya sığdırarak yazdır: node dışındaki her şeyi gizler, sığana dek ölçekler
  const printDoc = (kt, temizle) => {
    document.body.classList.add("karne-print");
    const gizli = [];
    for (let n = kt; n && n !== document.body; n = n.parentElement)
      for (const k of n.parentElement.children) if (k !== n && !k.classList.contains("karne-hide")) { k.classList.add("karne-hide"); gizli.push(k); }
    const PW = 733, PH = 990;                              // A4 (8 mm kenar) ≈ 194 × 281 mm; güvenlik payıyla
    let z = 1;
    for (; z > 0.4; z -= 0.03) {
      kt.style.width = (PW / z) + "px"; kt.style.transform = "scale(" + z + ")";
      if (kt.scrollHeight * z <= PH) break;
    }
    kt.style.height = Math.min(PH, kt.scrollHeight * z) + "px";
    let bitti = false;
    const bit = () => { if (bitti) return; bitti = true; document.body.classList.remove("karne-print"); gizli.forEach(k => k.classList.remove("karne-hide")); kt.style.width = kt.style.transform = kt.style.height = ""; if (temizle) temizle(); window.removeEventListener("afterprint", bit); };
    window.addEventListener("afterprint", bit);
    window.print();
    setTimeout(bit, 60000);
  };
  const gelisimRapor = () => {
    const W = 700, Hh = 230, pl = 36, pr = 34, pt = 18, pb = 30, n = h.length;
    const seriler = [{ ad: "Öğrenci", v: h.map(x => x.net), col: "#2F5BEA", w: 2.6 }, { ad: "Sınıf düzeyi ort.", v: h.map(x => x.seviye_ort ? x.seviye_ort.net : null), col: "#2FB5C7", w: 1.6 }, { ad: "Okul ort.", v: h.map(x => x.okul_ort ? x.okul_ort.net : null), col: "#8A94AB", w: 1.6, dash: "4 3" }];
    const tum = seriler.flatMap(q => q.v).filter(v => v != null), hi = Math.max(10, Math.ceil(Math.max(...tum) / 10) * 10), lo = Math.min(0, Math.floor(Math.min(...tum) / 10) * 10);
    const X = i => pl + (n > 1 ? (W - pl - pr) * i / (n - 1) : (W - pl - pr) / 2), Y = v => pt + (Hh - pt - pb) * (1 - (v - lo) / (hi - lo || 1));
    let svg = `<svg viewBox="0 0 ${W} ${Hh}" width="100%" style="display:block">`;
    for (let g = 0; g <= 4; g++) { const v = lo + (hi - lo) * g / 4; svg += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#DDE2EC"/><text x="${pl - 5}" y="${Y(v) + 3}" text-anchor="end" font-size="9" fill="#667089">${fmt(v, 0)}</text>`; }
    seriler.forEach(q => {
      const pts = q.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
      svg += `<polyline fill="none" stroke="${q.col}" stroke-width="${q.w}" ${q.dash ? `stroke-dasharray="${q.dash}"` : ""} points="${pts.map(p => p.join(",")).join(" ")}"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${q.w > 2 ? 3.4 : 2.4}" fill="${q.w > 2 ? "#fff" : q.col}" stroke="${q.col}" stroke-width="1.6"/>`).join("");
    });
    h.forEach((x, i) => { svg += `<text x="${X(i)}" y="${Y(x.net) - 8}" text-anchor="middle" font-size="10" font-weight="700" fill="#1F2A44">${fmt(x.net)}</text><text x="${X(i)}" y="${Hh - 12}" text-anchor="middle" font-size="9" fill="#667089">${esc(x.sinav_ad.length > 14 ? x.sinav_ad.slice(0, 13) + "…" : x.sinav_ad)}</text>`; });
    svg += `</svg>`;
    const box = document.createElement("div");
    box.className = "pdoc card pad";
    box.innerHTML = `<div class="khead"><div><h2>${esc(oo.ad)} ${esc(oo.soyad)} – Gelişim raporu</h2><div class="mute">Sınıf ${esc(oo.sinif)}${oo.no ? " · No " + esc(oo.no) : ""} · ${h.length} sınav · ${shortDate(first.tarih)} – ${shortDate(last.tarih)}</div></div></div>
      <div class="dt-tiles" style="grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0"><div class="t"><span>İlk net → son net</span><b>${fmt(first.net)} → ${fmt(last.net)}</b></div><div class="t"><span>Değişim</span><b>${h.length > 1 ? sign(last.net - first.net) : "-"}</b></div><div class="t"><span>En yüksek net</span><b>${fmt(Math.max(...h.map(x => x.net)))}</b></div><div class="t"><span>Son TR-YÖS puanı (tahmini)</span><b>${last.puan != null ? fmt(last.puan) : "-"}</b></div></div>
      <h3>Net gelişimi</h3><div style="display:flex;gap:14px;font-size:10px;margin-bottom:2px">${seriler.map(q => `<span><i style="display:inline-block;width:14px;height:0;border-top:2px ${q.dash ? "dashed" : "solid"} ${q.col};vertical-align:middle;margin-right:4px"></i>${q.ad}</span>`).join("")}</div>${svg}
      <h3>Sınav sonuçları</h3><table><thead><tr><th>Sınav</th><th>Tarih</th><th class="num">Net</th><th class="num">D/Y/B</th><th class="num">TR-YÖS puanı</th><th class="num">Okul ort.</th><th class="num">Genel sıra</th><th class="num">Sınıf sırası</th><th class="num">Fark</th></tr></thead><tbody>${h.map((x, i) => { const f = i ? x.net - h[i - 1].net : null; return `<tr><td>${esc(x.sinav_ad)}</td><td>${shortDate(x.tarih)}</td><td class="num"><b>${fmt(x.net)}</b></td><td class="num">${x.d}/${x.y}/${x.b}</td><td class="num">${x.puan != null ? fmt(x.puan) : "-"}</td><td class="num">${x.okul_ort ? fmt(x.okul_ort.net) : "-"}</td><td class="num">${x.genel_sira}/${x.genel_n}</td><td class="num">${x.sinif_sira}/${x.sinif_n}</td><td class="num ${cls(f)}">${f == null ? "-" : sign(f)}</td></tr>`; }).join("")}</tbody></table>
      <h3>Değerlendirme</h3>${d.degerlendirme.slice(0, 6).map(i => `<p style="margin:3px 0"><b>${esc(i.baslik)}:</b> ${esc(i.metin)}</p>`).join("")}
      <p class="mute" style="font-size:9px;margin-top:8px">Net = doğru − yanlış/4. Sıralar ve TR-YÖS puanı (tahmini) ilgili sınava giren öğrencilere göredir; resmî (ÖSYM) sonuç değildir.</p>`;
    document.body.appendChild(box);
    printDoc(box, () => box.remove());
  };
  el.querySelector("#sv-gpdf").onclick = gelisimRapor;
  const gt = el.querySelector("#sv-gtop"); if (gt) gt.onclick = gelisimRapor;
  drawCards(); drawDetay(cur);
  el.querySelector("#sv-cards").onclick = e => { const k = e.target.closest("[data-x]"); if (!k) return; cur = +k.dataset.x; drawCards(); drawDetay(cur); el.querySelector("#sv-detay").scrollIntoView({ behavior: "smooth", block: "start" }); };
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
