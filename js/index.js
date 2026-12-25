// הרשמה בחמישה שלבים והתחברות (US-1, US-25)

byId("swap").innerHTML = `<div class="one"><img class="art" src="images/yoga.svg" alt=""></div><div class="two">${artOf("study")}</div><div class="three"><img class="art" src="images/pottery.svg" alt=""></div>`;

// סיומות הדוא"ל של המוסדות. כתובת מסיומת אחרת נדחית.
const SCHOOLS = ["bgu.ac.il", "huji.ac.il", "tau.ac.il", "biu.ac.il", "haifa.ac.il", "technion.ac.il", "openu.ac.il", "ariel.ac.il"];

function nextStep(from, to, field) {
  byId(from).hidden = true;
  byId(to).hidden = false;
  byId(field).focus();
}

byId("email-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const parts = byId("email").value.trim().toLowerCase().split("@");
  const ok = parts.length === 2 && parts[0] && SCHOOLS.some(s => parts[1] === s || parts[1].endsWith("." + s));
  byId("email-error").textContent = ok ? "" : "צריך כתובת של אוניברסיטה בישראל, למשל כתובת שמסתיימת ב־bgu.ac.il";
  if (ok) nextStep("email-form", "code-form", "code");
});

let tries = 0;
byId("code-form").addEventListener("submit", function (event) {
  event.preventDefault();
  if (byId("code").value.trim() === "123456" && tries < 5) {
    nextStep("code-form", "details-form", "name");
    return;
  }
  tries++;
  byId("code-error").textContent = tries < 5 ? "הקוד לא נכון. נסי שוב." : "אחרי 5 ניסיונות הקוד מתבטל. צריך לרענן את הדף ולבקש קוד חדש.";
});

byId("interests").innerHTML = CATEGORIES.map(c =>
  `<label class="chip"><input type="checkbox" value="${c.id}">${c.name}</label>`).join("");

let photo = "";
byId("photo").addEventListener("change", function () {
  photo = "";
  if (byId("photo").files[0]) readPicture(byId("photo").files[0], 300, picture => photo = picture, error => byId("details-error").textContent = error);
});

byId("details-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = byId("name").value.trim();
  const study = byId("study").value.trim();
  const phone = byId("phone").value.replace(/-/g, "").trim();
  let error = "";
  if (!name) error = "חסר שם מלא";
  else if (!study) error = "חסר תחום לימודים";
  else if (!/^\d{9,10}$/.test(phone)) error = "בטלפון צריכות להיות 9 או 10 ספרות";
  else if (byId("password").value.length < 8) error = "בסיסמה צריכים להיות לפחות 8 תווים";
  byId("details-error").textContent = error;
  if (error) return;
  state = newStudent(name, study);
  state.phone = byId("phone").value.trim();
  state.about = byId("about").value.trim();
  if (photo) setPhoto(photo);
  save();
  byId("details-form").hidden = true;
  byId("interests-form").hidden = false;
});

byId("interests-form").addEventListener("submit", function (event) {
  event.preventDefault();
  state.interests = [...document.querySelectorAll("#interests input:checked")].map(i => i.value);
  save();
  byId("interests-form").hidden = true;
  byId("quiz-form").hidden = false;
});
byId("quiz-form").addEventListener("submit", function (event) {
  event.preventDefault();
  location.href = event.submitter.value === "quiz" ? "quiz.html" : "home.html";
});

byId("demo").addEventListener("click", function () {
  state = noaState();
  save();
  location.href = "home.html";
});

// ---------- התחברות ----------
function showLogin(login) {
  byId("email-form").hidden = login;
  byId("login-form").hidden = !login;
}
byId("to-login").addEventListener("click", () => showLogin(true));
byId("to-join").addEventListener("click", () => showLogin(false));

byId("login-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const ok = byId("login-email").value.trim().toLowerCase() === "noa@post.bgu.ac.il" && byId("login-password").value === "swapit123";
  // הודעה אחידה, כדי לא לגלות אם הכתובת רשומה
  byId("login-error").textContent = ok ? "" : "הדוא\"ל או הסיסמה לא נכונים";
  if (!ok) return;
  if (!state.isNoa) state = noaState();
  save();
  location.href = "home.html";
});
byId("forgot").addEventListener("click", function () {
  byId("forgot-text").textContent = "אם הכתובת רשומה אצלנו, נשלח אליה קישור חד־פעמי שתקף ל־30 דקות. בהדמיה לא נשלח דוא\"ל.";
});
