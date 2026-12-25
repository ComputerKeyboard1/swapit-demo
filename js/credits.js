// היתרה וכל התנועות (US-13)

byId("free").textContent = balance();
byId("held").textContent = frozen();
byId("total").textContent = balance() + frozen();

const today = new Date();
const earned = state.moves.filter(m => m.type === "העברה" && m.amount > 0 && dateOf(m.day).getMonth() === today.getMonth());
byId("month").textContent = earned.reduce((sum, m) => sum + m.amount, 0);

byId("moves").innerHTML = state.moves.slice().reverse().map(m => `<li>
  <div><b>${m.type}</b><p>${safe(m.about)}</p></div>
  <time>${dayText(m.day)}</time>
  <strong class="${m.amount > 0 ? "plus" : ""}" dir="ltr">${m.amount > 0 ? "+" : "−"}${Math.abs(m.amount)}</strong></li>`).join("");
