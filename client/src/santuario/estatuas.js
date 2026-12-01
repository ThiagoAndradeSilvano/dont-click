// Desenho das 6 estátuas em SVG (pedra, sem rosto). Placeholder até chegar a arte do dono:
// se existir /santuario/estatua_N.png, ela entra no lugar do desenho sozinha.
// A mesma pessoa em 6 idades: a cabeça fica proporcionalmente menor e o corpo mais alto a cada uma.

const AGE_SHAPE = {
  1: { h: 0.56, head: 15, sh: 15, hip: 12, leg: 30, torso: 26 }, // 6 anos
  2: { h: 0.66, head: 14, sh: 17, hip: 13, leg: 36, torso: 30 }, // 9
  3: { h: 0.76, head: 13, sh: 19, hip: 14, leg: 42, torso: 34 }, // 12
  4: { h: 0.86, head: 12.5, sh: 22, hip: 15, leg: 48, torso: 38 }, // 15
  5: { h: 0.94, head: 12, sh: 25, hip: 16, leg: 52, torso: 41 }, // 18
  6: { h: 1.0, head: 12, sh: 27, hip: 17, leg: 55, torso: 43 }, // 25
};

// o brinquedo que cada estátua segura no peito
const TOYS = {
  1: '<rect x="-9" y="-3" width="4" height="12" rx="1"/><rect x="5" y="-3" width="4" height="12" rx="1"/><circle cx="0" cy="3" r="2"/>', // raquetes + bolinha
  2: '<path d="M0 -12 L9 0 L0 12 L-9 0 Z"/><path d="M0 12 q4 6 -2 10 q-5 4 1 9" fill="none" stroke-width="1.4"/>', // pipa
  3: '<rect x="-10" y="-1.5" width="20" height="2" transform="rotate(-25)"/><rect x="-10" y="-1" width="20" height="2" transform="rotate(15)"/><rect x="-10" y="-1" width="20" height="2" transform="rotate(60)"/>', // varetas
  4: '<rect x="-7" y="-10" width="14" height="7"/><rect x="-7" y="-2" width="6" height="6"/><rect x="1" y="-2" width="6" height="6"/><rect x="-7" y="5" width="14" height="7"/>', // amarelinha
  5: '<circle cx="-5" cy="0" r="4.5"/><circle cx="5" cy="2" r="4"/><circle cx="0" cy="-6" r="3.5"/>', // bolinhas
  6: '<path d="M-3 -10 V10 M3 -10 V10 M-10 -3 H10 M-10 3 H10" fill="none" stroke-width="1.6"/>', // jogo da velha
};

