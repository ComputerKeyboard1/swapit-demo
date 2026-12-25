// מסך מנהל המערכת: דיווחים, תמונות ומחלוקות (US-20, US-21, US-40)

const ACTIONS = {
  report: [["remove", "הסרת ההצעה"], ["suspend", "השעיה ל־30 יום"], ["close", "סגירה בלי פעולה"]],
  image: [["approve", "אישור התמונה"], ["reject", "דחיית התמונה"]],
  dispute: [["pay", "הקרדיטים לנותן השירות"], ["refund", "הקרדיטים חוזרים למבקש"]]
};
const KINDS = { report: "דיווח", image: "תמונה", dispute: "מחלוקת" };

function draw() {
  byId("tasks").innerHTML = state.admin.map(function (t) {
    const offer = t.photo ? null : findOffer(t.offer);
    const link = t.photo ? "profile.html" : "offer.html#offer-" + offer.id;
    return `<li class="activity" data-id="${t.id}"><div class="photo">${t.photo ? `<img class="art" src="${state.photo}" alt="">` : coverOf(offer)}</div>
      <div><p class="status">${KINDS[t.kind]}</p><h3><a href="${link}">${safe(t.title)}</a></h3><p>${safe(t.text)}</p><p class="muted">מאת ${safe(t.from)}</p>
        <label for="why-${t.id}">נימוק</label><input type="text" id="why-${t.id}" maxlength="200"><p class="error" role="alert"></p></div>
      <div class="actions">${ACTIONS[t.kind].map(a => `<button type="button" class="second" data-do="${a[0]}">${a[1]}</button>`).join("")}</div></li>`;
  }).join("") || `<li class="empty">הכול טופל. אין דיווחים, תמונות או מחלוקות פתוחות.</li>`;
  byId("log").innerHTML = state.decisions.length ? `<h2>יומן ההחלטות</h2><ul class="moves">${state.decisions.map(d =>
    `<li><div><b>${safe(d.title)}</b><p>${d.action}. ${safe(d.why)}</p></div><time>${d.when}</time></li>`).join("")}</ul>` : "";
}

byId("tasks").addEventListener("click", function (event) {
  const action = event.target.dataset.do;
  if (!action) return;
  const item = event.target.closest("[data-id]");
  const task = state.admin.find(t => t.id === Number(item.dataset.id));
  const why = item.querySelector("input").value.trim();
  if (!why) {   // כל החלטה נרשמת עם נימוק
    item.querySelector(".error").textContent = "צריך לכתוב נימוק להחלטה";
    item.querySelector("input").focus();
    return;
  }
  const offer = findOffer(task.offer);
  if (action === "remove") state.offerStatus[offer.id] = "הוסרה";
  if (action === "suspend") suspend(offer.by);
  if (task.photo) {
    if (action === "approve") state.photoOk = true;
    else state.photo = "";
    state.notes.unshift({ text: `תמונת הפרופיל ${action === "approve" ? "אושרה" : "נדחתה: " + why}`, link: "profile.html" });
  } else if (action === "approve" || action === "reject") {
    if (isMine(offer)) {
      const change = action === "approve" ? { imageOk: true } : { image: "" };
      state.edits[offer.id] = Object.assign({}, state.edits[offer.id], change);
      state.notes.unshift({ text: `התמונה להצעה "${offer.title}" ${action === "approve" ? "אושרה" : "נדחתה: " + why}`, link: "offer.html#offer-" + offer.id });
    }
  }
  if (task.request) settle(state.requests.find(r => r.id === task.request), offer, action === "pay");
  state.admin = state.admin.filter(t => t !== task);
  state.decisions.unshift({ title: task.title, action: event.target.textContent, why: why, when: new Date().toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) });
  save();
  item.classList.add("leaving");
  setTimeout(function () { draw(); drawHeader(); }, 300);
  showMessage("ההחלטה נרשמה ביומן");
});

// משתמש מושעה: ההצעות יוצאות מהחיפוש, והבקשות הפתוחות מתבטלות
function suspend(user) {
  state.suspended.push(user);
  state.requests.forEach(function (r) {
    const offer = findOffer(r.offer);
    if (!r.mine || offer.by !== user || !["ממתינה", "אושרה"].includes(r.status)) return;
    r.status = "בוטלה";
    addMove("שחרור הקפאה", r.price, offer.title);
    state.notes.unshift({ text: `הבקשה "${offer.title}" בוטלה, והקרדיטים חזרו אליך`, link: "activities.html" });
  });
}

// הכרעה במחלוקת: לאן הולכים הקרדיטים
function settle(r, offer, pay) {
  r.status = pay ? "בוצעה" : "לא התקיימה";
  const other = r.mine ? personOf(offer).name : r.who;
  if (r.mine) addMove("שחרור הקפאה", r.price, offer.title);
  if (pay && r.mine) addMove("העברה", -r.price, `${offer.title}, אל ${other}, אחרי הכרעה`);
  if (pay && !r.mine) addMove("העברה", r.price, `${offer.title}, מ${other}, אחרי הכרעה`);
  state.notes.unshift({ text: `הוכרעה המחלוקת על "${offer.title}"`, link: "credits.html" });
}
draw();
