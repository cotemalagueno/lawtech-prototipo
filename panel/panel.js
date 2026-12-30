/* Panel de noticias Lawtech · demo.
   Cada noticia guarda dos copias: d = lo que se está escribiendo, p = lo que ven las visitas (null si es borrador). */
{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), dlg = $('#dlg'), aviso = $('#aviso');
const CLAVE = 'lawtech-panel-demo-1';
const FOTOS = [['nota-ley', 36, 55, 'Conversatorio'], ['nota-chambers', 42, 55, 'Publicación'], ['datos', 36, 50, 'Datos'], ['contratos', 38, 50, 'Contratos'], ['ciber', 47, 50, 'Ciberseguridad'], ['resultados', 30, 60, 'Reunión']];
const VACIA = { titulo: '', tema: '', foto: '', foco: [50, 50], resumen: '', clave: '', video: '', cuerpo: '' };
const conLado = o => ({ ...o, lado: o.lado || LADO(), autor: o.autor || AUTORA() });
const copia = o => JSON.parse(JSON.stringify(o));

function inicial() {
  const ley = { titulo: 'Ley de Protección de Datos Personales: ¿se posterga hasta 2027? Qué deben hacer las empresas ahora', tema: TEMAS[0], foto: 'img/nota-ley.jpg', foco: [36, 55],
    resumen: 'Carolina Cabrera y el exsenador Felipe Harboe analizan la posible postergación de la Ley 21.719 y cómo aprovechar el año extra para identificar brechas y adecuarse.',
    clave: 'Usar el plazo adicional para cerrar brechas, no para esperar.', video: '',
    lado: { datosT: 'Fechas importantes', datos: [['1 dic 2026', 'Fecha original de entrada en vigencia'], ['+1 año', 'Postergación, si el Senado aprueba el proyecto']], gentesT: 'En el conversatorio', gentes: [['Carolina Cabrera', 'Directora ejecutiva y fundadora de Lawtech'], ['Felipe Harboe', 'Exsenador'], ['AMDD', 'Asociación de Marketing Directo y Digital, organizadora']] },
    cuerpo: '<p>La nueva Ley de Protección de Datos Personales debía comenzar a regir el <strong>1 de diciembre de 2026</strong>. Si el Senado aprueba el proyecto en trámite, su entrada en vigencia se postergaría por un año, abriendo un nuevo escenario para las empresas que están preparando su adecuación.</p><h2>Qué se analizó en el conversatorio</h2><p>Durante el encuentro, organizado por la Asociación de Marketing Directo y Digital (AMDD), se revisaron los efectos del cambio de plazo y los desafíos que plantea para las organizaciones.</p><h2>Qué puede hacer tu empresa desde hoy</h2><p>La participación de Carolina se enmarca en el trabajo de Lawtech para acompañar a las organizaciones en su adecuación a la nueva ley: <strong>diagnóstico de brechas, gobierno de datos y un programa de cumplimiento que se sostenga.</strong></p>' };
  const cha = { titulo: 'Contratos tecnológicos en Chile: claves legales de cloud, outsourcing e inteligencia artificial', tema: TEMAS[1], foto: 'img/nota-chambers.jpg', foco: [42, 55],
    resumen: 'Carolina Cabrera es la autora del capítulo de Chile de la guía Information Technology 2026: los aspectos legales y contractuales de la transformación digital.',
    clave: 'Una perspectiva local sobre los desafíos legales y contractuales de la tecnología en Chile.', video: '',
    lado: { datosT: 'Fechas importantes', datos: [], gentesT: 'En la publicación', gentes: [['Carolina Cabrera', 'Autora del capítulo de Chile'], ['Chambers and Partners', 'Editorial de la guía']] },
    cuerpo: '<p>Carolina Cabrera participó como autora del capítulo de Chile de Information Technology 2026, publicación de Chambers and Partners que reúne análisis especializados sobre el marco legal y las principales tendencias de la industria tecnológica en distintas jurisdicciones.</p><p>En su contribución aborda los principales aspectos legales y contractuales que enfrentan las organizaciones en procesos de transformación digital, servicios cloud, outsourcing e inteligencia artificial.</p>' };
  const bor = { ...VACIA, titulo: 'Cinco preguntas antes de firmar un contrato de nube', tema: TEMAS[1], foto: 'img/contratos.jpg', foco: [38, 50],
    cuerpo: '<p>Texto de ejemplo. Antes de firmar, conviene sentarse con el equipo técnico y el equipo legal en la misma mesa.</p><h2>Dónde quedan los datos</h2><p>La primera pregunta es en qué país se guardan y quién puede verlos.</p>' };
  ley.autor = AUTORA(); cha.autor = AUTORA();
  const vac = conLado(bor);
  return { notas: [{ id: 'n3', ts: 3, d: vac, p: null }, { id: 'n2', ts: 2, d: copia(ley), p: ley }, { id: 'n1', ts: 1, d: copia(cha), p: cha }], n: 4 };
}

