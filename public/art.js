/* 요리 일러스트 생성기: 그릇 + 음식 바탕 + 고명 */
(function () {
  const r = (a, b, s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return a + (x - Math.floor(x)) * (b - a); };
  const SPOT = {
    deep: [[60, 40], [44, 42], [76, 42], [52, 46], [68, 37], [38, 37], [82, 38], [60, 47], [50, 36], [72, 46]],
    flat: [[60, 56], [42, 58], [78, 58], [52, 63], [68, 52], [34, 54], [86, 55], [60, 64], [48, 51], [72, 64]]
  };
  const T = {
    ricegr: (p, s) => p.map((q, i) => `<ellipse cx="${q[0] + r(-4, 4, s + i)}" cy="${q[1] + r(-2, 2, s + i * 3)}" rx="2" ry="1.1" fill="#FFFFFF" opacity=".85"/>`).join(''),
    sesame: (p, s) => p.slice(0, 8).map((q, i) => `<ellipse cx="${q[0] + r(-6, 6, s + i)}" cy="${q[1] + r(-3, 3, s + i * 7)}" rx="1.3" ry=".7" fill="#FFF3D6" stroke="#C9A86A" stroke-width=".3"/>`).join(''),
    laver: (p, s) => p.slice(2, 7).map((q, i) => `<rect x="${q[0] + r(-4, 4, s + i)}" y="${q[1] - 4}" width="5" height="2.4" rx=".6" fill="#1F2A22" transform="rotate(${r(-30, 30, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    gonion: (p, s) => p.slice(1, 8).map((q, i) => `<circle cx="${q[0] + r(-5, 5, s + i * 2)}" cy="${q[1] + r(-2, 2, s + i)}" r="2.4" fill="#DFF3D2" stroke="#3E9E48" stroke-width="1.3"/>`).join(''),
    kimchi: (p, s) => p.slice(0, 7).map((q, i) => `<path d="M${q[0] - 5} ${q[1]} q3 -5 8 -3 q3 3 -1 6 q-5 2 -7 -3z" fill="#D63A22" transform="rotate(${r(0, 360, s + i)} ${q[0]} ${q[1]})"/><path d="M${q[0] - 3} ${q[1]} q3 -2 5 -1" stroke="#F6A894" stroke-width="1" fill="none"/>`).join(''),
    tofu: (p, s) => p.slice(0, 6).map((q, i) => `<g transform="rotate(${r(-12, 12, s + i)} ${q[0]} ${q[1]})"><rect x="${q[0] - 5}" y="${q[1] - 5}" width="10" height="9" rx="1.5" fill="#FFFBF0" stroke="#D8C49A" stroke-width=".8"/><rect x="${q[0] - 5}" y="${q[1] - 5}" width="10" height="3" rx="1.2" fill="#FFFFFF"/></g>`).join(''),
    tofuy: (p, s) => [[38, 56], [60, 52], [82, 56], [48, 64], [72, 64]].map((q, i) => `<g transform="rotate(${r(-10, 10, s + i)} ${q[0]} ${q[1]})"><rect x="${q[0] - 11}" y="${q[1] - 7}" width="22" height="14" rx="4" fill="#F7CF5C" stroke="#D9A23A" stroke-width="1"/><rect x="${q[0] - 8}" y="${q[1] - 4}" width="9" height="3" rx="1.5" fill="#FFE9A6"/></g>`).join(''),
    ham: (p, s) => p.slice(1, 7).map((q, i) => `<rect x="${q[0] - 4}" y="${q[1] - 4}" width="8" height="7" rx="1.4" fill="#EB7D90" stroke="#C9566B" stroke-width=".6" transform="rotate(${r(-20, 20, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    pork: (p, s) => p.slice(0, 7).map((q, i) => `<path d="M${q[0] - 6} ${q[1] + 1} q2 -6 8 -5 q5 2 3 6 q-4 4 -11 -1z" fill="#8E3A22" transform="rotate(${r(0, 360, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    potato: (p, s) => p.slice(0, 7).map((q, i) => `<rect x="${q[0] - 4.5}" y="${q[1] - 4}" width="9" height="8" rx="2.5" fill="#F2CF6E" stroke="#C99A3A" stroke-width=".7" transform="rotate(${r(-25, 25, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    strip: (p, s) => Array.from({ length: 14 }, (_, i) => { const q = p[i % p.length]; return `<rect x="${q[0] - 9}" y="${q[1] - 1}" width="18" height="2.6" rx="1.3" fill="#F5DE8C" stroke="#D9B85A" stroke-width=".4" transform="rotate(${r(-40, 40, s + i)} ${q[0]} ${q[1]})"/>`; }).join(''),
    onionsl: (p, s) => p.slice(2, 8).map((q, i) => `<path d="M${q[0] - 6} ${q[1]} q6 -6 12 0" stroke="#F4ECF8" stroke-width="2.2" fill="none" stroke-linecap="round" transform="rotate(${r(-40, 40, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    chili: (p, s) => p.map((q, i) => `<circle cx="${q[0] + r(-7, 7, s + i * 5)}" cy="${q[1] + r(-3, 3, s + i)}" r=".9" fill="#9E1F12"/>`).join(''),
    eggbits: (p, s) => p.slice(0, 8).map((q, i) => `<path d="M${q[0] - 4} ${q[1]} q1 -4 5 -3 q4 1 2 4 q-3 3 -7 -1z" fill="#FFD84A" stroke="#F0B92A" stroke-width=".5"/>`).join(''),
    fried: (p, s, deep) => { const c = deep ? [60, 40] : [60, 54]; return `<path d="M${c[0] - 17} ${c[1] + 1} q-2 -10 9 -11 q8 -6 15 0 q12 0 10 9 q2 9 -10 9 q-10 5 -18 0 q-9 1 -6 -7z" fill="#FFFFFF" stroke="#EFE6D2" stroke-width=".8"/><ellipse cx="${c[0] + 1}" cy="${c[1]}" rx="7" ry="5.5" fill="#FFB52E"/><ellipse cx="${c[0] - 1}" cy="${c[1] - 2}" rx="2.4" ry="1.4" fill="#FFE29A"/>`; },
    puff: () => `<ellipse cx="60" cy="34" rx="34" ry="16" fill="#FFD95A"/><ellipse cx="50" cy="28" rx="12" ry="5" fill="#FFEBA0"/><path d="M34 38q8 4 16 0M58 42q8 3 14 -1" stroke="#E9B23A" stroke-width="1.2" fill="none"/>`,
    roll: () => [34, 50, 66, 82].map((x, i) => `<g transform="rotate(-8 ${x} 54)"><rect x="${x - 8}" y="44" width="15" height="20" rx="4" fill="#FFD24A" stroke="#E8AE2A" stroke-width="1"/><path d="M${x - 4} 50q4 -3 6 2q1 5 -4 6" stroke="#E8AE2A" stroke-width="1.2" fill="none"/><circle cx="${x - 3}" cy="58" r="1" fill="#3E9E48"/><circle cx="${x + 2}" cy="52" r="1" fill="#E2523B"/></g>`).join(''),
    omelet: () => `<path d="M22 62q2 -26 38 -26q36 0 38 26q-38 8 -76 0z" fill="#FFD24A"/><path d="M30 52q10 -10 30 -11" stroke="#FFEBA0" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    ketchup: (p, s, deep) => { const y = deep ? 38 : 48; return `<path d="M36 ${y} l8 5 l8 -5 l8 5 l8 -5 l8 5 l8 -5" stroke="#D3261A" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; },
    mayo: (p, s, deep) => { const y = deep ? 40 : 54; return `<path d="M34 ${y} l7 4 l7 -4 l7 4 l7 -4 l7 4 l7 -4 l7 4" stroke="#FFFDF2" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; },
    noodle: () => [0, 1, 2, 3, 4].map(i => `<path d="M${26 + i * 3} ${36 + i * 2.2} q6 -5 12 0 t12 0 t12 0 t12 0 t12 0" stroke="#F3CB5C" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join(''),
    cheese: () => `<rect x="62" y="28" width="18" height="16" rx="2" fill="#FFC93A" transform="rotate(14 71 36)"/><path d="M64 38q4 6 10 3" stroke="#F2A81E" stroke-width="2" fill="none"/>`,
    tuna: (p, s) => p.slice(1, 7).map((q, i) => `<path d="M${q[0] - 5} ${q[1]} q2 -5 6 -3 q4 -1 4 3 q-1 4 -6 3 q-4 1 -4 -3z" fill="#F2D8C2" stroke="#D9B89A" stroke-width=".6"/>`).join(''),
    carrot: (p, s) => p.slice(0, 7).map((q, i) => `<rect x="${q[0] - 3}" y="${q[1] - 3}" width="6" height="5" rx="1.3" fill="#F28A2E" transform="rotate(${r(-30, 30, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    mushroom: (p, s) => p.slice(0, 7).map((q, i) => `<g transform="rotate(${r(-30, 30, s + i)} ${q[0]} ${q[1]})"><path d="M${q[0] - 6} ${q[1]} q6 -9 12 0z" fill="#8A5A3A"/><rect x="${q[0] - 2}" y="${q[1]}" width="4" height="6" rx="1.5" fill="#F2E6D2"/></g>`).join(''),
    tteok: (p, s) => p.slice(0, 8).map((q, i) => `<rect x="${q[0] - 7}" y="${q[1] - 2.6}" width="14" height="5.2" rx="2.6" fill="#FBF6F4" stroke="#D9C9C2" stroke-width=".6" transform="rotate(${r(-50, 50, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    fishcake: (p, s) => p.slice(1, 6).map((q, i) => `<path d="M${q[0] - 7} ${q[1] + 3} l7 -9 l7 9z" fill="#E9BE7E" stroke="#C99A52" stroke-width=".8" transform="rotate(${r(-30, 30, s + i)} ${q[0]} ${q[1]})"/>`).join(''),
    sauce: () => `<ellipse cx="60" cy="56" rx="42" ry="16" fill="#C9301E"/><ellipse cx="52" cy="51" rx="18" ry="4" fill="#E8604A" opacity=".6"/>`,
    toast: () => `<g transform="rotate(-6 60 56)"><rect x="30" y="34" width="60" height="44" rx="12" fill="#C98A3E"/><rect x="34" y="38" width="52" height="36" rx="9" fill="#F2CF8A"/></g>`,
    sandwich: () => `<path d="M24 66 L60 34 L96 66 Z" fill="#C98A3E"/><path d="M30 64 L60 38 L90 64 Z" fill="#F4D79A"/><path d="M28 62 L92 62" stroke="#E6B93A" stroke-width="5" stroke-linecap="round"/><path d="M26 69 L60 44 L94 69 Z" fill="#C98A3E" opacity=".95"/><path d="M31 67 L60 47 L89 67 Z" fill="#F4D79A"/>`,
    cheesedrip: () => `<path d="M42 50 q4 10 0 14 M64 52 q3 9 -1 13 M80 50 q3 7 0 10" stroke="#FFC93A" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    lettuceleaf: (p, s) => p.slice(0, 4).map((q, i) => `<path d="M${q[0] - 9} ${q[1]} q4 -8 9 -4 q5 -6 9 2 q-2 7 -9 6 q-6 3 -9 -4z" fill="#7DCB4E" stroke="#4E9E2E" stroke-width=".8"/>`).join(''),
    tomatoslice: (p, s) => p.slice(2, 6).map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#E8452C"/><circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#F07A5A"/><circle cx="${q[0] - 1.5}" cy="${q[1]}" r=".9" fill="#FFE29A"/><circle cx="${q[0] + 1.5}" cy="${q[1] + .5}" r=".9" fill="#FFE29A"/>`).join(''),
    bacon: (p, s) => [0, 1].map(i => `<path d="M${34 + i * 6} ${50 + i * 8} q8 -6 16 0 t16 0 t16 0" stroke="#B9452E" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${34 + i * 6} ${50 + i * 8} q8 -6 16 0 t16 0 t16 0" stroke="#F2B29A" stroke-width="2" fill="none" stroke-linecap="round"/>`).join(''),
    burger: () => `<path d="M30 48 q30 -28 60 0z" fill="#E09A3E"/><g fill="#FFF3D6"><ellipse cx="48" cy="38" rx="1.6" ry=".9"/><ellipse cx="60" cy="34" rx="1.6" ry=".9"/><ellipse cx="72" cy="38" rx="1.6" ry=".9"/></g><path d="M28 50 q8 6 16 0 t16 0 t16 0 t16 0" stroke="#6CC24A" stroke-width="5" fill="none"/><rect x="28" y="52" width="64" height="5" rx="2" fill="#FFC93A"/><rect x="30" y="56" width="60" height="9" rx="4" fill="#6A3A22"/><rect x="30" y="64" width="60" height="9" rx="4" fill="#E09A3E"/>`,
    macaroni: (p, s) => Array.from({ length: 12 }, (_, i) => { const q = p[i % p.length]; return `<path d="M${q[0] - 4 + (i % 3)} ${q[1] - 1} q4 -5 8 0" stroke="#FFE07A" stroke-width="3.2" fill="none" stroke-linecap="round" transform="rotate(${r(0, 360, s + i)} ${q[0]} ${q[1]})"/>`; }).join(''),
    meatsauce: () => `<ellipse cx="60" cy="50" rx="22" ry="9" fill="#B8341E"/><g fill="#7A2412">${[[52, 48], [62, 46], [68, 52], [56, 53]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.2"/>`).join('')}</g>`,
    cream: () => `<path d="M46 42 q14 -6 28 0 q-6 6 -14 2 q-8 4 -14 -2z" fill="#FFF6EA"/>`,
    onigiri: () => [[44, 60], [76, 60]].map(q => `<path d="M${q[0] - 15} ${q[1] + 10} L${q[0]} ${q[1] - 16} L${q[0] + 15} ${q[1] + 10} Q${q[0]} ${q[1] + 15} ${q[0] - 15} ${q[1] + 10}z" fill="#FFFFFF" stroke="#E6E0D2" stroke-width="1.2" stroke-linejoin="round"/><rect x="${q[0] - 8}" y="${q[1] + 1}" width="16" height="10" rx="2" fill="#1E2A22"/>`).join(''),
    yolk: (p, s, deep) => { const c = deep ? [60, 40] : [60, 54]; return `<ellipse cx="${c[0]}" cy="${c[1]}" rx="9" ry="7" fill="#FFB52E"/><ellipse cx="${c[0] - 2}" cy="${c[1] - 2}" rx="3" ry="2" fill="#FFE29A"/>`; },
    tofubig: () => `<rect x="40" y="40" width="40" height="26" rx="4" fill="#FFFDF4" stroke="#E2D6B8" stroke-width="1.2"/><rect x="40" y="40" width="40" height="8" rx="4" fill="#FFFFFF"/>`,
    chickenpc: (p, s) => p.slice(0, 6).map((q, i) => `<path d="M${q[0] - 6} ${q[1]} q2 -6 8 -5 q6 1 5 6 q-2 5 -8 4 q-5 0 -5 -5z" fill="#D98A3E" stroke="#A9601E" stroke-width=".8"/>`).join(''),
    nori: () => `<rect x="70" y="26" width="16" height="22" rx="2" fill="#1E2A22" transform="rotate(10 78 37)"/>`,
    pancake: () => `<ellipse cx="60" cy="54" rx="42" ry="17" fill="#E6863F"/><ellipse cx="60" cy="52" rx="38" ry="14" fill="#EE9A4E"/>${[[40, 50], [56, 46], [74, 52], [64, 58], [46, 58], [82, 48]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="#B95A22" opacity=".55"/>`).join('')}`
  };
  const V = {
    bowl: { deep: 1, back: '', body: `<path d="M16 42h88c0 26-20 42-44 42S16 68 16 42z" fill="#FFFFFF" stroke="#E2DACB" stroke-width="1.5"/><path d="M22 56h76" stroke="#6E96D8" stroke-width="3"/><path d="M28 63h64" stroke="#A9C2EC" stroke-width="1.5"/><ellipse cx="60" cy="86" rx="18" ry="4" fill="#E8E1D2"/>`, rim: `<ellipse cx="60" cy="42" rx="44" ry="12" fill="none" stroke="#F2EDE3" stroke-width="3"/>` },
    ttuk: { deep: 1, back: '', body: `<path d="M12 42h96c0 22-14 38-48 38S12 64 12 42z" fill="#5A3826"/><path d="M14 50h92" stroke="#7A5038" stroke-width="2"/><path d="M8 44c-2 4 0 8 6 8M112 44c2 4 0 8-6 8" stroke="#4A2C1C" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="82" rx="40" ry="7" fill="#3A2418"/>`, rim: `<ellipse cx="60" cy="42" rx="48" ry="13" fill="none" stroke="#6E4630" stroke-width="4"/>` },
    pot: { deep: 1, back: '', body: `<path d="M14 42h92v20c0 14-18 20-46 20S14 76 14 62z" fill="#E8B84A"/><path d="M16 50h88" stroke="#F6D57E" stroke-width="3"/><path d="M14 58h92" stroke="#C99A2E" stroke-width="1.5"/><path d="M2 44h12M106 44h12" stroke="#B88422" stroke-width="5" stroke-linecap="round"/>`, rim: `<ellipse cx="60" cy="42" rx="46" ry="12" fill="none" stroke="#F3CF6A" stroke-width="3"/>` },
    plate: { deep: 0, back: `<ellipse cx="60" cy="62" rx="56" ry="24" fill="#FFFFFF" stroke="#E2DACB" stroke-width="1.5"/><ellipse cx="60" cy="60" rx="44" ry="17" fill="#F7F3EA"/>`, body: '', rim: '' },
    soup: { deep: 1, back: '', body: `<path d="M18 42h84c0 22-16 36-42 36S18 64 18 42z" fill="#8E1E1E"/><path d="M20 48h80" stroke="#B83A2A" stroke-width="2"/><ellipse cx="60" cy="80" rx="20" ry="4" fill="#5A1010"/>`, rim: `<ellipse cx="60" cy="42" rx="42" ry="11" fill="none" stroke="#2A1A1A" stroke-width="3"/>` },
    pan: { deep: 0, back: `<path d="M104 60l14 -6" stroke="#2E2A28" stroke-width="7" stroke-linecap="round"/><ellipse cx="60" cy="62" rx="54" ry="23" fill="#3A3634"/><ellipse cx="60" cy="59" rx="47" ry="19" fill="#4A4542"/>`, body: '', rim: '' }
  };
  window.dishSVG = function (a, seed, cls) {
    const v = V[a.v]; const deep = v.deep; const p = deep ? SPOT.deep : SPOT.flat; seed = seed || 1;
    let s = `<svg class="${cls || ''}" viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="44" ry="6" fill="rgba(0,0,0,.13)"/>`;
    s += v.back;
    if (deep) { s += v.body + `<ellipse cx="60" cy="42" rx="44" ry="12" fill="${a.base}"/><ellipse cx="54" cy="39" rx="26" ry="6" fill="#FFFFFF" opacity=".12"/>`; }
    else if (a.base !== '#FFFFFF' && !a.top.includes('pancake') && !a.top.includes('tofuy') && !a.top.includes('sauce')) { s += `<path d="M24 60q2 -16 36 -17q34 1 36 17q-36 10 -72 0z" fill="${a.base}"/><ellipse cx="52" cy="50" rx="18" ry="4" fill="#FFFFFF" opacity=".15"/>`; }
    a.top.forEach((t, i) => { if (T[t]) s += T[t](p, seed * 7 + i * 13, deep); });
    s += v.rim + '</svg>';
    return s;
  };
})();
