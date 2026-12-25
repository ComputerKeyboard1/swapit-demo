// דף ההצעה ובקשת השירות (US-10, US-29)

const offer = findOffer(location.hash.replace("#offer-", "")) || OFFERS[0];
const person = personOf(offer);
document.title = offer.title + " | SwapIt";

function slotButton(slot, index) {
  const left = offer.fixed ? offer.max - (slot[2] || 0) : 1;
  const text = `${dayText(slot[0])}, ${slot[1]}`;
  return `<label class="slot"><input type="radio" name="slot" value="${index}"${left < 1 ? " disabled" : ""}>
    <span>${text}</span>${offer.fixed ? `<small>${left < 1 ? "מלא" : `נשארו ${left} מקומות`}</small>` : ""}</label>`;
}

// הסיבה שאי אפשר להירשם, אם יש כזו
function blocked() {
  if (statusOf(offer) !== "פעילה") return `ההצעה כרגע ${statusOf(offer)}, ואי אפשר להירשם אליה.`;
  if (isMine(offer)) return "זו הצעה שלך, אז אי אפשר להירשם אליה.";
  if (balance() < offer.price) return `חסרים לך ${offer.price - balance()} קרדיטים. אפשר לצבור אותם אם תציעי שירות.`;
  return "";
}

byId("offer").innerHTML = `
  <div class="offer-top${offer.image ? " tall" : ""}">${coverOf(offer)}${dotsButton(offer)}</div>
  ${offer.prompt ? `<p class="prompt">הבקשה של ${safe(person.name)}: "${safe(offer.prompt)}"</p>` : ""}
  <div class="columns form-side">
    <div>
      <p class="muted">${categoryName(offer.cat)} · ${offer.minutes} דקות · ${offer.mode}</p>
      <h1>${safe(offer.title)}</h1>
      <p>${stars(offer)}</p>
      <p class="lead">${safe(offer.text)}</p>
      <dl class="facts">
        ${offer.place ? `<div><dt>איפה</dt><dd>${safe(offer.place)}</dd></div>` : `<div><dt>איפה</dt><dd>שיחת וידאו</dd></div>`}
        <div><dt>תיאום</dt><dd>${offer.fixed ? "מועד קבוע" + (offer.repeat ? ", " + offer.repeat : "") : "גמיש, באישור נותן השירות"}</dd></div>
        ${offer.gear ? `<div><dt>ציוד</dt><dd>${safe(offer.gear)}</dd></div>` : ""}
      </dl>
      <section class="person">${avatar(person.name)}<div><h2>${isMine(offer) ? safe(person.name) : `<a href="profile.html#${offer.by}">${safe(person.name)}</a>`}</h2>
        <p class="muted">${safe(person.study)}</p><p>${safe(person.about)}</p></div></section>
      ${offer.fixed ? `<section><h2>מי כבר נרשם</h2><p id="signed"></p></section>` : ""}
      ${offer.km ? `<section class="where"><h2>איפה זה</h2><div class="map small">${mapBackground(3)}<span class="area" style="${place(offer, 3)}"></span></div>
        <p class="line"><span class="muted">${offer.km} ק"מ מהקמפוס, אזור משוער. המקום המדויק נחשף אחרי האישור.</span><a href="search.html#map-${offer.cat}">הצעות דומות על המפה</a></p></section>` : ""}
      <section><h2>מה אומרים</h2>
        ${offer.reviews.map(r => `<blockquote><p>${safe(r[2])}</p><footer>${safe(r[0])} · <span class="stars"><b>★</b> ${r[1]}</span></footer></blockquote>`).join("") || `<p class="muted">עוד אין חוות דעת. ההצעה חדשה.</p>`}
      </section>
    </div>

    <form class="order" id="order">
      <p class="number">${coin(52)}<b>${offer.price}</b> קרדיטים</p>
      <fieldset><legend>מתי נוח לך?</legend>${offer.slots.map(slotButton).join("")}</fieldset>
      <label for="note">הודעה קצרה, אם צריך</label>
      <textarea id="note" rows="2" maxlength="500"></textarea>
      ${offer.fixed ? `<label class="check"><input type="checkbox" id="hide"> להסתיר את השם שלי מרשימת המשתתפים</label>` : ""}
      <p class="line after"><span>היתרה שלך עכשיו</span>${priceTag(balance(), 22)}</p>
      <p class="line after"><span>תישאר אחרי הבקשה</span>${priceTag(Math.max(0, balance() - offer.price), 22)}</p>
      <p class="error" id="order-error" role="alert">${blocked()}</p>
      <button class="main"${blocked() ? " disabled" : ""}>${offer.fixed ? "הרשמה למועד" : "שליחת בקשה"}</button>
      <p class="help">הקרדיטים יוקפאו, ויעברו רק אחרי ששניכם תאשרו שהמפגש התקיים. <a href="credits.html#rules">כללי הקרדיטים</a></p>
    </form>
  </div>`;

byId("order").addEventListener("submit", function (event) {
  event.preventDefault();
  if (blocked()) return;
  const chosen = document.querySelector("input[name=slot]:checked");
  if (!chosen) {
    byId("order-error").textContent = "צריך לבחור מועד";
    return;
  }
  const slot = offer.slots[chosen.value];
  const twice = state.requests.some(r => r.mine && r.offer === offer.id && r.day === slot[0] && r.hour === slot[1] && (r.status === "ממתינה" || r.status === "אושרה"));
  if (twice) {
    byId("order-error").textContent = "כבר ביקשת את המועד הזה";
    return;
  }
  // מועד קבוע מאושר מיד. במועד גמיש מחכים לאישור נותן השירות.
  state.requests.push({ id: Date.now(), offer: offer.id, day: slot[0], hour: slot[1], price: offer.price,
    status: offer.fixed ? "אושרה" : "ממתינה", mine: true, note: byId("note").value.trim() });
  addMove("הקפאה", -offer.price, offer.title);
  notify(offer.fixed ? `נרשמת: ${offer.title}. תזכורת תגיע 24 שעות לפני.` : `הבקשה נשלחה אל ${person.name}: ${offer.title}`, "activities.html");
  location.href = "activities.html";
});

// שמות הנרשמים למועד שנבחר. מי שהסתיר את שמו לא מוצג (BR-16)
function showSigned(index) {
  const count = offer.slots[index][2] || 0;
  byId("signed").textContent = !count ? "עוד אין נרשמים למועד הזה." :
    count === 1 ? `${SIGNED[offer.id % SIGNED.length]}, למועד של ${dayText(offer.slots[index][0])}.` :
    `${SIGNED.slice(0, count - 1).join(", ")}, ועוד מישהו שבחר להסתיר את השם.`;
}
if (offer.fixed) {
  showSigned(0);
  byId("order").addEventListener("change", function () {
    const chosen = document.querySelector("input[name=slot]:checked");
    if (chosen) showSigned(chosen.value);
  });
}

if (sessionStorage.getItem("report")) {   // הגענו מהתפריט של כרטיס
  sessionStorage.removeItem("report");
  byId("report").showModal();
}
byId("report-form").addEventListener("submit", function (event) {
  if (event.submitter.value === "send" && byId("why").value === "אחר" && !byId("more").value.trim()) {
    event.preventDefault();
    byId("report-error").textContent = "כשבוחרים \"אחר\" צריך לכתוב מה קרה";
  }
});
byId("report").addEventListener("close", function () {
  if (byId("report").returnValue !== "send") return;
  if (state.reported.includes(offer.id)) {
    showMessage("כבר דיווחת על ההצעה הזו, והדיווח עדיין בטיפול");
    return;
  }
  state.reported.push(offer.id);
  state.admin.push({ id: Date.now(), kind: "report", offer: offer.id, title: `דיווח על ההצעה: ${offer.title}`, text: `${byId("why").value}. ${byId("more").value.trim()}`, from: state.name });
  save();
  showMessage("הדיווח נשלח למנהל המערכת");
});

// בטלפון: כפתור הרשמה צף, עד שמגיעים לטופס עצמו
if (!blocked()) {
  const float = document.createElement("p");
  float.className = "float";
  float.innerHTML = `${priceTag(offer.price, 34)}<a class="main" href="#order">${offer.fixed ? "הרשמה" : "לבקשת השירות"}</a>`;
  document.body.append(float);
  float.querySelector("a").addEventListener("click", function (event) {
    event.preventDefault();
    byId("order").scrollIntoView({ behavior: "smooth" });
  });
  new IntersectionObserver(e => float.hidden = e[0].isIntersecting).observe(byId("order"));
}