let S, filtro = 'Todas', filtroSitio = 'Todas', cerrar, volver = 'noticias';
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; } catch { return false; } };
const nota = id => S.notas.find(n => n.id === id);
const cambiada = n => n.p && JSON.stringify(n.d) !== JSON.stringify(n.p);
const fecha = t => t > 1e6 ? new Date(t).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').split('-').filter(Boolean).slice(0, 8).join('-');
const url = n => 'lawtech.cl/noticias/' + slug((n.p || n.d).titulo);
const publicas = () => S.notas.filter(n => n.p).sort((a, b) => b.ts - a.ts);

function avisar(txt, accion, fn) {
  clearTimeout(cerrar);
  aviso.innerHTML = `<div><span>${esc(txt)}</span>${accion ? `<button type="button">${esc(accion)}</button>` : ''}</div>`;
  if (accion) $('button', aviso).onclick = () => { aviso.innerHTML = ''; fn(); };
  cerrar = setTimeout(() => aviso.innerHTML = '', accion ? 9000 : 4500);
}
function dialogo(html, acciones) {
  dlg.innerHTML = `<div class="dl">${html}</div>`;
  dlg.onclick = e => { const a = e.target.closest('[data-a]'); if (a) { dlg.close(); acciones[a.dataset.a]?.(); } else if (e.target === dlg) dlg.close(); };
  dlg.showModal();
}

/* Navegación: #entrar, #noticias, #escribir-n3, #publicada-n3, #sitio, #nota-n3 */
const ir = h => { if (location.hash === '#' + h) pintar(); else location.hash = h; };
function pintar() {
  const [v, id] = (location.hash.slice(1) || 'entrar').split('-'), n = id && nota(id);
  aviso.innerHTML = ''; if (dlg.open) dlg.close();
  document.body.className = '';
  if (v === 'noticias') lista();
  else if (v === 'escribir' && n) editor(n);
  else if (v === 'publicada' && n?.p) publicada(n);
  else if (v === 'sitio') sitio();
  else if (v === 'nota' && n?.p) sitio(n);
  else if (v === 'entrar') entrar();
  else return ir('noticias');
  window.scrollTo(0, 0);
}

function entrar() {
  app.innerHTML = `<main class="en"><div class="en-m">${pixeles(18, 13)}<h1>Publica tus noticias en Lawtech</h1><p>Escribes, revisas cómo queda y la publicas. El diseño del sitio se aplica solo.</p></div>
<div class="en-f"><form><img src="img/logo-lawtech.svg" alt="LawTech by Carolina Cabrera"><h2>Entrar</h2>
<label for="e-c">Correo</label><input id="e-c" type="email" value="contacto@lawtech.cl" readonly>
<label for="e-k">Clave</label><input id="e-k" type="password" value="demostracion" readonly autocomplete="off">
<small>En la demo ya viene todo escrito. Solo presiona Entrar.</small>
<button class="b p">Entrar</button><button type="button" class="l" id="olvido" style="margin-top:10px">Olvidé mi clave</button></form></div></main>`;
  $('form').onsubmit = e => { e.preventDefault(); ir('noticias'); };
  $('#olvido').onclick = () => avisar('En el panel real te llegará un correo para crear una clave nueva.');
}

const barra = () => `<header class="top"><div><img src="img/logo-lawtech.svg" alt="LawTech by Carolina Cabrera"><nav><button class="l" data-ir="sitio">Ver el sitio</button><button class="l" data-ir="entrar">Salir</button></nav></div></header>`;

