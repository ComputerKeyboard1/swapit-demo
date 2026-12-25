// חיפוש וסינון, משפט חופשי ומפה (US-9, US-30, US-34)

byId("category").innerHTML += CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
const start = location.hash.slice(1).replace("map-", "");
byId("category").value = start;
if (!byId("category").value) byId("category").value = "";
let onMap = location.hash.startsWith("#map");
const RANGES = [0.5, 1, 3, 5, 10];   // בק"מ
let range = 3;
let picked = null;          // ההצעה שנבחרה על המפה
let removed = [];           // מסננים מהמשפט שהמשתמשת הסירה
byId("words").value = sessionStorage.getItem("words") || "";
sessionStorage.removeItem("words");

suggestCategories(byId("words"));
window.addEventListener("hashchange", () => location.reload());   // בחירת תחום מההצעות

// ---------- הבנת משפט חופשי ----------
// בהדמיה זה מילון קטן. במערכת עצמה זו יכולת של בינה מלאכותית.
const HINTS = {
  study: ["סטטיסטיקה", "מבחן", "תרגיל", "מתמטיקה"], lang: ["אנגלית", "שפה", "ריאיון"], sport: ["אימון", "להתאמן", "יוגה", "כושר"],
  craft: ["קרמיקה", "ציור", "סדנה"], beauty: ["תספורת", "איפור", "שיער"], tech: ["מחשב", "פייתון", "מצגת", "תכנות"],
  cook: ["לבשל", "בישול", "אוכל"], move: ["הובלה", "להעביר", "ארון", "ספה"]
};
function understand(text) {
  if (text.split(/\s+/).length < 4) return [];   // מילה או שתיים הן חיפוש רגיל
  const list = [];
  for (const id in HINTS) if (HINTS[id].some(w => text.includes(w))) { list.push({ label: categoryName(id), offer: o => o.cat === id }); break; }
  if (text.includes("היום")) list.push({ label: "היום", slot: s => s[0] === 0 });
  if (text.includes("מחר")) list.push({ label: "מחר", slot: s => s[0] === 1 });
  if (text.includes("השבוע")) list.push({ label: "השבוע", slot: s => s[0] <= 7 });
  if (text.includes("בערב")) list.push({ label: "בערב", slot: s => s[1] >= "17:00" });
  if (text.includes("בבוקר")) list.push({ label: "בבוקר", slot: s => s[1] < "12:00" });
  if (/מקוון|בזום|מהבית/.test(text)) list.push({ label: "מקוון", offer: o => o.mode === "מקוון" });
  if (/קרוב|בקמפוס/.test(text)) list.push({ label: 'עד 1 ק"מ', offer: o => o.km !== null && o.km <= 1 });
  const most = text.match(/(בפחות מ|עד)[־\- ]*(\d+)/);
  if (most) list.push({ label: `${most[1]}־${most[2]} קרדיטים`, offer: o => most[1] === "עד" ? o.price <= most[2] : o.price < most[2] });
  return list;
}

function showResults() {
  const sentence = byId("words").value.trim();
  const all = understand(sentence);
  const hints = all.filter(h => !removed.includes(h.label));
  const words = all.length ? [] : sentence.split(/\s+/).filter(w => w);
  const category = byId("category").value;
  const mode = byId("mode").value;
  const maxDay = Number(byId("when").value);
  const maxKm = Number(byId("far").value);
  const maxPrice = Number(byId("price").value);
  const sort = byId("sort").value;
  byId("price-text").textContent = maxPrice + " קרדיטים";
  byId("hints").innerHTML = hints.length ? `<p>מה הבנתי:</p>` + hints.map(h => `<button type="button" class="chip" data-hint="${h.label}" aria-label="הסרת הסינון ${h.label}">${h.label} <span aria-hidden="true">×</span></button>`).join("") : "";

  const found = openOffers().filter(function (o) {
    const text = o.title + " " + o.text + " " + categoryName(o.cat) + " " + personOf(o).name;
    return words.every(w => text.includes(w)) &&
      hints.every(h => !h.offer || h.offer(o)) &&
      o.slots.some(s => hints.every(h => !h.slot || h.slot(s))) &&
      (!category || o.cat === category) &&
      (!mode || o.mode === mode) &&
      o.slots[0][0] <= maxDay &&
      (maxKm === 99 || (o.km !== null && o.km <= maxKm)) &&
      o.price <= maxPrice;
  });
  found.sort(function (a, b) {
    if (sort === "price") return a.price - b.price;
    if (sort === "soon") return a.slots[0][0] - b.slots[0][0];
    return b.rating - a.rating;
  });

  byId("found").textContent = found.length === 1 ? "הצעה אחת" : `${found.length} הצעות`;
  byId("results").hidden = onMap;
  byId("map").hidden = !onMap;
  byId("as-list").setAttribute("aria-pressed", !onMap);
  byId("as-map").setAttribute("aria-pressed", onMap);
  if (onMap) drawMap(found);
  else byId("results").innerHTML = found.map(o => offerCard(o)).join("") ||
    `<p class="empty">אין כרגע הצעות מתאימות. אפשר להסיר מסנן, או לנסות תחום אחר.</p>`;
}

