// מפה סכמטית של הסביבה (FR-28). המיקומים בדויים, והמרכז הוא הקמפוס.

// הכיוון של כל הצעה מהקמפוס, במעלות
const DIRECTIONS = { 1: 118, 2: 270, 3: 355, 4: 192, 6: 85, 7: 230, 8: 38, 9: 150, 10: 312 };

// מיקום ההצעה ביחס לקמפוס, בק"מ
function spot(offer) {
  const angle = (DIRECTIONS[offer.id] || 60) * Math.PI / 180;
  return [Math.cos(angle) * offer.km, Math.sin(angle) * offer.km];
}

// range = כמה ק"מ רואים מהמרכז לכל צד
function mapBackground(range) {
  const zoom = 3 / range;
  let roads = "";
  for (let i = -6; i <= 6; i++) roads += `M${i * 90} -700V700M-900 ${i * 80}H900`;
  return `<svg class="art" viewBox="-400 -260 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="-400" y="-260" width="800" height="520" fill="#EFEFF3"/>
    <g transform="scale(${zoom})">
      <path d="M-330 -200h150v110h-150zM150 60h170v130h-170zM-120 120h100v90h-100z" fill="#DDE8CF"/>
      <path d="${roads}" stroke="#fff" stroke-width="12" fill="none"/>
      <path d="M-700 210Q-200 60 40 130T800 -90" stroke="#fff" stroke-width="24" fill="none"/>
      <rect x="-42" y="-34" width="84" height="68" rx="8" fill="#CFC8FA"/>
    </g>
    <circle r="${240}" fill="none" stroke="#14172F" stroke-width="1.5" stroke-dasharray="5 6" opacity=".45"/>
    <text y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#14172F">הקמפוס</text></svg>`;
}

// מיקום בתוך המפה. החישוב של left ו־top נמצא ב־CSS, כי בטלפון המפה ריבועית.
function place(offer, range) {
  const p = spot(offer);
  return `--x:${p[0] * 240 / range};--y:${p[1] * 240 / range}`;
}
