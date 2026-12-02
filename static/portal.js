/* Veli portalı istemcisi: şifreyle AES-GCM çözer; veri yalnızca bellekte tutulur, hiçbir yere kaydedilmez. */
(function () {
  const $ = s => document.querySelector(s);
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
  const enc = new TextEncoder();
  let site = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let denemeler = 0;

  async function init() {
    try { site = await (await fetch("site.json", { cache: "no-store" })).json(); $("#okul").textContent = site.okul || "Okul"; }
    catch (e) { $("#err").textContent = "Portal verisi yüklenemedi."; }
  }

  async function coz(no, sifre) {
    const id = hex(await crypto.subtle.digest("SHA-256", enc.encode(site.tuz + ":" + no))).slice(0, 24);
    const r = await fetch("d/" + id + ".json", { cache: "no-store" });
    if (!r.ok) throw new Error("x");
    const f = await r.json();
    const pw = sifre.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const km = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(f.salt), iterations: f.iter, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(f.iv), additionalData: enc.encode(id) }, key, b64(f.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  function goster(d) {
    $("#cik").hidden = false;
    $("#alt").textContent = (d.hazirlayan || "") + "  ·  Son güncelleme: " + d.guncelleme + "  ·  Bu bilgiler okulun yaptığı deneme sınavlarına aittir; resmî (ÖSYM) sonuç değildir ve puanlar tahminidir.";
    const v = $("#view");
    v.innerHTML = "";
    const el = document.createElement("div");
    v.appendChild(el);
    renderStudent(el, d, {});
    let rz; window.onresize = () => { clearTimeout(rz); rz = setTimeout(() => renderStudent(el, d, {}), 300); };
  }

  $("#giris").onsubmit = async e => {
    e.preventDefault();
    const btn = $("#go"); btn.disabled = true; $("#err").textContent = "";
    const no = $("#no").value.trim().replace(/\D/g, "");
    try {
      if (!site) await init();
      const d = await coz(no, $("#sif").value);
      $("#sif").value = "";
      goster(d);
    } catch (er) {
      denemeler++;
      await sleep(Math.min(denemeler * 700, 5000));
      $("#err").textContent = "Okul no veya şifre hatalı.";
      $("#sif").value = "";
    }
    btn.disabled = false;
  };
  $("#cik").onclick = () => location.reload();
  init();
})();
