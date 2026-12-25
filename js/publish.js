// פרסום הצעה, עריכה, טיוטה, תמונה והמלצת מחיר (US-5, 7, 35, 36, 38, 39)

byId("category").innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
const week = dateOf(7);
week.setMinutes(week.getMinutes() - week.getTimezoneOffset());
byId("days").value = week.toISOString().slice(0, 10);

// publish.html#edit-12 פותח הצעה קיימת לעריכה
const editId = Number(location.hash.replace("#edit-", ""));
const editing = editId ? allOffers().find(o => o.id === editId && isMine(o)) : null;
let image = "";       // קובץ מהתיקייה images, או תמונה שהועלתה
let imageOk = false;  // האם מנהל המערכת אישר תמונה שהועלתה
let imageTries = 0;

let price = 0;        // המחיר שנבחר
let chosen = false;   // האם המשתמשת כבר הזיזה את המחיר בעצמה

// המודל מנספח ג': בסיס של 10 קרדיטים לשעה, וטווח של 20% לכל צד
function calcPrice() {
  const minutes = Number(byId("minutes").value);
  const people = byId("kind").value === "fixed" ? Math.max(1, Number(byId("max").value)) : 1;
  const base = Math.round(minutes / 6);
  let low = Math.round(base * 0.8);
  let high = Math.round(base * 1.2);
  let percent = 0;
  const reasons = [];

  const prep = Math.min(10, Math.round(Number(byId("prep").value) / minutes * 10));
  if (prep > 0) { percent += prep; reasons.push(`זמן ההכנה מוסיף ${prep}%`); }
  if (byId("gear").value.trim()) { percent += 5; reasons.push("הציוד שלך מוסיף 5%"); }
  if (byId("unique").checked) { percent += 10; reasons.push("הידע הייחודי מוסיף 10%"); }
  const demand = DEMAND[byId("category").value];
  if (demand > 0) { percent += demand; reasons.push(`התחום מבוקש עכשיו, וזה מוסיף ${demand}%`); }
  if (demand < 0) { percent += demand; reasons.push(`יש הרבה הצעות בתחום, וזה מוריד ${-demand}%`); }

  let advice = Math.round(base * (1 + percent / 100));
  if (people > 1) {   // בקבוצה המחיר הוא למשתתף
    const most = Math.round(base * 1.2) * 2;
    low = 1;
    high = Math.max(1, Math.floor(most / people));
    advice = Math.round(base * 2 * (1 + percent / 100) / people);
    reasons.push("המחיר הוא לכל משתתף");
  }
  advice = Math.min(high, Math.max(low, advice));
  return { low: low, high: high, advice: advice, reasons: reasons };
}

function picture() { return document.querySelector("input[name=picture]:checked").value; }

function readOffer() {
  const online = byId("mode").value === "מקוון";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = Math.round((new Date(byId("days").value + "T00:00") - today) / 86400000);
  const fixed = byId("kind").value === "fixed";
  const repeat = fixed ? byId("repeat").value : "";
  const jump = { "כל יום": 1, "כל שבוע": 7, "כל חודש": 30, "כל שנה": 365 }[repeat];
  const slots = [0, 1, 2].slice(0, jump ? 3 : 1).map(n => [(day || 0) + n * (jump || 0), byId("hour").value, 0]);
  return { id: Date.now(), by: "me", cat: byId("category").value, title: byId("title").value.trim() || "הכותרת שלך",
    text: byId("text").value.trim(), price: price, minutes: Number(byId("minutes").value), mode: byId("mode").value,
    place: online ? "" : byId("place").value.trim(), km: online ? null : 0.5, fixed: fixed, repeat: repeat,
    max: fixed ? Number(byId("max").value) : 1, slots: slots, gear: byId("gear").value.trim(),
    image: image, imageOk: imageOk, prompt: image && picture() === "ai" ? byId("prompt").value.trim() : "", unique: byId("unique").checked,
    prep: Number(byId("prep").value), rating: 0, count: 0, reviews: [] };
}

function update() {
  byId("place-row").hidden = byId("mode").value === "מקוון";
  byId("repeat-row").hidden = byId("kind").value !== "fixed";
  byId("ai-row").hidden = picture() !== "ai";
  byId("file-row").hidden = picture() !== "file";
  byId("max").disabled = byId("kind").value !== "fixed";
  const p = calcPrice();
  if (!chosen || price < p.low || price > p.high) { price = p.advice; chosen = false; }
  byId("advice").textContent = p.advice;
  byId("reasons").textContent = p.reasons.length ? p.reasons.join(". ") + "." : "זה מחיר הבסיס: 10 קרדיטים לשעה.";
  byId("price").min = p.low;
  byId("price").max = p.high;
  byId("price").value = price;
  byId("price-text").textContent = price + " קרדיטים";
  byId("low").textContent = p.low;
  byId("high").textContent = p.high;
  byId("card").innerHTML = offerCard(readOffer()).replace(/ href="[^"]*"/g, "").replace(/<button[\s\S]*?<\/button>/g, "");
}

byId("price").addEventListener("input", function () {
  price = Number(byId("price").value);
  chosen = true;
  update();
});
byId("publish-form").addEventListener("input", function (event) {
  const error = byId(event.target.id + "-error");
  if (error) error.textContent = "";   // השגיאה נעלמת כשמתקנים את השדה
  event.target.removeAttribute("aria-invalid");
  update();
});

