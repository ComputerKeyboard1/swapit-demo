// פונקציות שכל הדפים משתמשים בהן

const START_CREDITS = 20;      // יתרת פתיחה מוצעת, שאלה פתוחה 4
const KEY = "swapit-demo-5";

// ---------- שמירת המצב בדפדפן ----------
// moves = תנועות הקרדיטים. היתרה היא תמיד הסכום שלהן (NFR-6).
function newStudent(name, study) {
  return { name: name, study: study, about: "", interests: [], favorites: [], myOffers: [], reviews: [], reported: [], hidden: [],
    phone: "", photo: "", photoOk: false, offerStatus: {}, edits: {}, suspended: [], personal: true, quiz: {}, guideSeen: false,
    notes: [], decisions: [], admin: adminTasks(),
    requests: [], moves: [{ type: "יתרת פתיחה", amount: START_CREDITS, about: "ברוכים הבאים ל־SwapIt", day: 0 }] };
}

// מה שמחכה למנהל המערכת בתחילת ההדמיה (FR-13, FR-32)
function adminTasks() {
  return [
    { id: 1, kind: "report", offer: 8, title: "דיווח על אדם", text: "אי־הגעה חוזרת. דיווח קודם אחד, דירוג ממוצע 4.7.", from: "מאיה" },
    { id: 2, kind: "image", offer: 6, title: "תמונה להצעה: מחשב איטי? נעשה לו סדר", text: "הבדיקה האוטומטית לא הכריעה: אולי מופיע בתמונה מספר טלפון.", from: "איתי" },
    { id: 3, kind: "dispute", offer: 8, title: "מחלוקת: עזרה בהובלה קטנה, 15 קרדיטים", text: "דנה: \"לא הגיעו בכלל.\" אדם: \"חיכיתי רבע שעה למטה.\"", from: "דנה" }
  ];
}

