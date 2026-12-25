// פרופיל שלי, או של סטודנט אחר (US-2, 3, 4, 6, 7, 8, 19)

const user = location.hash.slice(1);
const who = USERS[user];
const me = !who;
const OPEN = ["ממתינה", "אושרה", "במחלוקת"];

function showOther() {
  if (state.suspended.includes(user)) {   // פרופיל של משתמש מושעה אינו מוצג
    byId("profile").innerHTML = `<p class="empty">הפרופיל הזה לא זמין כרגע. <a href="search.html">לחיפוש הצעות</a></p>`;
    return;
  }
  const offers = openOffers().filter(o => !isMine(o) && o.by === user);
  const rated = offers.filter(o => o.count);
  const count = rated.reduce((sum, o) => sum + o.count, 0);
  const average = count ? (rated.reduce((sum, o) => sum + o.rating * o.count, 0) / count).toFixed(1) : 0;
  const words = offers.flatMap(o => o.reviews.map(r => ({ from: r[0], stars: r[1], text: r[2], about: o.title })));
  byId("profile").innerHTML = `
    <section class="person large">${avatar(who.name)}<div><h1>${safe(who.name)}</h1>
      <p class="muted">${safe(who.study)} · אוניברסיטת בן־גוריון בנגב</p>
      <p>${stars({ count: count, rating: average })}</p><p class="lead">${safe(who.about)}</p>
      <button type="button" class="link" id="report-user">דיווח על ${safe(who.name)}</button></div></section>
    <section class="group"><h2>מה אפשר לקבל</h2><div class="grid">${offers.map(o => offerCard(o)).join("") || `<p class="empty">אין כרגע הצעות פעילות.</p>`}</div></section>
    ${words.length ? `<section class="group"><h2>מה אומרים</h2>${words.map(r => `<blockquote><p>${safe(r.text)}</p><footer>${safe(r.from)} · ${safe(r.about)} · <span class="stars"><b>★</b> ${r.stars}</span></footer></blockquote>`).join("")}</section>` : ""}
    <dialog id="report"><form method="dialog"><h2>דיווח על ${safe(who.name)}</h2>
      <label for="why">מה קרה?</label><textarea id="why" rows="3" maxlength="500"></textarea>
      <p class="error" id="why-error" role="alert"></p>
      <div class="line"><button class="main" value="send">שליחת הדיווח</button><button class="second" value="close">חזרה</button></div></form></dialog>`;
  byId("report-user").addEventListener("click", () => byId("report").showModal());
  byId("report").addEventListener("submit", function (event) {
    if (event.submitter.value !== "send") return;
    if (!byId("why").value.trim()) {
      event.preventDefault();
      byId("why-error").textContent = "צריך לכתוב מה קרה";
      return;
    }
    const first = allOffers().find(o => o.by === user);
    state.admin.push({ id: Date.now(), kind: "report", offer: first.id, title: "דיווח על " + who.name, text: byId("why").value.trim(), from: state.name });
    save();
    showMessage("הדיווח נשלח למנהל המערכת");
  });
}

// ההצעות שלי: סטטוס, בקשות, ומה אפשר לעשות
function myOffer(offer) {
  const status = statusOf(offer);
  const requests = state.requests.filter(r => !r.mine && r.offer === offer.id);
  const waiting = requests.filter(r => OPEN.includes(r.status)).length;
  return `<li class="activity" data-id="${offer.id}"><div class="photo">${coverOf(offer)}</div>
    <div><p class="status ${status === "פעילה" ? "yes" : ""}">${status}</p><h3><a href="offer.html#offer-${offer.id}">${safe(offer.title)}</a></h3>
      <p class="muted">${priceTag(offer.price, 20)} · ${!requests.length ? "עוד אין בקשות" : requests.length === 1 ? "בקשה אחת" : requests.length + " בקשות"}${waiting ? `, <a href="activities.html#gave">${waiting === 1 ? "אחת מחכה" : waiting + " מחכות"} לך</a>` : ""}</p></div>
    <div class="actions"><a class="second" href="publish.html#edit-${offer.id}">עריכה</a>
      ${status === "פעילה" ? `<button type="button" class="second" data-do="מושהית">השהיה</button>` : status === "מושהית" ? `<button type="button" class="main" data-do="פעילה">החזרה לפעילה</button>` : ""}
      <button type="button" class="link" data-do="הוסרה">הסרה</button></div></li>`;
}

