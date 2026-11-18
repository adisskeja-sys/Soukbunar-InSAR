// Alternativa: stubovi bušotina (popup) i podužni profili tla A–C kroz redove bušotina
(() => {
const BOJ = {'1': '#b9b9b9', '2a': '#8b6a3e', '2b': '#c4e5f3', '2c': '#efd27c'};
const KR = {'1': 'nasip', '2a': 'humus', '2b': 'pjeskovita glina', '2c': 'zaglinjeni šljunak'};
const f2 = v => v.toFixed(2);
const PAT = '<defs><pattern id="sljunak" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#9a7b2c"/><circle cx="5.5" cy="5.5" r=".8" fill="#9a7b2c"/></pattern>' +
  '<pattern id="kamen" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#a7a7a7"/><path d="M0 6L6 0M-1 1L1 -1M5 7L7 5" stroke="#555" stroke-width=".8"/></pattern>' +
  '<pattern id="plato" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#ece6d6"/><circle cx="4" cy="4" r=".7" fill="#b5a77f"/></pattern></defs>';

// ---------- stub bušotine ----------
window.stub = b => {
  const dm = Math.max(6, Math.ceil(b.dubina)), k = 24, W = 255, h = 30 + dm * k + 30, y = d => 26 + d * k;
  let s = `<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" font-family="system-ui,Arial" font-size="11">${PAT}`;
  s += `<text x="0" y="12" font-size="12.5" font-weight="700">${b.id}</text><text x="40" y="12">kota terena ${f2(b.kota)} m n.m.</text>`;
  s += `<text x="34" y="23" font-size="9.5" fill="#555">dubina (m)</text><text x="170" y="23" font-size="9.5" fill="#555">SPT N</text>`;
  for (let d = 0; d <= dm; d++) s += `<line x1="26" x2="31" y1="${y(d)}" y2="${y(d)}" stroke="#333"/><text x="23" y="${y(d) + 4}" text-anchor="end">${d}</text>`;
  b.slojevi.forEach(l => {
    const hh = (l.do - l.od) * k;
    s += `<rect x="31" y="${y(l.od)}" width="34" height="${hh}" fill="${BOJ[l.oznaka] || '#ddd'}" stroke="#333" stroke-width=".7"/>`;
    if (l.oznaka === '2c') s += `<rect x="31" y="${y(l.od)}" width="34" height="${hh}" fill="url(#sljunak)"/>`;
    if (hh > 11) s += `<text x="48" y="${y((l.od + l.do) / 2) + 4}" text-anchor="middle" font-weight="700" fill="${l.oznaka === '2a' ? '#fff' : '#000'}">${l.oznaka}</text>`;
    if (hh > 11) s += `<text x="70" y="${y((l.od + l.do) / 2) + 4}">${KR[l.oznaka] || ''}</text>`;
    s += `<line x1="65" x2="160" y1="${y(l.do)}" y2="${y(l.do)}" stroke="#999" stroke-dasharray="2 2"/><text x="158" y="${y(l.do) + (l.do - l.od < .35 ? 11 : -2)}" text-anchor="end" font-size="10">${f2(l.do)}</text>`;
  });
  b.spt.forEach(t => { const w = Math.min(t.N, 40) * 1.9;
    s += `<rect x="170" y="${y(t.dubina) - 5}" width="${w}" height="10" fill="#555"/><text x="${174 + w}" y="${y(t.dubina) + 4}">${t.N}</text>`; });
  const g = b.slojevi.some(l => l.oznaka === '2c');
  s += `<text x="0" y="${h - 14}" font-size="10.5">${g ? 'Šljunak (nosivi sloj) od ' + f2(b.slojevi.find(l => l.oznaka === '2c').od) + ' m = ' + f2(b.kota - b.slojevi.find(l => l.oznaka === '2c').od) + ' m n.m.' : 'Šljunak nije dosegnut do ' + f2(b.dubina) + ' m (dublji je).'}</text>`;
  s += `<text x="0" y="${h - 2}" font-size="9.5" fill="#555">IG elaborat Winner Project, prilog ${b.prilog}; SPT na ~2, 4 i 6 m</text></svg>`;
  return s;
};

// ---------- podužni profil ----------
const lin = (X, Y, x) => { if (x <= X[0]) return Y[0]; if (x >= X.at(-1)) return Y.at(-1); for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); };
function profil(P, G, slovo) {
  G = {...G, ose: P.ose || G.ose, cjeline: P.cjeline || G.cjeline, duzina: P.duzina || G.duzina};
  const L = G.duzina, xmin = -28, xmax = L + 12, zmin = 402, zmax = 429, pl = 46, pr = 12, pt = 30;
  const kx = 4.5, kz = kx, W = pl + pr + (xmax - xmin) * kx, H = pt + (zmax - zmin) * kz + 34;   // razmjera 1:1 (bez uvećanja visina)
  const px = x => pl + (x - xmin) * kx, py = z => pt + (zmax - z) * kz;
  // bušotine po x od JZ kraja
  const R = P.busotine.map((b, i) => ({...b, x: L - b.st, t2b: P.vrh_2b[i], t2c: P.vrh_2c[i], isp: P.vrh_2c_ispod[i]})).sort((a, b) => a.x - b.x);
  const X = R.map(b => b.x), TER = R.map(b => b.kota), T2B = R.map(b => b.t2b), T2C = R.map(b => b.t2c);
  const xs = []; for (let x = xmin; x <= xmax + .01; x += 1) xs.push(x); [...X].forEach(x => xs.push(x)); xs.sort((a, b) => a - b);
  const poly = (top, bot, fill, extra = '') => `<polygon points="${xs.map(x => px(x) + ',' + py(top(x))).join(' ')} ${[...xs].reverse().map(x => px(x) + ',' + py(bot(x))).join(' ')}" fill="${fill}" ${extra}/>`;
  const ter = x => lin(X, TER, x), t2b = x => lin(X, T2B, x), t2c = x => lin(X, T2C, x);
  let s = `<svg viewBox="0 0 ${W} ${H}" font-family="system-ui,Arial" font-size="11" width="${W}" height="${H}" style="max-width:none;width:${W}px;height:${H}px">${PAT}`;
  s += poly(t2c, () => zmin, BOJ['2c']) + poly(t2c, () => zmin, 'url(#sljunak)') + poly(t2b, t2c, BOJ['2b']) + poly(ter, t2b, '#a98d62');
  // podna ploča iz podužnog presjeka (DXF): tačke [x od JZ, kota], sa skokom
  const PL = P.ploca.map(([st, z]) => [L - st, z]); if (PL[0][0] > PL.at(-1)[0]) PL.reverse();   // redoslijed iz DXF-a (čuva vertikalni skok)
  const x0 = PL[0][0], x1 = PL.at(-1)[0];
  const plz = x => { for (let i = 1; i < PL.length; i++) if (x <= PL[i][0] && PL[i][0] > PL[i - 1][0]) return PL[i - 1][1] + (PL[i][1] - PL[i - 1][1]) * (x - PL[i - 1][0]) / (PL[i][0] - PL[i - 1][0]); return PL.at(-1)[1]; };
  const PLx = []; for (let x = x0; x <= x1 + .01; x += .5) PLx.push(x); PL.forEach(p => PLx.push(p[0] - 1e-3, p[0] + 1e-3)); PLx.sort((a, b) => a - b);
  const PLin = PLx.filter(x => x >= x0 && x <= x1);
  // nasip ispod ploče (teren niži od ploče) i iskop (teren viši od ploče, unutar hale)
  s += `<polygon points="${PLin.map(x => px(x) + ',' + py(plz(x))).join(' ')} ${[...PLin].reverse().map(x => px(x) + ',' + py(Math.min(ter(x), plz(x)))).join(' ')}" fill="url(#plato)"/>`;
  s += `<polygon points="${PLin.map(x => px(x) + ',' + py(Math.max(ter(x), plz(x)))).join(' ')} ${[...PLin].reverse().map(x => px(x) + ',' + py(plz(x))).join(' ')}" fill="#fff" fill-opacity=".9"/>`;
  // granice slojeva
  s += `<polyline points="${xs.map(x => px(x) + ',' + py(ter(x))).join(' ')}" fill="none" stroke="#2e7d32" stroke-width="1.6" ${''}/>`;
  s += `<polyline points="${xs.map(x => px(x) + ',' + py(t2b(x))).join(' ')}" fill="none" stroke="#6b5532" stroke-width=".8"/>`;
  // vrh šljunka: puna linija između izmjerenih, isprekidana uz bušotine gdje nije dosegnut
  for (let i = -1; i < R.length; i++) {
    const a = i < 0 ? xmin : X[i], b = i + 1 < R.length ? X[i + 1] : xmax, nes = (i >= 0 && R[i].isp) || (i + 1 < R.length && R[i + 1].isp);
    s += `<line x1="${px(a)}" y1="${py(t2c(a))}" x2="${px(b)}" y2="${py(t2c(b))}" stroke="#7a5d12" stroke-width="1.6" ${nes ? 'stroke-dasharray="5 4"' : ''}/>`;
  }
  // konstrukcija: pod, cjeline, stope na kamenom materijalu do šljunka, stubovi
  const N0 = G.nula;   // ±0.00 = 413.80
  G.cjeline.forEach((c, i) => {
    const a = Math.max(L - c.do, x0), b = Math.min(L - c.od, x1), sp = /Spratni/.test(c.naziv), v = sp ? 13.33 : 6.60, nk = /12 m/.test(c.naziv), zt = N0 + v;
    const seg = PLin.filter(x => x >= a && x <= b);
    s += `<polygon points="${px(a)},${py(zt)} ${px(b)},${py(zt)} ${[...seg].reverse().map(x => px(x) + ',' + py(plz(x))).join(' ')}" fill="none" stroke="#16324a" stroke-width="1.3" ${nk ? 'stroke-dasharray="6 4"' : ''}/>`;
    if (sp) [4.67, 9.00].forEach(e => s += `<line x1="${px(a)}" x2="${px(b)}" y1="${py(N0 + e)}" y2="${py(N0 + e)}" stroke="#16324a" stroke-width=".9"/>`);
    s += `<circle cx="${px((a + b) / 2)}" cy="${py(zt) - 11}" r="8" fill="#ffe600" stroke="#000"/><text x="${px((a + b) / 2)}" y="${py(zt) - 7}" text-anchor="middle" font-weight="700">${i + 1}</text>`;
    s += `<text x="${px((a + b) / 2)}" y="${py(zt) + 13}" text-anchor="middle" font-size="10" fill="#16324a">${sp ? 'Pr+3, sprat +13.33 = ' + (N0 + 13.33).toFixed(2) : (nk ? 'hala 12 m (visina nekotirana)' : 'hala 24 m, +6.60 = ' + (N0 + 6.6).toFixed(2))}</text>`;
  });
  // ploča (debela linija) i kote
  s += `<polyline points="${PL.map(p => px(p[0]) + ',' + py(p[1])).join(' ')}" fill="none" stroke="#16324a" stroke-width="3"/>`;
  const kt = (x, z, t) => `<path d="M${px(x)} ${py(z)} l-4 -6 h8 z" fill="#16324a"/><text x="${px(x) + 6}" y="${py(z) - 4}" font-size="10" font-weight="700" fill="#16324a">${t}</text>`;
  const zl = PL.find(p => p[1] < N0 - 1), zh = PL.find(p => Math.abs(p[1] - N0) < .01);
  if (zl) s += kt(L * 0.62, zl[1], `ploča ${zl[1].toFixed(2)} (−2.50)`);
  if (zh) s += kt(Math.max(x0 + 2, 1), zh[1], `${zh[1].toFixed(2)} (±0.00)`);
  Object.entries(G.ose).forEach(([k, st]) => {
    const x = L - st; if (x < x0 || x > x1) return;
    const zs = plz(x - .6), zb = t2c(x), wk = 3.0, wf = 2.0, hf = 0.8, zf = zs - 0.3;
    s += `<rect x="${px(x) - wk * kx / 2}" y="${py(zf - hf)}" width="${wk * kx}" height="${Math.max(0, (zf - hf - zb) * kz)}" fill="url(#kamen)" stroke="#555" stroke-width=".5"/>`;
    s += `<rect x="${px(x) - wf * kx / 2}" y="${py(zf)}" width="${wf * kx}" height="${hf * kz}" fill="#4d4d4d"/>`;
  });
  [['Y26', 'Y26'], ['Y20', 'Y20/21'], ['Y16', 'Y16/17'], ['Y12', 'Y12/13'], ['Y1', 'Y1']].forEach(([k, t]) =>
    s += `<text x="${px(L - G.ose[k])}" y="${pt - 18}" text-anchor="middle" font-size="9.5" fill="#16324a">${t}</text>`);
  // bušotine
  let lastx = -1e9, lv = 0;
  R.forEach(b => {
    const x = px(b.x), w = 9; lv = x - lastx < 34 ? lv + 1 : 0; lastx = x;
    b.slojevi.forEach(l => s += `<rect x="${x - w / 2}" y="${py(b.kota - l.od)}" width="${w}" height="${(l.do - l.od) * kz}" fill="${BOJ[l.oznaka]}" stroke="#d40000" stroke-width="1.3"/>`);
    const yb = py(b.kota - b.dubina);
    s += `<rect x="${x - 17}" y="${yb + 3 + lv * 13}" width="34" height="12" rx="2" fill="#ffd400" stroke="#000" stroke-width=".7"/><text x="${x}" y="${yb + 13 + lv * 13}" text-anchor="middle" font-weight="700" font-size="10">${b.id}</text>`;
    b.spt.forEach(t => s += `<text x="${x + 6}" y="${py(b.kota - t.dubina) + 3}" font-size="9" font-weight="700" fill="#d40000">${t.N}</text>`);
  });
  // ose
  for (let z = 404; z <= 428; z += 2) s += `<line x1="${pl - 4}" x2="${pl}" y1="${py(z)}" y2="${py(z)}" stroke="#333"/><text x="${pl - 6}" y="${py(z) + 4}" text-anchor="end" font-size="10">${z}</text>`;
  for (let x = 0; x <= L; x += 50) s += `<line x1="${px(x)}" x2="${px(x)}" y1="${py(zmin)}" y2="${py(zmin) + 4}" stroke="#333"/><text x="${px(x)}" y="${py(zmin) + 15}" text-anchor="middle" font-size="10">${x} m</text>`;
  s += `<text x="${px(xmin) + 2}" y="${py(zmin) + 28}" font-size="10.5" font-weight="700">JZ</text><text x="${px(xmax) - 2}" y="${py(zmin) + 28}" text-anchor="end" font-size="10.5" font-weight="700">SI</text>`;
  s += `<text x="${pl - 40}" y="${pt - 18}" font-size="10">m n.m.</text></svg>`;
  return `<h3 style="margin:14px 0 2px;font-size:15px">${P.naziv} </h3><div style="font-size:12.5px">Prava linija s najmanjim odstupanjem od bušotina (RMS ${P.rms} m). Odmak bušotina od linije: ${R.map(b => `${b.id} ${Math.abs(b.odmak).toFixed(1)} m`).join(', ')}.</div><div style="overflow-x:auto">${s}</div>`;
}

window.profilInit = () => {
  const map = window.MAP, lc = window.LC;
  fetch('data/busotine.json?t=' + Date.now()).then(r => r.json()).then(B => {
    const g = L.layerGroup(B.busotine.map(b => L.circleMarker([b.lat, b.lon], {radius: 5, color: '#000', weight: 1.5, fillColor: '#ffd400', fillOpacity: 1})
      .bindPopup(() => stub(b), {maxWidth: 280, minWidth: 260})
      .bindTooltip(b.id.replace('B-', ''), {permanent: true, direction: 'right', offset: [5, 0], className: 'bt'}))).addTo(map);
    lc.addOverlay(g, 'Istražne bušotine B-1…B-19 (klik = stub)');
  });
  fetch('data/profil.json?t=' + Date.now()).then(r => r.json()).then(G => {
    const ks = ['sz', 'sredina', 'ji'], sl = {sz: 'A', sredina: 'B', ji: 'C'};
    const lg = L.layerGroup(ks.map(k => L.polyline(G.profili[k].linija, {color: '#ff6d00', weight: 2.5, dashArray: '7 5', interactive: false})
      .bindTooltip('Profil ' + sl[k], {permanent: true, direction: 'left', offset: [-6, 0], className: 'bt'}))).addTo(map);
    lc.addOverlay(lg, 'Linije podužnih profila A–C');
    const leg = [['#a98d62', '1 / 2a – nasip, humus'], [BOJ['2b'], '2b – smeđa pjeskovita glina (SPT N mahom 4–12)'], [BOJ['2c'], '2c – zaglinjeni šljunak i pijesak (nosivi sloj)'],
      ['url', 'kameni materijal 0–300 mm ispod stopa, do šljunka'], ['plato', 'nasip ispod ploče (između prirodnog terena i ploče)']];
    const sw = c => c === 'url' ? '<svg width="14" height="11" style="width:14px;height:11px;display:inline-block;vertical-align:-1px"><rect width="14" height="11" fill="#a7a7a7"/><path d="M0 11L11 0M5 11L14 2" stroke="#555"/></svg>' :
      c === 'plato' ? '<svg width="14" height="11" style="width:14px;height:11px;display:inline-block;vertical-align:-1px"><rect width="14" height="11" fill="#ece6d6" stroke="#b5a77f"/></svg>' : `<i style="display:inline-block;width:14px;height:11px;background:${c};border:1px solid #555;vertical-align:-1px"></i>`;
    document.getElementById('profil').innerHTML =
      '<p>Tri podužna profila (linije A, B i C na karti), svaki po pravoj liniji koja najmanje odstupa od svog reda bušotina; bušotine su projektovane na liniju. B-17 je 29 m izvan srednjeg reda i nije u profilu B (stub na karti). Tlo je iz bušotina; između bušotina je linearna interpolacija. Iznad je konstrukcija iz podužnog presjeka. Klik na bušotinu na karti otvara njen stub.</p>' +
      ks.map(k => profil(G.profili[k], G, sl[k])).join('') +
      '<div style="margin-top:6px">' + leg.map(x => `<span style="margin-right:12px;white-space:nowrap">${sw(x[0])} ${x[1]}</span>`).join(' ') + '</div>' +
      `<p>Zelena linija = prirodni teren prije gradnje. Smeđa linija = vrh šljunka; isprekidano gdje bušotina nije dosegla šljunak, pa je on tu dublji od prikazanog. Bušotine su crveno uokvirene; crveni brojevi uz njih = SPT N na ~2, 4 i 6 m. Debela plava linija = podna ploča tačno po podužnom presjeku (DXF): −2.50 = ${(G.nula - 2.5).toFixed(2)} m n.m. od SI kraja, a na JZ kraju ±0.00 = ${G.nula.toFixed(2)} m n.m. Prema istoku ploča leži na nasipu (tačkasto), prema zapadu je ukopana u teren (bijelo = iskop; zelena linija ostaje kao teren prije gradnje). Stope ispod ploče leže na kamenom materijalu 0–300 mm, nasutom i zbijanom u slojevima ispod 50 cm, do šljunka (bez špar betona i bez šipova). Stope i kameni materijal crtani su shematski, na svakoj osovini Y; visina 24 m hala i spratnog dijela je s kota projekta, visina 12 m hala nije kotirana u presjeku (isprekidano). Crtano u razmjeri 1:1 (visine nisu uvećane); profil se pomjera vodoravno.</p>` +
      `<p class="iz">${G.izvor}</p>`;
  }).catch(e => { document.getElementById('profil').textContent = 'Profil se ne može učitati: ' + e; });
};
if (window.MAP && window.LC) window.profilInit();
})();