function noaState() {
  const s = newStudent(USERS.noa.name, USERS.noa.study);
  s.about = USERS.noa.about;
  s.phone = USERS.noa.phone;
  s.isNoa = true;
  s.guideSeen = true;
  s.notes = [
    { text: "אדם ביקש ממך: מצגת שנראית טוב", link: "activities.html#gave" },
    { text: "יש לך 17 קרדיטים שמחכים. אולי יוגה בשקיעה, ב־2 קרדיטים?", link: "offer.html#offer-4" },
    { text: "הבקשה \"שיעור פרטי בסטטיסטיקה\" פקעה, והקרדיטים חזרו אליך", link: "activities.html" }
  ];
  s.interests = ["sport", "cook"];
  s.favorites = [7];
  s.moves[0].day = -40;
  s.moves.push({ type: "הקפאה", amount: -5, about: "שיחה באנגלית לקראת ריאיון", day: -22 });
  s.moves.push({ type: "שחרור הקפאה", amount: 5, about: "שיחה באנגלית לקראת ריאיון", day: -20 });
  s.moves.push({ type: "העברה", amount: -5, about: "שיחה באנגלית לקראת ריאיון, אל דנה", day: -20 });
  s.moves.push({ type: "הקפאה", amount: -6, about: "קרמיקה למתחילים", day: -16 });
  s.moves.push({ type: "שחרור הקפאה", amount: 6, about: "קרמיקה למתחילים", day: -13 });
  s.moves.push({ type: "העברה", amount: -6, about: "קרמיקה למתחילים, אל דנה", day: -13 });
  s.moves.push({ type: "העברה", amount: 8, about: "מצגת שנראית טוב, משירה", day: -9 });
  s.moves.push({ type: "הקפאה", amount: -11, about: "שיעור פרטי בסטטיסטיקה", day: -7 });
  s.moves.push({ type: "שחרור הקפאה", amount: 11, about: "שיעור פרטי בסטטיסטיקה, הבקשה פקעה", day: -4 });
  s.requests.push({ id: 5, offer: 3, day: -4, hour: "16:00", price: 11, status: "פקעה", mine: true });
  s.requests.push({ id: 1, offer: 5, day: -20, hour: "21:00", price: 5, status: "בוצעה", rated: true, mine: true });
  s.requests.push({ id: 4, offer: 10, day: -13, hour: "17:30", price: 6, status: "בוצעה", rated: true, mine: true });
  s.requests.push({ id: 2, offer: 12, day: -9, hour: "19:00", price: 8, status: "בוצעה", rated: true, mine: false, who: "שירה" });
  s.requests.push({ id: 3, offer: 12, day: 2, hour: "19:00", price: 8, status: "ממתינה", mine: false, who: "אדם", note: "יש לי מצגת בגאולוגיה ביום חמישי, אשמח לעזרה!" });
  return s;
}

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || noaState(); }
  catch (error) { return noaState(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (error) { showMessage("הדפדפן חוסם שמירה, השינוי יישמר רק בדף הזה"); }
}
let state = load();

// ---------- עזרים ----------
function byId(id) { return document.getElementById(id); }

// טקסט שהמשתמש כתב מוצג תמיד כטקסט, ולא כקוד
function safe(text) {
  const p = document.createElement("p");
  p.textContent = text;
  return p.innerHTML.replace(/"/g, "&quot;");
}

function allOffers() { return state.myOffers.concat(OFFERS).map(o => Object.assign({}, o, state.edits[o.id])); }
function statusOf(offer) {
  if (state.suspended.includes(offer.by)) return "הוסרה";
  return state.offerStatus[offer.id] || "פעילה";
}
// מה שמוצג בחיפוש, במפה ובדף הבית: רק הצעות פעילות שלא הוסתרו
function openOffers() { return allOffers().filter(o => statusOf(o) === "פעילה" && !state.hidden.includes(o.id)); }
function findOffer(id) { return allOffers().find(o => o.id === Number(id)); }
function isMine(offer) { return offer.by === "me" || (offer.by === "noa" && state.isNoa); }
function personOf(offer) {
  if (offer.by === "me" || isMine(offer)) return { name: state.name, study: state.study, about: state.about };
  return USERS[offer.by];
}
function categoryName(id) { return CATEGORIES.find(c => c.id === id).name; }

function dateOf(day) {
  const d = new Date();
  d.setDate(d.getDate() + day);
  return d;
}
function dayText(day) {
  if (day === 0) return "היום";
  if (day === 1) return "מחר";
  return dateOf(day).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" });
}

// מטבע הקרדיט: עיגול עם סמל החיצים. size = הגודל בפיקסלים
function coin(size) {
  return `<img class="coin" src="images/coin.png" width="${size}" height="${size}" alt="">`;
}
// מחיר עם מטבע. המילה נשארת לקוראי מסך.
function priceTag(amount, size) {
  return `<span class="tag">${coin(size || 24)}<b>${amount}</b><span class="hidden"> קרדיטים</span></span>`;
}

function balance() { return state.moves.reduce((sum, m) => sum + m.amount, 0); }
function frozen() {
  return state.requests.filter(r => r.mine && ["ממתינה", "אושרה", "במחלוקת"].includes(r.status)).reduce((sum, r) => sum + r.price, 0);
}
function addMove(type, amount, about) { state.moves.push({ type: type, amount: amount, about: about, day: 0 }); }

function stars(offer) {
  if (!offer.count) return `<span class="new">חדש</span>`;
  return `<span class="stars"><b aria-hidden="true">★</b> ${offer.rating} <small>(${offer.count})</small></span>`;
}
function avatar(name) {
  if (name === state.name && state.photo) return `<img class="avatar" src="${state.photo}" alt="">`;
  return `<span class="avatar" aria-hidden="true">${safe(name).charAt(0)}</span>`;
}

// ---------- שלוש נקודות בכל הצעה: מועדפים, דיווח, אל תציג לי יותר ----------
function dotsButton(offer) {
  if (isMine(offer)) return "";
  return `<button class="dots" type="button" data-dots="${offer.id}" aria-haspopup="true" aria-label="עוד פעולות: ${safe(offer.title)}">⋯</button>`;
}
function closeDots() { if (byId("dots-menu")) byId("dots-menu").remove(); }
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-dots]");
  const wasOpen = byId("dots-menu") && button && byId("dots-menu").dataset.offer === button.dataset.dots;
  closeDots();
  if (!button || wasOpen) return;
  const id = button.dataset.dots;
  const liked = state.favorites.includes(Number(id));
  const menu = document.createElement("div");
  menu.id = "dots-menu";
  menu.dataset.offer = id;
  menu.innerHTML = `<button type="button" data-heart="${id}">${liked ? "הסרה מהמועדפים" : "הוספה למועדפים"}</button>
    <button type="button" data-report="${id}">דיווח</button>
    <button type="button" data-hide="${id}">אל תציג לי יותר</button>`;
  document.body.append(menu);
  const place = button.getBoundingClientRect();   // התפריט נפתח מתחת לכפתור
  menu.style.top = place.bottom + window.scrollY + 6 + "px";
  menu.style.left = Math.max(12, place.right - menu.offsetWidth) + "px";
  menu.querySelector("button").focus();
});
document.addEventListener("keydown", function (event) { if (event.key === "Escape") closeDots(); });
// הדיווח עצמו נכתב בדף ההצעה
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-report]");
  if (!button) return;
  if (byId("report") && byId("order")) { byId("report").showModal(); return; }
  sessionStorage.setItem("report", "yes");
  location.href = "offer.html#offer-" + button.dataset.report;
});

