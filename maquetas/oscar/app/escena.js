// Escena 3D: bloque de tierra, la unidad elegida, vitrina giratoria y modo «operar».
import * as THREE from '../vendor/three.module.min.js';
import { crearRetro, crearCompactadora, corte } from './modelos.js';
import { Terreno } from './terreno.js';

const FABRICA = {
  u01: () => crearRetro({ pintura: 0xe39a1c, techo: 'negro', modelo: '590 Super L', rotulo: 'turbo 4x4' }),
  u02: () => crearRetro({ pintura: 0xf0c016, techo: 'pintura', modelo: '420D', calcaNegra: true }),
  u03: () => crearCompactadora({ pintura: 0xedb30f }),
};
const LUGAR = { retro: new THREE.Vector3(1.35, 0, 0), compactadora: new THREE.Vector3(0.4, 0, 0) };
const POSE = {
  vitrina: { giro: 0.3, pluma: -0.4, brazo: 0.45, bote: 0.6, cargador: 0.05, cargadorBote: 0, estab: 0, asiento: 0 },
  operar: { cargador: -0.03, cargadorBote: -0.22, estab: 1, asiento: 1 },
};
const CAP = 0.12, VOL_PART = CAP / 34;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function ambiente(renderer) {
  const es = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 32, 16);
  const p = geo.attributes.position, c = new THREE.Color(), col = [];
  const cielo = new THREE.Color(0xf5f2ec), horiz = new THREE.Color(0xd3cdc2), suelo = new THREE.Color(0x5a4a3b);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    if (y > 0) c.copy(horiz).lerp(cielo, Math.pow(y, 0.6)); else c.copy(horiz).lerp(suelo, Math.min(1, -y * 3));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  es.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5.6) }));
  sol.position.set(22, 34, 18); sol.lookAt(0, 0, 0); es.add(sol);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(es, 0.035).texture; pm.dispose();
  return tex;
}

