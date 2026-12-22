/* Plantillas del sitio público. La vista previa y el sitio usan exactamente las mismas. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEMAS = ['Protección de datos', 'Contratación tecnológica', 'Ciberseguridad', 'Inteligencia artificial'];

/* Píxeles del manual: borde denso arriba a la derecha que se disuelve hacia la izquierda y abajo. */
function pixeles(c, f, claro) {
  const cols = claro ? ['#003C31', '#E7FF41', '#9CBCCE', '#CDE5EF', '#E7FF41'] : ['#E7FF41', '#9CBCCE', '#CDE5EF', '#2E6B5C', '#E7FF41'];
  let h = '';
  for (let y = 0; y < f; y++) for (let x = 0; x < c; x++) {
    const d = (x / c) * 1.05 - (y / f) * .75 + .05, n = (Math.sin(x * 127.1 + y * 311.7) * 43758.5) % 1, r = Math.abs(n);
    h += r < d ? `<i style="background:${cols[Math.floor(r * 997) % 5]};animation-delay:${(r * 1.1).toFixed(2)}s,${(1 + (r * 53) % 6).toFixed(2)}s"></i>` : '<b></b>';
  }
  return `<div class="px" style="--c:${c}" aria-hidden="true">${h}</div>`;
}

const foto = n => n.foto ? `<img src="${esc(n.foto)}" alt="" style="object-position:${+n.foco[0]}% ${+n.foco[1]}%">` : '<span class="sf">Sin foto todavía</span>';

