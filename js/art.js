// איור קבוע לכל תחום, בצבעי המותג
const P = "#8577EE", L = "#D8F36B", K = "#14172F", W = "#FFFFFF", V = "#CFC8FA";

const ART = {
  study: [V, `<rect x="70" y="118" width="180" height="26" rx="6" fill="${K}"/><rect x="84" y="90" width="150" height="28" rx="6" fill="${P}"/><rect x="76" y="64" width="164" height="26" rx="6" fill="${L}"/><path d="M92 77h60M100 104h40M88 131h80" stroke="${W}" stroke-width="5" stroke-linecap="round"/><path d="M206 60 244 14l14 11-38 46-18 6z" fill="${W}"/><path d="M206 60l14 11-18 6z" fill="${K}"/>`],
  lang: [P, `<path d="M52 30h120a14 14 0 0 1 14 14v48a14 14 0 0 1-14 14H98l-26 24v-24H52a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z" fill="${W}"/><path d="M172 74h96a14 14 0 0 1 14 14v42a14 14 0 0 1-14 14h-10v22l-24-22h-62a14 14 0 0 1-14-14V88a14 14 0 0 1 14-14z" fill="${L}"/><text x="112" y="86" font-size="46" font-weight="700" text-anchor="middle" fill="${K}">Hi</text><text x="220" y="124" font-size="38" font-weight="700" text-anchor="middle" fill="${K}">היי</text>`],
  sport: [L, `<rect x="112" y="80" width="96" height="16" rx="8" fill="${K}"/><rect x="76" y="44" width="28" height="88" rx="10" fill="${P}"/><rect x="216" y="44" width="28" height="88" rx="10" fill="${P}"/><rect x="54" y="60" width="22" height="56" rx="9" fill="${K}"/><rect x="244" y="60" width="22" height="56" rx="9" fill="${K}"/><path d="M84 56v40M224 56v40" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".6"/><ellipse cx="160" cy="154" rx="104" ry="7" fill="${K}" opacity=".14"/>`],
  craft: [K, `<ellipse cx="160" cy="146" rx="96" ry="14" fill="${P}"/><path d="M128 40h64c-4 18 30 34 30 62 0 26-22 42-62 42s-62-16-62-42c0-28 34-44 30-62z" fill="${L}"/><ellipse cx="160" cy="40" rx="34" ry="9" fill="${W}"/><path d="M102 88c30 14 86 14 116 0M100 108c32 14 88 14 120 0" stroke="${P}" stroke-width="7" fill="none"/>`],
  beauty: [V, `<path d="M118 34l74 84M202 34l-74 84" stroke="${K}" stroke-width="14" stroke-linecap="round"/><circle cx="112" cy="134" r="20" fill="none" stroke="${P}" stroke-width="13"/><circle cx="208" cy="134" r="20" fill="none" stroke="${P}" stroke-width="13"/><circle cx="160" cy="82" r="7" fill="${L}"/><path d="M246 40h22v92h-22M246 58h-14M246 76h-14M246 94h-14M246 112h-14" stroke="${W}" stroke-width="9" fill="none" stroke-linecap="round"/>`],
  tech: [P, `<rect x="82" y="30" width="156" height="98" rx="12" fill="${K}"/><rect x="94" y="42" width="132" height="74" rx="5" fill="${W}"/><path d="M58 134h204l-10 16H68z" fill="${L}"/><path d="M130 64l-18 15 18 15M190 64l18 15-18 15M168 58l-16 42" stroke="${P}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`],
  cook: [L, `<path d="M212 84h82a9 9 0 0 1 0 20h-82z" fill="${K}"/><circle cx="146" cy="92" r="70" fill="${K}"/><circle cx="146" cy="92" r="56" fill="${P}"/><path d="M106 80c6-22 36-18 42-4s22 6 20 26-30 26-44 18-24-18-18-40z" fill="${W}"/><circle cx="134" cy="92" r="13" fill="${L}"/><circle cx="172" cy="62" r="8" fill="${V}"/><circle cx="184" cy="114" r="7" fill="${V}"/>`],
  move: [V, `<rect x="66" y="74" width="92" height="70" rx="6" fill="${P}"/><rect x="164" y="60" width="96" height="84" rx="6" fill="${K}"/><rect x="100" y="16" width="86" height="56" rx="6" fill="${L}"/><path d="M112 74v24M212 60v28M143 16v18" stroke="${W}" stroke-width="13"/><path d="M182 126h26M80 128h20" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`],
  other: [K, `<circle cx="126" cy="86" r="48" fill="${P}"/><circle cx="196" cy="86" r="48" fill="${L}"/><path d="M161 53a48 48 0 0 1 0 66 48 48 0 0 1 0-66z" fill="${W}"/>`]
};

// תמונה של הצעה: תמונה שנוצרה ב־AI לפי הבקשה של נותן השירות, או איור התחום
function coverOf(offer) {
  if (!offer.image) return artOf(offer.cat);
  if (offer.image.startsWith("data:")) return `<img class="art" src="${offer.image}" alt="">${offer.imageOk ? "" : `<span class="ai">בבדיקה, רק את רואה</span>`}`;
  return `<img class="art" src="images/${offer.image}" alt=""><span class="ai">נוצר ב־<span dir="ltr">AI</span></span>`;
}

function artOf(cat) {
  return `<svg class="art" viewBox="0 0 320 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="176" fill="${ART[cat][0]}"/>${ART[cat][1]}</svg>`;
}