export async function crearEscena(host, op = {}) {
  const reducido = !!op.reducido;
  const movil = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0); // el fondo es el de la página: la pintura de la unidad
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement; canvas.className = 'oh-canvas';
  host.appendChild(canvas);

  try { await document.fonts.load('italic 800 40px "OH Anybody"'); } catch (e) { /* sin calcas finas */ }

  const scene = new THREE.Scene();
  scene.background = null;
  scene.environment = ambiente(renderer); scene.environmentIntensity = 0.62;
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.5); sol.position.set(6, 11, 5.5);
  sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 32 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  scene.add(sol, new THREE.HemisphereLight(0xeef0f2, 0x6a5848, 0.5));

  const terreno = new Terreno();
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ color: 0x2a2017, opacity: 0.16 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -terreno.prof - 0.002; piso.receiveShadow = true; scene.add(piso);
  const mesa = new THREE.Group(); scene.add(mesa); mesa.add(terreno.grupo);

  // partículas de tierra
  const PART = 110;
  const partMat = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 });
  const parts = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 0), partMat, PART);
  parts.castShadow = true; parts.frustumCulled = false; mesa.add(parts);
  const pz = Array.from({ length: PART }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1 }));
  const m4 = new THREE.Matrix4(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < PART; i++) parts.setMatrixAt(i, cero);

  const fantasma = new THREE.MeshStandardMaterial({ color: 0xcfc8ba, transparent: true, opacity: 0.17, depthWrite: false, roughness: 1, clippingPlanes: [corte] });
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 400);
  const camPos = new THREE.Vector3(), camMira = new THREE.Vector3(); let camFov = 30, camDx = 0, dxAplicado = -1;
  const obj = { pos: new THREE.Vector3(), mira: new THREE.Vector3(), fov: 30, dx: 0 };
  const v = new THREE.Vector3(), w = new THREE.Vector3(), pb = new THREE.Vector3();
  let W = 1, H = 1, aspecto = 1;

  let modo = 'vitrina', vista = 'asiento', actual = null, transicion = null, vuelo = null, aislada = null;
  const cache = {};
  let yaw = -0.78, yawVel = 0, yawObjetivo = 0, ultimoToque = -1e9, arrastre = null, t = 0;
  let carga = 0, botes = 0, soltado = 0, acum = 0, hudPrevio = '';
  const comp = { x: 0, z: 0, rumbo: 0, vel: 0, vib: false };

  function tipoTierra(m) { return m.tipo === 'compactadora' ? 'suelto' : 'firme'; }

  function colocar(m) {
    m.raiz.position.copy(LUGAR[m.tipo]); m.raiz.rotation.set(0, 0, 0);
    if (m.tipo === 'retro') Object.assign(m.j, POSE.vitrina);
    else { comp.x = LUGAR.compactadora.x; comp.z = 0; comp.rumbo = 0; comp.vel = 0; m.j.articulacion = 0; }
    m.aplicar(t); mesa.add(m.raiz);
  }

  function construir(id) { const m = FABRICA[id](); return m; }

  function mostrar(id) {
    if (!FABRICA[id]) return;
    if (transicion) { transicion.pendiente = id; return; }
    if (actual && actual.id === id) return;
    if (modo === 'operar') { modo = 'vitrina'; volar(0.001); }
    aislar(null);
    const m = cache[id] || (cache[id] = construir(id));
    if (!actual || reducido) {
      if (actual) mesa.remove(actual.m.raiz);
      actual = { id, m }; colocar(m); terreno.reiniciar(tipoTierra(m)); carga = 0; return;
    }
    transicion = { fase: 'baja', t: 0, nuevo: { id, m } };
    corte.constant = 0.02;
  }

  function aislar(parte) {
    aislada = parte || null;
    if (!actual) return;
    actual.m.raiz.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.userData.mat) o.userData.mat = o.material;
      const queda = !aislada || o.userData.parte === aislada;
      o.material = queda ? o.userData.mat : fantasma;
      o.castShadow = queda && o !== actual.m.cargaMalla;
    });
    ultimoToque = aislada ? 1e12 : performance.now();
  }

  function volar(dur) {
    vuelo = reducido || dur < 0.01 ? null : { t: 0, dur, desde: { pos: camPos.clone(), mira: camMira.clone(), fov: camFov, dx: camDx } };
  }

  function operar(on) {
    if (!actual || transicion) return false;
    if (on === (modo === 'operar')) return true;
    aislar(null);
    modo = on ? 'operar' : 'vitrina';
    if (on) {
      vista = 'afuera';
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      yawObjetivo = actual.m.tipo === 'retro' ? -0.42 : -0.25;
      botes = 0; carga = 0; hudPrevio = '';
    } else { yawVel = 0; ultimoToque = performance.now(); }
    volar(on ? 1.6 : 1.15);
    return true;
  }

  function fovDesdeHorizontal(hfov) {
    const h = THREE.MathUtils.degToRad(hfov) / 2;
    return clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(h) / aspecto)), 32, 80);
  }

  function encuadre() {
    obj.dx = 0;
    if (modo === 'operar' && actual) {
      const m = actual.m;
      if (m.tipo === 'retro') {
        // 'asiento' en la retro es la vista «De cerca»: a un lado de la zanja, para ver cómo muerde las capas
        if (vista === 'asiento') { obj.pos.set(-4.0, 2.4, 3.9); obj.mira.set(-5.3, -0.3, 0); obj.fov = fovDesdeHorizontal(aspecto < 1 ? 86 : 64); }
        else if (aspecto < 1) { obj.pos.set(0.9, 8.0, 3.6); obj.mira.set(-4.6, -0.6, -0.5); obj.fov = fovDesdeHorizontal(80); }
        else { obj.pos.set(-0.8, 6.2, 8.8); obj.mira.set(-4.4, 0.2, -0.6); obj.fov = fovDesdeHorizontal(66); }
      } else if (vista === 'asiento') { obj.pos.set(-0.25, 2.75, 0); obj.mira.set(6, -0.7, 0); obj.fov = fovDesdeHorizontal(aspecto < 1 ? 88 : 78); }
      else { obj.pos.set(-6.4, 4.4, 4.8); obj.mira.set(1.4, 0.2, 0); obj.fov = fovDesdeHorizontal(aspecto < 1 ? 80 : 62); }
      m.raiz.localToWorld(obj.pos); m.raiz.localToWorld(obj.mira);
      // la mirada sigue al bote para no perderlo al girar la retro
      if (m.tipo === 'retro') { m.puntaBote.getWorldPosition(pb); obj.mira.lerp(pb, vista === 'asiento' ? 0.6 : 0.3); }
      if (m.tipo === 'compactadora' && vista === 'afuera') { obj.pos.y = Math.max(obj.pos.y, 3.2); }
      return;
    }
    const vfov = aspecto < 1 ? 34 : 27;
    const vh = THREE.MathUtils.degToRad(vfov) / 2, hh = Math.atan(Math.tan(vh) * aspecto);
    const R = 6.5;
    const d = aspecto < 1 ? R / Math.sin(hh) * 0.84 : Math.max(R / Math.sin(hh) * 0.93, 5.5 / Math.tan(vh));
    const elev = aspecto < 1 ? 0.5 : 0.4;
    obj.pos.set(0, Math.sin(elev) * d, Math.cos(elev) * d);
    obj.mira.set(0, aspecto < 1 ? 1.45 : 0.55, 0);
    obj.fov = vfov;
    // en pantallas anchas la máquina se corre a la derecha para dejar libre el nombre del modelo
    obj.dx = aspecto > 1.25 ? Math.min(0.14, (aspecto - 1.25) * 0.16 + 0.08) : 0;
  }

  function redimensionar() {
    W = Math.max(1, host.clientWidth); H = Math.max(1, host.clientHeight); aspecto = W / H;
    renderer.setSize(W, H, false); cam.aspect = aspecto; dxAplicado = -1; cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(redimensionar); ro.observe(host); redimensionar();

  // arrastre para girar la vitrina
  canvas.addEventListener('pointerdown', (e) => {
    if (modo !== 'vitrina') return;
    arrastre = { x: e.clientX, t: performance.now(), id: e.pointerId };
    yawVel = 0; ultimoToque = aislada ? 1e12 : performance.now();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const ahora = performance.now(), dx = e.clientX - arrastre.x;
    yaw += dx * 0.0085; yawVel = (dx * 0.0085) / Math.max(0.012, (ahora - arrastre.t) / 1000);
    arrastre.x = e.clientX; arrastre.t = ahora; if (!aislada) ultimoToque = ahora;
  });
  const soltar = () => { arrastre = null; };
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar); canvas.addEventListener('pointerleave', soltar);

  function lanzar(origen) {
    const p = pz.find((q) => !q.on); if (!p) return;
    p.on = true; p.p.copy(origen).add(w.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.4));
    p.v.set((Math.random() - 0.5) * 0.7, -0.4 - Math.random() * 0.6, (Math.random() - 0.5) * 0.7);
    p.s = 0.7 + Math.random() * 0.8;
  }

  function actualizarRetro(dt, m) {
    const j = m.j;
    if (modo === 'operar') {
      const e = op.entrada ? op.entrada() : null;
      if (e) {
        j.giro = clamp(j.giro - e.a.x * 0.95 * dt, -1.3, 1.3);
        j.brazo = clamp(j.brazo - e.a.y * 1.0 * dt, -0.9, 2.1);
        j.pluma = clamp(j.pluma + e.b.y * 0.75 * dt, -1.25, 0.62);
        j.bote = clamp(j.bote - e.b.x * 1.6 * dt, -0.95, 2.3);
      }
      const k = 1 - Math.exp(-dt * 3.2);
      for (const [c, val] of Object.entries(POSE.operar)) j[c] += (val - j[c]) * k;
    } else {
      const k = 1 - Math.exp(-dt * 2.4);
      const ola = reducido ? 0 : Math.sin(t * 0.55);
      for (const [c, val] of Object.entries(POSE.vitrina)) {
        let meta = val;
        if (c === 'pluma') meta += ola * 0.05; if (c === 'bote') meta += ola * 0.12;
        j[c] += (meta - j[c]) * k;
      }
    }
    m.aplicar(t);
    if (modo !== 'operar') { m.cargaMalla.scale.setScalar(0.001); return; }

    m.puntaBote.getWorldPosition(v); mesa.worldToLocal(v);
    const hs = terreno.altura(v.x, v.z), boca = m.bocaY();
    if (v.y < hs - 0.015 && carga < CAP && terreno.dentro(v.x, v.z, 0.3)) {
      const vol = terreno.excavar(v.x, v.z, v.y, 0.3);
      if (boca > -0.4) carga = Math.min(CAP, carga + vol * 1.15);
    }
    if (carga > 0.0004 && boca < -0.28 && v.y > hs + 0.06) {
      const sale = Math.min(carga, CAP * 1.7 * dt); carga -= sale; soltado += sale; acum += sale;
      m.bote.localToWorld(w.set(0.2, -0.45, 0)); mesa.worldToLocal(w);
      while (acum > VOL_PART) { lanzar(w); acum -= VOL_PART; }
      if (carga <= 0.0004) { carga = 0; if (soltado > CAP * 0.25) botes++; soltado = 0; }
    }
    const s = carga / CAP;
    m.cargaMalla.scale.set(0.62 * s + 0.001, 0.5 * s + 0.001, 0.95 * s + 0.001);

    let pista;
    if (carga > CAP * 0.3) pista = v.y < hs + 0.35 ? 'Bote cargado: sube la pluma con la palanca derecha hacia abajo.' : 'Gira a un lado con la palanca izquierda y abre el bote (palanca derecha a la derecha) para vaciar.';
    else if (botes > 0) pista = `Llevas ${botes} ${botes === 1 ? 'bote' : 'botes'} de tierra. Sigue abriendo la zanja.`;
    else pista = v.y < hs + 0.3 ? 'Cierra el bote (palanca derecha a la izquierda) y jala el brazo hacia ti (palanca izquierda abajo).' : 'Baja la pluma con la palanca derecha hacia arriba hasta meter el bote en la tierra.';
    hud({ botes, pista });
  }

  function actualizarCompactadora(dt, m) {
    const j = m.j;
    if (modo === 'operar') {
      const e = op.entrada ? op.entrada() : { a: { x: 0, y: 0 }, vib: false };
      comp.vib = !!e.vib;
      comp.vel += (e.a.y * 1.5 - comp.vel) * Math.min(1, dt * 2.5);
      j.articulacion += (-e.a.x * 0.5 - j.articulacion) * Math.min(1, dt * 3);
      comp.rumbo += comp.vel * Math.sin(j.articulacion) * 0.62 * dt;
      const nx = comp.x + Math.cos(comp.rumbo) * comp.vel * dt, nz = comp.z - Math.sin(comp.rumbo) * comp.vel * dt;
      const fx = nx + Math.cos(comp.rumbo) * 1.6, fz = nz - Math.sin(comp.rumbo) * 1.6;
      const bx = nx - Math.cos(comp.rumbo) * 2.3, bz = nz + Math.sin(comp.rumbo) * 2.3;
      if (terreno.dentro(fx, fz, 1.05) && terreno.dentro(bx, bz, 1.05)) { comp.x = nx; comp.z = nz; } else comp.vel *= 0.2;
      j.giroRodillo += (comp.vel * dt) / 0.76;
      for (const r of m.ruedas) r.obj.rotation.z -= (comp.vel * dt) / r.radio;
      j.vibra = comp.vib ? 1 : 0;
      const ux = Math.cos(comp.rumbo + j.articulacion), uz = -Math.sin(comp.rumbo + j.articulacion);
      const cx = comp.x + Math.cos(comp.rumbo) * 0.35 + ux * 1.12, cz = comp.z - Math.sin(comp.rumbo) * 0.35 + uz * 1.12;
      if (Math.abs(comp.vel) > 0.05 || comp.vib) terreno.compactar(cx, cz, ux, uz, 2.02, 0.42, comp.vib);
      hud({ porcentaje: terreno.porcentajeCompactado(), pista: comp.vib ? 'Vibración encendida: pasa varias veces por la misma franja.' : 'Avanza con la palanca y prende la vibración para compactar.' });
    } else { j.vibra = 0; comp.vel = 0; }
    m.raiz.position.x = comp.x; m.raiz.position.z = comp.z; m.raiz.rotation.y = comp.rumbo;
    m.aplicar(t);
  }

  function hud(d) {
    const clave = JSON.stringify(d);
    if (clave !== hudPrevio) { hudPrevio = clave; op.onHud && op.onHud(d); }
  }

  function actualizarParticulas(dt) {
    let alguna = false;
    for (let i = 0; i < PART; i++) {
      const p = pz[i]; if (!p.on) continue; alguna = true;
      p.v.y -= 9.8 * dt; p.p.addScaledVector(p.v, dt);
      const dentro = terreno.dentro(p.p.x, p.p.z, 0.05);
      const suelo = dentro ? terreno.altura(p.p.x, p.p.z) : -terreno.prof;
      if (p.p.y <= suelo) {
        p.on = false; parts.setMatrixAt(i, cero);
        if (dentro) terreno.depositar(p.p.x, p.p.z, VOL_PART, 0.34);
        continue;
      }
      m4.makeScale(p.s, p.s, p.s).setPosition(p.p); parts.setMatrixAt(i, m4);
    }
    if (alguna || parts.userData.vivo) parts.instanceMatrix.needsUpdate = true;
    parts.userData.vivo = alguna;
  }

  function actualizarTransicion(dt) {
    const T = transicion; if (!T) return;
    T.t += dt;
    if (T.fase === 'baja') {
      const k = Math.min(1, T.t / 0.45);
      actual.m.raiz.position.y = -3.4 * k * k * k;
      if (k >= 1) {
        mesa.remove(actual.m.raiz); actual.m.raiz.position.y = 0;
        actual = T.nuevo; colocar(actual.m); actual.m.raiz.position.y = -3.4;
        terreno.reiniciar(tipoTierra(actual.m)); carga = 0;
        T.fase = 'sube'; T.t = 0; op.onCambio && op.onCambio(actual.id);
      }
    } else {
      const k = Math.min(1, T.t / 0.75), e = 1 - Math.pow(1 - k, 3);
      actual.m.raiz.position.y = -3.4 * (1 - e);
      if (k >= 1) {
        actual.m.raiz.position.y = 0; corte.constant = 100; transicion = null;
        if (T.pendiente && T.pendiente !== actual.id) mostrar(T.pendiente);
      }
    }
  }

  const ray = new THREE.Raycaster(); let cuenta = 0; const tapados = {};
  function proyectar() {
    if (!op.onPuntos) return;
    if (modo !== 'vitrina' || !actual || transicion || vuelo) { op.onPuntos(null); return; }
    cuenta++;
    const lista = [];
    for (const [id, a] of Object.entries(actual.m.anclas)) {
      a.getWorldPosition(v);
      if (cuenta % 8 === 0) {
        const dist = v.distanceTo(cam.position);
        ray.set(cam.position, w.copy(v).sub(cam.position).normalize()); ray.far = dist;
        const hit = ray.intersectObject(actual.m.raiz, true).find((h) => h.object.material !== fantasma);
        tapados[id] = !!hit && hit.distance < dist - 0.35;
      }
      v.project(cam);
      lista.push({ id, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, tapado: !!tapados[id] && aislada !== id });
    }
    op.onPuntos(lista);
  }

  let visible = true, raf = 0, previo = performance.now();
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) arrancar(); }, { rootMargin: '120px' });
  io.observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(); });

  function arrancar() { if (!raf) { previo = performance.now(); raf = requestAnimationFrame(cuadro); } }

  function cuadro(ahora) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora; t += dt;
    if (modo === 'vitrina') {
      if (!arrastre) { yaw += yawVel * dt; yawVel *= Math.exp(-dt * 3.2); }
      if (!reducido && !arrastre && ahora - ultimoToque > 3500) yaw += 0.1 * dt;
    } else {
      const d = Math.atan2(Math.sin(yawObjetivo - yaw), Math.cos(yawObjetivo - yaw));
      yaw += d * (1 - Math.exp(-dt * 2.5));
    }
    mesa.rotation.y = yaw;
    actualizarTransicion(dt);
    if (actual) {
      if (actual.m.tipo === 'retro') actualizarRetro(dt, actual.m); else actualizarCompactadora(dt, actual.m);
      actual.m.M.uSuelo.value = actual.m.raiz.position.y;
    }
    actualizarParticulas(dt);
    terreno.actualizarGeo();
    mesa.updateMatrixWorld(true);
    encuadre();
    if (vuelo) {
      vuelo.t += dt / vuelo.dur; const k = suave(Math.min(1, vuelo.t));
      camPos.lerpVectors(vuelo.desde.pos, obj.pos, k); camMira.lerpVectors(vuelo.desde.mira, obj.mira, k);
      camFov = lerp(vuelo.desde.fov, obj.fov, k); camDx = lerp(vuelo.desde.dx, obj.dx, k);
      if (vuelo.t >= 1) { vuelo = null; op.onVuelo && op.onVuelo(modo); }
    } else if (modo === 'operar' && actual && (actual.m.tipo === 'retro' || vista === 'afuera')) {
      camPos.lerp(obj.pos, 1 - Math.exp(-dt * 3)); camMira.lerp(obj.mira, 1 - Math.exp(-dt * 5)); camFov = obj.fov; camDx = obj.dx;
    } else { camPos.copy(obj.pos); camMira.copy(obj.mira); camFov = obj.fov; camDx = obj.dx; }
    cam.position.copy(camPos); cam.lookAt(camMira);
    if (Math.abs(cam.fov - camFov) > 0.01) { cam.fov = camFov; cam.updateProjectionMatrix(); }
    const dxPx = Math.round(camDx * W);
    if (dxPx !== dxAplicado) { dxAplicado = dxPx; if (dxPx) cam.setViewOffset(W, H, -dxPx, 0, W, H); else cam.clearViewOffset(); }
    renderer.render(scene, cam);
    proyectar();
    raf = requestAnimationFrame(cuadro);
  }

  mostrar(op.unidad || 'u01');
  encuadre(); camPos.copy(obj.pos); camMira.copy(obj.mira); camFov = obj.fov;
  arrancar();

  return {
    canvas,
    mostrar, aislar, operar,
    vista(nueva) { if (modo !== 'operar' || nueva === vista) return; vista = nueva; volar(0.9); },
    emparejar() { if (actual) { terreno.reiniciar(tipoTierra(actual.m)); botes = 0; carga = 0; hudPrevio = ''; } },
    get modo() { return modo; },
    get unidad() { return actual && actual.id; },
    destruir() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); canvas.remove(); },
  };
}
