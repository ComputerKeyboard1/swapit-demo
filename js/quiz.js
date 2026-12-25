// שאלון אפיון: מה אני יכולה להציע? (US-27)

const QUESTIONS = [
  { text: "באילו קורסים הצלחת?", many: true, answers: ["סטטיסטיקה", "מתמטיקה", "כתיבה אקדמית", "תכנות", "אף אחד במיוחד"] },
  { text: "מה כיף לך לעשות בזמן הפנוי?", many: true, answers: ["ספורט", "בישול ואפייה", "ציור ויצירה", "צילום", "מוזיקה"] },
  { text: "מה את יודעת לעשות בידיים או במחשב?", many: true, answers: ["לסדר מחשב", "לעצב מצגות", "לספר או לאפר", "לתקן ולהרכיב", "לנהוג ברכב גדול"] },
  { text: "באיזו שפה נוח לך לדבר שעה שלמה?", many: true, answers: ["אנגלית", "ערבית", "רוסית", "ספרדית", "רק עברית"] },
  { text: "כבר לימדת או הדרכת מישהו?", answers: ["כן, הרבה", "כמה פעמים", "עוד לא"] },
  { text: "במה חברים מבקשים ממך עזרה?", many: true, answers: ["בלימודים", "במחשב", "בקורות חיים", "בהובלות", "בעצות לבישול"] },
  { text: "כמה זמן פנוי יש לך בשבוע?", answers: ["חצי שעה", "שעה", "שעתיים ומעלה"] },
  { text: "איך נוח לך להיפגש?", answers: ["פנים אל פנים", "מקוון", "לא משנה לי"] }
];

// כל רעיון מתאים לתשובות מסוימות
const IDEAS = [
  { title: "שיעור פרטי בסטטיסטיקה", cat: "study", from: ["סטטיסטיקה", "בלימודים"] },
  { title: "פותרים יחד תרגילים במתמטיקה", cat: "study", from: ["מתמטיקה", "בלימודים"] },
  { title: "עוברת על עבודה לפני ההגשה", cat: "study", from: ["כתיבה אקדמית"] },
  { title: "צעד ראשון בתכנות", cat: "tech", from: ["תכנות"] },
  { title: "עושה סדר במחשב איטי", cat: "tech", from: ["לסדר מחשב", "במחשב"] },
  { title: "עיצוב מצגת לפני הצגה בכיתה", cat: "tech", from: ["לעצב מצגות"] },
  { title: "שיחה בשפה זרה על קפה", cat: "lang", from: ["אנגלית", "ערבית", "רוסית", "ספרדית"] },
  { title: "ריצה קלה ביחד בקמפוס", cat: "sport", from: ["ספורט"] },
  { title: "מבשלים יחד ארוחה פשוטה", cat: "cook", from: ["בישול ואפייה", "בעצות לבישול"] },
  { title: "ערב ציור רגוע", cat: "craft", from: ["ציור ויצירה"] },
  { title: "תמונת פרופיל טובה לקורות החיים", cat: "craft", from: ["צילום", "בקורות חיים"] },
  { title: "שיעור ראשון על כלי נגינה", cat: "craft", from: ["מוזיקה"] },
  { title: "תסרוקת או איפור לאירוע", cat: "beauty", from: ["לספר או לאפר"] },
  { title: "מרכיבים יחד רהיט", cat: "move", from: ["לתקן ולהרכיב"] },
  { title: "עזרה במעבר דירה קטן", cat: "move", from: ["לנהוג ברכב גדול", "בהובלות"] }
];

let step = Object.keys(state.quiz).length;   // ממשיכים מהשאלה שבה עצרנו

function answersOf(n) { return state.quiz[n] || []; }

function draw() {
  if (step >= QUESTIONS.length) { drawIdeas(); return; }
  const q = QUESTIONS[step];
  byId("quiz").innerHTML = `<p class="muted">שאלה ${step + 1} מתוך ${QUESTIONS.length} · התשובות גלויות רק לך</p>
    <progress max="${QUESTIONS.length}" value="${step}" aria-label="התקדמות בשאלון"></progress>
    <form id="question"><fieldset><legend><h1>${q.text}</h1></legend>
      ${q.many ? `<p class="muted">אפשר לבחור כמה</p>` : ""}
      <div class="chips big">${q.answers.map(a => `<label class="chip"><input type="${q.many ? "checkbox" : "radio"}" name="answer" value="${a}"${answersOf(step).includes(a) ? " checked" : ""}>${a}</label>`).join("")}</div></fieldset>
      <div class="line buttons"><button class="main">${step === QUESTIONS.length - 1 ? "לרעיונות שלי" : "הבא"}</button>
      ${step ? `<button type="button" class="second" id="back">הקודם</button>` : ""}</div></form>`;
  byId("question").addEventListener("submit", function (event) {
    event.preventDefault();
    state.quiz[step] = [...document.querySelectorAll("[name=answer]:checked")].map(i => i.value);
    save();
    step++;
    draw();
  });
  if (byId("back")) byId("back").addEventListener("click", function () { step--; draw(); });
}

function drawIdeas() {
  const all = QUESTIONS.flatMap((q, n) => answersOf(n));
  let ideas = IDEAS.map(i => ({ title: i.title, cat: i.cat, match: i.from.filter(a => all.includes(a)) })).filter(i => i.match.length);
  ideas.sort((a, b) => b.match.length - a.match.length || DEMAND[b.cat] - DEMAND[a.cat]);
  ideas = ideas.slice(0, 5);
  const wanted = CATEGORIES.filter(c => DEMAND[c.id] >= 5);
  const enough = ideas.length > 0;
  byId("quiz").innerHTML = `${coin(84)}<h1>${enough ? "הנה מה שאפשר לקבל ממך" : "אלה התחומים שמבקשים עכשיו"}</h1>
    <p class="muted">${enough ? "אלה רעיונות בלבד. שום דבר לא מתפרסם בלי האישור שלך." : "לא היו מספיק תשובות לרעיון אישי, אז הנה מה שחסר בקהילה."}</p>
    <ul class="ideas">${enough ? ideas.map((i, n) => `<li><div><h2>${i.title}</h2><p class="muted">${categoryName(i.cat)} · כי ענית: ${i.match.join(", ")}</p></div>
      <button type="button" class="main" data-idea="${n}">פתיחת טיוטה</button></li>`).join("")
      : wanted.map(c => `<li><div><h2>${c.name}</h2></div><a class="second" href="search.html#${c.id}">מה כבר מציעים</a></li>`).join("")}</ul>
    <p><button type="button" class="link" id="again">לענות שוב</button> · <button type="button" class="link" id="erase">מחיקת התשובות</button></p>`;
  play(document.querySelector("#quiz .coin"), "spin");
  byId("quiz").querySelectorAll("[data-idea]").forEach(b => b.addEventListener("click", function () {
    sessionStorage.setItem("idea", JSON.stringify(ideas[b.dataset.idea]));
    location.href = "publish.html";
  }));
  byId("again").addEventListener("click", function () { step = 0; draw(); });
  byId("erase").addEventListener("click", function () { state.quiz = {}; save(); step = 0; draw(); showMessage("התשובות נמחקו"); });
}
draw();