function lista() {
  const pub = S.notas.filter(n => n.p).length, bor = S.notas.length - pub;
  const ver = S.notas.filter(n => filtro === 'Todas' || (filtro === 'Publicadas') === !!n.p).sort((a, b) => b.ts - a.ts);
  app.innerHTML = barra() + `<main class="w"><div class="hd"><div><h1>Tus noticias</h1><p>Aquí están las que ya ven tus visitas y las que todavía estás escribiendo.</p></div><button class="b f" data-nueva>Escribir una noticia</button></div>
<div class="fl" role="group" aria-label="Mostrar">${[['Todas', S.notas.length], ['Publicadas', pub], ['Borradores', bor]].map(([t, c]) => `<button class="ch" data-f="${t}" aria-pressed="${t === filtro}">${t} (${c})</button>`).join('')}</div>
${ver.map(n => { const m = n.d, c = cambiada(n);
    return `<article class="it"><button class="ft" data-ir="escribir" data-id="${n.id}" tabindex="-1" aria-hidden="true">${foto(m)}</button>
<div><p class="mt"><span class="es${n.p ? c ? ' ca' : '' : ' bo'}">${n.p ? c ? 'Publicada, con cambios sin publicar' : 'Publicada' : 'Borrador'}</span>${m.tema ? `<span>${esc(m.tema)}</span>` : ''}${fecha(n.ts) ? `<span>${fecha(n.ts)}</span>` : ''}</p>
<h2><button data-ir="escribir" data-id="${n.id}">${esc(m.titulo) || 'Noticia sin título'}</button></h2></div>
<div class="ac"><button class="b" data-ir="escribir" data-id="${n.id}">${n.p ? 'Editar' : 'Seguir escribiendo'}</button>${n.p ? `<button class="l" data-retirar="${n.id}">Retirar del sitio</button>` : `<button class="l r" data-borrar="${n.id}">Eliminar</button>`}</div></article>`; }).join('') || `<p class="va">${filtro === 'Borradores' ? 'No tienes borradores. Todo lo que escribiste está publicado.' : 'Todavía no hay noticias publicadas.'}</p>`}</main>`;
}

function retirar(n) {
  dialogo(`<h2 id="dlg-t">¿Retirar esta noticia del sitio?</h2><p>Tus visitas dejarán de verla. No se pierde: queda en tus borradores y puedes volver a publicarla.</p><div class="bs"><button class="b p" data-a="si">Sí, retirar</button><button class="b" data-a="no">Dejarla publicada</button></div>`, {
    si() { const antes = n.p; n.p = null; guardar(); lista(); avisar('Noticia retirada. Está en tus borradores.', 'Deshacer', () => { n.p = antes; guardar(); lista(); }); } });
}
function borrar(n) {
  const i = S.notas.indexOf(n); S.notas.splice(i, 1); guardar(); lista();
  avisar('Borrador eliminado.', 'Deshacer', () => { S.notas.splice(i, 0, n); guardar(); lista(); });
}

