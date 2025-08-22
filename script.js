// ===== Escena y render =====
const escena = new THREE.Scene();
const renderizador = new THREE.WebGLRenderer({ antialias: true });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderizador.domElement);

// ===== Cámara ortográfica =====
function crearCamara() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cam = new THREE.OrthographicCamera(w / -2, w / 2, h / 2, h / -2, 0.1, 1000);
  cam.position.z = 10;
  return cam;
}
let camara = crearCamara();

// ===== Util: centrar geometrías 2D =====
function centrar(geom) {
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const cx = (bb.max.x + bb.min.x) / 2;
  const cy = (bb.max.y + bb.min.y) / 2;
  geom.translate(-cx, -cy, 0);
}

// ===== FIGURA 1: Corazón con curvas Bézier =====
function crearGeometriaCorazon(escala = 1) {
  const x = 0, y = 0;
  const s = escala;
  const shape = new THREE.Shape();
  shape.moveTo(x + 25 * s, y + 25 * s);
  shape.bezierCurveTo(x + 25 * s, y + 25 * s, x + 20 * s, y + 0 * s,  x + 0 * s,  y + 0 * s);
  shape.bezierCurveTo(x - 30 * s, y + 0 * s,  x - 30 * s, y + 35 * s, x - 30 * s, y + 35 * s);
  shape.bezierCurveTo(x - 30 * s, y + 55 * s, x - 10 * s, y + 77 * s, x + 25 * s, y + 95 * s);
  shape.bezierCurveTo(x + 60 * s, y + 77 * s, x + 80 * s, y + 55 * s, x + 80 * s, y + 35 * s);
  shape.bezierCurveTo(x + 80 * s, y + 35 * s, x + 80 * s, y + 0 * s,  x + 50 * s, y + 0 * s);
  shape.bezierCurveTo(x + 35 * s, y + 0 * s,  x + 25 * s, y + 25 * s, x + 25 * s, y + 25 * s);

  const g = new THREE.ShapeGeometry(shape);
  centrar(g);
  return g;
}

const geoCorazon = crearGeometriaCorazon(1.6);
const matCorazon = new THREE.MeshBasicMaterial({ color: 0xff3366, wireframe: true });
const corazon = new THREE.Mesh(geoCorazon, matCorazon);
corazon.position.x = -200;         // a la izquierda
escena.add(corazon);

// ===== FIGURA 2: Octágono regular =====
function crearGeometriaOctagono(radio = 90) {
  const shape = new THREE.Shape();
  const lados = 8;
  for (let i = 0; i <= lados; i++) {
    const ang = (i / lados) * Math.PI * 2;
    const x = Math.cos(ang) * radio;
    const y = Math.sin(ang) * radio;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const g = new THREE.ShapeGeometry(shape);
  centrar(g);
  return g;
}

const geoOct = crearGeometriaOctagono(90);
const matOct = new THREE.MeshBasicMaterial({ color: 0x33ccff, wireframe: true });
const octagono = new THREE.Mesh(geoOct, matOct);
const baseOct = new THREE.Vector2(220, 0); // posición base (derecha)
octagono.position.set(baseOct.x, baseOct.y, 0);
escena.add(octagono);

// ===== Animación =====
const reloj = new THREE.Clock();

function animacion() {
  requestAnimationFrame(animacion);
  const t = reloj.getElapsedTime();

  // --- Corazón: late (escala) + leve rotación + cambio de color ---
  const latido = 1.0 + Math.sin(t * 3.0) * 0.22;         // escala 0.78–1.22
  corazon.scale.set(latido, latido, 1);
  corazon.rotation.z = Math.sin(t * 0.7) * 0.2;          // leve vaivén
  const tono = (0.95 + Math.sin(t * 0.8) * 0.05);        // HSL: rojo → fucsia
  matCorazon.color.setHSL(tono, 1.0, 0.55);

  // --- Octágono: gira, respira (escala no uniforme) y orbita ---
  octagono.rotation.z += 0.02;
  const sx = 1.0 + Math.sin(t * 2.2) * 0.18;
  const sy = 1.0 + Math.cos(t * 2.2) * 0.18;
  octagono.scale.set(sx, sy, 1);

  const radioOrbita = 40;
  octagono.position.x = baseOct.x + Math.cos(t * 1.2) * radioOrbita;
  octagono.position.y = baseOct.y + Math.sin(t * 1.2) * radioOrbita;

  renderizador.render(escena, camara);
}
animacion();

// ===== Resize =====
window.addEventListener('resize', () => {
  renderizador.setSize(window.innerWidth, window.innerHeight);
  camara = crearCamara();
});
