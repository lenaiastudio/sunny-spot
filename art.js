/* Dobre dni, złe dni — rysunki i ikony (SVG). Kolory pochodzą z CSS, więc działają w jasnym i ciemnym motywie. */
'use strict';

/* ---------- Rysunki: stary pies i stary kot na kocu ---------- */

const DOG = {
  wash: '<path class="wash" d="M36 150 C30 98 104 58 182 60 C258 62 304 98 298 140 C294 172 52 180 36 150 Z"/>',
  body: `<path class="muzzle" d="M46 104 C56 100 72 100 82 102 C88 112 86 128 74 132 C60 134 46 128 44 118 C43 112 44 107 46 104 Z"/>
  <g class="line">
    <path d="M132 90 C146 80 168 76 194 76 C224 76 248 80 260 92 C274 106 276 128 266 146"/>
    <path d="M228 110 C248 104 264 120 258 140 C254 152 244 158 230 159"/>
    <path d="M234 160 C222 160 210 160 202 159 C194 158 194 150 202 149 C208 148 214 150 218 152"/>
    <path d="M140 148 C116 149 88 148 64 149 C52 150 50 160 62 160 L134 160"/>
    <path d="M128 128 C136 136 140 142 140 150"/>
    <path d="M132 90 C124 80 104 76 92 84 C86 88 82 94 78 98 C70 100 58 100 50 102 C42 104 40 116 46 122 C52 130 70 134 90 134 C106 135 118 134 128 128"/>
    <path d="M104 84 C120 80 134 96 134 116 C134 132 124 140 114 136 C104 132 100 116 100 100 C100 92 101 87 104 84 Z"/>
    <path d="M79 93 Q85 89 91 92"/>
    <path d="M270 120 C286 126 296 140 302 154"/>
  </g>
  <circle class="dot" cx="86" cy="99" r="2.8"/>
  <ellipse class="dot" cx="45" cy="107" rx="6" ry="5"/>`,
};

const CAT = {
  wash: '<path class="wash wash-2" d="M50 150 C44 104 110 70 190 72 C262 74 300 110 290 146 C284 174 62 178 50 150 Z"/>',
  body: `<g class="line">
    <path d="M84 160 C66 136 78 104 124 96 C156 91 182 96 198 104"/>
    <path d="M200 116 C198 104 200 96 204 90 L200 64 L220 80 C226 79 234 79 240 80 L258 64 L256 92 C262 102 262 118 254 128 C246 138 234 142 226 142 C214 142 204 136 200 126 Z"/>
    <path d="M212 108 Q218 113 224 108"/>
    <path d="M236 108 Q242 113 248 108"/>
    <path d="M228 118 L232 118 L230 121 Z"/>
    <path d="M224 126 Q227 129 230 124 Q233 129 236 126"/>
    <path d="M210 122 L188 118 M210 127 L190 131 M250 122 L272 118 M250 127 L270 131"/>
    <path d="M206 136 C200 144 198 152 200 160"/>
    <path d="M202 160 C204 150 222 150 224 160"/>
    <path d="M86 156 C96 170 150 170 186 164 C196 162 198 156 190 155"/>
  </g>`,
};

const BLANKET = '<path class="blanket" d="M22 160 C90 156 230 156 304 160 L300 172 C220 176 100 176 26 172 Z"/>';
const BLANKET_WIDE = '<path class="blanket" d="M20 160 C150 155 450 155 582 160 L578 172 C440 177 160 177 24 172 Z"/>';

