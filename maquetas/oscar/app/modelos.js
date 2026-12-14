// Modelos 3D procedurales de las unidades del Sr. Óscar.
// Unidades en metros. Marco local de cada máquina: +x hacia el frente, +y arriba, origen en el suelo.
import * as THREE from '../vendor/three.module.min.js';

const PI = Math.PI;
const EJE_Y = new THREE.Vector3(0, 1, 0);

/* ---------- geometría ---------- */

export function perfil(puntos, ancho, bisel = 0.015) {
  const forma = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  const b = Math.min(bisel, ancho * 0.3);
  const prof = Math.max(ancho - 2 * b, 0.002);
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: prof, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b,
    bevelSegments: 2, curveSegments: 10,
  });
  g.translate(0, 0, -prof / 2);
  return g;
}

export function caja(w, h, d, b = 0.012) {
  const x = w / 2 - b, y = h / 2 - b;
  return perfil([[-x, -y], [x, -y], [x, y], [-x, y]], d, b);
}

// Polígono de una barra gruesa que sigue una línea central.
export function barra(centro, grosor) {
  const n = centro.length, izq = [], der = [];
  for (let i = 0; i < n; i++) {
    const p = centro[i], a = centro[Math.max(i - 1, 0)], b = centro[Math.min(i + 1, n - 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const t = (Array.isArray(grosor) ? grosor[i] : grosor) / 2;
    izq.push([p[0] - ty * t, p[1] + tx * t]);
    der.push([p[0] + ty * t, p[1] - tx * t]);
  }
  return izq.concat(der.reverse());
}

function arco(cx, cy, rIn, rOut, a0, a1, pasos = 18) {
  const pts = [];
  for (let i = 0; i <= pasos; i++) { const a = a0 + (a1 - a0) * i / pasos; pts.push([cx + rOut * Math.cos(a), cy + rOut * Math.sin(a)]); }
  for (let i = pasos; i >= 0; i--) { const a = a0 + (a1 - a0) * i / pasos; pts.push([cx + rIn * Math.cos(a), cy + rIn * Math.sin(a)]); }
  return pts;
}

function cilZ(r, largo, seg = 16) { const g = new THREE.CylinderGeometry(r, r, largo, seg); g.rotateX(PI / 2); return g; }

/* ---------- materiales ---------- */

export const corte = new THREE.Plane(new THREE.Vector3(0, 1, 0), 100);

function conPolvo(mat, fuerza, uSuelo) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uPolvo = { value: new THREE.Color(0x8b7558) };
    s.uniforms.uSuelo = uSuelo;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundoP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoP;\nuniform vec3 uPolvo;\nuniform float uSuelo;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float granoP = fract(sin(dot(floor(vMundoP.xz * 11.0 + vMundoP.y * 7.0), vec2(12.9898, 78.233))) * 43758.5453);
        float manchaP = 0.5 + 0.5 * sin(vMundoP.x * 3.1 + sin(vMundoP.z * 2.3) * 1.7 + vMundoP.y * 5.0);
        float altP = vMundoP.y - uSuelo;
        float polvoP = (1.0 - smoothstep(0.02, 1.05, altP)) * (0.45 + 0.55 * manchaP) * ${fuerza.toFixed(2)};
        diffuseColor.rgb = mix(diffuseColor.rgb, uPolvo, clamp(polvoP + granoP * 0.05 * (1.0 - smoothstep(0.0, 1.4, altP)), 0.0, 0.92));`);
  };
  mat.customProgramCacheKey = () => 'polvo' + fuerza.toFixed(2);
  mat.clippingPlanes = [corte];
  return mat;
}

export function materiales(pintura) {
  const uSuelo = { value: 0 };
  const M = {
    uSuelo,
    pintura: conPolvo(new THREE.MeshPhysicalMaterial({ color: pintura, roughness: 0.4, metalness: 0.05, clearcoat: 0.55, clearcoatRoughness: 0.3 }), 0.7, uSuelo),
    negro: conPolvo(new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.55, metalness: 0.2 }), 0.55, uSuelo),
    negroMate: conPolvo(new THREE.MeshStandardMaterial({ color: 0x232120, roughness: 0.85, metalness: 0.0 }), 0.3, uSuelo),
    goma: conPolvo(new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.93, metalness: 0.0, side: THREE.DoubleSide }), 0.85, uSuelo),
    acero: conPolvo(new THREE.MeshStandardMaterial({ color: 0x77716a, roughness: 0.42, metalness: 0.75 }), 0.6, uSuelo),
    cromo: new THREE.MeshStandardMaterial({ color: 0xd8d8d6, roughness: 0.16, metalness: 1.0, clippingPlanes: [corte] }),
    oxido: conPolvo(new THREE.MeshStandardMaterial({ color: 0x6d5a49, roughness: 0.72, metalness: 0.45 }), 0.35, uSuelo),
    tierra: new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1, clippingPlanes: [corte] }),
    luz: new THREE.MeshStandardMaterial({ color: 0xf6f1e2, emissive: 0x6f6a5c, roughness: 0.2, clippingPlanes: [corte] }),
    hueco: new THREE.MeshStandardMaterial({ color: 0x2a221b, roughness: 1, clippingPlanes: [corte] }),
  };
  return M;
}

function calca(texto, { color = '#141311', fondo = null, ancho = 1024, alto = 192, peso = 800, italica = true, tam = 132, estirar = 'ultra-expanded' } = {}) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto;
  const g = c.getContext('2d');
  if (fondo) { g.fillStyle = fondo; const r = alto * 0.16; g.beginPath(); g.roundRect(4, 4, ancho - 8, alto - 8, r); g.fill(); }
  if ('fontStretch' in g) g.fontStretch = estirar;
  g.font = `${italica ? 'italic ' : ''}${peso} ${tam}px "OH Anybody", "Arial Black", sans-serif`;
  g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillText(texto, ancho / 2, alto / 2 + tam * 0.04, ancho - 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function placaCalca(tex, w, h) {
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, clippingPlanes: [corte] });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}

/* ---------- piezas comunes ---------- */

export class Cilindro {
  constructor(M, r = 0.065, largo = 0.9) {
    this.grupo = new THREE.Group();
    const gb = new THREE.CylinderGeometry(r, r, 1, 16); gb.translate(0, 0.5, 0);
    const gv = new THREE.CylinderGeometry(r * 0.5, r * 0.5, 1, 12); gv.translate(0, 0.5, 0);
    this.barril = new THREE.Mesh(gb, M.pintura);
    this.vastago = new THREE.Mesh(gv, M.cromo);
    this.largo = largo;
    for (const m of [this.barril, this.vastago]) { m.castShadow = true; this.grupo.add(m); }
    this.d = new THREE.Vector3();
  }
  colocar(a, b) {
    const d = this.d.subVectors(b, a); const L = d.length(); d.normalize();
    this.barril.position.copy(a); this.barril.quaternion.setFromUnitVectors(EJE_Y, d);
    this.barril.scale.set(1, Math.min(this.largo, L * 0.9), 1);
    d.negate();
    this.vastago.position.copy(b); this.vastago.quaternion.setFromUnitVectors(EJE_Y, d);
    this.vastago.scale.set(1, L * 0.82, 1);
  }
}

export function rueda({ radio, ancho, lado, M, tacos = 26 }) {
  const g = new THREE.Group();
  const ri = radio * 0.6, w = ancho / 2;
  const pts = [[ri, -w * 0.84], [radio * 0.9, -w], [radio * 0.97, -w * 0.93], [radio, -w * 0.68], [radio, w * 0.68], [radio * 0.97, w * 0.93], [radio * 0.9, w], [ri, w * 0.84]];
  const lat = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 44);
  lat.rotateX(PI / 2);
  const llanta = new THREE.Mesh(lat, M.goma); llanta.castShadow = true; llanta.receiveShadow = true; g.add(llanta);

  // tacos en V
  const n = tacos, inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.goma, n * 2);
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), mat = new THREE.Matrix4();
  const largoT = 2 * PI * radio / n * 0.42, alto = radio * 0.07, R = radio + alto * 0.35;
  let k = 0;
  for (let i = 0; i < n; i++) for (const fila of [-1, 1]) {
    const a = (i / n) * 2 * PI + (fila > 0 ? PI / n : 0);
    q1.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - PI / 2);
    q2.setFromAxisAngle(EJE_Y, fila * 0.5);
    q1.multiply(q2);
    mat.compose(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, fila * ancho * 0.23), q1, new THREE.Vector3(largoT, alto, ancho * 0.46));
    inst.setMatrixAt(k++, mat);
  }
  inst.castShadow = true; g.add(inst);

  const rin = new THREE.Mesh(cilZ(ri * 0.99, ancho * 0.74, 30), M.pintura); g.add(rin);
  const disco = new THREE.Mesh(cilZ(ri * 0.72, 0.03, 30), M.pintura); disco.position.z = lado * ancho * 0.3; g.add(disco);
  const maza = new THREE.Mesh(cilZ(ri * 0.3, 0.1, 18), M.pintura); maza.position.z = lado * ancho * 0.34; g.add(maza);
  const tapa = new THREE.Mesh(cilZ(ri * 0.16, 0.04, 14), M.negro); tapa.position.z = lado * ancho * 0.4; g.add(tapa);
  const birlos = new THREE.InstancedMesh(cilZ(ri * 0.045, 0.05, 8), M.acero, 8);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 2 * PI;
    mat.makeTranslation(Math.cos(a) * ri * 0.42, Math.sin(a) * ri * 0.42, lado * ancho * 0.37);
    birlos.setMatrixAt(i, mat);
  }
  g.add(birlos);
  return g;
}

function malla(geo, mat, padre, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
}

function marcar(obj, parte) { obj.traverse((o) => { if (o.isMesh && !o.userData.parte) o.userData.parte = parte; }); }

function ancla(padre, x, y, z) { const o = new THREE.Object3D(); o.position.set(x, y, z); padre.add(o); return o; }

function perno(padre, M, x, y, z, largo, r = 0.05) { return malla(cilZ(r, largo, 12), M.acero, padre, x, y, z); }

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function puntoEn(obj, x, y, z, marco, out) { out.set(x, y, z); obj.localToWorld(out); return marco.worldToLocal(out); }

/* ---------- retroexcavadora ---------- */

export function crearRetro({ pintura = 0xe39a1c, techo = 'negro', modelo = '590 Super L', rotulo = null, calcaNegra = false } = {}) {
  const M = materiales(pintura);
  const raiz = new THREE.Group();

  // chasis y cofre
  malla(caja(4.3, 0.42, 0.84, 0.02), M.pintura, raiz, 0.1, 0.68, 0);
  malla(cilZ(0.13, 1.75), M.negro, raiz, -1.05, 0.78, 0);
  malla(cilZ(0.1, 1.45), M.negro, raiz, 1.15, 0.5, 0);
  malla(perfil([[0.25, 0.85], [2.2, 0.85], [2.28, 1.12], [2.22, 1.42], [2.0, 1.58], [0.55, 1.72], [0.25, 1.72]], 1.0, 0.04), M.pintura, raiz);
  malla(caja(0.05, 0.4, 0.72), M.negro, raiz, 2.3, 1.14, 0);
  for (let i = 0; i < 4; i++) malla(caja(0.03, 0.035, 0.74, 0.005), M.pintura, raiz, 2.33, 0.99 + i * 0.1, 0);
  malla(caja(1.5, 0.05, 0.62, 0.01), M.negroMate, raiz, 1.2, 1.74, 0); // rejilla superior
  malla(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 14), M.negro, raiz, 1.05, 1.86, 0.24);
  const escape = malla(new THREE.CylinderGeometry(0.055, 0.06, 0.95, 14), M.negro, raiz, 0.5, 2.15, -0.3);
  malla(new THREE.CylinderGeometry(0.07, 0.06, 0.08, 14), M.negro, raiz, 0.5, 2.64, -0.3);

  // plataforma, salpicaderas y cajas laterales
  malla(caja(2.05, 0.12, 1.4), M.pintura, raiz, -0.72, 1.02, 0);
  malla(caja(1.9, 0.02, 1.3, 0.005), M.negroMate, raiz, -0.72, 1.09, 0);
  for (const s of [-1, 1]) {
    malla(perfil(arco(-1.05, 0.78, 0.86, 0.93, 0.2, PI - 0.2), 0.58, 0.02), M.pintura, raiz, 0, 0, s * 0.95);
    malla(caja(0.55, 0.5, 0.42), M.pintura, raiz, 0.08, 0.8, s * 0.68);
    malla(caja(0.32, 0.82, 0.1), M.pintura, raiz, 0.3, 1.24, s * 0.58); // torres del cargador
  }
  if (rotulo) {
    const r = placaCalca(calca(rotulo, { tam: 120, alto: 160 }), 0.5, 0.078);
    r.position.set(0.08, 0.9, 0.894); raiz.add(r);
  }
  // calcas del modelo en el cofre
  for (const s of [-1, 1]) {
    const p = calcaNegra
      ? placaCalca(calca(modelo, { color: '#f2c016', fondo: '#151412', tam: 118 }), 0.62, 0.116)
      : placaCalca(calca(modelo, { tam: 124 }), 0.92, 0.172);
    p.position.set(calcaNegra ? 1.55 : 1.2, calcaNegra ? 1.42 : 1.36, s * 0.523);
    if (s < 0) p.rotation.y = PI;
    raiz.add(p);
  }

  // cabina (techo antivuelco)
  const cabina = new THREE.Group(); raiz.add(cabina);
  for (const x of [-1.62, 0.2]) for (const s of [-1, 1]) malla(caja(0.08, 1.8, 0.08, 0.01), M.negro, cabina, x, 1.98, s * 0.64);
  malla(perfil([[-1.82, 2.86], [0.42, 2.86], [0.48, 2.93], [0.4, 3.0], [-1.76, 3.0], [-1.84, 2.93]], 1.92, 0.03), techo === 'negro' ? M.negro : M.pintura, cabina);
  for (const s of [-1, 1]) {
    malla(caja(0.07, 0.09, 0.14), M.luz, cabina, 0.47, 2.87, s * 0.72);
    malla(caja(0.07, 0.09, 0.14), M.luz, cabina, -1.86, 2.87, s * 0.72);
    malla(caja(1.75, 0.05, 0.05, 0.008), M.negro, cabina, -0.71, 2.2, s * 0.64); // pasamanos
  }
  const asiento = new THREE.Group(); asiento.position.set(-0.7, 1.1, 0); cabina.add(asiento);
  malla(caja(0.42, 0.3, 0.42), M.negro, asiento, 0, 0.15, 0);
  malla(caja(0.52, 0.12, 0.52, 0.04), M.negroMate, asiento, 0, 0.36, 0);
  malla(caja(0.13, 0.64, 0.52, 0.04), M.negroMate, asiento, -0.24, 0.72, 0);
  for (const s of [-1, 1]) malla(caja(0.36, 0.05, 0.07, 0.01), M.negro, asiento, -0.02, 0.58, s * 0.3);
  const col = malla(new THREE.CylinderGeometry(0.04, 0.05, 0.62, 10), M.negro, cabina, 0.02, 1.38, 0);
  col.rotation.z = 0.45;
  const volante = malla(new THREE.TorusGeometry(0.19, 0.022, 8, 26), M.negro, cabina, -0.13, 1.66, 0);
  volante.rotation.y = PI / 2; volante.rotation.x = -0.45;
  for (const s of [-1, 1]) {
    malla(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), M.negro, cabina, -1.42, 1.32, s * 0.24);
    malla(new THREE.SphereGeometry(0.04, 10, 8), M.negroMate, cabina, -1.42, 1.54, s * 0.24);
  }
  marcar(cabina, 'cabina');

  // ruedas
  const ruedas = [];
  for (const s of [-1, 1]) {
    const t = rueda({ radio: 0.78, ancho: 0.5, lado: s, M }); t.position.set(-1.05, 0.78, s * 0.95); raiz.add(t); ruedas.push({ obj: t, radio: 0.78 });
    const d = rueda({ radio: 0.5, ancho: 0.36, lado: s, M, tacos: 20 }); d.position.set(1.15, 0.5, s * 0.84); raiz.add(d); ruedas.push({ obj: d, radio: 0.5 });
  }
  for (const r of ruedas) marcar(r.obj, 'traccion');

  // cargador frontal
  const cargador = new THREE.Group(); cargador.position.set(0.3, 1.6, 0); raiz.add(cargador);
  const brazoC = perfil(barra([[0, 0], [0.7, -0.02], [1.55, -0.18], [2.15, -0.75], [2.45, -1.15]], [0.2, 0.2, 0.22, 0.18, 0.16]), 0.13, 0.02);
  for (const s of [-1, 1]) {
    malla(brazoC, M.pintura, cargador, 0, 0, s * 0.66);
    perno(cargador, M, 0, 0, s * 0.66, 0.24);
  }
  malla(cilZ(0.07, 1.32), M.pintura, cargador, 2.02, -0.66, 0);
  const boteC = new THREE.Group(); boteC.position.set(2.45, -1.15, 0); cargador.add(boteC);
  for (const s of [-1, 1]) malla(perfil([[-0.04, 0.42], [0.58, 0.46], [1.02, -0.36], [0.98, -0.44], [0.18, -0.46], [-0.06, -0.26]], 0.04, 0.01), M.pintura, boteC, 0, 0, s * 1.1);
  malla(perfil(barra([[0.6, 0.5], [0.02, 0.44], [-0.06, 0.05], [0.04, -0.34], [0.28, -0.44], [1.04, -0.42]], 0.05), 2.16, 0.012), M.pintura, boteC);
  malla(caja(0.18, 0.03, 2.2, 0.006), M.acero, boteC, 1.0, -0.44, 0);
  malla(cilZ(0.05, 1.5), M.acero, boteC, 0, 0, 0);
  const cilCarg = [-1, 1].map((s) => { const c = new Cilindro(M, 0.06, 0.85); raiz.add(c.grupo); return { c, s }; });
  const cilBoteC = [-1, 1].map((s) => { const c = new Cilindro(M, 0.05, 0.7); raiz.add(c.grupo); return { c, s }; });
  marcar(cargador, 'cargador');
  for (const { c } of [...cilCarg, ...cilBoteC]) marcar(c.grupo, 'cargador');

  // retro
  malla(caja(0.4, 0.72, 0.7), M.pintura, raiz, -2.15, 0.92, 0);
  malla(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 14), M.negro, raiz, -2.42, 1.0, 0);
  const giro = new THREE.Group(); giro.position.set(-2.45, 1.0, 0); raiz.add(giro);
  malla(perfil([[0.06, 0.5], [-0.3, 0.48], [-0.46, 0.25], [-0.46, -0.42], [-0.18, -0.5], [0.06, -0.4]], 0.44, 0.03), M.pintura, giro);
  const pluma = new THREE.Group(); pluma.position.set(-0.32, 0.35, 0); giro.add(pluma);
  malla(perfil(barra([[0.05, 0], [-0.5, 0.42], [-1.25, 0.72], [-1.95, 0.55], [-2.55, 0.05]], [0.34, 0.38, 0.36, 0.3, 0.24]), 0.28, 0.025), M.pintura, pluma);
  perno(pluma, M, 0, 0, 0, 0.5, 0.06);
  for (const z of [-0.09, 0.09]) {
    const curva = new THREE.CatmullRomCurve3([[0.05, 0.3], [-0.5, 0.66], [-1.25, 0.96], [-1.95, 0.76], [-2.45, 0.3]].map(([x, y]) => new THREE.Vector3(x, y, z)));
    malla(new THREE.TubeGeometry(curva, 40, 0.022, 6), M.negro, pluma);
  }
  const brazo = new THREE.Group(); brazo.position.set(-2.55, 0.05, 0); pluma.add(brazo);
  malla(perfil(barra([[0, 0.46], [0, 0], [0.02, -0.9], [0, -1.85]], [0.2, 0.28, 0.24, 0.18]), 0.22, 0.02), M.pintura, brazo);
  perno(brazo, M, 0, 0, 0, 0.38, 0.055);
  malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.13, 0.3], [0.16, -0.2], [0.15, -0.9], [0.12, -1.6]].map(([x, y]) => new THREE.Vector3(x, y, 0.06))), 24, 0.02, 6), M.negro, brazo);
  const bote = new THREE.Group(); bote.position.set(0, -1.85, 0); brazo.add(bote);
  malla(perfil([[-0.08, 0.1], [0.12, 0.1], [0.3, -0.14], [0.2, -0.84], [0.06, -0.82], [-0.12, -0.66], [-0.22, -0.4], [-0.2, -0.12]], 0.58, 0.02), M.pintura, bote);
  const boca = malla(perfil([[0.255, -0.16], [0.18, -0.74], [0.17, -0.74], [0.245, -0.16]], 0.5, 0.004), M.hueco, bote);
  boca.position.x = 0.03;
  perno(bote, M, 0, 0, 0, 0.66, 0.045);
  const diente = new THREE.ConeGeometry(0.034, 0.13, 4); diente.rotateZ(PI - 0.32);
  for (const z of [-0.22, -0.075, 0.075, 0.22]) malla(diente, M.acero, bote, 0.215, -0.9, z);
  const puntaBote = ancla(bote, 0.2, -0.92, 0);
  const cargaMalla = malla(new THREE.SphereGeometry(0.27, 14, 10), M.tierra, bote, 0.14, -0.42, 0);
  cargaMalla.scale.set(0.001, 0.001, 0.001); cargaMalla.castShadow = false;
  const cilPluma = new Cilindro(M, 0.085, 1.1); giro.add(cilPluma.grupo);
  const cilBrazo = new Cilindro(M, 0.075, 1.0); giro.add(cilBrazo.grupo);
  const cilBote = new Cilindro(M, 0.06, 0.75); giro.add(cilBote.grupo);
  marcar(giro, 'retro');

  // estabilizadores
  const estab = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(-2.2, 1.05, s * 0.45); raiz.add(g);
    malla(perfil(barra([[0, 0.05], [0, -1.08]], [0.17, 0.13]), 0.13, 0.015), M.pintura, g);
    perno(g, M, 0, 0, 0, 0.24, 0.05);
    const zapata = new THREE.Group(); zapata.position.set(0, -1.12, 0); g.add(zapata);
    malla(caja(0.44, 0.06, 0.34, 0.01), M.acero, zapata, 0, 0, 0);
    const c = new Cilindro(M, 0.05, 0.6); raiz.add(c.grupo);
    marcar(g, 'estabilizadores'); marcar(c.grupo, 'estabilizadores');
    return { g, zapata, c, s };
  });

  marcar(raiz, 'cuerpo');
  raiz.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; } });

  const j = { giro: 0.3, pluma: -0.35, brazo: 0.45, bote: 0.5, cargador: 0.05, cargadorBote: 0, estab: 0, asiento: 0 };

  function aplicar() {
    cargador.rotation.z = j.cargador;
    boteC.rotation.z = -j.cargador + j.cargadorBote;
    giro.rotation.y = j.giro;
    pluma.rotation.z = j.pluma;
    brazo.rotation.z = j.brazo;
    bote.rotation.z = j.bote;
    asiento.rotation.y = j.asiento * PI;
    for (const e of estab) {
      const a = e.s * THREE.MathUtils.lerp(-(PI - 0.25), -0.45, j.estab);
      e.g.rotation.x = a; e.zapata.rotation.x = -a;
    }
    raiz.updateMatrixWorld(true);
    for (const { c, s } of cilCarg) c.colocar(tmpA.set(1.32, 0.78, s * 0.52), puntoEn(cargador, 1.15, -0.13, s * 0.52, raiz, tmpB));
    for (const { c, s } of cilBoteC) c.colocar(puntoEn(cargador, 1.0, 0.1, s * 0.45, raiz, tmpA), puntoEn(boteC, -0.04, 0.36, s * 0.45, raiz, tmpB));
    cilPluma.colocar(tmpA.set(-0.22, -0.4, 0), puntoEn(pluma, -1.05, 0.44, 0, giro, tmpB));
    cilBrazo.colocar(puntoEn(pluma, -1.2, 0.9, 0, giro, tmpA), puntoEn(brazo, 0, 0.46, 0, giro, tmpB));
    cilBote.colocar(puntoEn(brazo, 0.16, 0.25, 0, giro, tmpA), puntoEn(bote, 0.12, 0.1, 0, giro, tmpB));
    for (const e of estab) e.c.colocar(tmpA.set(-2.2, 1.62, e.s * 0.22), puntoEn(e.g, 0, -0.55, 0, raiz, tmpB));
  }
  aplicar();

  const anclas = {
    retro: ancla(brazo, 0.16, -1.15, 0.12),
    cargador: ancla(boteC, 0.55, 0.2, 0.8),
    estabilizadores: ancla(estab[1].g, 0, -0.85, 0.08),
    cabina: ancla(cabina, -0.7, 3.06, 0.4),
  };
  if (rotulo) anclas.traccion = ancla(raiz, 0.08, 1.0, 0.9);

  return {
    tipo: 'retro', raiz, M, j, aplicar, anclas, ruedas, puntaBote, cargaMalla, bote, escape,
    // orientación de la boca del bote en el marco del giro (para saber si carga o vacía)
    bocaY() { const f = j.pluma + j.brazo + j.bote; return Math.sin(f) + 0.15 * Math.cos(f); },
  };
}

/* ---------- compactadora de rodillo liso ---------- */

export function crearCompactadora({ pintura = 0xedb30f } = {}) {
  const M = materiales(pintura);
  const raiz = new THREE.Group();
  const frente = new THREE.Group(); frente.position.set(0.35, 0, 0); raiz.add(frente);
  const atras = new THREE.Group(); raiz.add(atras);

  // rodillo
  const rodillo = new THREE.Group(); rodillo.position.set(1.12, 0.76, 0); frente.add(rodillo);
  const sup = new THREE.CylinderGeometry(0.76, 0.76, 2.02, 56, 1, true); sup.rotateX(PI / 2);
  malla(sup, M.oxido, rodillo);
  for (const s of [-1, 1]) {
    malla(cilZ(0.74, 0.02, 48), M.pintura, rodillo, 0, 0, s * 1.0);
    malla(cilZ(0.22, 0.1, 20), M.pintura, rodillo, 0, 0, s * 1.04);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; malla(cilZ(0.03, 0.05, 8), M.acero, rodillo, Math.cos(a) * 0.15, Math.sin(a) * 0.15, s * 1.09); }
  }
  // bastidor delantero
  for (const s of [-1, 1]) {
    malla(perfil([[0.22, 0.5], [0.22, 1.22], [0.5, 1.5], [1.78, 1.5], [2.04, 1.24], [2.04, 0.5], [1.78, 0.3], [0.48, 0.3]], 0.12, 0.025), M.pintura, frente, 0, 0, s * 1.13);
    malla(caja(1.8, 0.11, 0.01, 0.002), M.negro, frente, 1.13, 0.92, s * 1.196);
    malla(cilZ(0.13, 0.08, 18), M.acero, frente, 1.12, 0.76, s * 1.22);
  }
  malla(caja(0.16, 0.24, 2.38, 0.02), M.pintura, frente, 2.08, 1.36, 0);
  malla(caja(0.3, 0.5, 2.38, 0.02), M.pintura, frente, 0.2, 1.3, 0);
  malla(caja(0.1, 0.1, 2.3, 0.01), M.pintura, frente, 2.15, 0.62, 0);
  malla(caja(0.07, 0.04, 2.1, 0.005), M.acero, frente, 2.02, 0.42, 0); // raspador
  marcar(frente, 'rodillo');

  // articulación
  malla(caja(0.55, 0.42, 0.62, 0.02), M.negro, raiz, 0.2, 0.82, 0);
  malla(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 14), M.acero, raiz, 0.34, 0.82, 0);

  // chasis trasero y motor
  malla(perfil([[-2.2, 0.55], [-2.2, 1.48], [-2.06, 1.62], [-0.55, 1.62], [-0.4, 1.48], [-0.4, 0.55]], 1.3, 0.04), M.pintura, atras);
  malla(caja(0.04, 0.6, 0.9), M.negro, atras, -2.23, 1.05, 0);
  for (let i = 0; i < 4; i++) malla(caja(0.03, 0.03, 0.94, 0.004), M.pintura, atras, -2.25, 0.85 + i * 0.13, 0);
  malla(caja(2.2, 0.32, 0.9, 0.02), M.pintura, atras, -1.15, 0.45, 0);
  malla(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 16).rotateZ(PI / 2), M.negro, atras, -1.35, 1.82, 0.42);
  malla(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 10), M.negro, atras, -1.0, 1.98, 0.42);
  malla(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), M.pintura, atras, -0.9, 1.7, -0.3); // tapón
  // plataforma del operador
  malla(caja(1.0, 0.1, 1.5), M.pintura, atras, 0.0, 1.28, 0);
  malla(caja(0.92, 0.02, 1.4, 0.005), M.negroMate, atras, 0.0, 1.34, 0);
  const cabina = new THREE.Group(); atras.add(cabina);
  for (const x of [-0.48, 0.48]) for (const s of [-1, 1]) malla(caja(0.07, 1.5, 0.07, 0.01), M.negro, cabina, x, 2.07, s * 0.7);
  malla(perfil([[-0.7, 2.82], [0.74, 2.82], [0.8, 2.88], [0.74, 2.93], [-0.7, 2.93], [-0.76, 2.88]], 1.62, 0.02), M.negro, cabina);
  malla(caja(1.0, 0.04, 0.04, 0.005), M.negro, cabina, 0, 2.36, 0.7);
  malla(caja(1.0, 0.04, 0.04, 0.005), M.negro, cabina, 0, 2.36, -0.7);
  const asiento = new THREE.Group(); asiento.position.set(-0.12, 1.35, 0); cabina.add(asiento);
  malla(caja(0.36, 0.24, 0.36), M.negro, asiento, 0, 0.12, 0);
  malla(caja(0.48, 0.11, 0.48, 0.035), M.negroMate, asiento, 0, 0.3, 0);
  malla(caja(0.12, 0.55, 0.48, 0.035), M.negroMate, asiento, -0.22, 0.62, 0);
  const col = malla(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 10), M.negro, cabina, 0.33, 1.62, 0);
  col.rotation.z = 0.35;
  const volante = malla(new THREE.TorusGeometry(0.17, 0.02, 8, 24), M.negro, cabina, 0.22, 1.92, 0);
  volante.rotation.y = PI / 2; volante.rotation.x = -0.35;
  marcar(cabina, 'cabina');

  const ruedas = [];
  for (const s of [-1, 1]) {
    const t = rueda({ radio: 0.64, ancho: 0.56, lado: s, M, tacos: 18 }); t.position.set(-1.25, 0.64, s * 0.92); atras.add(t);
    ruedas.push({ obj: t, radio: 0.64 }); marcar(t, 'llantas');
    malla(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 14).rotateX(PI / 2), M.negro, atras, -1.25, 0.64, s * 0.55);
  }
  marcar(raiz, 'cuerpo');

  const j = { articulacion: 0, giroRodillo: 0, vibra: 0 };
  function aplicar(t = 0) {
    frente.rotation.y = j.articulacion;
    rodillo.rotation.z = -j.giroRodillo;
    rodillo.position.y = 0.76 + (j.vibra ? Math.sin(t * 95) * 0.008 : 0);
    raiz.updateMatrixWorld(true);
  }
  aplicar();

  const anclas = {
    rodillo: ancla(frente, 1.9, 1.75, 0.7),
    cabina: ancla(cabina, 0, 2.98, 0.3),
    llantas: ancla(atras, -1.25, 1.32, 1.05),
  };
  return { tipo: 'compactadora', raiz, M, j, aplicar, anclas, ruedas, frente, rodillo };
}