function drawMap(found) {
  const near = found.filter(o => o.km !== null);   // הצעות מקוונות לא מופיעות במפה
  const inside = near.filter(o => o.km <= range);
  const offer = inside.find(o => o.id === picked);
  byId("map").innerHTML = `<div class="map">${mapBackground(range)}
      ${inside.map(o => `<button type="button" class="pin" data-pin="${o.id}" aria-pressed="${o.id === picked}" aria-label="${safe(o.title)}, ${o.price} קרדיטים" style="${place(o, range)}"><span class="drop-pin"><span style="background:${ART[o.cat][0]}">${artOf(o.cat)}</span></span><b>${coin(18)}${o.price}</b></button>`).join("")}
      <div class="zoom"><button type="button" data-zoom="-1" aria-label="התקרבות"${range === RANGES[0] ? " disabled" : ""}>+</button><button type="button" data-zoom="1" aria-label="התרחקות"${range === RANGES[4] ? " disabled" : ""}>−</button></div></div>
    <div class="line map-tools"><label>טווח: <select id="range">${RANGES.map(k => `<option value="${k}"${k === range ? " selected" : ""}>${k} ק"מ</option>`).join("")}</select></label>
      <p class="help">המפה להמחשה. מקום פרטי מוצג כאזור משוער.</p></div>
    ${offer ? `<div class="grid">${offerCard(offer)}</div>` : ""}
    ${inside.length ? "" : `<p class="empty">אין הצעות בטווח הזה. ${near.length ? `<button type="button" class="link" id="wider">להרחיב את הטווח</button>` : ""}</p>`}`;
  byId("range").addEventListener("change", function () { range = Number(byId("range").value); showResults(); });
  if (byId("wider")) byId("wider").addEventListener("click", function () {
    range = RANGES.find(k => near.some(o => o.km <= k));
    showResults();
  });
}
byId("map").addEventListener("click", function (event) {
  if (event.target.dataset.zoom) {
    range = RANGES[RANGES.indexOf(range) + Number(event.target.dataset.zoom)];
    showResults();
    return;
  }
  const pin = event.target.closest("[data-pin]");
  if (!pin) return;
  picked = Number(pin.dataset.pin);
  showResults();
});

if (window.innerWidth < 900) byId("more").open = false;   // בטלפון רואים קודם את התוצאות
byId("filters").addEventListener("input", function (event) {
  if (event.target.id === "words") removed = [];
  showResults();
});
byId("filters").addEventListener("submit", event => event.preventDefault());
byId("sort").addEventListener("change", showResults);
byId("as-list").addEventListener("click", function () { onMap = false; showResults(); });
byId("as-map").addEventListener("click", function () { onMap = true; showResults(); });
byId("hints").addEventListener("click", function (event) {
  const chip = event.target.closest("[data-hint]");
  if (!chip) return;
  removed.push(chip.dataset.hint);
  showResults();
});
byId("example").addEventListener("click", function () {
  byId("words").value = byId("example").textContent;
  removed = [];
  showResults();
});
byId("clear").addEventListener("click", function () {
  byId("filters").reset();
  byId("category").value = "";
  removed = [];
  showResults();
});
showResults();