function artSvg(viewBox, label, inner) {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="art" viewBox="${viewBox}" ${a11y}>${inner}</svg>`;
}

const ART = {
  dog: artSvg('0 0 320 190', 'Stary pies odpoczywa na kocu', DOG.wash + BLANKET + DOG.body),
  cat: artSvg('0 0 320 190', 'Stary kot odpoczywa na kocu', CAT.wash + BLANKET + CAT.body),
  dogPlain: artSvg('0 0 320 190', null, DOG.wash + BLANKET + DOG.body),
  catPlain: artSvg('0 0 320 190', null, CAT.wash + BLANKET + CAT.body),
  duo: artSvg('0 0 600 190', 'Stary pies i stary kot odpoczywają na wspólnym kocu',
    DOG.wash + `<g transform="translate(270 0)">${CAT.wash}</g>` + BLANKET_WIDE + DOG.body + `<g transform="translate(270 0)">${CAT.body}</g>`),
};

/* ---------- Pogoda dnia: słońce, słońce za chmurką, deszcz ---------- */

const W = {
  good: `<svg class="w" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path class="w-ray" d="M24 4.5v5M24 38.5v5M4.5 24h5M38.5 24h5M10.2 10.2l3.5 3.5M34.3 34.3l3.5 3.5M10.2 37.8l3.5-3.5M34.3 13.7l3.5-3.5"/>
    <circle class="w-sun" cx="24" cy="24" r="9.5"/></svg>`,
  meh: `<svg class="w" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path class="w-ray" d="M18 3.5v4M6.3 8.3l2.9 2.9M2.5 20h4M29.7 8.3l-2.9 2.9"/>
    <circle class="w-sun" cx="18" cy="20" r="7.5"/>
    <path class="w-cloud" d="M17 39H38A7 7 0 0 0 38 25A10 10 0 0 0 19.5 21.5A8.5 8.5 0 0 0 17 39Z"/></svg>`,
  bad: `<svg class="w" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path class="w-cloud w-rain" d="M13 29H35A7 7 0 0 0 35 15A10 10 0 0 0 16.5 11.5A8.75 8.75 0 0 0 13 29Z"/>
    <path class="w-ray" d="M17 34.5l-2 6M25 34.5l-2 6M33 34.5l-2 6"/></svg>`,
  none: `<svg class="w w-none" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3.2 4.2" stroke-linecap="round"/></svg>`,
};

/* ---------- Ikony interfejsu ---------- */

const I = body => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const ICON = {
  home: I('<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>'),
  calendar: I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  notebook: I('<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v15.5H8a2 2 0 0 1-2-2z"/><path d="M6 18.5a2 2 0 0 1 2-2h10.5M9.5 8h5.5M9.5 11.5h5.5"/>'),
  more: I('<circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/>'),
  help: I('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.8-1.1 1.6v.5"/><circle cx="12" cy="16.9" r=".6" fill="currentColor"/>'),
  heart: I('<path d="M12 19.5s-7-4.2-7-9.4A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.1c0 5.2-7 9.4-7 9.4z"/>'),
  doc: I('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9.5 12h5M9.5 15.5h5"/>'),
  bell: I('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  download: I('<path d="M12 4v10M8 10.5l4 4 4-4"/><path d="M5 15.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-3.5"/>'),
  upload: I('<path d="M12 15V5M8 8.5 12 4.5l4 4"/><path d="M5 15.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-3.5"/>'),
  camera: I('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.5" r="3.5"/>'),
  share: I('<path d="M8.5 9H7a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17 9h-1.5M12 3v11M8.5 6.5 12 3l3.5 3.5"/>'),
  plusSquare: I('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>'),
  dots: I('<circle cx="12" cy="5.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor"/>'),
  left: I('<path d="M14.5 6 8.5 12l6 6"/>'),
  right: I('<path d="M9.5 6l6 6-6 6"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  lock: I('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  printer: I('<path d="M7 9V3.5h10V9"/><rect x="4" y="9" width="16" height="7.5" rx="2"/><path d="M7 14h10v6.5H7z"/>'),
  paw: `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><ellipse cx="12" cy="16" rx="4.6" ry="3.8"/><ellipse cx="6" cy="10.5" rx="1.9" ry="2.4"/><ellipse cx="9.6" cy="6.6" rx="1.9" ry="2.5"/><ellipse cx="14.4" cy="6.6" rx="1.9" ry="2.5"/><ellipse cx="18" cy="10.5" rx="1.9" ry="2.4"/></g></svg>`,
};
