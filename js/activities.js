// הפעילויות שלי: אישור, ביטול, העברת קרדיטים ודירוג (US-11, 12, 14, 15, 41)

let mine = location.hash !== "#gave";   // true = שירותים שקיבלתי
let current = null;                     // הפעילות שמאשרים עכשיו

function buttons(r, other) {
  if (r.status === "ממתינה" && r.mine) return `<button class="demo" data-do="accept">להדמיה: ${other} מאשר/ת</button><button class="second" data-do="cancel">ביטול הבקשה</button>`;
  if (r.status === "ממתינה" && r.proposed) return `<button class="demo" data-do="accept">להדמיה: ${other} מאשר/ת את המועד</button>`;
  if (r.status === "ממתינה") return `<button class="main" data-do="accept">אישור</button><button class="second" data-do="propose">הצעת מועד אחר</button><button class="second" data-do="decline">דחייה</button>`;
  if (r.status === "אושרה" && r.day >= 0 && !r.over) return `<button class="demo" data-do="jump">להדמיה: המפגש הסתיים</button><button class="second" data-do="cancel">ביטול המפגש</button>`;
  if (r.status === "אושרה") return `<button class="main" data-do="finish">איך היה? אישור ודירוג</button><button class="second" data-do="missed">לא התקיים</button><button class="link" data-do="dispute">אנחנו לא מסכימים</button>`;
  if (r.status === "בוצעה" && r.mine) return `<a class="second" href="offer.html#offer-${r.offer}">להזמין שוב</a>`;
  return "";
}

function row(r) {
  const offer = findOffer(r.offer);
  const other = r.mine ? personOf(offer) : Object.values(USERS).find(u => u.name === r.who);
  const contact = r.status === "אושרה" ? `<p>טלפון של ${other.name}: <a href="tel:${other.phone}" dir="ltr">${other.phone}</a></p>` : "";
  return `<li class="activity" data-id="${r.id}">
    <div class="photo">${coverOf(offer)}</div>
    <div><p class="status ${r.status === "ממתינה" ? "wait" : r.status === "אושרה" ? "yes" : ""}">${r.over && r.status === "אושרה" ? "מחכה לאישור שלך" : r.status}</p>
      <h3><a href="offer.html#offer-${offer.id}">${safe(offer.title)}</a></h3>
      <p class="muted">${dayText(r.day)}, ${r.hour} · עם ${other.name} · ${priceTag(r.price, 20)}</p>
      ${r.note ? `<p class="note">${safe(r.note)}</p>` : ""}${contact}</div>
    <div class="actions">${buttons(r, other.name)}</div></li>`;
}

function draw() {
  byId("got").setAttribute("aria-pressed", mine);
  byId("gave").setAttribute("aria-pressed", !mine);
  const list = state.requests.filter(r => r.mine === mine);
  const open = list.filter(r => ["ממתינה", "אושרה", "במחלוקת"].includes(r.status)).sort((a, b) => a.day - b.day);
  const past = list.filter(r => !open.includes(r)).sort((a, b) => b.day - a.day);
  byId("list").innerHTML = `<h2>מה מחכה לי</h2>` +
    (open.length ? `<ul class="activities">${open.map(row).join("")}</ul>` :
      `<p class="empty">אין כרגע פעילויות פתוחות. <a href="${mine ? "search.html" : "publish.html"}">${mine ? "לחפש שירות" : "לפרסם הצעה"}</a></p>`) +
    (past.length ? `<h2>מה כבר היה</h2><ul class="activities past">${past.map(row).join("")}</ul>` : "");
  drawHeader();
}

byId("got").addEventListener("click", function () { mine = true; draw(); });
byId("gave").addEventListener("click", function () { mine = false; draw(); });