/* ---------- Editor ---------- */
function editor(n) {
  const d = n.d; let vista = innerWidth > 960 ? 'compu' : 'cel', reloj;
  document.body.className = 'conba';
  const pb = n.p ? 'Publicar cambios' : 'Publicar';
  app.innerHTML = `<header class="top"><div style="max-width:1440px"><button class="l" data-ir="noticias">← Tus noticias</button><nav><span class="gd" id="gd" role="status">${n.p ? 'Lo publicado no cambia hasta que publiques' : 'Se guarda sola'}</span><button class="b p sp" data-pub>${pb}</button></nav></div></header>
<main class="ed"><form class="fo" onsubmit="return false"><h1>${n.p ? 'Editar noticia' : 'Escribir una noticia'}</h1><p>Completa lo que falta y mira al lado cómo queda. Puedes salir y seguir otro día.</p>
<div class="q" data-q="titulo"><label for="f-titulo">Título</label><p class="ay">Di de qué se trata, como se lo contarías a un cliente.</p><textarea id="f-titulo" rows="2" maxlength="140"></textarea><p class="gu" id="g-titulo"></p></div>
<div class="q" data-q="tema"><span class="lb" id="l-tema">Tema</span><p class="ay">Sirve para que tus visitas la encuentren.</p><div class="te" role="radiogroup" aria-labelledby="l-tema">${TEMAS.map(t => `<button type="button" class="ch" role="radio" data-tema="${t}">${t}</button>`).join('')}</div></div>
<div class="q" data-q="foto"><span class="lb">Foto</span><div id="fz"></div></div>
<div class="q" data-q="resumen"><label for="f-resumen">Resumen</label><p class="ay">Una o dos frases. Aparecen en el listado de noticias, debajo del título.</p><textarea id="f-resumen" rows="3" maxlength="260"></textarea><p class="gu" id="g-resumen"></p></div>
<div class="q" data-q="clave"><label for="f-clave">Lo clave <span class="opc">(opcional)</span></label><p class="ay">La idea que quieres que recuerden, en una frase. Sale destacada en la noticia, y también en el listado mientras sea la más reciente.</p><div class="ck"><textarea id="f-clave" rows="2" maxlength="160"></textarea></div><p class="gu" id="g-clave"></p></div>
<div class="q" data-q="cuerpo"><span class="lb" id="l-cuerpo">Texto</span><p class="ay">Escríbelo aquí o pégalo desde Word. Los colores y letras se ajustan solos al diseño.</p>
<div class="rt"><div class="tb" role="toolbar" aria-label="Formato del texto"><button type="button" data-c="h2">Subtítulo</button><button type="button" data-c="bold"><b>Negrita</b></button><button type="button" data-c="insertUnorderedList">Lista</button><button type="button" data-c="link">Enlace</button><button type="button" data-c="undo">Deshacer</button></div>
<div class="ln" id="ln" hidden><input id="f-link" type="text" inputmode="url" placeholder="Pega aquí la dirección, por ejemplo bcn.cl" aria-label="Dirección del enlace"><button type="button" class="b p" id="ln-ok">Poner enlace</button><button type="button" class="b" id="ln-no">Cancelar</button></div>
<div class="tx" id="f-cuerpo" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="l-cuerpo" data-ph="Empieza a escribir…"></div></div></div>
<div class="q" data-q="autor"><span class="lb" id="l-autor">Quién la firma</span><p class="ay">Elige a alguien del equipo o escribe otro nombre.</p><div class="te" role="group" aria-labelledby="l-autor">${EQUIPO.map(x => `<button type="button" class="ch" data-au="${x[0]}">${x[0]}</button>`).join('')}<button type="button" class="ch" data-au="">Otra persona</button></div>
<div class="lf dos"><label>Nombre<input type="text" id="f-autor" maxlength="60" autocomplete="off"></label><label>Cargo<input type="text" id="f-cargo" maxlength="90" autocomplete="off"></label></div></div>
<div class="q"><span class="lb">Columna al costado <span class="opc">(opcional)</span></span><p class="ay">Acompaña al texto con lo que conviene ver de un vistazo. En celular queda debajo. La invitación a agendar una reunión se agrega sola.</p><div id="lado"></div></div>
<details class="op"${d.video ? ' open' : ''}><summary>Agregar un video (opcional)</summary>
<div class="q"><label for="f-video">Video de YouTube</label><p class="ay">Copia el enlace del video y pégalo aquí.</p><input id="f-video" type="text" inputmode="url" placeholder="https://www.youtube.com/watch?v=…"><p class="gu" id="g-video"></p></div></details></form>
<aside class="vp" aria-label="Vista previa"><div><div class="cab"><h2>Así se verá</h2><div><button type="button" class="ch" data-v="compu">Computador</button><button type="button" class="ch" data-v="cel">Celular</button><button type="button" class="ch" data-v="lista">En el listado</button></div></div><div class="ma" id="ma" tabindex="0" aria-label="Vista previa de la noticia"></div></div></aside></main>
<div class="ba"><button class="b" id="tv">Ver cómo queda</button><button class="b p" data-pub>${pb}</button></div>`;

  const tx = $('#f-cuerpo'), ma = $('#ma');
  tx.innerHTML = limpiar(d.cuerpo);
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch {}

  /* En "Computador" la nota se dibuja a 980 px y se achica para que se vean las dos columnas. */
  const escala = () => { const c = $('.compu', ma); if (c) c.style.zoom = Math.min(1, ma.clientWidth / 980); };
  const mira = new ResizeObserver(() => ma.isConnected ? escala() : mira.disconnect()); mira.observe(ma);
  /* Una noticia nueva entra primera al listado, con la tarjeta grande. */
  const primera = () => !n.p || publicas()[0] === n;
  const previa = () => {
    const y = ma.scrollTop;
    ma.innerHTML = vista === 'lista' ? `<div class="st"><div class="sw sg">${tarjeta(d, 0, primera())}</div></div>` : `<div class="st ${vista}">${articulo(d)}</div>`;
    escala(); ma.scrollTop = y;
    document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista));
  };
  const guias = () => {
    const t = d.titulo.trim().length, r = d.resumen.trim().length;
    $('#g-titulo').textContent = !t ? '' : t <= 60 ? `${t} letras. Buen largo.` : `${t} letras. Google puede cortar el final, así que deja lo importante al principio.`;
    $('#g-resumen').textContent = !r ? '' : r <= 160 ? `${r} letras. Buen largo.` : `${r} letras. Si puedes, déjalo en 160.`;
    const k = d.clave.trim().length;
    $('#g-clave').textContent = !k ? 'Si la dejas en blanco, el recuadro no aparece.' : k <= 100 ? `${k} letras. Buen largo.` : `${k} letras. Mientras más corta, más se recuerda.`;
    $('#g-video').textContent = !d.video ? '' : youtube(d.video) ? 'Video reconocido. Se verá sobre la foto.' : 'No reconocemos ese enlace. Copia la dirección completa del video en YouTube.';
  };
  const cambio = q => {
    const caja = q && $(`[data-q="${q}"]`);
    if (caja) { caja.classList.remove('mal'); $('.er', caja)?.remove(); }
    $('#gd').textContent = 'Guardando…'; clearTimeout(reloj);
    reloj = setTimeout(() => { const ok = guardar(), g = $('#gd'); if (g) g.textContent = !ok ? 'No se pudo guardar en este navegador' : n.p ? cambiada(n) ? 'Guardado, sin publicar' : 'Sin cambios' : 'Borrador guardado'; }, 500);
    guias(); previa();
  };
  for (const k of ['titulo', 'resumen', 'clave', 'video']) {
    const c = $('#f-' + k); c.value = d[k];
    c.oninput = () => { d[k] = c.value.replace(/\n/g, ' '); cambio(k); };
    if (k === 'titulo') c.onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
  }
  const temas = [...document.querySelectorAll('[data-tema]')];
  const pTemas = () => temas.forEach((b, i) => { const s = b.dataset.tema === d.tema; b.setAttribute('aria-checked', s); b.tabIndex = s || (!d.tema && !i) ? 0 : -1; });
  temas.forEach((b, i) => {
    b.onclick = () => { d.tema = b.dataset.tema; pTemas(); cambio('tema'); };
    b.onkeydown = e => { const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); const o = temas[(i + m + temas.length) % temas.length]; o.click(); o.focus(); } };
  });

  /* Foto */
  const fz = $('#fz');
  function pFoto() {
    fz.innerHTML = (d.foto ? `<p class="ay">Toca lo más importante de la foto: esa parte siempre se verá, en computador y en celular.</p><div class="fk"><img src="${esc(d.foto)}" alt="Foto elegida"><button type="button" aria-label="Punto importante de la foto. Muévelo con las flechas." style="left:${+d.foco[0]}%;top:${+d.foco[1]}%"></button></div>` : '<p class="ay">Sube una tuya o elige una de Lawtech.</p>')
      + `<label class="su"><input type="file" id="f-foto" accept="image/*"><b>${d.foto ? 'Cambiar por otra foto mía' : 'Subir una foto'}</b><span class="gd">Desde tu computador o celular. La ajustamos de tamaño.</span></label>
<div class="ga" role="group" aria-label="Fotos de Lawtech">${FOTOS.map(([f, , , t]) => `<button type="button" data-foto="${f}" aria-label="Foto de Lawtech: ${t}" aria-pressed="${d.foto === `img/${f}.jpg`}"><img src="img/${f}.jpg" alt=""></button>`).join('')}</div>`;
    const su = $('.su', fz), fk = $('.fk', fz);
    $('#f-foto').onchange = e => subir(e.target.files[0]);
    su.ondragover = e => { e.preventDefault(); su.classList.add('ar'); };
    su.ondragleave = () => su.classList.remove('ar');
    su.ondrop = e => { e.preventDefault(); su.classList.remove('ar'); subir(e.dataTransfer.files[0]); };
    fz.querySelectorAll('[data-foto]').forEach(b => b.onclick = () => { const f = FOTOS.find(x => x[0] === b.dataset.foto); d.foto = `img/${f[0]}.jpg`; d.foco = [f[1], f[2]]; pFoto(); cambio('foto'); $(`[data-foto="${f[0]}"]`).focus({ preventScroll: true }); });
    if (!fk) return;
    const im = $('img', fk), pt = $('button', fk);
    /* La foto puede llevar franjas a los lados (object-fit: contain): el punto se calcula sobre la foto, no sobre la caja. */
    const caja = () => { const W = fk.clientWidth, H = fk.clientHeight, e = Math.min(W / im.naturalWidth, H / im.naturalHeight) || 1, w = im.naturalWidth * e, h = im.naturalHeight * e; return { x: (W - w) / 2, y: (H - h) / 2, w, h }; };
    const pone = () => { const c = caja(); pt.style.left = c.x + c.w * d.foco[0] / 100 + 'px'; pt.style.top = c.y + c.h * d.foco[1] / 100 + 'px'; };
    if (im.complete) pone(); im.onload = pone;
    const lim = v => Math.round(Math.max(0, Math.min(100, v)));
    fk.onclick = e => { if (e.target === pt) return; const r = fk.getBoundingClientRect(), c = caja(); d.foco = [lim((e.clientX - r.left - c.x) / c.w * 100), lim((e.clientY - r.top - c.y) / c.h * 100)]; pone(); cambio('foto'); };
    pt.onkeydown = e => { const m = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (m) { e.preventDefault(); d.foco = [lim(d.foco[0] + m[0]), lim(d.foco[1] + m[1])]; pone(); cambio('foto'); } };
  }
  async function subir(f) {
    if (!f) return;
    try {
      const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode();
      const e = Math.min(1, 1400 / im.naturalWidth), c = document.createElement('canvas'); c.width = im.naturalWidth * e; c.height = im.naturalHeight * e;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      d.foto = c.toDataURL('image/jpeg', .8); d.foco = [50, 50]; pFoto(); cambio('foto');
      if (im.naturalWidth < 1000) avisar('La foto es pequeña y puede verse borrosa. Si tienes una más grande, mejor.');
    } catch { avisar('No pudimos abrir ese archivo. Prueba con una foto JPG o PNG.'); }
  }

  /* Quién firma */
  const aus = [...document.querySelectorAll('[data-au]')], fa = $('#f-autor'), fc = $('#f-cargo');
  const pAutor = () => { const e = EQUIPO.some(x => x[0] === d.autor.nombre.trim()); aus.forEach(b => b.setAttribute('aria-pressed', b.dataset.au ? b.dataset.au === d.autor.nombre.trim() : !e)); };
  fa.value = d.autor.nombre; fc.value = d.autor.cargo;
  fa.oninput = () => { d.autor.nombre = fa.value; pAutor(); cambio('autor'); };
  fc.oninput = () => { d.autor.cargo = fc.value; cambio(); };
  aus.forEach(b => b.onclick = () => {
    const e = EQUIPO.find(x => x[0] === b.dataset.au);
    if (!e && b.getAttribute('aria-pressed') === 'true') return fa.focus();
    d.autor = { nombre: e ? e[0] : '', cargo: e ? e[1] : '' }; fa.value = d.autor.nombre; fc.value = d.autor.cargo;
    pAutor(); cambio('autor'); if (!e) fa.focus();
  });

  /* Columna lateral */
  const GR = [['datos', 'Fechas o cifras', 'Fecha o cifra', '1 dic 2026', 'Qué significa', 'Agregar una fecha o cifra'], ['gentes', 'Personas u organizaciones', 'Nombre', 'Nombre y apellido', 'Cargo o rol', 'Agregar una persona']];
  const lado = $('#lado');
  function pLado() {
    lado.innerHTML = GR.map(([k, t, a, ej, b, mas]) => `<fieldset class="lg"><legend>${t}</legend>${d.lado[k].length ? `<label class="lt">Título del recuadro<input type="text" id="l-${k}-t" data-k="${k}T" value="${esc(d.lado[k + 'T'])}" maxlength="40"></label>` : ''}
${d.lado[k].map((f, i) => `<div class="lf"><label>${a}<input type="text" id="l-${k}-${i}-0" data-k="${k}" data-i="${i}" data-j="0" value="${esc(f[0])}" placeholder="${ej}" maxlength="40"></label><label>${b}<input type="text" id="l-${k}-${i}-1" data-k="${k}" data-i="${i}" data-j="1" value="${esc(f[1])}" maxlength="90"></label><button type="button" class="l" data-quita="${k}" data-i="${i}" aria-label="Quitar ${esc(f[0]) || 'esta línea'}">Quitar</button></div>`).join('')}
${d.lado[k].length < 4 ? `<button type="button" class="b" data-mas="${k}">${mas}</button>` : '<p class="gd">Con cuatro ya está completo.</p>'}</fieldset>`).join('');
  }
  lado.oninput = e => { const { k, i, j } = e.target.dataset; if (i) d.lado[k][i][j] = e.target.value; else d.lado[k] = e.target.value; cambio(); };
  lado.onclick = e => {
    const { mas, quita, i } = e.target.dataset;
    if (mas) { d.lado[mas].push(['', '']); pLado(); $(`#l-${mas}-${d.lado[mas].length - 1}-0`).focus({ preventScroll: true }); cambio(); }
    if (quita) { const [f] = d.lado[quita].splice(i, 1); pLado(); cambio(); $(`[data-mas="${quita}"]`)?.focus({ preventScroll: true });
      if (f.some(x => x)) avisar('Línea quitada.', 'Deshacer', () => { d.lado[quita].splice(i, 0, f); if (lado.isConnected) { pLado(); cambio(); } else guardar(); }); }
  };

  /* Texto */
  let rango;
  const leer = () => { d.cuerpo = limpiar(tx.innerHTML); cambio('cuerpo'); };
  tx.oninput = leer;
  tx.onpaste = e => {
    e.preventDefault();
    const h = e.clipboardData.getData('text/html'), t = e.clipboardData.getData('text/plain');
    const l = h ? limpiar(h) : t.split(/\n\s*\n|\r?\n/).filter(x => x.trim()).map(x => `<p>${esc(x.trim())}</p>`).join('');
    const corto = l.match(/^<p>((?:(?!<\/?p>).)*)<\/p>$/s);
    document.execCommand('insertHTML', false, corto ? corto[1] : l);
    leer(); if (!corto) avisar('Texto pegado con el diseño de Lawtech.');
  };
  tx.ondrop = e => e.preventDefault();
  const tb = $('.tb'), ln = $('#ln');
  const estado = () => { if (!tx.isConnected) return document.removeEventListener('selectionchange', estado); const s = getSelection(); if (!s.rangeCount || !tx.contains(s.anchorNode)) return; rango = s.getRangeAt(0).cloneRange();
    for (const b of tb.children) { const c = b.dataset.c; let on = false; try { on = c === 'h2' ? document.queryCommandValue('formatBlock') === 'h2' : /bold|List/.test(c) && document.queryCommandState(c); } catch {} if (c !== 'undo' && c !== 'link') b.setAttribute('aria-pressed', on); } };
  document.addEventListener('selectionchange', estado);
  const retoma = () => { tx.focus({ preventScroll: true }); if (rango) { const s = getSelection(); s.removeAllRanges(); s.addRange(rango); } };
  tb.onmousedown = e => e.preventDefault();
  tb.onclick = e => {
    const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return;
    if (c === 'link') { if (!rango || rango.collapsed) return avisar('Primero marca las palabras que llevarán el enlace.'); ln.hidden = false; $('#f-link').value = ''; return $('#f-link').focus(); }
    retoma();
    if (c === 'h2') { for (const l of ['insertUnorderedList', 'insertOrderedList']) if (document.queryCommandState(l)) document.execCommand(l); document.execCommand('formatBlock', false, document.queryCommandValue('formatBlock') === 'h2' ? 'p' : 'h2'); } else document.execCommand(c);
    leer(); estado();
  };
  const ponLink = () => { const u = enlace($('#f-link').value); if (!u) return avisar('Esa dirección no parece correcta. Cópiala completa desde el navegador.'); ln.hidden = true; retoma(); document.execCommand('createLink', false, u); leer(); };
  $('#ln-ok').onclick = ponLink; $('#ln-no').onclick = () => { ln.hidden = true; retoma(); };
  $('#f-link').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ponLink(); } };

  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vista = b.dataset.v; previa(); ma.scrollTop = 0; });
  const ver = si => { $('.ed').classList.toggle('ver', si); $('#tv').textContent = si ? 'Seguir escribiendo' : 'Ver cómo queda'; window.scrollTo(0, 0); };
  $('#tv').onclick = () => ver(!$('.ed').classList.contains('ver'));

  document.querySelectorAll('[data-pub]').forEach(b => b.onclick = () => {
    document.querySelectorAll('.er').forEach(x => x.remove()); document.querySelectorAll('.mal').forEach(x => x.classList.remove('mal'));
    const falta = [['titulo', 'Falta el título.', !d.titulo.trim()], ['tema', 'Elige un tema.', !d.tema], ['foto', 'Falta la foto.', !d.foto], ['resumen', 'Falta el resumen. Bastan una o dos frases.', !d.resumen.trim()], ['cuerpo', 'Falta el texto de la noticia.', !limpiar(d.cuerpo)], ['autor', 'Falta el nombre de quien firma.', !d.autor.nombre.trim()]].filter(x => x[2]);
    if (falta.length) {
      ver(false);
      for (const [k, t] of falta) { const c = $(`[data-q="${k}"]`); c.classList.add('mal'); c.insertAdjacentHTML('beforeend', `<p class="er">${t}</p>`); }
      const c = $(`[data-q="${falta[0][0]}"]`); c.scrollIntoView({ block: 'center' }); $('textarea,[contenteditable],[role=radio][tabindex="0"],input', c)?.focus({ preventScroll: true });
      return avisar(falta.length === 1 ? 'Falta una cosa para publicar.' : `Faltan ${falta.length} cosas para publicar.`);
    }
    if (n.p && !cambiada(n)) return avisar('No hay cambios por publicar.');
    dialogo(`<h2 id="dlg-t">${n.p ? '¿Publicamos los cambios?' : '¿La publicamos?'}</h2><div class="re"><span class="ft">${foto(d)}</span><div><span>${esc(d.tema)}</span><b>${esc(d.titulo)}</b></div></div>
<p>${n.p ? 'Reemplazará la versión que hoy ven tus visitas.' : 'Quedará primera en Noticias y cualquiera podrá leerla.'} Después puedes editarla o retirarla cuando quieras.</p><div class="bs"><button class="b p" data-a="si">Sí, publicar</button><button class="b" data-a="no">Seguir revisando</button></div>`, {
      si() { clearTimeout(reloj); const nueva = !n.p; n.p = copia(d); if (nueva) n.ts = Date.now(); guardar(); ir('publicada-' + n.id); } });
  });
  pTemas(); pFoto(); pAutor(); pLado(); guias(); previa();
}

