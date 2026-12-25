// דף הבית (US-28)

byId("hello").textContent = `היי ${state.name.split(" ")[0]}, מה בא לך לקבל היום?`;

byId("home-search").addEventListener("submit", function (event) {
  event.preventDefault();
  sessionStorage.setItem("words", byId("words").value);
  location.href = "search.html";
});
suggestCategories(byId("words"));
byId("categories").innerHTML = CATEGORIES.map(c => `<a class="chip" href="search.html#${c.id}">${c.name}</a>`).join("");

// הפעילויות הקרובות
const coming = state.requests.filter(r => r.day >= 0 && r.status === "אושרה").sort((a, b) => a.day - b.day);
const waiting = state.requests.filter(r => !r.mine && r.status === "ממתינה").length;
if (coming.length) {
  const offer = findOffer(coming[0].offer);
  byId("next").innerHTML = `<div class="photo">${coverOf(offer)}</div><div><p>הפעילות הבאה שלך</p><h2>${safe(offer.title)}</h2>
    <p>${dayText(coming[0].day)}, ${coming[0].hour}</p>${coming.slice(1, 3).map(r => `<p>אחר כך: <a href="offer.html#offer-${r.offer}">${safe(findOffer(r.offer).title)}</a>, ${dayText(r.day)}</p>`).join("")}<p class="line buttons"><a class="main" href="activities.html">לפרטים</a><a class="second" href="publish.html">הוספת שירות</a></p></div>`;
} else {
  byId("next").innerHTML = `<div>${coin(84)}<h2>יש לך ${balance()} קרדיטים</h2>
    <p>${waiting ? "מישהו מחכה לתשובה שלך על בקשה." : "זה הזמן לבחור משהו חדש."}</p>
    <p class="line buttons">${waiting ? `<a class="main" href="activities.html#gave">לבקשה</a>` : ""}<a class="${waiting ? "second" : "main"}" href="publish.html">הוספת שירות</a></p></div>`;
}

// ארבע קבוצות, בסדר שנקבע בדרישות. קבוצה ריקה לא מוצגת.
const isFull = o => o.fixed && o.slots.every(s => s[2] >= o.max);
const others = openOffers().filter(o => !isMine(o) && !isFull(o));
const pastIds = state.requests.filter(r => r.mine && r.status === "בוצעה").map(r => r.offer);
const forMe = state.personal ? others.filter(o => state.interests.includes(o.cat)) : [];

function drawGroup(title, offers, reason) {
  if (!offers.length) return "";
  return `<section class="group"><div class="line"><h2>${title}</h2><a href="search.html">לכל ההצעות</a></div>
    <div class="grid">${offers.slice(0, 4).map(o => offerCard(o, reason ? reason(o) : "")).join("")}</div></section>`;
}
byId("groups").innerHTML =
  drawGroup("הזמנת בעבר", pastIds.map(findOffer).filter(o => statusOf(o) === "פעילה").reverse()) +
  drawGroup("בקרבת מקום", others.filter(o => o.km !== null).sort((a, b) => a.km - b.km), o => `${o.km} ק"מ מהקמפוס`) +
  drawGroup("שירותים מובילים", others.filter(o => o.count >= 3 && o.rating >= 4).sort((a, b) => b.rating - a.rating)) +
  drawGroup("שירותים עבורך", forMe.length ? forMe : others.slice(5), o => forMe.length ? `כי סימנת עניין ב${categoryName(o.cat)}` : "מבוקש עכשיו בקהילה");

// שאלון, הזמנת חבר ופעילות הקהילה (FR-25, FR-37, FR-21)
byId("groups").innerHTML += `<section class="group more">
  <div><h2>מה אפשר לקבל ממך?</h2><p>שמונה שאלות קצרות, ובסוף כמה רעיונות לשירות שתוכלי להציע.</p><a class="main" href="quiz.html">לשאלון</a></div>
  <div><h2>מכירים חברים שיכולים לתת שירות?</h2><p>שולחים קישור, והוא נרשם עם הדוא"ל האוניברסיטאי שלו.</p><button type="button" class="second" id="invite">העתקת קישור הזמנה</button></div>
  <div><h2>מה קורה בקהילה</h2><p><b>${COMMUNITY.week}</b> שירותים השבוע, <b>${COMMUNITY.month}</b> החודש, <b>${openOffers().length}</b> הצעות פעילות.</p><p class="muted">הכי פעילים: ${COMMUNITY.top.join(", ")}</p></div>
</section>`;
byId("invite").addEventListener("click", function () {
  const link = location.href.replace(/home\.html.*/, "index.html");
  if (navigator.clipboard) navigator.clipboard.writeText(link).then(() => showMessage("הקישור הועתק"), () => showMessage(link));
  else showMessage(link);
});

if (!state.guideSeen) showGuide();