// ---------- תצוגה מקדימה אחידה של הצעה (US-9) ----------
function offerCard(offer, reason) {
  const liked = state.favorites.includes(offer.id);
  const when = offer.fixed ? `${dayText(offer.slots[0][0])}, ${offer.slots[0][1]}` : "מועד גמיש";
  return `<article class="card" data-card="${offer.id}">
    <a class="cover" href="offer.html#offer-${offer.id}" tabindex="-1" aria-hidden="true">${coverOf(offer)}</a>
    <button class="like" type="button" data-like="${offer.id}" aria-pressed="${liked}" aria-label="שמירה במועדפים: ${safe(offer.title)}">${liked ? "♥" : "♡"}</button>
    ${dotsButton(offer)}
    <div class="info">
      <h3><a href="offer.html#offer-${offer.id}">${safe(offer.title)}</a></h3>
      <p class="muted">${safe(personOf(offer).name)} · ${when}</p>
      <p class="line"><strong class="price">${priceTag(offer.price, 26)}</strong>${stars(offer)}</p>
      ${reason ? `<p class="reason">${reason}</p>` : ""}
    </div>
  </article>`;
}

document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-like], [data-heart]");
  if (!button) return;
  const id = Number(button.dataset.like || button.dataset.heart);
  const liked = state.favorites.includes(id);
  state.favorites = liked ? state.favorites.filter(f => f !== id) : [id].concat(state.favorites);
  save();
  document.querySelectorAll(`[data-like="${id}"]`).forEach(function (b) {
    b.setAttribute("aria-pressed", !liked);
    b.textContent = liked ? "♡" : "♥";
    if (!liked) play(b, "pop");
  });
  showMessage(liked ? "הוסר מהמועדפים" : "נשמר במועדפים");
});

// הסתרת הצעה, עם אפשרות לחזור בך (FR-30)
document.addEventListener("click", function (event) {
  const button = event.target.closest("[data-hide]");
  if (!button) return;
  const id = Number(button.dataset.hide);
  state.hidden.push(id);
  save();
  const cards = document.querySelectorAll(`[data-card="${id}"]`);
  cards.forEach(c => c.classList.add("leaving"));
  setTimeout(() => cards.forEach(c => c.hidden = true), 300);
  showMessage("ההצעה לא תוצג לך יותר, וההמלצות יתעדכנו", function () {
    state.hidden = state.hidden.filter(h => h !== id);
    save();
    cards.forEach(function (c) { c.hidden = false; c.classList.remove("leaving"); });
  });
});

// ---------- העלאת תמונה (FR-32) ----------
// בודקת סוג וגודל, ומקטינה כדי שהתמונה תיכנס לזיכרון הדפדפן
function readPicture(file, width, done, fail) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    fail("אפשר להעלות רק JPG, PNG או WebP, עד 5MB");
    return;
  }
  const picked = new Image();
  picked.onload = function () {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = width * picked.height / picked.width;
    canvas.getContext("2d").drawImage(picked, 0, 0, canvas.width, canvas.height);
    done(canvas.toDataURL("image/jpeg", 0.75));
  };
  picked.onerror = () => fail("לא הצלחנו לקרוא את הקובץ");
  picked.src = URL.createObjectURL(file);
}
// תמונת פרופיל מוצגת לאחרים רק אחרי אישור
function setPhoto(picture) {
  state.photo = picture;
  state.photoOk = false;
  state.admin = state.admin.filter(t => !t.photo);
  state.admin.push({ id: Date.now(), kind: "image", photo: true, title: "תמונת פרופיל חדשה", text: "הבדיקה האוטומטית ביקשה מבט אנושי.", from: state.name });
}