/* Deja solo lo que el diseño del sitio sabe mostrar; bota colores, letras y tamaños ajenos (Word, correos, otras páginas). */
function limpiar(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const OK = {P:'p',DIV:'p',H1:'h2',H2:'h2',H3:'h2',H4:'h2',UL:'ul',OL:'ol',LI:'li',STRONG:'strong',B:'strong',A:'a',BR:'br'};
  const bloque = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|BLOCKQUOTE|SECTION|ARTICLE)$/;
  const hijos = n => [...n.childNodes].map(uno).join('');
  function uno(n) {
    if (n.nodeType === 3) return esc(n.data.replace(/\s+/g, ' '));
    if (n.nodeType !== 1 || /^(STYLE|SCRIPT|META|LINK|TITLE|HEAD|XML)$/.test(n.tagName) || n.tagName.includes(':')) return '';
    let d = hijos(n), t = OK[n.tagName];
    if (n.tagName === 'BR') return '<br>';
    if (!t || (n.tagName === 'B' && /normal/.test(n.style.fontWeight))) return n.tagName === 'SPAN' && +n.style.fontWeight >= 600 ? `<strong>${d}</strong>` : d;
    if (!d.replace(/<br>|&nbsp;|\u00a0|\s/g, '')) return '';
    if (/^(p|h2)$/.test(t) && [...n.children].some(c => bloque.test(c.tagName))) return d;
    if (t === 'p' && /MsoList/.test(n.className)) return `<ul><li>${d.replace(/^(\s|\u00a0|<strong>)*([·•§o\-–]|\d+[.)])(\s|\u00a0)+/, '')}</li></ul>`;
    if (t === 'h2') d = d.replace(/<\/?strong>/g, '');
    if (t === 'a') { const u = enlace(n.getAttribute('href')); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${d}</a>` : d; }
    return `<${t}>${d}</${t}>`;
  }
  let h = '', suelto = '';
  const cierra = () => { if (suelto.replace(/<br>|\s/g, '')) h += `<p>${suelto.trim()}</p>`; suelto = ''; };
  for (const n of doc.body.childNodes) {
    const r = uno(n);
    if (/^<(p|h2|ul|ol)>/.test(r)) { cierra(); h += r; } else suelto += r;
  }
  cierra();
  return h.replace(/<\/ul>\s*<ul>/g, '');
}
function enlace(u) {
  u = String(u || '').trim();
  if (/^mailto:/i.test(u)) return u;
  if (u && !/^[a-z]+:/i.test(u) && /^[^\s/]+\.[a-z]{2,}/i.test(u)) u = 'https://' + u;
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; }
}
const youtube = u => (String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|shorts\/|embed\/))([\w-]{11})/) || [])[1] || '';

const barraSitio = () => `<div class="sn"><div><img src="img/logo-lawtech.svg" alt="LawTech by Carolina Cabrera"><span><i style="font-style:normal">Inicio</i><i style="font-style:normal">Sobre nosotros</i><i style="font-style:normal">Soluciones</i><b>Noticias</b><i style="font-style:normal">Contacto</i></span></div></div>`;

function tarjeta(n, id, grande) {
  const t = id ? `button type="button" data-ir="nota" data-id="${esc(id)}"` : 'div';
  return `<${t} class="cd${grande ? ' gr' : ''}"><span class="cv">${foto(n)}${grande ? '<span class="tg" style="top:0;bottom:auto">Lo más reciente</span>' : `<span class="tg">${esc(n.tema || 'Tema')}</span>`}</span>
<span class="ct">${grande ? `<span class="tg" style="background:#EEF5F8;margin-bottom:12px">${esc(n.tema || 'Tema')}</span>` : ''}<strong>${esc(n.titulo) || '<span class="gh">Aquí irá el título</span>'}</strong><em>${esc(n.resumen) || '<span class="gh">Aquí irá el resumen.</span>'}</em>${grande && n.clave ? `<span class="cl"><small>Lo clave</small><b>${esc(n.clave)}</b></span>` : ''}<u>${n.video ? 'Ver la nota y el video' : 'Leer la nota'} →</u></span></${id ? 'button' : 'div'}>`;
}

/* Quién firma. La foto sale sola si el nombre es de alguien del equipo; si no, va el ícono de Lawtech. */
const EQUIPO = [['Carolina Cabrera', 'Directora ejecutiva y fundadora de Lawtech', 'carolina', '60% 25%'], ['Agustín Salinas', 'Asociado de Lawtech', 'agustin', '50% 20%'], ['Trinidad Muñoz', 'Asociada de Lawtech', 'trinidad', '50% 20%'], ['Patricia Díaz', 'Gerente de Marketing y Relación con los Medios', 'patricia', '50% 20%']];
const AUTORA = () => ({ nombre: EQUIPO[0][0], cargo: EQUIPO[0][1] });
function firma(n) {
  const a = n.autor || AUTORA(), nom = a.nombre.trim(), e = EQUIPO.find(x => x[0] === nom);
  return `<div class="au">${e ? `<img src="img/${e[2]}.jpg" alt="" style="object-position:${e[3]}">` : '<img src="img/favicon.svg" alt="">'}<span><strong>${esc(nom) || '<span class="gh">Aquí irá el nombre</span>'}</strong>${a.cargo.trim() ? '<br>' + esc(a.cargo) : ''}</span></div>`;
}

/* Columna lateral: hasta dos recuadros (fechas o cifras, y personas). Lo que está vacío no se muestra. */
const LADO = () => ({ datosT: 'Fechas importantes', datos: [], gentesT: 'Quiénes participan', gentes: [] });
function lateral(n) {
  const l = n.lado || LADO(), hay = f => f.some(x => x.trim());
  const caja = (t, filas, fn) => filas.filter(hay).length ? `<div class="lc"><small>${esc(t)}</small>${filas.filter(hay).map(fn).join('')}</div>` : '';
  return caja(l.datosT, l.datos, ([a, b]) => `<p>${a ? `<b class="nu">${esc(a)}</b>` : ''}${esc(b)}</p>`) + caja(l.gentesT, l.gentes, ([a, b]) => `<p>${a ? `<strong>${esc(a)}</strong>` : ''}${esc(b)}</p>`);
}

function articulo(n) {
  const clave = n.clave ? `<blockquote class="qt"><small>Lo clave</small><span>${esc(n.clave)}</span></blockquote>` : '';
  let c = limpiar(n.cuerpo || '');
  const i = c.indexOf('</p>');
  c = i > -1 ? c.slice(0, i + 4) + clave + c.slice(i + 4) : c + clave;
  return `<article class="ar"><header class="sh"><div class="sw"><span class="tg">${esc(n.tema || 'Tema')}</span>
<h1>${esc(n.titulo) || '<span class="gh">Aquí irá el título</span>'}</h1><p>${esc(n.resumen) || '<span class="gh">Aquí irá el resumen.</span>'}</p>
${firma(n)}</div></header>
<div class="sw ab"><div><div class="cv">${foto(n)}${youtube(n.video) ? '<span class="pl"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#E7FF41"/><path d="M29 23l22 13-22 13z" fill="#003C31"/></svg>Ver el video</span>' : ''}</div>
<div class="bd">${c || '<p class="gh">Aquí irá el texto de la noticia.</p>'}</div></div>
<aside class="la">${lateral(n)}<div class="as"><b>¿Conversamos sobre tu empresa?</b><span>Agendar una reunión</span></div></aside></div></article>`;
}