function publicada(n) {
  app.innerHTML = `<main class="ok">${pixeles(26, 10)}<div class="in"><h1>Listo, tu noticia está publicada</h1><p>${esc(url(n))}</p><div class="bs"><button class="b f" data-ir="nota" data-id="${n.id}">Verla en el sitio</button><button class="b o" id="cop">Copiar enlace</button><button class="b o" data-ir="noticias">Volver a tus noticias</button></div></div></main>`;
  $('#cop').onclick = async () => { try { await navigator.clipboard.writeText('https://' + url(n)); avisar('Enlace copiado. En la demo todavía no abre una página real.'); } catch { avisar('No se pudo copiar. Selecciona la dirección y cópiala a mano.'); } };
}

function sitio(n) {
  const ps = publicas(), ver = ps.filter(x => filtroSitio === 'Todas' || x.p.tema === filtroSitio);
  app.innerHTML = `<div class="st">${barraSitio()}${n ? articulo(n.p) : `<header class="sh">${pixeles(16, 9, 1)}<div class="sw"><h1>Noticias de protección de datos, ciberseguridad y derecho tecnológico en Chile</h1><p>Análisis, publicaciones y participaciones de Carolina Cabrera y el equipo de Lawtech.</p>
<div class="fl" role="group" aria-label="Filtrar por tema">${['Todas', ...TEMAS].map(t => `<button class="ch" data-fs="${t}" aria-pressed="${t === filtroSitio}">${t}</button>`).join('')}</div></div></header>
<div class="sw sg">${ver.map((x, i) => tarjeta(x.p, x.id, !i)).join('') || '<p>Todavía no hay noticias de este tema.</p>'}</div>`}<footer class="pie"><div>contacto@lawtech.cl · Av. Las Condes 7700, of. 508A, Las Condes</div></footer></div>
<button class="b f vu" data-ir="${n ? 'sitio' : 'noticias'}">${n ? '← Todas las noticias del sitio' : '← Volver al panel'}</button>`;
}