function myRating(offers) {
  const count = offers.reduce((sum, o) => sum + o.count, 0);
  return { count: count, rating: count ? Math.round(offers.reduce((sum, o) => sum + o.rating * o.count, 0) / count * 10) / 10 : 0 };
}

function showMe() {
  const mine = allOffers().filter(o => isMine(o) && statusOf(o) !== "הוסרה");
  const liked = state.favorites.map(findOffer).filter(o => statusOf(o) === "פעילה");
  const hidden = state.hidden.map(findOffer);
  const got = mine.flatMap(o => o.reviews);
  byId("profile").innerHTML = `
    <section class="person large">${avatar(state.name)}<div><h1>${safe(state.name)}</h1>
      <p class="muted">${safe(state.study)} · אוניברסיטת בן־גוריון בנגב</p>
      <p>${stars(myRating(mine))}</p>
      <p>${safe(state.about) || "עוד לא כתבת על עצמך."}</p>
      ${state.photo && !state.photoOk ? `<p class="help">התמונה שלך בבדיקה, ורק את רואה אותה.</p>` : ""}
      <p class="line buttons"><a class="second" href="activities.html#gave">פעילויות שיזמתי</a><a class="second" href="activities.html">פעילויות שהשתתפתי בהן</a></p>
      <details id="edit"><summary>עריכת הפרטים</summary><form id="edit-form" novalidate>
        <label for="photo">תמונה</label><input type="file" id="photo" accept="image/jpeg,image/png,image/webp">
        <label for="name">שם מלא</label><input type="text" id="name" value="${safe(state.name)}" maxlength="60">
        <label for="study">תחום לימודים</label><input type="text" id="study" value="${safe(state.study)}" maxlength="80">
        <label for="phone">טלפון</label><input type="tel" id="phone" dir="ltr" value="${safe(state.phone)}">
        <label for="about">כמה מילים עליי</label><textarea id="about" rows="3" maxlength="300">${safe(state.about)}</textarea>
        <fieldset><legend>מה מעניין אותי</legend><div class="chips" id="interests">${CATEGORIES.map(c => `<label class="chip"><input type="checkbox" value="${c.id}"${state.interests.includes(c.id) ? " checked" : ""}>${c.name}</label>`).join("")}</div></fieldset>
        <label class="check"><input type="checkbox" id="personal"${state.personal ? " checked" : ""}> להציג לי המלצות אישיות בדף הבית</label>
        <p class="error" id="edit-error" role="alert"></p>
        <button class="main">שמירה</button></form></details></div></section>
    <section class="group"><div class="line"><h2>ההצעות שלי</h2><a href="quiz.html">מה עוד אפשר להציע?</a></div>
      <ul class="activities" id="mine">${mine.map(myOffer).join("") || `<li class="empty">עוד לא פרסמת הצעה. <a href="publish.html">לפרסם את הראשונה</a></li>`}</ul></section>
    ${liked.length ? `<section class="group"><h2>המועדפים שלי</h2><div class="grid">${liked.map(o => offerCard(o)).join("")}</div></section>` : ""}
    ${hidden.length ? `<section class="group"><h2>הצעות שהסתרתי</h2><ul class="moves" id="hidden">${hidden.map(o => `<li><span>${safe(o.title)}</span><button type="button" class="second" data-back="${o.id}">להציג שוב</button></li>`).join("")}</ul></section>` : ""}
    ${got.length ? `<section class="group"><h2>מה אמרו עליי</h2>${got.map(r => `<blockquote><p>${safe(r[2])}</p><footer>${safe(r[0])} · <span class="stars"><b>★</b> ${r[1]}</span></footer></blockquote>`).join("")}</section>` : ""}
    <section class="group"><button type="button" class="link" id="close-account">סגירת החשבון</button>
      <p class="error" id="close-error" role="alert"></p></section>
    <dialog id="close"><form method="dialog"><h2>לסגור את החשבון?</h2>
      <p>ההצעות שלך יוצאות מהחיפוש, והפרטים האישיים נמחקים בתוך 30 יום. דירוגים שכתבת נשארים בלי השם שלך. אי אפשר להמיר את הקרדיטים שנשארו לכסף.</p>
      <div class="line"><button class="main" value="yes">סגירת החשבון</button><button class="second" value="no">חזרה</button></div></form></dialog>`;
  byId("photo").addEventListener("change", function () {
    if (!byId("photo").files[0]) return;
    readPicture(byId("photo").files[0], 300, function (picture) {
      setPhoto(picture);
      save();
      drawHeader();
      showMe();
      showMessage("התמונה נשמרה ונשלחה לבדיקה");
    }, error => byId("edit-error").textContent = error);
  });
  byId("edit-form").addEventListener("submit", saveDetails);
  byId("close-account").addEventListener("click", function () {
    const open = state.requests.filter(r => OPEN.includes(r.status));
    if (open.length) byId("close-error").innerHTML = `קודם צריך לסיים או לבטל: ${open.map(r => safe(findOffer(r.offer).title)).join(", ")}. <a href="activities.html${open[0].mine ? "" : "#gave"}">לפעילויות שלי</a>`;
    else byId("close").showModal();
  });
  byId("close").addEventListener("submit", function (event) {
    if (event.submitter.value !== "yes") return;
    localStorage.removeItem(KEY);
    location.href = "index.html";
  });
}

