// Página de muestra de Óscar Herrera: consola, partes, operar, guía y cotización por WhatsApp.
const raiz = document.getElementById('oh-app');
if (raiz && !raiz.dataset.iniciado) iniciar();

function iniciar() {
  raiz.dataset.iniciado = '1';
  const $ = (s, el = raiz) => el.querySelector(s);
  const $$ = (s, el = raiz) => [...el.querySelectorAll(s)];
  const TEL = '525570087896';
  const foto = (n) => new URL(`../assets/fotos/${n}.webp`, import.meta.url).href;
  const foto2 = (n) => new URL(`../assets/fotos/${n}@2x.webp`, import.meta.url).href;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const U = {
    u01: { num: '01', marca: 'CASE', nombre: '590 Super L', completo: 'CASE 590 Super L', tipo: 'Retroexcavadora', linea: 'Retroexcavadora turbo 4x4. En renta o venta, para tu obra en Edomex y CDMX.', foto: 'case-590', alt: 'Retroexcavadora CASE 590 Super L amarilla con techo negro, estacionada en una obra' },
    u02: { num: '02', marca: 'CAT', nombre: '420D', completo: 'CAT 420D', tipo: 'Retroexcavadora', linea: 'Retroexcavadora. En renta o venta, para tu obra en Edomex y CDMX.', foto: 'cat-420d', alt: 'Retroexcavadora CAT 420D amarilla con techo amarillo, frente a una barda' },
    u03: { num: '03', marca: '', nombre: 'Rodillo liso', completo: 'Compactadora de rodillo liso', tipo: 'Compactadora', linea: 'Compactadora con techo; la marca se confirma en tu cotización. En renta o venta en Edomex y CDMX.', foto: 'compactadora', alt: 'Compactadora de rodillo liso amarilla con franja negra y techo negro' },
  };
  const PARTES = {
    retro: ['Retro', 'El brazo de atrás: abre zanjas y cepas y saca el material a un lado.'],
    cargador: ['Cargador frontal', 'El bote de enfrente: carga camiones, mueve material y rellena.'],
    estabilizadores: ['Estabilizadores', 'Dos patas que bajan para que la máquina quede firme al excavar.'],
    cabina: ['Puesto del operador', 'Con techo. Desde aquí se maneja el cargador y, girando el asiento, la retro.'],
    traccion: ['Turbo 4x4', 'Así viene rotulada la máquina. Los datos del motor se confirman en tu cotización.'],
    rodillo: ['Rodillo liso', 'Compacta y empareja terreno y base al pasar varias veces.'],
    cabinaC: ['Puesto del operador', 'Con techo, al centro de la máquina, con vista al rodillo.'],
    llantas: ['Llantas con taco', 'Las llantas de atrás dan la tracción en terreno suelto.'],
  };
  const TRABAJOS = {
    zanja: ['Para una zanja te sirven las retroexcavadoras: la retro abre la zanja y el cargador la vuelve a tapar.', ['u01', 'u02']],
    cepa: ['Para cepas de cimentación te sirven las retroexcavadoras; la profundidad que necesitas ponla en tu cotización.', ['u01', 'u02']],
    carga: ['Para cargar camiones se usa el cargador frontal de las retroexcavadoras.', ['u01', 'u02']],
    relleno: ['Con el cargador de una retro mueves y repartes el material; la compactadora lo deja firme.', ['u01', 'u02', 'u03']],
    compactar: ['Para compactar terreno o base te sirve la compactadora de rodillo liso.', ['u03']],
  };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const TIEMPO = { dias: ['día', 'días'], semanas: ['semana', 'semanas'], meses: ['mes', 'meses'] };

  const CLAVE = 'oh-cotizacion-v2';
  const base = { unidad: 'u01', modo: 'renta', unidades: [], duracion: '', tiempo: 'semanas', inicio: '', pronto: false, ubicacion: '', operador: '', flete: '', nombre: '', notas: '', enviada: false };
  let o = { ...base };
  try { o = { ...base, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch (e) { /* almacenamiento bloqueado */ }
  if (!U[o.unidad]) o.unidad = 'u01';
  o.unidades = (o.unidades || []).filter((u) => U[u]);
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) { /* nada */ } };

  /* ---------- consola y unidad elegida ---------- */
  const escenario = $('[data-escenario]');
  let escena = null, escenaFallo = false, quiereSubir = false, operando = false;

  function seleccionar(id, { desdeEscena = false } = {}) {
    if (!U[id]) return;
    if (operando) bajarse({ sinFoco: true });
    o.unidad = id; raiz.dataset.unidad = id;
    const u = U[id];
    $('[data-txt="marca"]').textContent = u.marca;
    $('[data-txt="nombre"]').textContent = u.nombre;
    $('[data-txt="linea"]').textContent = u.linea;
    const img = $('[data-poster-img]'); img.src = foto(u.foto); img.srcset = `${foto(u.foto)} 1x, ${foto2(u.foto)} 2x`; img.alt = u.alt;
    $$('.oh-unidad').forEach((b) => { const si = b.dataset.unidad === id; b.setAttribute('aria-checked', si); b.tabIndex = si ? 0 : -1; });
    cerrarFicha();
    if (escena && !desdeEscena) escena.mostrar(id);
    guardar(); pintar();
  }
  $$('.oh-unidad').forEach((b) => b.addEventListener('click', () => seleccionar(b.dataset.unidad)));
  radioFlechas($('.oh-unidades'), '.oh-unidad', (b) => seleccionar(b.dataset.unidad));

  const interruptor = $('[data-modo-hero]');
  function ponerModo(m) { o.modo = m; guardar(); pintar(); }
  $$('[data-modo]', interruptor).forEach((b) => b.addEventListener('click', () => ponerModo(b.dataset.modo)));
  radioFlechas(interruptor, '[data-modo]', (b) => ponerModo(b.dataset.modo));

  function radioFlechas(grupo, sel, accion) {
    grupo.addEventListener('keydown', (e) => {
      const lista = $$(sel, grupo); const i = lista.indexOf(document.activeElement); if (i < 0) return;
      let n = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % lista.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + lista.length) % lista.length;
      if (n < 0) return; e.preventDefault(); lista[n].focus(); accion(lista[n]);
    });
  }

  $('[data-cotizar-esta]').addEventListener('click', () => {
    if (!o.unidades.includes(o.unidad)) o.unidades.push(o.unidad);
    guardar(); pintar();
  });

  /* ---------- escena 3D ---------- */
  const estado = $('[data-estado3d]'), estadoTxt = $('[data-estado3d-txt]'), botonSubir = $('[data-subirse]');
  function hayWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  async function cargarEscena() {
    if (!hayWebGL()) return sinEscena();
    try {
      const { crearEscena } = await import('./escena.js');
      escena = await crearEscena($('[data-lienzo]'), {
        unidad: o.unidad, reducido, entrada,
        onHud: pintarHud, onPuntos: pintarPuntos,
        onCambio: () => {},
      });
      escenario.classList.add('oh-listo');
      estado.hidden = true; botonSubir.disabled = false;
      if (quiereSubir) subirse();
    } catch (e) { console.warn('3D no disponible', e); sinEscena(); }
  }
  function sinEscena() {
    escenaFallo = true; estadoTxt.textContent = 'Aquí ves la foto real; el modelo 3D no abrió en este equipo.';
    botonSubir.hidden = true; $('[data-ayuda]').hidden = true;
  }
  const arranque = () => cargarEscena();
  if ('requestIdleCallback' in window) requestIdleCallback(arranque, { timeout: 900 }); else setTimeout(arranque, 200);

  /* ---------- puntos de las partes ---------- */
  const capaPuntos = $('[data-puntos]'), ficha = $('[data-ficha]');
  let puntosDe = '', parteAbierta = null;
  function pintarPuntos(lista) {
    if (!lista) { capaPuntos.hidden = true; return; }
    capaPuntos.hidden = false;
    const firma = o.unidad + lista.map((p) => p.id).join();
    if (firma !== puntosDe) {
      puntosDe = firma; capaPuntos.textContent = '';
      for (const p of lista) {
        const [titulo] = textoParte(p.id);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'oh-punto'; b.dataset.parte = p.id; b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', `Ver la parte: ${titulo}`);
        b.innerHTML = `<span class="oh-punto-eti" aria-hidden="true">${titulo}</span>`;
        b.addEventListener('click', () => (parteAbierta === p.id ? cerrarFicha() : abrirFicha(p.id)));
        capaPuntos.appendChild(b);
      }
    }
    for (const p of lista) {
      const b = capaPuntos.querySelector(`[data-parte="${p.id}"]`); if (!b) continue;
      b.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      b.classList.toggle('tapado', p.tapado);
    }
  }
  function textoParte(id) { return id === 'cabina' && o.unidad === 'u03' ? PARTES.cabinaC : PARTES[id] || [id, '']; }
  function abrirFicha(id) {
    parteAbierta = id; const [t, x] = textoParte(id);
    $('[data-ficha-titulo]').textContent = t; $('[data-ficha-texto]').textContent = x; ficha.hidden = false;
    $$('.oh-punto', capaPuntos).forEach((b) => b.setAttribute('aria-pressed', b.dataset.parte === id));
    escena && escena.aislar(id);
  }
  function cerrarFicha() {
    if (!parteAbierta && ficha.hidden) return;
    parteAbierta = null; ficha.hidden = true;
    $$('.oh-punto', capaPuntos).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    escena && escena.aislar(null);
  }
  $('[data-ficha-cerrar]').addEventListener('click', cerrarFicha);

  /* ---------- operar ---------- */
  const mando = $('[data-mando]');
  const palancas = { a: palanca($('[data-palanca="a"]')), b: palanca($('[data-palanca="b"]')) };
  const teclas = new Set(); let vibra = false;

  function palanca(el) {
    const baseP = el.querySelector('.oh-palanca-base'), perilla = el.querySelector('.oh-palanca-perilla');
    const s = { x: 0, y: 0 }; let id = null;
    const mover = (e) => {
      const r = baseP.getBoundingClientRect(), R = r.width / 2, max = R * 0.62;
      let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy);
      if (d > max) { dx *= max / d; dy *= max / d; }
      s.x = dx / max; s.y = -dy / max; perilla.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    baseP.addEventListener('pointerdown', (e) => { id = e.pointerId; baseP.setPointerCapture(id); el.classList.add('activa'); mover(e); e.preventDefault(); });
    baseP.addEventListener('pointermove', (e) => { if (e.pointerId === id) mover(e); });
    const fin = (e) => { if (e.pointerId !== id) return; id = null; s.x = 0; s.y = 0; perilla.style.transform = ''; el.classList.remove('activa'); };
    baseP.addEventListener('pointerup', fin); baseP.addEventListener('pointercancel', fin);
    return s;
  }
  const zona = (v) => (Math.abs(v) < 0.12 ? 0 : Math.max(-1, Math.min(1, v)));
  const k = (...ks) => (ks.some((t) => teclas.has(t)) ? 1 : 0);
  function entrada() {
    const compac = o.unidad === 'u03';
    return {
      a: { x: zona(palancas.a.x + k('d') - k('a') + (compac ? k('arrowright') - k('arrowleft') : 0)), y: zona(palancas.a.y + k('w') - k('s') + (compac ? k('arrowup') - k('arrowdown') : 0)) },
      b: { x: zona(palancas.b.x + k('l', 'arrowright') - k('j', 'arrowleft')), y: zona(palancas.b.y + k('i', 'arrowup') - k('k', 'arrowdown')) },
      vib: vibra,
    };
  }

  function subirse() {
    if (escenaFallo) return;
    if (!escena) { quiereSubir = true; estadoTxt.textContent = 'Preparando la máquina…'; return; }
    quiereSubir = false; cerrarFicha();
    if (!escena.operar(true)) return;
    operando = true; vibra = false;
    const compac = o.unidad === 'u03';
    raiz.classList.add('oh-operando'); document.documentElement.classList.add('oh-bloqueo');
    mando.hidden = false;
    $('[data-palanca="b"]').hidden = compac; $('[data-vibrar]').hidden = !compac; $('[data-vibrar]').setAttribute('aria-pressed', 'false');
    const eti = compac ? ['Avanza', 'Reversa', 'Izquierda', 'Derecha'] : ['Saca brazo', 'Mete brazo', 'Gira', 'Gira'];
    ['a-arriba', 'a-abajo', 'a-izq', 'a-der'].forEach((n, i) => { $(`[data-eti="${n}"]`).textContent = eti[i]; });
    $('[data-teclas]').textContent = compac ? 'Teclado: flechas o W A S D para manejar · V vibración · Esc para bajarte' : 'Teclado: W S brazo · A D giro · I K pluma · J L bote · Esc para bajarte';
    $('[data-contador]').textContent = compac ? 'Terreno compactado: 0 %' : 'Botes vaciados: 0';
    $('[data-pista]').textContent = compac ? 'Avanza con la palanca y prende la vibración para compactar.' : 'Baja la pluma con la palanca derecha hacia arriba hasta meter el bote en la tierra.';
    $$('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === 'afuera'));
    $('[data-vista="asiento"]').textContent = compac ? 'Asiento' : 'De cerca';
    $('[data-bajarse]').focus({ preventScroll: true });
  }
  function bajarse({ sinFoco = false } = {}) {
    if (!operando) return;
    operando = false; teclas.clear(); vibra = false;
    escena && escena.operar(false);
    raiz.classList.remove('oh-operando'); document.documentElement.classList.remove('oh-bloqueo');
    mando.hidden = true;
    if (!sinFoco) { botonSubir.focus({ preventScroll: true }); escenario.scrollIntoView({ block: 'nearest' }); }
  }
  function pintarHud(d) {
    if (!operando) return;
    if (d.porcentaje !== undefined) $('[data-contador]').textContent = `Terreno compactado: ${d.porcentaje} %`;
    if (d.botes !== undefined) $('[data-contador]').textContent = `Botes vaciados: ${d.botes}`;
    if (d.pista) $('[data-pista]').textContent = d.pista;
  }
  botonSubir.addEventListener('click', subirse);
  $('[data-bajarse]').addEventListener('click', () => bajarse());
  $('[data-emparejar]').addEventListener('click', () => escena && escena.emparejar());
  $$('[data-vista]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-vista]').forEach((x) => x.setAttribute('aria-pressed', x === b)); escena && escena.vista(b.dataset.vista);
  }));
  $('[data-vibrar]').addEventListener('click', (e) => { vibra = !vibra; e.currentTarget.setAttribute('aria-pressed', vibra); });
  window.addEventListener('keydown', (e) => {
    if (!operando) return;
    if (e.key === 'Escape') { bajarse(); return; }
    const t = e.key.toLowerCase();
    if (t === 'v' && o.unidad === 'u03') { $('[data-vibrar]').click(); return; }
    if (/^(w|a|s|d|i|j|k|l|arrowup|arrowdown|arrowleft|arrowright)$/.test(t)) { teclas.add(t); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => teclas.clear());

  /* ---------- placas de las unidades ---------- */
  $$('[data-ver]').forEach((b) => b.addEventListener('click', () => {
    seleccionar(b.dataset.ver);
    $('#oh-inicio').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
  }));
  function alternarEnOrden(id) {
    const i = o.unidades.indexOf(id);
    if (i >= 0) o.unidades.splice(i, 1); else o.unidades.push(id);
    guardar(); pintar();
  }
  $$('[data-agregar]').forEach((b) => b.addEventListener('click', () => alternarEnOrden(b.dataset.agregar)));

  /* ---------- guía de trabajo ---------- */
  let trabajo = 'zanja';
  $$('[data-trabajo]').forEach((b) => b.addEventListener('click', () => { trabajo = trabajo === b.dataset.trabajo ? null : b.dataset.trabajo; pintarTrabajo(); }));
  function pintarTrabajo() {
    $$('[data-trabajo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.trabajo === trabajo));
    const caja = $('[data-recomienda]');
    if (!trabajo) { caja.hidden = true; return; }
    const [texto, ids] = TRABAJOS[trabajo];
    $('[data-recomienda-texto]').textContent = texto;
    $('[data-recomienda-lista]').innerHTML = ids.map((id) => {
      const u = U[id]; const en = o.unidades.includes(id);
      return `<div class="oh-sirve"><img src="${foto(u.foto)}" alt="" loading="lazy" width="96" height="72"><div><p class="oh-sirve-nombre">${u.completo}<small>Unidad ${u.num} · ${u.tipo}</small></p><button type="button" class="oh-boton" data-sirve="${id}" aria-pressed="${en}">${en ? 'En tu cotización' : 'Agregar a mi cotización'}</button></div></div>`;
    }).join('');
    caja.hidden = false;
  }
  $('[data-recomienda-lista]').addEventListener('click', (e) => { const b = e.target.closest('[data-sirve]'); if (b) alternarEnOrden(b.dataset.sirve); });

  /* ---------- cotización ---------- */
  const forma = $('[data-forma]');
  const hoy = new Date(); const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  $('#oh-inicio-fecha').min = iso(hoy);
  let intentoEnviar = false;

  forma.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'unidades') o.unidades = $$('input[name="unidades"]:checked', forma).map((x) => x.value);
    else if (t.name === 'pronto') o.pronto = t.checked;
    else if (t.name in o) o[t.name] = t.value;
    o.enviada = false; guardar(); pintar(t);
  });
  forma.addEventListener('submit', (e) => e.preventDefault());

  function faltantes() {
    const f = [];
    if (!o.unidades.length) f.push(['unidades', 'la unidad']);
    if (!o.modo) f.push(['modo', 'si rentas o compras']);
    if (o.modo === 'renta' && !(Number(o.duracion) > 0)) f.push(['duracion', 'por cuánto tiempo']);
    if (o.modo === 'renta' && !o.inicio && !o.pronto) f.push(['inicio', 'desde cuándo']);
    if (!o.ubicacion.trim()) f.push(['ubicacion', 'dónde es la obra']);
    if (!o.operador) f.push(['operador', 'si necesitas operador']);
    if (!o.flete) f.push(['flete', 'si te la llevan']);
    if (!o.nombre.trim()) f.push(['nombre', 'tu nombre']);
    return f;
  }
  function fechaLarga(v) { const [y, m, d] = v.split('-').map(Number); return y ? `${d} de ${MESES[m - 1]}` : ''; }
  function mensaje() {
    const L = ['Hola, Sr. Óscar. Quiero cotizar:'];
    const lista = o.unidades.length ? o.unidades : [];
    for (const id of lista) L.push(`• Unidad ${U[id].num} · ${id === 'u03' ? U[id].completo : `${U[id].tipo} ${U[id].completo}`}`);
    if (!lista.length) L.push('• (elige la unidad)');
    if (o.modo === 'compra') L.push('Para: compra');
    else {
      let p = 'Para: renta';
      const n = Number(o.duracion);
      if (n > 0) p += ` por ${n} ${TIEMPO[o.tiempo][n === 1 ? 0 : 1]}`;
      if (o.pronto) p += ', lo antes posible'; else if (o.inicio) p += `, desde el ${fechaLarga(o.inicio)}`;
      L.push(p);
    }
    L.push(`Obra en: ${o.ubicacion.trim() || '(falta)'}`);
    L.push(`Operador: ${{ si: 'sí lo necesito', no: 'no, tengo operador', nose: 'no sé todavía' }[o.operador] || '(falta)'}`);
    L.push(`Flete en cama baja: ${{ si: 'sí, que la lleven', no: 'no, yo la recojo', nose: 'no sé todavía' }[o.flete] || '(falta)'}`);
    if (o.notas.trim()) L.push(`Notas: ${o.notas.trim()}`);
    L.push(o.nombre.trim() ? `Soy ${o.nombre.trim()}. Lo vi en su sitio.` : 'Soy (tu nombre). Lo vi en su sitio.');
    return L.join('\n');
  }
  const urlWa = (txt) => `https://wa.me/${TEL}?text=${encodeURIComponent(txt)}`;

  function pintar(origen) {
    // consola
    interruptor.dataset.valor = o.modo;
    $$('[data-modo]', interruptor).forEach((b) => { const si = b.dataset.modo === o.modo; b.setAttribute('aria-checked', si); b.tabIndex = si ? 0 : -1; });
    $('[data-cotizar-esta]').innerHTML = o.unidades.includes(o.unidad) ? 'Ver mi cotización' : '<span>Cotizar<span class="oh-largo"> esta unidad</span></span>';
    // placas y guía
    $$('[data-agregar]').forEach((b) => { const en = o.unidades.includes(b.dataset.agregar); b.setAttribute('aria-pressed', en); b.textContent = en ? 'En tu cotización · quitar' : 'Agregar a mi cotización'; });
    $$('[data-sirve]').forEach((b) => { const en = o.unidades.includes(b.dataset.sirve); b.setAttribute('aria-pressed', en); b.textContent = en ? 'En tu cotización' : 'Agregar a mi cotización'; });
    // forma (sin pisar el campo que se está escribiendo)
    $$('input[name="unidades"]', forma).forEach((x) => { x.checked = o.unidades.includes(x.value); });
    $$('input[name="modo"]', forma).forEach((x) => { x.checked = x.value === o.modo; });
    $$('input[name="operador"]', forma).forEach((x) => { x.checked = x.value === o.operador; });
    $$('input[name="flete"]', forma).forEach((x) => { x.checked = x.value === o.flete; });
    for (const n of ['duracion', 'tiempo', 'inicio', 'ubicacion', 'nombre', 'notas']) { const el = forma.elements[n]; if (el && el !== origen && el.value !== String(o[n])) el.value = o[n]; }
    forma.elements.pronto.checked = !!o.pronto;
    const renta = o.modo !== 'compra';
    $$('[data-renta]', forma).forEach((f) => { f.hidden = !renta; });
    $('[data-nota-compra]').hidden = renta;
    // marcas de estado por forma
    const falta = faltantes(); const ids = new Set(falta.map((f) => f[0]));
    $$('[data-campo]', forma).forEach((c) => {
      const n = c.dataset.campo; if (n === 'notas') return;
      const est = ids.has(n) ? (intentoEnviar ? 'falta' : 'pendiente') : 'listo';
      c.dataset.estado = est;
      const sr = c.querySelector('[data-sr-estado]'); if (sr) sr.textContent = est === 'listo' ? '(listo)' : est === 'falta' ? '(falta)' : '(pendiente)';
    });
    // vista previa
    const txt = mensaje();
    $('[data-mensaje]').textContent = txt;
    const pf = $('[data-falta]');
    pf.classList.toggle('alerta', intentoEnviar && falta.length > 0);
    pf.innerHTML = falta.length ? `Falta: <strong>${falta.map((f) => f[1]).join(', ')}</strong>.` : 'Lista para enviar.';
    $('[data-enviado]').hidden = !o.enviada;
    $('[data-reabrir]').href = urlWa(txt);
    // dock
    const n = o.unidades.length;
    $('[data-dock-cotizar]').textContent = n ? `Cotizar · ${n} ${n === 1 ? 'unidad' : 'unidades'}` : 'Cotizar';
  }

  $('[data-enviar]').addEventListener('click', () => {
    const falta = faltantes();
    if (falta.length) {
      intentoEnviar = true; pintar();
      const primero = forma.querySelector(`[data-campo="${falta[0][0]}"]`);
      const control = primero && primero.querySelector('input, select, textarea');
      primero && primero.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'center' });
      control && setTimeout(() => control.focus({ preventScroll: true }), reducido ? 0 : 350);
      return;
    }
    window.open(urlWa(mensaje()), '_blank', 'noopener');
    o.enviada = true; guardar(); pintar();
  });

  // WhatsApp directo con saludo
  $$('[data-wa-directo]').forEach((a) => { a.href = urlWa('Hola, Sr. Óscar. Vi su sitio de maquinaria y quiero información.'); });

  /* ---------- dock en el celular ---------- */
  const dock = $('[data-dock]'); const vistos = new Map();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => vistos.set(e.target.id, e.isIntersecting));
    dock.classList.toggle('visible', !vistos.get('oh-inicio') && !vistos.get('oh-cotizar'));
  }, { threshold: 0.05 });
  io.observe($('#oh-inicio')); io.observe($('#oh-cotizar'));

  pintarTrabajo();
  if (o.unidad !== 'u01') seleccionar(o.unidad); else { raiz.dataset.unidad = 'u01'; pintar(); }
}