app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.ir) ir(s.ir + (s.id ? '-' + s.id : ''));
  else if ('nueva' in s) { const v = S.notas.find(n => !n.p && JSON.stringify(n.d) === JSON.stringify(conLado(VACIA))); if (v) return ir('escribir-' + v.id); const id = 'n' + S.n++; S.notas.push({ id, ts: Date.now(), d: conLado(copia(VACIA)), p: null }); guardar(); ir('escribir-' + id); }
  else if (s.f) { filtro = s.f; lista(); $(`[data-f="${s.f}"]`).focus(); }
  else if (s.fs) { filtroSitio = s.fs; const y = scrollY; sitio(); scrollTo(0, y); $(`[data-fs="${s.fs}"]`).focus({ preventScroll: true }); }
  else if (s.retirar) retirar(nota(s.retirar));
  else if (s.borrar) borrar(nota(s.borrar));
});
$('#reiniciar').onclick = () => { S = inicial(); filtro = filtroSitio = 'Todas'; guardar(); ir('entrar'); };
addEventListener('hashchange', pintar);

const hot = self.claude?.hot;
function partir(dato) {
  let g; try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch {}
  S = g?.notas ? g : dato?.notas ? dato : inicial();
  /* Noticias guardadas antes de que existieran la columna lateral y la firma. */
  const base = inicial().notas;
  for (const n of S.notas) for (const k of ['d', 'p']) if (n[k]) { n[k].lado ||= copia(base.find(x => x.id === n.id)?.d.lado || LADO()); n[k].autor ||= AUTORA(); }
  pintar();
}
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(partir) : partir();
}