function check(id, ok, text) {
  byId(id + "-error").textContent = ok ? "" : text;
  if (!ok) byId(id).setAttribute("aria-invalid", "true");
  else byId(id).removeAttribute("aria-invalid");
  return ok;
}

byId("publish-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const offer = readOffer();
  const checks = [
    check("title", byId("title").value.trim() !== "", "חסרה כותרת"),
    check("text", offer.text.length >= 30, "התיאור קצר מדי, צריך לפחות 30 תווים"),
    check("place", offer.mode === "מקוון" || offer.place !== "", "במפגש פנים אל פנים צריך לכתוב איפה נפגשים"),
    check("days", byId("days").value !== "" && byId("hour").value !== "" && offer.slots[0][0] >= 1, "צריך לבחור תאריך ושעה, החל ממחר"),
    check("agree", byId("agree").checked, "צריך לאשר לפני הפרסום")
  ];
  if (checks.includes(false)) {
    document.querySelector("[aria-invalid]").focus();
    return;
  }
  publish(offer, "פעילה");
});

// שומרת את ההצעה בסטטוס פעילה או טיוטה
function publish(offer, status) {
  const old = editing || {};
  if (editing) {   // בקשות שכבר נשלחו שומרות על המחיר והמועד שלהן
    offer = Object.assign(offer, { id: old.id, by: old.by, rating: old.rating, count: old.count, reviews: old.reviews });
    if (!offer.repeat) offer.slots = offer.slots.concat(old.slots.slice(1));
    state.edits[old.id] = offer;
  } else {
    state.myOffers.unshift(offer);
  }
  state.offerStatus[offer.id] = status;
  if (image.startsWith("data:") && image !== old.image)
    state.admin.push({ id: Date.now(), kind: "image", offer: offer.id, title: "תמונה להצעה: " + offer.title, text: "תמונה חדשה שהועלתה. הבדיקה האוטומטית ביקשה מבט אנושי.", from: state.name });
  save();
  location.href = status === "טיוטה" ? "profile.html" : "offer.html#offer-" + offer.id;
}
byId("draft").addEventListener("click", function () {
  if (check("title", byId("title").value.trim() !== "", "גם לטיוטה צריך כותרת")) publish(readOffer(), "טיוטה");
  else byId("title").focus();
});

// ---------- תמונה ----------
byId("image-choice").addEventListener("change", function () {
  image = "";
  update();
});
byId("make").addEventListener("click", function () {
  const words = byId("prompt").value.trim();
  if (!words) { byId("make-help").textContent = "צריך לכתוב מה רואים בתמונה"; return; }
  imageTries++;
  byId("make").disabled = true;
  byId("make-help").textContent = "מציירים...";
  document.querySelector("#card .cover").classList.add("making");
  setTimeout(function () {
    // בהדמיה יש שתי תמונות מוכנות. במערכת עצמה התמונה תיווצר לפי הטקסט.
    if (/קרמיקה|אבניים|חימר|קערה/.test(words)) image = "pottery.svg";
    else if (/יוגה|שקיעה|דשא/.test(words)) image = "yoga.svg";
    else image = image === "yoga.svg" ? "pottery.svg" : "yoga.svg";
    update();
    play(document.querySelector("#card .cover"), "made");
    byId("make").disabled = imageTries >= 3;
    byId("make").textContent = "תמונה אחרת";
    byId("make-help").textContent = `בהדמיה יש שתי תמונות לדוגמה. נשארו ${3 - imageTries} ניסיונות.`;
  }, 1400);
});
byId("file").addEventListener("change", function () {
  const file = byId("file").files[0];
  if (!file) return;
  byId("file-error").textContent = "";
  readPicture(file, 800, function (picture) {
    image = picture;
    imageOk = false;
    update();
  }, error => byId("file-error").textContent = error);
});

// ---------- מילוי הטופס מהצעה קיימת או מרעיון של השאלון ----------
const idea = JSON.parse(sessionStorage.getItem("idea") || "null");
sessionStorage.removeItem("idea");
if (idea) {
  byId("title").value = idea.title;
  byId("category").value = idea.cat;
}
if (editing) {
  byId("page-title").textContent = "עריכת ההצעה";
  byId("need-idea").hidden = true;
  byId("send").textContent = statusOf(editing) === "טיוטה" ? "פרסום ההצעה" : "שמירת השינויים";
  byId("draft").hidden = statusOf(editing) !== "טיוטה";
  for (const id of ["title", "text", "minutes", "mode", "place", "gear", "max", "repeat"]) byId(id).value = editing[id] || "";
  byId("category").value = editing.cat;
  byId("kind").value = editing.fixed ? "fixed" : "flex";
  byId("prep").value = editing.prep || 0;
  byId("unique").checked = Boolean(editing.unique);
  const date = dateOf(editing.slots[0][0]);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  byId("days").value = date.toISOString().slice(0, 10);
  byId("hour").value = editing.slots[0][1];
  image = editing.image || "";
  imageOk = Boolean(editing.imageOk);
  if (image) document.querySelector(`input[name=picture][value=${image.startsWith("data:") ? "file" : "ai"}]`).checked = true;
  byId("prompt").value = editing.prompt || "";
  price = editing.price;
  chosen = true;
}
update();