function saveDetails(event) {
  event.preventDefault();
  const name = byId("name").value.trim();
  const study = byId("study").value.trim();
  const phone = byId("phone").value.trim();
  let error = "";
  if (!name) error = "חסר שם מלא";
  else if (!study) error = "חסר תחום לימודים";
  else if (!/^\d{9,10}$/.test(phone.replace(/-/g, ""))) error = "בטלפון צריכות להיות 9 או 10 ספרות";
  byId("edit-error").textContent = error;
  if (error) return;
  state.name = name;
  state.study = study;
  state.phone = phone;
  state.about = byId("about").value.trim();
  state.personal = byId("personal").checked;
  state.interests = [...document.querySelectorAll("#interests input:checked")].map(i => i.value);
  save();
  drawHeader();
  showMe();
  showMessage("הפרופיל נשמר");
}

byId("profile").addEventListener("click", function (event) {
  const button = event.target;
  if (button.dataset.back) {
    state.hidden = state.hidden.filter(id => id !== Number(button.dataset.back));
    save();
    showMe();
    return;
  }
  if (!button.dataset.do) return;
  const id = Number(button.closest("[data-id]").dataset.id);
  const before = state.offerStatus[id];
  if (button.dataset.do === "הוסרה" && state.requests.some(r => !r.mine && r.offer === id && OPEN.includes(r.status))) {
    showMessage("יש להצעה בקשות פתוחות. קודם צריך לסיים או לבטל אותן.");
    return;
  }
  state.offerStatus[id] = button.dataset.do;
  save();
  showMe();
  const status = document.querySelector(`[data-id="${id}"] .status`);
  if (status) play(status, "pop");
  showMessage("ההצעה עכשיו " + button.dataset.do, function () {
    state.offerStatus[id] = before || "פעילה";
    save();
    showMe();
  });
});

if (me) showMe();
else showOther();
