// Bloque de tierra con mapa de alturas: se excava, se rellena y se compacta.
import * as THREE from '../vendor/three.module.min.js';

function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const C = (hex) => new THREE.Color(hex);
const TONOS = {
  suelo: C(0x6c4e36), sueloHumedo: C(0x553d2b), tepetate: C(0xc4aa7c), tezontle: C(0x7b3b2b),
  suelta: C(0x5c4231), compacta: C(0x8d7a63),
};

function texturaEstratos(prof) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d'); const r = azar(11);
  const px = (m) => (m / prof) * 256;
  const capas = [
    { hasta: 0.3, color: '#5f4430', var: 0.06 },
    { hasta: 0.97, color: '#bea476', var: 0.05 },
    { hasta: prof + 0.1, color: '#73382a', var: 0.07 },
  ];
  for (let x = 0; x < 1024; x += 2) {
    let y0 = 0;
    capas.forEach((k, i) => {
      const borde = i === capas.length - 1 ? 256 : px(k.hasta) + Math.sin(x * 0.021 + i) * 5 + Math.sin(x * 0.067 + i * 3) * 2.5;
      g.fillStyle = k.color; g.fillRect(x, y0, 2, borde - y0 + 1); y0 = borde;
    });
  }
  // granos, piedras y poros
  for (let i = 0; i < 2600; i++) {
    const x = r() * 1024, y = r() * 256; const prof_ = (y / 256) * prof;
    const tez = prof_ > 1.0, tep = prof_ > 0.32 && !tez;
    const s = r() * (tez ? 3.2 : tep ? 2.2 : 1.8) + 0.4;
    g.fillStyle = tez ? (r() < 0.5 ? 'rgba(40,16,12,.55)' : 'rgba(150,80,60,.35)') : tep ? (r() < 0.5 ? 'rgba(120,95,60,.35)' : 'rgba(235,220,190,.35)') : (r() < 0.5 ? 'rgba(30,20,12,.45)' : 'rgba(140,110,80,.3)');
    g.beginPath(); g.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2); g.fill();
  }
  // raíces finas en la capa de arriba
  g.strokeStyle = 'rgba(35,24,15,.5)'; g.lineWidth = 1;
  for (let i = 0; i < 70; i++) { let x = r() * 1024, y = r() * 10; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 9; y += r() * 7; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

export class Terreno {
  constructor({ ancho = 11, fondo = 7.6, paso = 0.1, prof = 1.5 } = {}) {
    Object.assign(this, { ancho, fondo, paso, prof });
    this.nx = Math.round(ancho / paso) + 1; this.nz = Math.round(fondo / paso) + 1;
    const n = this.nx * this.nz;
    this.h = new Float32Array(n); this.h0 = new Float32Array(n); this.comp = new Float32Array(n); this.ruido = new Float32Array(n);
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    for (let r = 0; r < this.nz; r++) for (let c = 0; c < this.nx; c++) {
      const i = r * this.nx + c; this.pos[i * 3] = -ancho / 2 + c * paso; this.pos[i * 3 + 2] = -fondo / 2 + r * paso;
    }
    const idx = [];
    for (let r = 0; r < this.nz - 1; r++) for (let c = 0; c < this.nx - 1; c++) {
      const a = r * this.nx + c, b = a + 1, d = a + this.nx, e = d + 1; idx.push(a, d, b, b, d, e);
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.geo.setIndex(idx);
    this.grupo = new THREE.Group();
    this.superficie = new THREE.Mesh(this.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }));
    this.superficie.receiveShadow = true; this.superficie.castShadow = true;
    this.grupo.add(this.superficie);

    const tex = texturaEstratos(prof);
    this.matPared = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide });
    this.paredes = new THREE.Group(); this.grupo.add(this.paredes);
    const base = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.04, fondo), new THREE.MeshStandardMaterial({ color: 0x2a1d16, roughness: 1 }));
    base.position.y = -prof - 0.02; base.castShadow = true; this.grupo.add(base);
    this.sucio = false; this.contadorComp = 0; this.celdasUtiles = (this.nx - 6) * (this.nz - 6);
    this.reiniciar('firme');
  }

  reiniciar(tipo = 'firme') {
    const r = azar(tipo === 'suelto' ? 7 : 3);
    const { nx, nz, paso } = this; const suelto = tipo === 'suelto';
    for (let i = 0; i < nx * nz; i++) {
      const x = this.pos[i * 3], z = this.pos[i * 3 + 2];
      let h = 0.018 * Math.sin(x * 1.3 + z * 0.4) + 0.014 * Math.sin(z * 1.9 - x * 0.7) + 0.007 * Math.sin(x * 4.1 + z * 3.3);
      if (suelto) h += 0.045 * Math.sin(x * 0.9) * Math.sin(z * 1.1) + 0.02 * Math.sin(x * 2.7 - z * 1.6);
      else {
        // huellas de llanta: la retro entró por atrás del bloque
        for (const zr of [-0.95, 0.95]) {
          const dz = Math.abs(z - zr);
          if (dz < 0.26 && x < 0.4) h -= 0.03 * Math.cos(dz / 0.26 * Math.PI / 2) * (0.75 + 0.25 * Math.sin(x * 26 + (zr > 0 ? 0 : 1.3)));
        }
      }
      h += (r() - 0.5) * 0.008;
      this.h[i] = h; this.ruido[i] = r(); this.comp[i] = 0;
    }
    const bultos = suelto ? 170 : 45;
    for (let k = 0; k < bultos; k++) {
      const cx = (r() - 0.5) * this.ancho * 0.94, cz = (r() - 0.5) * this.fondo * 0.94;
      const rr = 0.1 + r() * (suelto ? 0.32 : 0.22), hh = (suelto ? 0.025 + r() * 0.07 : 0.006 + r() * 0.02) * (r() < 0.2 ? -1 : 1);
      this.recorrer(cx, cz, rr * 2.2, (i, d) => { this.h[i] += hh * Math.exp(-(d * d) / (2 * rr * rr)); }, 0);
    }
    // borde: altura exacta para que las paredes cierren
    this.h0.set(this.h);
    this.contadorComp = 0;
    this.colorear(); this.armarParedes(); this.sucio = true; this.actualizarGeo();
  }

  recorrer(x, z, r, fn, margen = 0.3) {
    const { nx, nz, paso } = this; const m = Math.round(margen / paso);
    const c0 = Math.max(m, Math.floor((x - r + this.ancho / 2) / paso)), c1 = Math.min(nx - 1 - m, Math.ceil((x + r + this.ancho / 2) / paso));
    const r0 = Math.max(m, Math.floor((z - r + this.fondo / 2) / paso)), r1 = Math.min(nz - 1 - m, Math.ceil((z + r + this.fondo / 2) / paso));
    for (let rr = r0; rr <= r1; rr++) for (let c = c0; c <= c1; c++) {
      const i = rr * nx + c; const dx = this.pos[i * 3] - x, dz = this.pos[i * 3 + 2] - z; const d = Math.hypot(dx, dz);
      if (d <= r) fn(i, d, dx, dz);
    }
  }

  dentro(x, z, margen = 0.3) { return Math.abs(x) < this.ancho / 2 - margen && Math.abs(z) < this.fondo / 2 - margen; }

  altura(x, z) {
    const gx = THREE.MathUtils.clamp((x + this.ancho / 2) / this.paso, 0, this.nx - 1.001);
    const gz = THREE.MathUtils.clamp((z + this.fondo / 2) / this.paso, 0, this.nz - 1.001);
    const c = Math.floor(gx), r = Math.floor(gz), fx = gx - c, fz = gz - r, i = r * this.nx + c;
    const h = this.h, a = h[i], b = h[i + 1], d = h[i + this.nx], e = h[i + this.nx + 1];
    return (a * (1 - fx) + b * fx) * (1 - fz) + (d * (1 - fx) + e * fx) * fz;
  }

  excavar(x, z, y, r = 0.3) {
    let vol = 0; const a = this.paso * this.paso, piso = -this.prof + 0.12;
    this.recorrer(x, z, r, (i, d) => {
      const obj = Math.max(y + (d / r) ** 2 * 0.24, piso);
      if (this.h[i] > obj) { vol += (this.h[i] - obj) * a; this.h[i] = obj; this.comp[i] = 0; }
    });
    if (vol > 0) this.sucio = true;
    return vol;
  }

  depositar(x, z, vol, r = 0.36) {
    if (!this.dentro(x, z, 0.32)) return false;
    const s2 = 2 * (r / 2) ** 2; let suma = 0; const pesos = [];
    this.recorrer(x, z, r, (i, d) => { const w = Math.exp(-(d * d) / s2); pesos.push(i, w); suma += w; });
    if (!suma) return false;
    const k = vol / (suma * this.paso * this.paso);
    for (let n = 0; n < pesos.length; n += 2) { const i = pesos[n]; this.h[i] += k * pesos[n + 1]; this.comp[i] *= 0.5; }
    this.sucio = true; return true;
  }

  // rodillo: empareja y compacta una franja rectangular orientada
  compactar(x, z, ux, uz, ancho, largo, vib) {
    let suma = 0, n = 0; const celdas = [];
    this.recorrer(x, z, Math.hypot(ancho, largo) / 2, (i, d, dx, dz) => {
      const a = dx * ux + dz * uz, b = -dx * uz + dz * ux;
      if (Math.abs(a) <= largo / 2 && Math.abs(b) <= ancho / 2) { celdas.push(i); suma += this.h[i]; n++; }
    }, 0.25);
    if (!n) return;
    const nivel = suma / n - (vib ? 0.006 : 0.002), f = vib ? 0.45 : 0.2, dc = vib ? 0.16 : 0.05;
    for (const i of celdas) {
      this.h[i] += (nivel - this.h[i]) * f;
      const antes = this.comp[i]; this.comp[i] = Math.min(1, antes + dc);
      if (antes < 0.7 && this.comp[i] >= 0.7) this.contadorComp++;
    }
    this.sucio = true;
  }

  porcentajeCompactado() { return Math.min(100, Math.round(this.contadorComp / this.celdasUtiles * 100)); }

  colorear() {
    const t = new THREE.Color(), { h, h0, comp, ruido, col } = this;
    for (let i = 0; i < h.length; i++) {
      const y = h[i], dif = h0[i] - y, n = ruido[i];
      if (dif > 0.012) {
        const b1 = -0.3 + (n - 0.5) * 0.06, b2 = -0.97 + (n - 0.5) * 0.08;
        if (y > b1 + 0.04) t.copy(TONOS.sueloHumedo);
        else if (y > b1 - 0.04) t.copy(TONOS.sueloHumedo).lerp(TONOS.tepetate, (b1 + 0.04 - y) / 0.08);
        else if (y > b2 + 0.05) t.copy(TONOS.tepetate);
        else if (y > b2 - 0.05) t.copy(TONOS.tepetate).lerp(TONOS.tezontle, (b2 + 0.05 - y) / 0.1);
        else t.copy(TONOS.tezontle);
        if (dif < 0.05) t.lerp(TONOS.suelo, 1 - dif / 0.05);
      } else if (-dif > 0.012) {
        t.copy(TONOS.suelo).lerp(TONOS.suelta, Math.min(1, -dif / 0.06));
      } else t.copy(TONOS.suelo);
      const parche = 0.5 + 0.5 * Math.sin(this.pos[i * 3] * 1.7 + Math.sin(this.pos[i * 3 + 2] * 2.1) * 2.0);
      const v = 0.84 + n * 0.22 + parche * 0.1; t.multiplyScalar(v);
      if (comp[i] > 0) t.lerp(TONOS.compacta, comp[i] * 0.85);
      col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b;
    }
  }

  armarParedes() {
    for (const m of this.paredes.children) m.geometry.dispose();
    this.paredes.clear();
    const { nx, nz, prof } = this;
    const lados = [
      Array.from({ length: nx }, (_, c) => c),
      Array.from({ length: nx }, (_, c) => (nz - 1) * nx + c),
      Array.from({ length: nz }, (_, r) => r * nx),
      Array.from({ length: nz }, (_, r) => r * nx + nx - 1),
    ];
    for (const ids of lados) {
      const p = [], uv = [], ix = [];
      ids.forEach((i, k) => {
        const x = this.pos[i * 3], z = this.pos[i * 3 + 2], y = this.h[i], u = (x + z) / 4;
        p.push(x, y, z, x, -prof, z); uv.push(u, 1 + y / prof, u, 0);
        if (k) { const a = (k - 1) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix); g.computeVertexNormals();
      const m = new THREE.Mesh(g, this.matPared); m.castShadow = true; m.receiveShadow = true; this.paredes.add(m);
    }
  }

  actualizarGeo() {
    if (!this.sucio) return;
    for (let i = 0; i < this.h.length; i++) this.pos[i * 3 + 1] = this.h[i];
    this.colorear();
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
    this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
    this.sucio = false;
  }
}