byId("list").addEventListener("click", function (event) {
  const action = event.target.dataset.do;
  if (!action) return;
  const r = state.requests.find(x => x.id === Number(event.target.closest("[data-id]").dataset.id));
  const offer = findOffer(r.offer);
  if (action === "accept") { r.status = "אושרה"; r.proposed = false; notify(`אושר: ${offer.title}, ${dayText(r.day)} ב־${r.hour}`, "activities.html" + (r.mine ? "" : "#gave")); showMessage("הבקשה אושרה, ופרטי הקשר נחשפו"); }
  if (action === "propose") {   // נותנת השירות מציעה את המועד הפנוי הבא
    const next = offer.slots.find(s => s[0] !== r.day || s[1] !== r.hour);
    r.day = next ? next[0] : r.day + 1;
    r.hour = next ? next[1] : r.hour;
    r.proposed = true;
    showMessage(`הצעת ל${r.who} מועד אחר: ${dayText(r.day)}, ${r.hour}`);
  }
  if (action === "missed") {   // מה קורה לקרדיטים טרם הוכרע (BR-7). בהדמיה הם חוזרים.
    r.status = "לא התקיימה";
    if (r.mine) addMove("שחרור הקפאה", r.price, offer.title);
    showMessage("סומן שהמפגש לא התקיים");
  }
  if (action === "dispute") {
    r.status = "במחלוקת";
    state.admin.push({ id: Date.now(), kind: "dispute", request: r.id, offer: offer.id, title: `מחלוקת: ${offer.title}, ${r.price} קרדיטים`, text: `${state.name} ביקשה הכרעה. הקרדיטים מוקפאים.`, from: state.name });
    showMessage("המחלוקת הועברה למנהל המערכת");
  }
  if (action === "jump") r.over = true;
  if (action === "cancel" || action === "decline") {
    r.status = action === "cancel" ? "בוטלה" : "נדחתה";
    if (r.mine) addMove("שחרור הקפאה", r.price, offer.title);
    showMessage(r.mine ? "בוטל, והקרדיטים חזרו אליך" : "עדכנו את הצד השני");
  }
  if (action === "finish" || action === "jump") {   // כשהמפגש נגמר החלון נפתח לבד
    current = r;
    byId("finish-form").reset();
    byId("finish-error").textContent = "";
    byId("finish-title").textContent = offer.title;
    byId("thanks-row").hidden = !r.mine;
    byId("finish").showModal();
  }
  save();
  draw();
  const changed = document.querySelector(`[data-id="${r.id}"] .status`);
  if (changed) play(changed, "pop");
});

// ---------- אישור שהשירות ניתן ----------
byId("star-row").innerHTML = [1, 2, 3, 4, 5].map(n =>
  `<label><input type="radio" name="stars" value="${n}"><span aria-hidden="true">★</span><span class="hidden">${n} מתוך 5</span></label>`).join("");

byId("finish-form").addEventListener("submit", function (event) {
  if (event.submitter.value !== "ok") return;
  const rate = document.querySelector("input[name=stars]:checked");
  if (!rate) {
    event.preventDefault();
    byId("finish-error").textContent = "צריך לבחור דירוג מ־1 עד 5";
    return;
  }
  // בהדמיה הצד השני תמיד מאשר, ולכן הקרדיטים עוברים מיד
  const offer = findOffer(current.offer);
  const other = current.mine ? personOf(offer).name : current.who;
  current.status = "בוצעה";
  current.day = 0;
  state.reviews.push({ offer: offer.id, about: other, stars: Number(rate.value), text: byId("review").value.trim() });
  if (current.mine) {
    addMove("שחרור הקפאה", current.price, offer.title);
    addMove("העברה", -current.price, `${offer.title}, אל ${other}`);
  } else {
    addMove("העברה", current.price, `${offer.title}, מ${other}`);
  }
  save();
  draw();
  showSwap(current.price, current.mine ? state.name : other, current.mine ? other : state.name);
});

// הקרדיטים עוברים מצד לצד
function showSwap(price, from, to) {
  const box = document.createElement("div");
  box.className = "transfer";
  box.setAttribute("role", "status");
  box.innerHTML = `<div>${avatar(from)}<span class="flying">${coin(84)}</span>${avatar(to)}</div><p>${price} קרדיטים עברו מ${safe(from)} אל ${safe(to)}</p>`;
  for (let i = 0; i < 12; i++) box.innerHTML += `<img class="drop" src="images/coin.png" alt="" style="right:${4 + i * 8}%;animation-delay:${1.6 + (i * 7 % 5) / 8}s">`;
  document.body.append(box);
  setTimeout(() => box.remove(), 3600);
}
draw();