export function statueSvg(n, { covered = false, portrait = false, empty = false } = {}) {
  const a = AGE_SHAPE[n];
  const W = 100; const H = 220;
  const base = H - 22; // topo do pedestal
  const legTop = base - a.leg;
  const torsoTop = legTop - a.torso;
  const headCy = torsoTop - a.head * 0.95;
  const cx = W / 2;
  const id = `sn${n}`;
  const body = `
    <g fill="url(#${id}-stone)" stroke="#1a1714" stroke-width="1.2" stroke-linejoin="round">
      <!-- pernas -->
      <path d="M${cx - a.hip} ${legTop} L${cx - a.hip + 2} ${base} L${cx - 2} ${base} L${cx - 1} ${legTop + 4} Z"/>
      <path d="M${cx + a.hip} ${legTop} L${cx + a.hip - 2} ${base} L${cx + 2} ${base} L${cx + 1} ${legTop + 4} Z"/>
      <!-- tronco -->
      <path d="M${cx - a.sh} ${torsoTop + 3} Q${cx} ${torsoTop - 2} ${cx + a.sh} ${torsoTop + 3} L${cx + a.hip + 1} ${legTop + 2} L${cx - a.hip - 1} ${legTop + 2} Z"/>
      <!-- braços dobrados segurando o brinquedo -->
      <path d="M${cx - a.sh} ${torsoTop + 4} L${cx - a.sh - 3} ${torsoTop + a.torso * 0.55} L${cx - 6} ${torsoTop + a.torso * 0.5} L${cx - a.sh + 5} ${torsoTop + 6} Z"/>
      <path d="M${cx + a.sh} ${torsoTop + 4} L${cx + a.sh + 3} ${torsoTop + a.torso * 0.55} L${cx + 6} ${torsoTop + a.torso * 0.5} L${cx + a.sh - 5} ${torsoTop + 6} Z"/>
      <!-- pescoço e cabeça (sem rosto: só a cavidade lisa onde ele deveria estar) -->
      <rect x="${cx - 3.5}" y="${torsoTop - 5}" width="7" height="7"/>
      <ellipse cx="${cx}" cy="${headCy}" rx="${a.head * 0.82}" ry="${a.head}"/>
    </g>
    <ellipse cx="${cx}" cy="${headCy + 1.5}" rx="${a.head * 0.5}" ry="${a.head * 0.6}" fill="#000" opacity="0.32"/>
    <g transform="translate(${cx} ${torsoTop + a.torso * 0.48})" fill="#8d8478" stroke="#1a1714" stroke-width="1">${TOYS[n]}</g>
    <!-- musgo nos ombros, no pé e no pedestal (a gruta é úmida) -->
    <g fill="#5f8f45" opacity="0.75">
      <ellipse cx="${cx - a.sh + 4}" cy="${torsoTop + 4}" rx="5" ry="2.2"/>
      <ellipse cx="${cx + a.sh - 6}" cy="${torsoTop + 5}" rx="3.5" ry="1.8"/>
      <ellipse cx="${cx - a.hip + 3}" cy="${base - 2}" rx="5" ry="2"/>
      <ellipse cx="${cx + 4}" cy="${headCy - a.head * 0.85}" rx="${a.head * 0.45}" ry="2"/>
    </g>
    <g fill="#7fb35a" opacity="0.8"><circle cx="${cx - a.sh + 2}" cy="${torsoTop + 3}" r="1.2"/><circle cx="${cx + a.sh - 4}" cy="${torsoTop + 4}" r="1"/></g>
    <!-- rachaduras -->
    <path d="M${cx + 4} ${torsoTop + 8} l3 6 l-2 5 l4 7" fill="none" stroke="#0e0c0a" stroke-width="0.8" opacity="0.6"/>
    <path d="M${cx - a.hip + 3} ${legTop + 10} l2 8 l-3 6" fill="none" stroke="#0e0c0a" stroke-width="0.7" opacity="0.5"/>`;
  const cloth = `
    <path d="M${cx} ${headCy - a.head - 4} C${cx + a.sh + 14} ${headCy + 4}, ${cx + a.sh + 16} ${base - 30}, ${cx + a.sh + 12} ${base}
             L${cx - a.sh - 12} ${base} C${cx - a.sh - 16} ${base - 30}, ${cx - a.sh - 14} ${headCy + 4}, ${cx} ${headCy - a.head - 4} Z"
          fill="url(#${id}-cloth)" stroke="#16120e" stroke-width="1.2"/>
    <path d="M${cx - 6} ${headCy + 6} Q${cx - 10} ${base - 40} ${cx - 14} ${base}" fill="none" stroke="#0e0b08" stroke-width="1" opacity="0.55"/>
    <path d="M${cx + 7} ${headCy + 10} Q${cx + 12} ${base - 50} ${cx + 9} ${base}" fill="none" stroke="#0e0b08" stroke-width="1" opacity="0.5"/>
    <path d="M${cx} ${headCy + 18} Q${cx + 2} ${base - 30} ${cx - 1} ${base}" fill="none" stroke="#0e0b08" stroke-width="0.8" opacity="0.4"/>`;
  // depois da Junção: só o pedestal, um montinho de pó e o musgo no formato dos pés
  const rubble = `
    <ellipse cx="${cx}" cy="${base - 1}" rx="22" ry="4" fill="#6f675c" stroke="#2a2622" stroke-width="0.8"/>
    <path d="M${cx - 16} ${base - 1} q6 -6 12 -2 q5 -5 10 0 q6 -3 9 2 Z" fill="#8a8173"/>
    <g fill="#9a9284"><rect x="${cx - 12}" y="${base - 5}" width="3" height="2"/><rect x="${cx + 6}" y="${base - 4}" width="2" height="2"/><rect x="${cx - 2}" y="${base - 7}" width="2" height="2"/></g>
    <g fill="#5f8f45" opacity="0.85"><ellipse cx="${cx - a.hip + 4}" cy="${base - 0.5}" rx="5" ry="1.6"/><ellipse cx="${cx + a.hip - 4}" cy="${base - 0.5}" rx="5" ry="1.6"/></g>`;
  return `
  <svg class="sn-svg" viewBox="${portrait ? `${cx - 26} ${headCy - 22} 52 52` : `0 0 ${W} ${H}`}" preserveAspectRatio="${portrait ? 'xMidYMid slice' : 'xMidYMax meet'}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-stone" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#a39a8c"/><stop offset="0.55" stop-color="#6f675c"/><stop offset="1" stop-color="#3d3832"/>
      </linearGradient>
      <linearGradient id="${id}-cloth" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2b241c"/><stop offset="0.5" stop-color="#4a3f31"/><stop offset="1" stop-color="#221c15"/>
      </linearGradient>
      <linearGradient id="${id}-ped" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5d564c"/><stop offset="1" stop-color="#2a2622"/>
      </linearGradient>
    </defs>
    <rect x="${cx - 30}" y="${base}" width="60" height="22" fill="url(#${id}-ped)" stroke="#16130f" stroke-width="1.2"/>
    <rect x="${cx - 34}" y="${base + 16}" width="68" height="6" fill="#26221d"/>
    <path d="M${cx - 30} ${base + 1} q8 -4 16 0 q6 3 12 -1" fill="none" stroke="#5f8f45" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
    <path d="M${cx + 30} ${base + 10} q-3 -6 0 -10 M${cx + 27} ${base + 12} q-5 -4 -3 -9" fill="none" stroke="#4f7f3a" stroke-width="1.4" stroke-linecap="round"/>
    ${empty ? rubble : covered ? cloth : body}
  </svg>`;
}

// /santuario/estatua_N.png (400×880): onde começa o pedestal, em % da altura (medido no alfa).
// Na Junção a estátua desmancha só até aí: sobra o pedestal pintado com os pés quebrados.
export const ART_PEDESTAL_TOP = { 1: 83, 2: 81.2, 3: 79.7, 4: 77.7, 5: 75.9, 6: 74.3 };

export const STATUE_SCALE = Object.fromEntries(Object.entries(AGE_SHAPE).map(([k, v]) => [k, v.h]));