// ---------- תחומים עם ציורים, נפתחים בלחיצה על שדה החיפוש ----------
function suggestCategories(input) {
  const box = document.createElement("div");
  box.className = "suggest";
  box.hidden = true;
  box.innerHTML = `<p>מה מעניין אותך?</p><div>${CATEGORIES.map(c => `<a href="search.html#${c.id}"><span style="background:${ART[c.id][0]}">${artOf(c.id)}</span>${c.name}</a>`).join("")}</div>`;
  input.after(box);
  const area = input.parentElement;
  const show = () => box.hidden = input.value.trim() !== "";
  input.addEventListener("click", show);
  input.addEventListener("input", show);
  area.addEventListener("focusout", function (event) { if (!box.contains(event.relatedTarget)) box.hidden = true; });
  area.addEventListener("keydown", function (event) { if (event.key === "Escape") box.hidden = true; });
}

// ---------- אנימציות קטנות ----------
// מפעילה אנימציה פעם אחת על רכיב
function play(element, name) {
  element.classList.remove(name);
  void element.offsetWidth;   // מאפשר להפעיל שוב את אותה אנימציה
  element.classList.add(name);
}
// היתרה בכותרת סופרת מהמספר הישן לחדש, והמטבע מסתובב
let shownBalance = Number(sessionStorage.getItem("balance") || balance());
function countBalance() {
  const from = shownBalance;
  const to = balance();
  shownBalance = to;
  sessionStorage.setItem("balance", to);
  if (from === to) return;
  play(document.querySelector(".coins .coin"), "spin");
  const start = performance.now();
  function step(now) {
    const part = Math.min(1, (now - start) / 700);
    const number = byId("coins");
    if (number) number.textContent = Math.round(from + (to - from) * part);
    if (part < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ---------- הודעה קצרה בתחתית המסך ----------
let messageTimer;
function showMessage(text, undo) {
  let box = byId("message");
  if (!box) {
    box = document.createElement("p");
    box.id = "message";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  box.textContent = text;
  if (undo) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "ביטול";
    button.addEventListener("click", function () { undo(); box.classList.remove("show"); });
    box.append(button);
  }
  box.classList.add("show");
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => box.classList.remove("show"), undo ? 6000 : 3000);
}

// ---------- כותרת, תפריט ותחתית ----------
const LINKS = [["home.html", "בית"], ["search.html", "חיפוש"], ["publish.html", "הצעה חדשה"], ["activities.html", "הפעילויות שלי"], ["credits.html", "קרדיטים"]];

// מה שבתפריט ההמבורגר
const SIDE = [["profile.html", "הפרופיל שלי"], ["quiz.html", "מה אפשר להציע?"], ["credits.html#rules", "כללי הקרדיטים"], ["help.html", "שאלות ותשובות"], ["help.html#contact", "צור קשר"], ["admin.html", "מסך מנהל המערכת"], ["index.html", "התנתקות"]];

function drawHeader() {
  const here = location.pathname.split("/").pop();
  const unseen = state.notes.filter(n => !n.seen).length;
  const links = LINKS.map(l => `<a href="${l[0]}"${l[0] === here ? ' aria-current="page"' : ""}>${l[1]}</a>`).join("");
  byId("top").innerHTML = `<div class="wrap bar">
    <a class="logo" href="home.html" aria-label="SwapIt, דף הבית"><img src="images/logo.svg" alt=""><span dir="ltr">Swap<b>It</b></span></a>
    <nav aria-label="ראשי">${links}</nav>
    <a class="coins" href="credits.html">${coin(30)}<b id="coins">${balance()}</b><span class="hidden"> קרדיטים</span></a>
    <button type="button" class="bell" id="bell" aria-expanded="false" aria-label="התראות: ${unseen} חדשות"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${unseen ? `<i>${unseen}</i>` : ""}</button>
    <a class="me" href="profile.html" aria-label="הפרופיל שלי">${avatar(state.name)}</a>
    <button type="button" class="burger" id="burger" aria-expanded="false" aria-label="תפריט"><span></span><span></span><span></span></button>
    <nav id="side" aria-label="עוד" hidden>${SIDE.map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}</nav>
    <div id="notes" hidden><h2>התראות</h2><ul>${state.notes.map(n => `<li${n.seen ? "" : ' class="fresh"'}><a href="${n.link}">${safe(n.text)}</a></li>`).join("") || "<li>אין התראות</li>"}</ul></div>
  </div>`;
  byId("burger").addEventListener("click", function () {
    const open = byId("side").hidden;
    byId("side").hidden = !open;
    byId("notes").hidden = true;
    byId("burger").setAttribute("aria-expanded", open);
  });
  byId("bell").addEventListener("click", function () {
    byId("side").hidden = true;
    byId("burger").setAttribute("aria-expanded", false);
    const open = byId("notes").hidden;
    byId("notes").hidden = !open;
    byId("bell").setAttribute("aria-expanded", open);
    if (!open) return;
    state.notes.forEach(n => n.seen = true);
    save();
    if (document.querySelector("#bell i")) document.querySelector("#bell i").remove();
  });
  countBalance();
}
// התראה חדשה (FR-10). מוצגת בפעמון, ונשארת ברשימה.
function notify(text, link) {
  state.notes.unshift({ text: text, link: link });
  save();
  drawHeader();
  play(byId("bell"), "ring");
}
function drawFooter() {
  byId("bottom").innerHTML = `<div class="wrap"><p>הדמיה של פרויקט גמר. האנשים וההצעות בדויים, והנתונים נשמרים רק בדפדפן שלך.</p>
    <button type="button" id="reset" class="link">להתחיל את ההדמיה מחדש</button></div>`;
  byId("reset").addEventListener("click", function () {
    state = noaState();
    save();
    location.href = "index.html";
  });
}
if (byId("top")) drawHeader();
if (byId("bottom")) drawFooter();

// ---------- הדרכת פתיחה בשלושה שלבים (FR-24) ----------
const GUIDE = [
  ["נותנים", "מפרסמים משהו שאת יודעת לעשות. על כל מפגש שהתקיים מקבלים קרדיטים, בערך 10 לשעה."],
  ["מקבלים", "מחפשים הצעה, בוחרים מועד ומבקשים. הקרדיטים מוקפאים, ועוברים רק אחרי המפגש."],
  ["שומרים זה על זה", "אחרי כל מפגש מדרגים. משהו לא תקין? אפשר לדווח מכל הצעה ומכל פרופיל."]
];
function showGuide() {
  let step = 0;
  const box = document.createElement("dialog");
  box.className = "guide";
  function drawStep() {
    const last = step === GUIDE.length - 1;
    box.innerHTML = `${coin(96)}<p class="muted">${step + 1} מתוך ${GUIDE.length}</p><h2>${GUIDE[step][0]}</h2><p>${GUIDE[step][1]}</p>
      <div class="line"><button type="button" class="main" data-step="1">${last ? "מתחילים" : "הבא"}</button>
      ${step ? `<button type="button" class="second" data-step="-1">הקודם</button>` : ""}
      ${last ? `<a href="quiz.html">מה אני יכולה להציע?</a>` : `<button type="button" class="link" data-step="9">דילוג</button>`}</div>`;
    play(box.querySelector(".coin"), "spin");
  }
  box.addEventListener("click", function (event) {
    if (!event.target.dataset.step) return;
    step += Number(event.target.dataset.step);
    if (step >= GUIDE.length) box.close();
    else drawStep();
  });
  box.addEventListener("close", function () {
    state.guideSeen = true;
    save();
    box.remove();
  });
  drawStep();
  document.body.append(box);
  box.showModal();
}

// הכניסה של הכרטיסים מונפשת רק כשהדף נפתח, ולא בכל סינון
setTimeout(() => document.body.classList.add("ready"), 900);
