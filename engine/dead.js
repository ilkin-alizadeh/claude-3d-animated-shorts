// "I'm here to prove I'm dead" — RicksClips-style short about Cotard's delusion (voice: film/dead_*.json timings).
// dead.html?w=1080&h=1920 ; window.frame(t) → jpeg dataURL ; window.SHOTS = [[t0, name], …] for the QA stills.
// Sets are built from code + Kenney / KayKit CC0 props: doctor's office, kitchen, bedroom, cemetery, scan room.
import * as THREE from 'three';
import { makeStickRig } from './stickrig.js';
import { makePost } from './post.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vl = (a, b, k) => a.clone().lerp(b, k);
for (const [fam, url] of [['Anton', './film/Anton.ttf'], ['InterB', './film/Inter-Black.otf']]) { const f = new FontFace(fam, `url(${url})`); await f.load(); document.fonts.add(f); }

// ---------- timing ----------
const getJ = async u => (await fetch(u)).json();
const WORDS = await getJ('./film/dead_words.json'), LINES = await getJ('./film/dead_lines.json');
const FL = LINES.map(l => ({ ...l, words: WORDS.filter(w => w.start >= l.start - 0.01 && w.start < l.end).map(w => ({ w: w.w, t: w.start, e: w.end })) }));
const norm = s => s.toLowerCase().replace(/[^a-z']/g, '');
const wt = (li, word) => { const w = FL[li].words.find(x => norm(x.w).startsWith(word)); return w ? w.t : FL[li].start; };
const L = i => FL[i].start, E = i => FL[i].end;
const DUR = +(Q.get('dur') || 33.4);
const speaking = (li, t) => FL[li].words.some(w => t >= w.t && t < w.e);
const flap = (t) => Math.sin(t * 26) > -0.2;   // mouth open/closed beat while a word is said

// ---------- renderer ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#000000', 400, 4000);
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.03, 600);
const hemi = new THREE.HemisphereLight('#cfe4ff', '#8fb86a', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d4', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const SUNDIR = V(-0.45, 0.75, 0.48).normalize();
const SR = await makeStickRig(scene, './assets/rigs/Xbot.glb'); SR.setInkRes(WW, HH);
const post = makePost({ renderer, scene, camera, W: WW, H: HH });
const U = post.grade.uniforms;
post.bloomPass.threshold = 0.95; post.bloomPass.strength = 0.3;
{ const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }
await post.addAO();

// ---------- faces (same decals as main.js) ----------
const IK = '#17141a', WH = '#fbf7ef', PU = '#17141a';   // white heads like RicksClips (user 2026-11-10, after a black-head try)
const EX = 82, LW = 26;   // eyes close together like the RicksClips reference (2026-11-10 compare)   // eyes closer like RicksClips (was 200)
const dotsRing = (g, px = 0, py = 0, r = 1) => { for (const sd of [-1, 1]) { g.fillStyle = WH; g.strokeStyle = IK; g.lineWidth = 18; g.beginPath(); g.ellipse(sd * 150, -6, 72 * r, 80 * r, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = PU; g.beginPath(); g.arc(sd * 150 + px * 22, 4 + py * 22, 30 * r, 0, 7); g.fill(); } }; const dots = (g, px = 0, py = 0, r = 1) => { g.fillStyle = IK; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * EX + px * 20, py * 20, 24 * r, 30 * r, 0, 0, 7); g.fill(); g.fillStyle = WH; g.beginPath(); g.arc(sd * EX + px * 20 + 7, py * 20 - 10, 0.1 * r, 0, 7); g.fill(); g.fillStyle = IK; } };
const ringEyes = (g, pr = 22) => { for (const sd of [-1, 1]) { g.fillStyle = WH; g.strokeStyle = IK; g.lineWidth = 20; g.beginPath(); g.ellipse(sd * EX, -6, 68, 82, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = PU; g.beginPath(); g.arc(sd * EX, 0, pr, 0, 7); g.fill(); } };
const brows = (g, tilt = 0, y = -112, lw = 40) => { lw *= 0.85; g.strokeStyle = IK; g.lineWidth = lw; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 125, y + tilt * 34); g.quadraticCurveTo(sd * 200, y - 16 - tilt * 2, sd * 275, y - tilt * 34); g.stroke(); } };
const mSmile = (g, w = 70, y = 205, d = 0.5) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + w * d * 2, w, y); g.stroke(); };
const mFlat = (g, w = 55, y = 215) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 8, w, y); g.stroke(); };
const mFrownS = g => { g.strokeStyle = IK; g.lineWidth = 15; g.beginPath(); g.moveTo(-22, 100); g.quadraticCurveTo(2, 84, 26, 102); g.stroke(); };   // small deadpan frown (ref image 1)
const mFrown = (g, w = 60, y = 225) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 45, w, y); g.stroke(); };
const mOpen = (g, w = 80, h = 95, y = 185, tongue = true) => { w *= 0.75; h *= 0.8; g.fillStyle = '#5c1212'; g.strokeStyle = IK; g.lineWidth = 14; g.beginPath(); g.moveTo(-w, y - 10); g.quadraticCurveTo(0, y - 24, w, y - 10); g.quadraticCurveTo(w * 0.8, y + h, 0, y + h); g.quadraticCurveTo(-w * 0.8, y + h, -w, y - 10); g.fill(); g.stroke(); tongue = true;
  if (tongue) { g.save(); g.clip(); g.fillStyle = '#ef3b3b'; g.beginPath(); g.ellipse(0, y + h, w * 0.55, h * 0.45, 0, 0, 7); g.fill(); g.restore(); } };
const mO = (g, r = 30, y = 225) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); g.ellipse(0, y, r, r * 1.2, 0, 0, 7); g.stroke(); };
const mWavy = (g, y = 225) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(-72 + i * 24, y + (i % 2 ? -13 : 13)); g.stroke(); };
const happyEyes = g => { g.strokeStyle = IK; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 55, 12); g.quadraticCurveTo(sd * EX, -58, sd * EX + 55, 12); g.stroke(); } };
const lidEyes = g => { for (const sd of [-1, 1]) { g.save(); g.beginPath(); g.rect(sd * EX - 60, -78, 120, 120); g.clip(); g.fillStyle = IK; g.beginPath(); g.ellipse(sd * EX + 3, -70, 27, 32, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = IK; g.lineWidth = 14; g.beginPath(); g.moveTo(sd * EX - 36, -78); g.quadraticCurveTo(sd * EX, -84, sd * EX + 38, -76); g.stroke(); } };   // black oval under a flat heavy lid (ref image 1)
const nose = g => {}; const noseOld = g => { g.strokeStyle = IK; g.lineWidth = 18; g.beginPath(); g.moveTo(-14, 95); g.quadraticCurveTo(10, 130, -18, 140); g.stroke(); };
const cheeks = (g, a = 0.32) => {}; const cheeksOld = (g, a = 0.32) => { a *= 0.8; const gr = (x) => { const rg = g.createRadialGradient(x, 115, 5, x, 115, 75); rg.addColorStop(0, `rgba(150,110,120,${a})`); rg.addColorStop(1, 'rgba(150,110,120,0)'); return rg; }; for (const sd of [-1, 1]) { g.fillStyle = gr(sd * 265); g.beginPath(); g.ellipse(sd * 265, 115, 80, 50, 0, 0, 7); g.fill(); } };
const sweat = g => { g.fillStyle = '#6cc3ff'; g.strokeStyle = IK; g.lineWidth = 8; g.beginPath(); g.moveTo(330, -200); g.quadraticCurveTo(372, -110, 330, -95); g.quadraticCurveTo(288, -110, 330, -200); g.fill(); g.stroke(); };
const FACES = {
  calm: g => { lidEyes(g); g.lineWidth = 0; mFrownS(g); },   // RicksClips deadpan (reference image 1)
  talk: g => { cheeks(g, 0.22); dots(g); brows(g, 0.05); nose(g); mOpen(g, 52, 62, 195, false); },
  wide: g => { cheeks(g, 0.15); ringEyes(g, 20); brows(g, -0.5, -150, 34); mO(g, 26, 235); },
  shout: g => { cheeks(g, 0.35); dots(g, 0, 0, 0.85); brows(g, 0.7, -108); mOpen(g, 95, 115, 175); },
  listen: g => { cheeks(g, 0.2); lidEyes(g); brows(g, 0.5, -84); nose(g); mFlat(g, 34); },
  serious: g => { cheeks(g, 0.18); lidEyes(g); brows(g, 0.45, -88); nose(g); mFlat(g, 50); },
  serioust: g => { cheeks(g, 0.18); lidEyes(g); brows(g, 0.45, -88); nose(g); mOpen(g, 45, 48, 200, false); },
  laugh: g => { cheeks(g, 0.45); happyEyes(g); brows(g, -0.25, -120, 34); mOpen(g, 90, 105, 165); },
  smug: g => { cheeks(g, 0.3); lidEyes(g); brows(g, 0.2, -86); g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-55, 205); g.quadraticCurveTo(10, 240, 75, 180); g.stroke(); },
  smugt: g => { cheeks(g, 0.3); lidEyes(g); brows(g, 0.2, -86); mOpen(g, 60, 70, 190, true); },
  flat: g => { cheeks(g, 0.15); dots(g, 0, 0.2, 0.9); brows(g, -0.15); mFlat(g, 40); },
  pale: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); mWavy(g); sweat(g); },
  palet: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); mOpen(g, 55, 80, 190, false); sweat(g); },
  squint: g => { cheeks(g, 0.2); g.strokeStyle = IK; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 55, 6); g.lineTo(sd * EX + 55, 0); g.stroke(); } brows(g, 0.4, -70); nose(g); mFrown(g); },
  grin: g => { cheeks(g, 0.4); dots(g); brows(g, -0.2, -125); nose(g); mSmile(g, 85, 190, 0.6); },
};
const thick = (g, k) => new Proxy(g, { set(t, p, v) { t[p] = p === 'lineWidth' ? v * k : v; return true; }, get(t, p) { const v = t[p]; return typeof v === 'function' ? v.bind(t) : v; } });
const FACE_K = 1.0;   // owner meant the head outline, not the features
const big = f => g => { g.translate(0, -24); g.scale(1.42, 1.22); f(thick(g, FACE_K)); };
const FT = {}; for (const k in FACES) FT[k] = SR.faceTex(big(FACES[k]), false, true);
function face(c, mood) { c.faceMesh.material.map = FT[mood] || FT.calm; }

// ---------- cast ----------
const base = { headCol: '#ffffff', headR: 0.3, bodyW: 0.82, headInk: 0.004, headInkClean: true, capBack: true, inkPx: 4.5, headLift: 0.78, headFwd: 0.55, flatHead: true, bodyInk: 0.02, headShape: 'rround', roundBottom: true, limbK: 0.6, head: 'ball', face: () => {}, rick: true, shoe: '#111', sole: '#111', armCol: '#3a2418', legCol: '#2b2230', shoeCol: '#3a2b26', flatCloth: true, noodle: true, mitten: true };
const hero = SR.build({ ...base, jacket: '#4f6d9e', jacket2: '#3c5684', details: ['hoodie'] });   // "you": blue hoodie, no hat
const doc = SR.build({ ...base, jacket: '#ffffff', jacket2: '#e2e0d8', style: 'tunic', civil: true, details: ['buttons', 'tie', 'pocket'], tieCol: '#2f6bd0', btn: '#9aa3ad' });   // doctor: white coat, blue tie
const sci = SR.build({ ...base, jacket: '#e4ece6', jacket2: '#c3cfc6', style: 'tunic', civil: true, details: ['buttons', 'bow'], tieCol: '#c8352f', btn: '#9aa3ad', pattern: ['pinstripe', '#d3ddd6'], hat: 'beret', hatCol: '#5a4636' });   // scientist: lab coat, red bow tie, brown beret
const cops = [0, 1].map(i => SR.build({ ...base, jacket: '#2b4170', jacket2: '#1d2d52', style: 'tunic', civil: true, details: ['buttons', 'belt', 'tie'], tieCol: '#141a2a', beltCol: '#15151a', btn: '#e3c04a', hat: 'cap79', hatCol: '#1a2442' }));
const ALL = [hero, doc, sci, ...cops];
doc.root.traverse(m => { const c = m.material?.color; if (m.isMesh && c && c.r > 0.95 && c.g > 0.95 && c.b > 0.9) c.setRGB(1.2, 1.36, 1.62); });   // a cool tint so the coat reads white under the warm key
sci.root.traverse(m => { const c = m.material?.color; if (m.isMesh && c && c.r > 0.85 && c.g > 0.88 && c.b > 0.85) c.multiplyScalar(1.3); });
ALL.forEach((c, i) => { c.root.scale.setScalar(0.8); c.phase = i * 0.37; c.root.rotation.order = 'YXZ'; face(c, 'calm'); });

// ---------- pose helpers ----------
const UP = V(0, 1, 0);
const Lw = (c, x, y, z) => { c.root.updateMatrixWorld(true); return c.root.localToWorld(V(x, y, z)); };
const dirW = (c, x, y, z) => V(x, y, z).applyQuaternion(c.root.quaternion).normalize();
const arm = (c, s, target, hint) => SR.limb(c, s + 'Arm', s + 'ForeArm', s + 'Hand', target, hint || dirW(c, (s === 'Left' ? 1 : -1) * 0.7, -0.6, -0.3));
const leg = (c, s, target, hint) => SR.limb(c, s + 'UpLeg', s + 'Leg', s + 'Foot', target, hint || dirW(c, 0, 0.25, 1));
const headC = c => c.head.getWorldPosition(new THREE.Vector3());
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function place(c, x, z, ry = 0, y = 0) { c.root.visible = true; c.root.rotation.set(0, ry, 0); c.root.position.set(x, y, z); c.root.updateMatrixWorld(true); }
const idleArms = (c, k = 1) => { const f = dirW(c, 0, 0, 1); SR.rotWorld(c.bone('LeftArm'), f, 0.5 * k); SR.rotWorld(c.bone('RightArm'), f, -0.5 * k); SR.rotWorld(c.bone('LeftForeArm'), f, -0.3 * k); SR.rotWorld(c.bone('RightForeArm'), f, 0.3 * k); };
function idle(c, t) { SR.clipAt(c, 'idle', t + c.phase * 3); idleArms(c); }
// blend two clip poses bone by bone (no pops when a character stops walking or starts a gesture): k = 0 → A, 1 → B
function blendPose(c, clipA, tA, clipB, tB, k) { SR.clipAt(c, clipA, tA); const qs = []; c.root.traverse(o => { if (o.isBone) qs.push([o, o.quaternion.clone(), o.position.clone()]); });
  SR.clipAt(c, clipB, tB); for (const [o, q, p] of qs) { o.quaternion.copy(q.slerp(o.quaternion, k)); o.position.copy(p.lerp(o.position, k)); } c.root.updateMatrixWorld(true); }
const LEFT = c => dirW(c, 1, 0, 0);
// close-ups: pull the idle clip's neck/head sway most of the way back to the rest pose so the face stays toward its target
const REST = {}; function steady(c, k = 0.85) { if (!REST[c.root.uuid]) { const keep = {}; for (const n of ['Neck', 'Head']) keep[n] = c.bone(n).quaternion.clone(); SR.reset(c); REST[c.root.uuid] = Object.fromEntries(['Neck', 'Head'].map(n => [n, c.bone(n).quaternion.clone()])); for (const n in keep) c.bone(n).quaternion.copy(keep[n]); }
  for (const n of ['Neck', 'Head']) c.bone(n).quaternion.slerp(REST[c.root.uuid][n], k); c.root.updateMatrixWorld(true); }
// turn the head (yaw clamped ±0.9, pitch ±0.5) so the face points at P — eye-line control
function gaze(c, P, k = 1) { const h = headC(c), d = P.clone().sub(h); const by = c.root.rotation.y; let dy = Math.atan2(d.x, d.z) - by; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); const hb = c.bone('Head'); SR.rotWorld(hb, UP, clamp(dy, -0.9, 0.9) * k); SR.rotWorld(hb, LEFT(c), -clamp(pitch, -0.5, 0.5) * k); }
// walking: root moves along A→B at the clip's own ground speed (feet planted), facing the direction of travel
let WSPD = 1;
function walkAt(c, t, A, B, t0, ry = null) { const d = B.clone().sub(A), len = d.length(), s = clamp((t - t0) * WSPD, 0, len), P = A.clone().addScaledVector(d.normalize(), s);
  place(c, P.x, P.z, ry ?? Math.atan2(d.x, d.z)); if (s < len - 1e-3 && t >= t0) { SR.clipAt(c, 'walk', (t - t0) + c.phase); return false; }
  const td = t0 + len / WSPD, k = (t - td) / 0.4; if (k < 1) { blendPose(c, 'walk', len / WSPD + c.phase, 'idle', t + c.phase * 3, ease(k)); idleArms(c, ease(k)); } else idle(c, t); return true; }
// walk-clip time at which the feet pass each other (stopping there looks natural)
let FEET_T = 0;
const walkDone = (A, B, t0) => t0 + A.distanceTo(B) / WSPD;
// lying on the back, face up: head centre near (hx, ·, hz), body pointing away from headYaw; y = top of the surface under the back
function lie(c, hx, y, hz, headYaw) { place(c, 0, 0, 0); SR.reset(c); c.root.rotation.set(-Math.PI / 2, headYaw + Math.PI, 0); c.root.position.set(hx - Math.sin(headYaw) * 1.45, y + 0.2, hz - Math.cos(headYaw) * 1.45); c.root.updateMatrixWorld(true);
  arm(c, 'Left', Lw(c, 0.3, 0.95, -0.05), dirW(c, 1, 0, -0.5)); arm(c, 'Right', Lw(c, -0.3, 0.95, -0.05), dirW(c, -1, 0, -0.5));
  for (const sd of [1, -1]) leg(c, sd > 0 ? 'Left' : 'Right', Lw(c, sd * 0.12, 0.06, -0.18), dirW(c, 0, 0.3, 1)); }   // heels down on the surface, knees a little up
// ---------- set building ----------
const tm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.8, metalness: o.m ?? 0, map: o.map || null });
function ob(w, h, d, c, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || tm(c, o)); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; scene.add(m); return m; }
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const plankT = (cols) => ctex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(60,40,20,0.3)'; g.fillRect(0, i * 32, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 32); } }, [4, 4]);
const tileT = (a, b) => ctex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [6, 6]);
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const GL = new GLTFLoader(), CACHE = {};
const load = async (src) => (CACHE[src] ||= GL.loadAsync(src));
const kScale = {}; const kitScale = async (kit) => { if (kScale[kit]) return kScale[kit]; const g = await load('./assets/props/' + (kit === 'kenney' ? 'kenney/desk.glb' : 'kaykit/table_medium.gltf')); const b = new THREE.Box3().setFromObject(g.scene); return (kScale[kit] = (kit === 'kaykit' ? 0.62 : 0.72) / (b.max.y - b.min.y)); };
const PROPS = {};
// put(kit, name, x, z, ry, {k, y}) — footprint centred on (x, z), sitting on y
async function put(kit, name, x, z, ry = 0, o = {}) { const g = await load(`./assets/props/${kit}/${name}.${kit === 'kenney' ? 'glb' : 'gltf'}`); const k = (await kitScale(kit)) * (o.k || 1);
  const obj = g.scene.clone(true); obj.traverse(m => { if (!m.isMesh) return; const src = m.material; m.material = new THREE.MeshStandardMaterial({ color: o.col ? new THREE.Color(o.col) : (src.color ? src.color.clone() : new THREE.Color('#fff')), map: src.map || null, roughness: Math.max(0.45, src.roughness ?? 0.7), metalness: Math.min(0.2, src.metalness ?? 0) }); m.castShadow = m.receiveShadow = true; });
  obj.scale.setScalar(k); obj.rotation.y = ry; scene.add(obj); obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(obj), c2 = bb.getCenter(V(0, 0, 0));
  obj.position.x += x - c2.x; obj.position.z += z - c2.z; obj.position.y += (o.y ?? 0) - bb.min.y; obj.updateMatrixWorld(true); obj.userData.bb = new THREE.Box3().setFromObject(obj); (PROPS[name] ||= []).push(obj); return obj; }
function room(cx, cz, w, d, h, wall, floorMat, o = {}) {   // floor, ceiling, back (−z) + left/right walls; the +z side stays open for the camera
  ob(w, 0.1, d, '#fff', cx, -0.05, cz, { mat: floorMat, cast: false }); ob(w, 0.1, d, o.ceil || '#f4efe6', cx, h + 0.05, cz, { cast: false });
  const zb = cz - d / 2; const back = o.door ? null : ob(w, h, 0.2, wall, cx, h / 2, zb);
  if (o.door) { const [dx, dw, dh] = o.door; const l = dx - dw / 2 - (cx - w / 2), r = cx + w / 2 - (dx + dw / 2); ob(l, h, 0.2, wall, cx - w / 2 + l / 2, h / 2, zb); ob(r, h, 0.2, wall, dx + dw / 2 + r / 2, h / 2, zb); ob(dw, h - dh, 0.2, wall, dx, dh + (h - dh) / 2, zb);
    for (const s of [-1, 1]) ob(0.08, dh, 0.26, '#efe9dc', dx + s * (dw / 2 + 0.04), dh / 2, zb); ob(dw + 0.16, 0.08, 0.26, '#efe9dc', dx, dh + 0.04, zb); }
  for (const s of [-1, 1]) if (!(o.noSide || []).includes(s)) ob(0.2, h, d, wall, cx + s * w / 2, h / 2, cz);
  ob(w, 0.12, 0.04, o.skirt || '#7a5a3e', cx, 0.06, zb + 0.12, { cast: false }); }
function windowOn(x, y, z, w, h, ry, sky) { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: sky, toneMapped: true })); g.add(gl);
  for (const [bw, bh, bx, by] of [[w + 0.12, 0.08, 0, h / 2], [w + 0.12, 0.08, 0, -h / 2], [0.08, h, -w / 2, 0], [0.08, h, w / 2, 0], [0.05, h, 0, 0], [w, 0.05, 0, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.08), tm('#f3efe6')); m.position.set(bx, by, 0.02); g.add(m); }
  g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; }
function frameOn(x, y, z, w, h, ry, draw) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ctex(256, Math.round(256 * h / w), draw), roughness: 0.6 })); p.position.z = 0.025; g.add(p);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), tm('#5a3c26')); g.add(fr); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; }
const ptl = (x, y, z, c = '#ffe2b8', i = 6, d = 9) => { const p = new THREE.PointLight(c, i, d, 1.6); p.position.set(x, y, z); scene.add(p); return p; };

// ===== OFFICE (origin): doctor's office =====
const OF = { x: 0, z: 0 };
room(0, -0.25, 7, 7.5, 3, '#6f9a90', new THREE.MeshStandardMaterial({ map: plankT(['#b98552', '#a8754a', '#c08e5c', '#a36f43']), roughness: 0.5 }), { door: [2.0, 1.0, 2.15] });
{ ob(3, 3, 0.2, '#c9b89a', 2.0, 1.5, -6.2); ob(3, 0.1, 2.4, '#8d7a62', 2.0, -0.05, -5.0, { cast: false }); for (const s of [-1, 1]) ob(0.2, 3, 2.4, '#c9b89a', 2.0 + s * 1.5, 1.5, -5.0); ptl(2.0, 2.6, -5.0, '#ffe7c4', 4, 5); }   // corridor behind the door
windowOn(-3.39, 1.65, -1.2, 1.6, 1.3, Math.PI / 2, '#bfe0ff');
frameOn(-1.2, 1.85, -3.88, 0.7, 0.5, 0, (g, w, h) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a2a'; g.font = 'bold 26px serif'; g.textAlign = 'center'; g.fillText('DIPLOMA', w / 2, 60); g.fillStyle = '#b8962e'; g.beginPath(); g.arc(w / 2, h - 50, 22, 0, 7); g.fill(); g.fillStyle = '#555'; g.fillRect(40, 90, w - 80, 6); g.fillRect(60, 110, w - 120, 6); });
frameOn(-0.2, 1.85, -3.88, 0.55, 0.75, 0, (g, w, h) => { g.fillStyle = '#f3efe6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c0392b'; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, h * 0.45, 70, 95, 0, 0, 7); g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(w / 2 - 8, h * 0.45 - 50, 16, 100); g.fillRect(w / 2 - 50, h * 0.45 - 8, 100, 16); g.fillStyle = '#333'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('HEALTH', w / 2, h - 30); });
const OFFICE_READY = (async () => {
  await put('kenney', 'desk', -0.9, -2.3, 0); await put('kenney', 'computerScreen', -0.9, -2.45, Math.PI, { y: PROPS.desk[0].userData.bb.max.y });
  await put('kenney', 'chairDesk', -0.9, -3.1, 0); await put('kenney', 'bookcaseClosedWide', -3.0, -3.3, Math.PI / 2, { k: 1.25 }); await put('kenney', 'pottedPlant', -3.0, 1.2, 0, { k: 1.5 });
  await put('kaykit', 'bed_single_A', 2.9, -1.2, -Math.PI / 2, { col: '#e9eef2' }); await put('kenney', 'coatRackStanding', 3.0, 0.9, 0); await put('kenney', 'lampSquareFloor', -3.0, -0.2, 0); })();
ptl(0, 2.7, -1.0, '#ffe2b8', 5, 8); ptl(-1.5, 2.7, 1.5, '#ffe2b8', 4, 8);

// ===== KITCHEN (x = 20) =====
room(20, -0.5, 6, 5, 3, '#d9c58f', new THREE.MeshStandardMaterial({ map: tileT('#e9e2d2', '#bfb39c'), roughness: 0.5 }), {});
windowOn(19.0, 1.7, -2.89, 1.4, 1.1, 0, '#cfe6f7');
const PLATE = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.03, 32), tm('#ffffff', { r: 0.3 })); p.castShadow = true; PLATE.add(p);
  for (const [x, z, r, c] of [[0.04, 0.02, 0.06, '#e8b04a'], [-0.05, -0.03, 0.05, '#5aa64a'], [-0.02, 0.06, 0.045, '#c0532c']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), tm(c, { r: 0.6 })); f.scale.y = 0.55; f.position.set(x, 0.025, z); f.castShadow = true; PLATE.add(f); } scene.add(PLATE); }
const KITCHEN_READY = (async () => { await put('kenney', 'table', 20, -0.6, 0, { k: 1.1 }); await put('kenney', 'kitchenFridge', 22.3, -2.45, 0, { k: 1.15 }); await put('kenney', 'kitchenCabinet', 21.35, -2.55, 0, { k: 1.15 }); await put('kenney', 'kitchenStove', 17.9, -2.55, 0, { k: 1.15 });
  await put('kenney', 'kitchenCabinetUpper', 21.35, -2.75, 0, { k: 1.15, y: 1.6 }); await put('kenney', 'pottedPlant', 17.6, 0.9, 0, { k: 1.3 }); })();
ptl(20, 2.7, -0.4, '#ffe2b8', 6, 8);
const WALLCLOCK = frameOn(20.9, 2.25, -2.88, 0.42, 0.42, 0, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 10; g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 50); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 60, h / 2 + 20); g.stroke(); });

// ===== BEDROOM (x = 30), night =====
room(30, -0.5, 5, 5, 2.8, '#3e4a6e', new THREE.MeshStandardMaterial({ map: plankT(['#7a5a40', '#6e5038', '#836146', '#6a4c36']), roughness: 0.55 }), { ceil: '#2a3048' });
windowOn(31.2, 1.6, -2.89, 1.1, 1.0, 0, '#3a5a9a');
const CLOCKC = document.createElement('canvas'); CLOCKC.width = 256; CLOCKC.height = 128; const CLOCKT = new THREE.CanvasTexture(CLOCKC); CLOCKT.colorSpace = THREE.SRGBColorSpace;
function drawClock(s) { const g = CLOCKC.getContext('2d'); g.fillStyle = '#120a08'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff3b2a'; g.font = 'bold 92px InterB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 68); CLOCKT.needsUpdate = true; }
const CLOCK = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.1), tm('#1c1c20')); b.castShadow = true; CLOCK.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.1), new THREE.MeshBasicMaterial({ map: CLOCKT, toneMapped: false })); f.position.z = 0.051; CLOCK.add(f); scene.add(CLOCK); }
let BED = null; const BEDROOM_READY = (async () => { BED = await put('kaykit', 'bed_single_A', 30, -1.4, 0, { k: 1.25, col: '#c7d1e6' }); await put('kenney', 'sideTable', 31.1, -2.4, 0, { k: 1.0 }); await put('kaykit', 'rug_oval_A', 30.2, 0.4, 0, { k: 1.6 });
  CLOCK.position.set(31.1, PROPS.sideTable[0].userData.bb.max.y + 0.065, -2.35); CLOCK.rotation.y = -0.5; })();
const MOON = ptl(31.2, 1.8, -2.2, '#7d9bff', 3, 6); const LAMP = ptl(31.1, 0.9, -2.0, '#ff6a3a', 0.8, 2.2);
const BLANKET = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 1.25, 4, 2, 4), tm('#3f5f96', { r: 0.9 })); BLANKET.castShadow = true; scene.add(BLANKET);

// ===== CEMETERY (x = 100) =====
const CX = 100;   // far from the interiors so the grass never shows through their floors
{ const gT = ctex(256, 256, (g) => { g.fillStyle = '#56653c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(40,58,28,0.5)' : 'rgba(120,138,80,0.45)'; g.fillRect(rnd() * 256, rnd() * 256, 2, 3 + rnd() * 3); } }, [40, 40]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: gT, roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(CX, 0, 0); gr.receiveShadow = true; scene.add(gr);
  const pT = ctex(128, 128, (g) => { g.fillStyle = '#9c917c'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(80,72,60,0.5)' : 'rgba(200,190,170,0.5)'; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } }, [1, 30]);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 60), new THREE.MeshStandardMaterial({ map: pT, roughness: 0.95 })); path.rotation.x = -Math.PI / 2; path.position.set(CX, 0.005, -10); path.receiveShadow = true; scene.add(path); }
const stoneT = ctex(128, 128, (g) => { g.fillStyle = '#9a9b97'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(60,62,60,0.25)' : 'rgba(220,220,215,0.25)'; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); } }, [2, 2]);
const stoneM = (c) => new THREE.MeshStandardMaterial({ color: c, map: stoneT, roughness: 0.92 });
function tomb(x, z, ry, kind, s = 1, col = '#b8b8b2') { const g = new THREE.Group(); const m = stoneM(col);
  if (kind === 0) { const sh = new THREE.Shape(); const w = 0.32 * s, h = 0.55 * s; sh.moveTo(-w, 0); sh.lineTo(-w, h); sh.absarc(0, h, w, Math.PI, 0, true); sh.lineTo(w, 0); sh.lineTo(-w, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12 * s, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 20 }); geo.translate(0, 0, -0.06 * s); const st = new THREE.Mesh(geo, m); g.add(st);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * s, 0.22 * s), new THREE.MeshStandardMaterial({ map: RIP, transparent: true, roughness: 0.9 })); pl.position.set(0, 0.55 * s, 0.072 * s); g.add(pl); }
  else if (kind === 1) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.12 * s, 0.95 * s, 0.12 * s), m); a.position.y = 0.475 * s; const b = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 0.12 * s, 0.12 * s), m); b.position.y = 0.68 * s; g.add(a, b); }
  else { const a = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.42 * s, 0.2 * s), m); a.position.y = 0.21 * s; g.add(a); }
  const bs = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 0.08, 0.36 * s), stoneM('#8c8d88')); bs.position.y = 0.04; g.add(bs);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
const RIP = ctex(128, 80, (g) => { g.clearRect(0, 0, 128, 80); g.fillStyle = 'rgba(50,50,48,0.85)'; g.font = 'bold 38px serif'; g.textAlign = 'center'; g.fillText('R.I.P', 64, 40); g.fillRect(24, 56, 80, 4); });
const GRAVES = []; for (let gz = -16; gz <= 3; gz += 2.4) for (let gx = -9; gx <= 9; gx += 1.7) { if (Math.abs(gx) < 1.3) continue; const k = rnd(); const x = CX + gx + (rnd() - 0.5) * 0.4, z = gz + (rnd() - 0.5) * 0.5;
  GRAVES.push(tomb(x, z, (rnd() - 0.5) * 0.25, k < 0.55 ? 0 : k < 0.8 ? 1 : 2, 0.9 + rnd() * 0.35, ['#b8b8b2', '#a9aaa3', '#c4c2b8', '#9d9e99'][Math.floor(rnd() * 4)])); }
const MYGRAVE = V(CX + 2.25, 0, -2.4);   // the grave "you" visits (kept clear of the grid above)
function tree(x, z, h, sd) { const m = tm('#3a2d26', { r: 0.95 }); const g = new THREE.Group(); let s = sd;
  const r2 = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const br = (p, dir, len, rad, d) => { const e = p.clone().addScaledVector(dir, len); const c = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.7, rad, len, 7), m); c.position.copy(p).addScaledVector(dir, len / 2); c.quaternion.setFromUnitVectors(UP, dir); c.castShadow = true; g.add(c);
    if (d > 0) for (let i = 0; i < 2 + (d > 1 ? 1 : 0); i++) { const nd = dir.clone().add(V(r2() - 0.5, r2() * 0.4, r2() - 0.5).multiplyScalar(1.4)).normalize(); br(e, nd, len * 0.7, rad * 0.62, d - 1); } };
  br(V(0, 0, 0), V(0, 1, 0), h * 0.45, 0.2, 3); g.position.set(x, 0, z); scene.add(g); return g; }
tree(CX - 4.2, -6.5, 4.6, 11); tree(CX + 5.5, -11, 5.2, 23); tree(CX + 3.8, 2.6, 4.0, 37); tree(CX - 6.5, 1.5, 4.4, 51); tree(CX - 2.6, -15, 5.0, 77);
{ const iron = tm('#1d1c1e', { r: 0.6, m: 0.4 }); for (let x = -14; x <= 14; x += 0.22) { if (Math.abs(x) < 1.0) continue; const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.3, 0.03), iron); b.position.set(CX + x, 0.65, 6.2); b.castShadow = true; scene.add(b); }
  for (const y of [0.15, 1.15]) { const r = new THREE.Mesh(new THREE.BoxGeometry(28, 0.05, 0.05), iron); r.position.set(CX, y, 6.2); scene.add(r); }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 0.45), stoneM('#8f8d86')); p.position.set(CX + s * 1.15, 1.05, 6.2); p.castShadow = true; scene.add(p); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), stoneM('#8f8d86')); cap.position.set(CX + s * 1.15, 2.25, 6.2); scene.add(cap); }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.03, 8, 32, Math.PI), iron); arch.position.set(CX, 1.9, 6.2); scene.add(arch); }
const SKY = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: ctex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7f8fa3'); gr.addColorStop(0.5, '#c4ccd3'); gr.addColorStop(1, '#d9dcd8'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }) }));
SKY.position.set(CX, 0, 0); scene.add(SKY);
const SKYD = new THREE.Mesh(new THREE.SphereGeometry(149, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: ctex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2c2a4a'); gr.addColorStop(0.45, '#8a5a6e'); gr.addColorStop(0.62, '#f0a060'); gr.addColorStop(1, '#ffd29a'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }) }));
SKYD.position.set(CX, 0, 0); scene.add(SKYD);
// distant hedge line so the horizon is not empty
for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.5 + rnd() * 1.5, 12, 8), tm('#3f4f30', { r: 1 })); b.position.set(CX - 40 + i * 2.1, 0.4, -24 - rnd() * 3); b.scale.y = 0.7; scene.add(b); }

// ===== SCAN ROOM (x = −20) =====
const SX = -20;
room(SX, -0.5, 8, 7, 3, '#cfdbe3', new THREE.MeshStandardMaterial({ map: tileT('#e8edf0', '#c2ccd2'), roughness: 0.4 }), { ceil: '#f2f5f7', skirt: '#9fb0bb' });
const MRI = new THREE.Group(); { const sh = new THREE.Shape(); const R = 1.1; sh.moveTo(-R, -R); sh.lineTo(R, -R); sh.lineTo(R, R * 0.55); sh.absarc(0, R * 0.55, R, 0, Math.PI, false); sh.lineTo(-R, -R);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.5, 0, Math.PI * 2, true); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 48 }); geo.translate(0, 0, -0.75);
  const hs = new THREE.Mesh(geo, tm('#f4f6f8', { r: 0.35 })); hs.castShadow = hs.receiveShadow = true; MRI.add(hs);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 10, 48), tm('#4aa3d8', { r: 0.4 })); ring.position.z = 0.82; MRI.add(ring);
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#d8dee4', side: THREE.BackSide, roughness: 0.5 })); bore.rotation.x = Math.PI / 2; MRI.add(bore);
  MRI.position.set(SX - 1.6, 1.1, -2.2); scene.add(MRI); }
const MRIBED = new THREE.Group(); { const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 2.3), tm('#e9eef2', { r: 0.4 })); top.castShadow = top.receiveShadow = true; MRIBED.add(top);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 2.2), tm('#3f6f9a', { r: 0.8 })); pad.position.y = 0.06; MRIBED.add(pad);
  const cu = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.3), tm('#2f5f8c', { r: 0.85 })); cu.position.set(0, 0.13, -0.86); cu.castShadow = true; MRIBED.add(cu); scene.add(MRIBED); }   // head cushion
const MRIBASE = ob(0.5, 0.7, 1.6, '#dfe5ea', SX - 1.6, 0.35, 0.3, { r: 0.4 });
const BEDTOP = 0.78;   // top of the pad the patient lies on
// control desk + big monitor on the right side of the room (faces −x)
ob(0.6, 0.76, 1.8, '#d4dbe0', SX + 3.55, 0.38, 1.7, { r: 0.5 });   // control desk along the right wall, beside the viewer
const SCAN = document.createElement('canvas'); SCAN.width = 640; SCAN.height = 860; const SCANT = new THREE.CanvasTexture(SCAN); SCANT.colorSpace = THREE.SRGBColorSpace; SCANT.anisotropy = 8;
const MON = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.32, 0.06), tm('#1d2228', { r: 0.4 })); b.castShadow = true; MON.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.93, 1.25), new THREE.MeshBasicMaterial({ map: SCANT, toneMapped: false })); s.position.z = 0.032; MON.add(s);
  MON.position.set(SX + 3.86, 1.6, 0.0); MON.rotation.y = -Math.PI / 2; scene.add(MON); }   // portrait viewer on the right wall (fits the 9:16 frame)
ob(0.02, 1.0, 1.4, '#1f2b36', SX + 3.89, 1.7, -2.4, { mat: new THREE.MeshBasicMaterial({ color: '#2d4a66' }) });   // window to the control room
ptl(SX, 2.75, -1.0, '#eef4ff', 7, 9); ptl(SX + 1.5, 2.75, 1.5, '#eef4ff', 5, 8);
const SCAN_READY = (async () => { await put('kenney', 'pottedPlant', SX + 3.4, -3.3, 0, { k: 1.4 }); await put('kenney', 'trashcan', SX - 3.5, 1.5, 0); })();

// brain scans on the monitor: axial slices; activity 0 → 1 = hot spots; layout 'compare' | 'you'
function brain(g, cx, cy, r, act, seed, quietTint) { let s = seed; const r2 = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  g.save(); g.fillStyle = '#d9d9d9'; g.beginPath(); g.ellipse(cx, cy, r * 0.82, r, 0, 0, 7); g.fill(); g.fillStyle = '#151515'; g.beginPath(); g.ellipse(cx, cy, r * 0.76, r * 0.94, 0, 0, 7); g.fill();
  g.fillStyle = '#7b7b7b'; g.beginPath(); g.ellipse(cx, cy, r * 0.72, r * 0.9, 0, 0, 7); g.fill(); g.clip();
  g.strokeStyle = '#4a4a4a'; g.lineWidth = r * 0.03; for (let i = 0; i < 26; i++) { const a = r2() * 7, d = r * (0.3 + r2() * 0.55); g.beginPath(); g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.2); g.quadraticCurveTo(cx + Math.cos(a + 0.3) * d * 0.7, cy + Math.sin(a + 0.3) * d, cx + Math.cos(a + 0.5) * d * 0.9, cy + Math.sin(a + 0.6) * d * 1.1); g.stroke(); }
  g.fillStyle = '#3a3a3a'; g.beginPath(); g.ellipse(cx - r * 0.12, cy, r * 0.07, r * 0.25, 0.1, 0, 7); g.ellipse(cx + r * 0.12, cy, r * 0.07, r * 0.25, -0.1, 0, 7); g.fill();
  for (let i = 0; i < 14; i++) { const a = r2() * 7, d = r * r2() * 0.65, x = cx + Math.cos(a) * d * 0.8, y = cy + Math.sin(a) * d, rr = r * (0.12 + r2() * 0.12) * (0.4 + act * 0.6), k = clamp(act * 1.2 - r2() * 0.3);
    if (k <= 0.02) continue; const gr = g.createRadialGradient(x, y, 1, x, y, rr); gr.addColorStop(0, `rgba(255,240,120,${k})`); gr.addColorStop(0.45, `rgba(255,120,30,${k * 0.85})`); gr.addColorStop(1, 'rgba(200,30,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  if (quietTint > 0) { g.fillStyle = `rgba(40,70,190,${0.45 * quietTint})`; g.fillRect(cx - r, cy - r, r * 2, r * 2); }
  g.restore(); }
let scanKey = '';
function drawScan(mode, k = 0) { const key = mode + ':' + k.toFixed(2); if (key === scanKey) return; scanKey = key; const g = SCAN.getContext('2d'); g.fillStyle = '#05080c'; g.fillRect(0, 0, 640, 860);
  g.fillStyle = '#1b2a3a'; g.fillRect(0, 0, 640, 60); g.fillStyle = '#9fc6e8'; g.font = 'bold 30px InterB'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('BRAIN SCAN · ACTIVITY', 320, 31);
  const lab = (s, x, y, c = '#ffffff', sz = 44) => { g.fillStyle = c; g.font = `bold ${sz}px InterB`; g.textAlign = 'center'; g.fillText(s, x, y); };
  if (mode === 'compare') { lab('COMA', 165, 120, '#ffd36b', 40); lab('PATIENT', 165, 162, '#ffd36b', 40); lab('YOU', 475, 150, '#7fd0ff', 52); brain(g, 165, 330, 135, 0.12, 5, 0.8); brain(g, 475, 330, 135, 0.13, 9, 0.8); g.fillStyle = '#fff'; g.font = 'bold 64px InterB'; g.textAlign = 'center'; g.fillText('=', 320, 340);
    g.fillStyle = '#9fc6e8'; g.font = 'bold 30px InterB'; g.fillText('SAME PATTERN', 320, 520); }
  else if (mode === 'normal') { brain(g, 320, 360, 220, 1, 9, 0); lab('SCANNING…', 320, 640, '#8ef08a'); }
  else { const act = lerp(0.85, 0.04, k); g.fillStyle = '#223'; g.fillRect(80, 92, 480, 40); const bw = 480 * act; g.fillStyle = act > 0.4 ? '#56d36a' : act > 0.18 ? '#f2c23a' : '#e8443a'; g.fillRect(80, 92, bw, 40); g.fillStyle = '#cfe3f5'; g.font = 'bold 26px InterB'; g.textAlign = 'center'; g.fillText('ACTIVITY', 320, 158);
    lab('YOU', 320, 212, '#7fd0ff', 48); brain(g, 320, 420, 190, act, 9, k);
    if (mode === 'abnormal') { g.save(); g.translate(320, 420); g.rotate(-0.15); g.strokeStyle = '#ff3b30'; g.lineWidth = 10; g.strokeRect(-280, -58, 560, 116); g.fillStyle = '#ff3b30'; g.font = 'bold 82px InterB'; g.fillText('ABNORMAL', 0, 6); g.restore(); } }
  SCANT.needsUpdate = true; }

await Promise.all([OFFICE_READY, KITCHEN_READY, BEDROOM_READY, SCAN_READY]);
// tie on the desk etc. done; desk mesh positions for marks
const topAt = (obj, x, z) => { const rc = new THREE.Raycaster(V(x, 5, z), V(0, -1, 0)); const h = rc.intersectObject(obj, true)[0]; return h ? h.point.y : 0; };
const TABLE_TOP = topAt(PROPS.table[0], 20.0, -0.6);
const BED_TOP = topAt(BED, 30.0, -1.3), BED_PILLOW = topAt(BED, 30.0, -2.25), BED_HEAD = V(30.0, 0, -2.1);
console.log('tops table', TABLE_TOP.toFixed(3), 'bed', BED_TOP.toFixed(3), 'pillow', BED_PILLOW.toFixed(3), 'bed z', BED.userData.bb.min.z.toFixed(2), BED.userData.bb.max.z.toFixed(2));
const STEAM = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false })); scene.add(m); return m; });
function steam(t, P) { STEAM.forEach((m, i) => { const a = ((t * 0.5 + i / 4) % 1); m.visible = true; m.position.copy(P).add(V(Math.sin(i * 2 + t * 2) * 0.03, 0.06 + a * 0.35, Math.cos(i) * 0.02)); m.scale.setScalar(0.6 + a * 1.4); m.material.opacity = 0.22 * (1 - a); }); }
const DESKBB = PROPS.desk[0].userData.bb, TABLEBB = PROPS.table[0].userData.bb, BEDBB = BED.userData.bb;
console.log('desk', JSON.stringify(DESKBB), 'table', JSON.stringify(TABLEBB), 'bed', JSON.stringify(BEDBB));

// walk speed of the Xbot clip (feet planted): stance-foot travel per half cycle
{ const c = hero; place(c, 0, 0, 0); let mn = 1e9, mx = -1e9; const d = SR.CLIPS.walk.duration; for (let i = 0; i < 60; i++) { SR.clipAt(c, 'walk', d * i / 60); const p = c.root.worldToLocal(SR.wp(c.bone('LeftFoot'))); mn = Math.min(mn, p.z); mx = Math.max(mx, p.z); }
  WSPD = 2 * (mx - mn) * c.root.scale.x / d; let best = 1e9; for (let i = 0; i < 60; i++) { SR.clipAt(c, 'walk', d * i / 60); const a = SR.wp(c.bone('LeftFoot')), b = SR.wp(c.bone('RightFoot')); const g = Math.abs(a.z - b.z); if (g < best) { best = g; FEET_T = d * i / 60; } }
  console.log('walk clip', d.toFixed(2), 's, speed', WSPD.toFixed(2), 'm/s, feet together at', FEET_T.toFixed(2)); }
// start point pushed back along B→A so the walk ends with the feet together
function feetStart(A, B, phase) { const d = SR.CLIPS.walk.duration, len = A.distanceTo(B), cur = ((len / WSPD + phase) % d + d) % d; let extra = ((FEET_T - cur) % (d / 2) + d / 2) % (d / 2); return B.clone().add(A.clone().sub(B).setLength(len + extra * WSPD)); }

{ const c = hero; place(c, 0, 0, 0); SR.reset(c); c.root.updateMatrixWorld(true); const f = n => c.root.worldToLocal(SR.wp(c.bone(n))).toArray().map(v => (v * 0.8).toFixed(2)).join(',');
  console.log('dims head', f('Head'), 'headC', headC(c).toArray().map(v => v.toFixed(2)).join(','), 'shoulderL', f('LeftArm'), 'elbow', f('LeftForeArm'), 'hand', f('LeftHand'), 'hips', f('Hips'), 'spine2', f('Spine2'), 'neck', f('Neck')); }
// ---------- clipboard checklist (held by the doctor; ticks on "breathing" / "talking") ----------
const CLIPC = document.createElement('canvas'); CLIPC.width = 256; CLIPC.height = 340; const CLIPT = new THREE.CanvasTexture(CLIPC); CLIPT.colorSpace = THREE.SRGBColorSpace; CLIPT.anisotropy = 8;
const ROWS = [['BREATHING', 130], ['TALKING', 200], ['BRAIN DEAD?', 270]];
let clipKey = '';
function drawClip(k1, k2) { const key = k1.toFixed(2) + k2.toFixed(2); if (key === clipKey) return; clipKey = key; const g = CLIPC.getContext('2d'); g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 256, 340);
  g.fillStyle = '#1f2a44'; g.font = 'bold 30px InterB'; g.textAlign = 'center'; g.fillText('CHECKLIST', 128, 66); g.fillRect(30, 80, 196, 4);
  ROWS.forEach(([s2, y], i) => { g.strokeStyle = '#333'; g.lineWidth = 4; g.strokeRect(24, y - 22, 34, 34); g.fillStyle = '#222'; g.font = 'bold 24px InterB'; g.textAlign = 'left'; g.fillText(s2, 70, y + 4);
    const k = i === 0 ? k1 : i === 1 ? k2 : 0; if (k > 0) { g.strokeStyle = '#1f9e3a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(28, y - 6); const a = Math.min(1, k * 2); g.lineTo(28 + 12 * a, y - 6 + 14 * a); if (k > 0.5) { const b2 = (k - 0.5) * 2; g.lineTo(40 + 26 * b2, y + 8 - 40 * b2); } g.stroke(); } });
  CLIPT.needsUpdate = true; }
const CLIP = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.33, 0.012), tm('#8a5a32', { r: 0.6 })); b.castShadow = true; CLIP.add(b); const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.29), new THREE.MeshStandardMaterial({ map: CLIPT, roughness: 0.8 })); pp.position.z = 0.007; CLIP.add(pp);
  const cl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.02), tm('#c9ced6', { r: 0.3, m: 0.8 })); cl.position.set(0, 0.155, 0.01); CLIP.add(cl); scene.add(CLIP); }
const PEN = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.14, 8), tm('#1f4fbf', { r: 0.4 })); PEN.castShadow = true; scene.add(PEN);
const paperPt = (px, py) => CLIP.localToWorld(V((px / 256 - 0.5) * 0.22, (0.5 - py / 340) * 0.29, 0.01));
// doctor holds the board in front of the belly, tilted up toward his eyes; pen hand ticks box `row` (or hovers)
function clipboard(c, t, k1, k2) { drawClip(k1, k2); CLIP.visible = true; PEN.visible = true;
  CLIP.position.copy(Lw(c, 0.04, 1.12, 0.46)); CLIP.quaternion.copy(c.root.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.78, Math.PI, 0, 'YXZ'))); CLIP.updateMatrixWorld(true);
  arm(c, 'Left', paperPt(30, 330).addScaledVector(dirW(c, 0, 0, 1), -0.02), dirW(c, 1, -0.6, -0.2));   // dirW is a unit vector: scale offsets explicitly
  const row = t < 5.0 ? 0 : 1, kk = row === 0 ? k1 : k2, y = ROWS[row][1], tip = kk > 0 && kk < 1 ? paperPt(28 + 38 * kk, y - 6 + 10 * Math.sin(kk * 3)) : paperPt(60, y - 30).add(V(0, 0.03, 0));
  const ax = dirW(c, -0.35, 0.8, -0.45); PEN.position.copy(tip).addScaledVector(ax, 0.07); PEN.quaternion.setFromUnitVectors(UP, ax); arm(c, 'Right', tip.clone().addScaledVector(ax, 0.1), dirW(c, -1, -0.5, -0.3)); }
// ---------- looks ----------
const LOOKS = {
  office: { exp: 0.44, hemi: [0.34, '#9fb4e0', '#b89a78'], sun: [2.6, '#ffd29a'], dir: [-0.8, 0.45, 0.3], sat: 1.2, con: 1.2, warm: 0.07, vig: 0.55, env: 0.55, bg: '#f3e9d6' },
  kitchen: { exp: 0.46, hemi: [0.36, '#a9bde6', '#b89a78'], sun: [2.4, '#ffd29a'], dir: [-0.2, 0.55, -0.8], sat: 1.2, con: 1.2, warm: 0.08, vig: 0.55, env: 0.55, bg: '#f3e9d6' },
  night: { exp: 0.5, hemi: [0.18, '#6d84c8', '#2a2438'], sun: [1.1, '#8fa8ff'], dir: [0.35, 0.6, -0.7], sat: 1.15, con: 1.15, warm: 0.0, vig: 0.5, env: 0.18, bg: '#0d1020' },
  cem: { exp: 0.5, hemi: [0.75, '#c9d4e0', '#55603f'], sun: [1.6, '#ffe8cc'], dir: [-0.5, 0.75, 0.35], sat: 1.1, con: 1.18, warm: 0.04, vig: 0.55, env: 0.35, fog: ['#b9c1c8', 18, 80], sky: 0 },
  dusk: { exp: 0.5, hemi: [0.5, '#7a76b0', '#4a3f3a'], sun: [2.4, '#ff9d5c'], dir: [0.15, 0.2, -1.0], sat: 1.15, con: 1.2, warm: 0.12, vig: 0.5, env: 0.25, fog: ['#9a7f8e', 16, 75], sky: 1 },
  scan: { exp: 0.42, hemi: [0.42, '#dfe8f5', '#9aa8b4'], sun: [1.6, '#eef4ff'], dir: [0.5, 0.8, 0.5], sat: 1.12, con: 1.18, warm: 0.0, vig: 0.55, env: 0.6, bg: '#e9eef2' },
};
function setLook(n) { const l = LOOKS[n]; renderer.toneMappingExposure = l.exp; hemi.intensity = l.hemi[0]; hemi.color.set(l.hemi[1]); hemi.groundColor.set(l.hemi[2]); sun.intensity = l.sun[0]; sun.color.set(l.sun[1]); SUNDIR.set(...l.dir).normalize();
  U.uSat.value = l.sat; U.uCon.value = l.con; U.uWarm.value = l.warm; U.uTeal.value = 0; U.uVig.value = l.vig; U.uMul.value.set(1, 1, 1); scene.environmentIntensity = l.env;
  if (l.fog) { scene.fog.color.set(l.fog[0]); scene.fog.near = l.fog[1]; scene.fog.far = l.fog[2]; } else { scene.fog.near = 400; scene.fog.far = 4000; }
  SKY.visible = l.sky === 0; SKYD.visible = l.sky === 1; scene.background = new THREE.Color(l.bg || '#000'); }

// ---------- camera ----------
let focus = V(0, 1, 0), shadowR = 9, dofOn = null;
function look(p, tg, fov = 45, roll = 0, up = UP) { camera.position.copy(p); camera.up.copy(up); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.aspect = WW / HH; camera.updateProjectionMatrix(); focus = tg.clone(); }
const dof = (dist, a = 0.01) => { dofOn = [dist, a]; };
const orbit = (T, az, dist, dy) => V(T.x + Math.sin(az) * dist, T.y + dy, T.z + Math.cos(az) * dist);   // camera on a circle around T (az = world yaw)
const sway = (t, a = 1) => V(Math.sin(t * 0.9) * 0.015 * a, Math.sin(t * 1.1 + 2) * 0.01 * a, 0);   // handheld drift

// ---------- shots ----------
const SHOTS = []; const shot = (t0, name, fn) => SHOTS.push({ t0, name, fn });
const DOC_P = V(-0.25, 0, -0.95), HERO_P = V(0.6, 0, -0.67);   // office marks 0.9 m apart, facing each other (closer and the big heads intersect)
const DOOR_A = V(2.0, 0, -5.0);
const HERO_YAW = yawTo(HERO_P.x, HERO_P.z, DOC_P.x, DOC_P.z), DOC_YAW = yawTo(DOC_P.x, DOC_P.z, HERO_P.x, HERO_P.z);
const DOOR_S = feetStart(DOOR_A, HERO_P, hero.phase), heroWalkT0 = 1.75 - DOOR_S.distanceTo(HERO_P) / WSPD;   // arrive on the mark at 1.8 s, turned to the doctor by 2.1 s
const officeDoc = (t, mood = 'calm', watch = true) => { place(doc, DOC_P.x, DOC_P.z, DOC_YAW); idle(doc, t); face(doc, mood); if (watch) gaze(doc, headC(hero)); };
const heroAt = (t, mood = 'calm') => { place(hero, HERO_P.x, HERO_P.z, HERO_YAW); idle(hero, t); face(hero, mood); };
const MID = DOC_P.clone().lerp(HERO_P, 0.5);
const DF = V(Math.sin(DOC_YAW), 0, Math.cos(DOC_YAW)), DS = V(-DF.z, 0, DF.x).multiplyScalar(DF.x >= 0 ? 1 : -1);   // doctor's forward + the side of the line the camera stays on (+z)
const DOC_EYE = V(DOC_P.x, 1.45, DOC_P.z);
// 1 — "You walk into a doctor's office." crane down; you walk in through the door and stop on your mark facing the doctor
shot(0, 'office-establish', (t) => { setLook('office'); const done = walkAt(hero, t, DOOR_S, HERO_P, heroWalkT0);
  if (done) { const k = eio(clamp((t - 1.75) / 0.4)); hero.root.rotation.y = lerp(Math.atan2(HERO_P.x - DOOR_A.x, HERO_P.z - DOOR_A.z), HERO_YAW, k); hero.root.updateMatrixWorld(true); gaze(hero, headC(doc), k); } face(hero, 'calm');
  officeDoc(t, 'calm'); const u = eio(t / 2.25); look(V(lerp(0.5, 0.35, u), lerp(2.6, 1.7, u), lerp(3.9, 2.3, u)), V(lerp(0.7, 0.2, u), lerp(0.7, 0.95, u), lerp(-2.6, -0.9, u)), lerp(56, 50, u)); shadowR = 7; });
// 2 — "I'm here to prove I'm dead." low-angle push on you, talking to the doctor
shot(2.22, 'hero-claim', (t) => { setLook('office'); heroAt(t, speaking(1, t) && flap(t) ? 'talk' : 'serious'); steady(hero); gaze(hero, headC(doc).addScaledVector(DS, 0.25), 0.6); officeDoc(t, t > wt(1, 'dead') + 0.1 ? 'wide' : 'calm');
  const u = eio((t - 2.22) / 2.0), h = headC(hero); look(DOC_EYE.clone().addScaledVector(DF, -0.05).addScaledVector(DS, 1.05).add(V(0, -0.32, 0)).add(sway(t)), h.clone().add(V(0, -0.1, 0)), lerp(45, 40, u)); dof(h.distanceTo(camera.position), 0.012); shadowR = 5; });
// 3 — "You're breathing. You're talking." side two-shot: the doctor ticks his clipboard; ✓ cards
shot(4.15, 'clipboard', (t) => { setLook('office'); heroAt(t, t > wt(3, 'talk') && t < E(3) && flap(t) ? 'talk' : 'calm'); gaze(hero, headC(doc), 0.7);
  officeDoc(t, 'serious', false); const k1 = clamp((t - (wt(2, 'breath') + 0.12)) / 0.3), k2 = clamp((t - (wt(3, 'talk') + 0.12)) / 0.3); clipboard(doc, t, k1, k2);
  gaze(doc, (t > wt(2, 'breath') + 0.1 && t < wt(2, 'breath') + 0.5) || (t > wt(3, 'talk') + 0.1 && t < wt(3, 'talk') + 0.5) ? CLIP.position : headC(hero), 0.8);
  const u = eio((t - 4.15) / 2.2); look(V(MID.x, 1.3, MID.z).addScaledVector(DS, lerp(2.75, 2.5, u)).add(sway(t)), V(MID.x, 1.12, MID.z), 50); dof(lerp(2.75, 2.5, u), 0.006); shadowR = 5; });
// 4 — "You're certain your brain died." slow push into your face, deadpan
shot(6.35, 'hero-certain', (t) => { setLook('office'); heroAt(t, t > wt(4, 'brain') ? 'serious' : 'calm'); hero.root.rotation.y = HERO_YAW + 0.3; hero.root.updateMatrixWorld(true); steady(hero); officeDoc(t, 'calm');
  gaze(hero, headC(doc).addScaledVector(DS, 0.35), 0.4);   // eye-line cheated a little toward the lens; still screen-left, toward the doctor
  const u = eio((t - 6.35) / 2.25), h = headC(hero); look(orbit(h, HERO_YAW + 0.9, lerp(1.6, 1.48, u), -0.05), h.clone().add(V(0, -0.04, 0)), 36); dof(h.distanceTo(camera.position), 0.012); shadowR = 4; });
// 5 — "So you stop eating." kitchen: a hot plate in front of you; you shake your head
const KT = V(20.0, 0, -1.32);
shot(8.55, 'kitchen-plate', (t) => { setLook('kitchen'); place(hero, KT.x, KT.z, 0); const ts = wt(5, 'stop') - 0.15;
  const ks = ease(clamp((t - ts) / 0.2)) * (1 - ease(clamp((t - ts - 0.95) / 0.25))); if (ks > 0) { blendPose(hero, 'idle', t + hero.phase * 3, 'headShake', clamp(t - ts, 0, 1.2) * 1.3, ks); idleArms(hero, 1 - ks); } else idle(hero, t); face(hero, 'flat'); gaze(hero, PLATE.position, t >= ts && t < ts + 1.1 ? 0.3 : 0.8);
  PLATE.visible = true; PLATE.position.set(20.0, TABLE_TOP + 0.015, -0.72);
  const u = eio((t - 8.55) / 1.6); look(V(lerp(20.4, 20.3, u), lerp(1.4, 1.35, u), lerp(0.75, 0.55, u)), V(20.0, 1.06, -1.05), 44); dof(1.9, 0.01); shadowR = 4; });
// 6 — "Stop sleeping." night, in bed, eyes wide open; red clock 3:47
shot(10.15, 'bed-awake', (t) => { setLook('night'); lie(hero, BED_HEAD.x, BED_TOP, BED_HEAD.z, Math.PI); face(hero, 'wide');
  BLANKET.visible = true; BLANKET.position.set(BED_HEAD.x, BED_TOP + 0.2, BED_HEAD.z + 1.05); drawClock(t < 10.95 ? '3:47' : '3:48'); CLOCK.visible = true;
  const h = headC(hero), w = eio(clamp((t - 10.5) / 0.35)), cp = CLOCK.position.clone(); look(vl(cp.clone().add(V(-0.35, 0.3, 0.45)), h.clone().add(V(0.1, 1.12, 0.4)), w), vl(cp, h.clone().add(V(0.02, 0, 0.14)), w), lerp(36, 46, w), 0, vl(V(0, 1, 0), V(0, 0, -1), w).normalize()); dof(lerp(0.65, 1.0, w), 0.012); shadowR = 4; });
// 7 — "You spend your days in a cemetery," crane down over the graves to you standing at a grave
const GRV = MYGRAVE, STAND = V(GRV.x - 0.15, 0, GRV.z + 0.85);
const standYaw = yawTo(STAND.x, STAND.z, GRV.x, GRV.z);
const graveScene = (t, mood = 'calm') => { place(hero, STAND.x, STAND.z, standYaw); idle(hero, t); face(hero, mood); gaze(hero, GRV.clone().add(V(0, 0.3, 0)), 1.0); };
shot(11.45, 'cemetery-crane', (t) => { setLook('cem'); graveScene(t); const u = eio((t - 11.45) / 2.1);
  look(V(CX + lerp(-1.2, -0.4, u), lerp(6.5, 2.4, u), lerp(7.5, 4.6, u)), V(STAND.x - 0.2, lerp(0.6, 0.9, u), STAND.z - 0.6), 46); shadowR = 12; });
// 8 — "the closest place to death." from behind the headstone: the grave in the foreground, you looking down at it
shot(13.55, 'grave-mcu', (t) => { setLook('cem'); graveScene(t, 'calm'); const u = eio((t - 13.55) / 2.0), h = headC(hero);
  look(orbit(V(STAND.x, 0.85, STAND.z), standYaw + lerp(0.38, 0.25, u), lerp(2.5, 2.3, u), 0.12).add(sway(t)), V(STAND.x, 0.84, STAND.z - 0.35), 46); dof(lerp(2.4, 2.15, u), 0.008); shadowR = 6; });
// 9 — "Police have to walk you home." two officers walk you down the path toward the gate; camera tracks back
const PW0 = V(CX, 0, -3.8), PW1 = V(CX, 0, 4.8);
shot(15.55, 'police-walk', (t) => { setLook('cem'); const t0 = 15.3; walkAt(hero, t, PW0, PW1, t0); face(hero, 'calm');
  cops.forEach((c, i) => { const s = i ? 1 : -1; walkAt(c, t, PW0.clone().add(V(s * 0.6, 0, 0)), PW1.clone().add(V(s * 0.6, 0, 0)), t0); face(c, 'serious');
    const sh = SR.wp(hero.bone(i ? 'LeftArm' : 'RightArm')).add(V(-s * 0.02, -0.12, 0)); arm(c, i ? 'Right' : 'Left', sh, V(s * 0.3, -1, -0.4)); });
  const z = hero.root.position.z, u = eio((t - 15.55) / 2.0); look(V(CX + lerp(0.3, 0.15, u), 1.1, z + lerp(4.3, 3.9, u)), V(CX, 0.92, z), 44); dof(4.0, 0.006); shadowR = 6; });
// 10 — "Doctors scan your brain." you slide head-first into the scanner; the doctor watches
const BEDX = SX - 1.6, PAD_TOP = BEDTOP - 0.02;
const lieOnBed = (slide) => { const zc = lerp(0.3, -1.15, slide); MRIBED.position.set(BEDX, BEDTOP - 0.1, zc); lie(hero, BEDX, PAD_TOP + 0.1, zc - 0.85, Math.PI); };
shot(17.55, 'mri-slide', (t) => { setLook('scan'); const s = eio(clamp((t - 17.75) / 1.5)); lieOnBed(s); face(hero, 'calm');
  place(doc, SX - 0.75, -1.0, yawTo(SX - 0.75, -1.0, BEDX, -1.2)); idle(doc, t); face(doc, 'serious'); gaze(doc, headC(hero)); drawScan('normal');
  const u = eio((t - 17.55) / 1.8); look(V(SX + lerp(1.3, 1.1, u), lerp(1.95, 1.8, u), lerp(2.9, 2.5, u)), V(BEDX + 0.4, 0.95, -0.9), 46); dof(3.6, 0.006); shadowR = 6; });
// 11 — "It looks like a patient in a coma." over the doctor's shoulder onto the monitor: coma vs you
const MONP = MON.position.clone(), DOC2 = V(SX + 2.95, 0, 0.55);
const docAtMonitor = (t, mood) => { place(doc, DOC2.x, DOC2.z, yawTo(DOC2.x, DOC2.z, MONP.x, MONP.z)); idle(doc, t); face(doc, mood); gaze(doc, MONP); };
shot(19.25, 'monitor-compare', (t) => { setLook('scan'); docAtMonitor(t, 'serious'); lieOnBed(1); drawScan('compare');
  const u = eio((t - 19.25) / 2.1); look(V(SX + lerp(1.0, 1.25, u), 1.62, lerp(-0.12, -0.05, u)), MONP.clone().add(V(0, -0.3, 0)), 40); dof(MONP.distanceTo(camera.position), 0.008); shadowR = 5; });
// 12 — "One scientist says he's never seen anyone" the scientist beside the viewer, pointing at it, stunned
const SCI_P = V(SX + 3.1, 0, -1.05);
shot(21.35, 'scientist', (t) => { setLook('scan'); place(sci, SCI_P.x, SCI_P.z, yawTo(SCI_P.x, SCI_P.z, SX + 0.4, 0.6)); idle(sci, t); face(sci, speaking(12, t) && flap(t) ? 'talk' : 'wide');
  const pt = eio(clamp((t - 21.6) / 0.35)); if (pt > 0) { const sh = SR.wp(sci.bone('LeftArm')); arm(sci, 'Left', vl(Lw(sci, 0.3, 0.85, 0.22), sh.clone().add(MONP.clone().add(V(0, -0.1, -0.3)).sub(sh).normalize().multiplyScalar(0.44)), pt), dirW(sci, 1, -0.3, -0.3)); }
  gaze(sci, camera.position, 0.7); drawScan('abnormal', 0.85); lieOnBed(1); const u = eio((t - 21.35) / 2.2);
  const T = V(SX + 3.15, 1.25, -0.7); look(V(SX + lerp(0.45, 0.7, u), lerp(1.3, 1.35, u), lerp(0.3, 0.15, u)), T, 46); dof(V(SCI_P.x, 1.4, SCI_P.z).distanceTo(camera.position), 0.008); shadowR = 5; });
// 13 — "walking around with a scan this abnormal." you stroll across the room; the doctor and the scientist turn and stare
const WA = V(SX - 2.2, 0, 2.5), WB = V(SX + 2.6, 0, 2.5);   // still walking at the cut (no stop inside the shot)
shot(23.55, 'walk-past', (t) => { setLook('scan'); walkAt(hero, t, WA, WB, 23.3); face(hero, 'calm'); const hc = headC(hero);
  place(doc, DOC2.x, DOC2.z, yawTo(DOC2.x, DOC2.z, hc.x, hc.z)); idle(doc, t); face(doc, 'wide'); gaze(doc, hc);
  place(sci, SCI_P.x, SCI_P.z, yawTo(SCI_P.x, SCI_P.z, hc.x, hc.z)); idle(sci, t); face(sci, 'wide'); gaze(sci, hc); drawScan('abnormal', 0.85); MRIBED.position.set(BEDX, BEDTOP - 0.1, 0.3);
  const u = eio((t - 23.55) / 3.0); look(V(SX + lerp(-1.3, -1.0, u), 1.35, lerp(6.6, 6.4, u)), V(SX + lerp(1.45, 1.8, u), 0.95, 0.9), 42); shadowR = 8; });
// 14 — "The feeling was real." you, hand on the chest, slow push
const HP14 = V(SX - 0.3, 0, 1.6), Y14 = yawTo(HP14.x, HP14.z, SX + 0.2, 4.0);
shot(26.55, 'hand-chest', (t) => { setLook('scan'); place(hero, HP14.x, HP14.z, Y14); idle(hero, t); steady(hero, 0.6); face(hero, 'calm'); MRIBED.position.set(BEDX, BEDTOP - 0.1, 0.3);
  const k = eio(clamp((t - 26.75) / 0.45)); arm(hero, 'Right', vl(Lw(hero, -0.3, 0.85, 0.22), Lw(hero, 0.02, 1.28, 0.3), k), dirW(hero, -1, -0.6, 0.1));
  const h = headC(hero), u = eio((t - 26.55) / 2.05); look(orbit(h, Y14 + 0.3, lerp(2.0, 1.6, u), -0.35).add(sway(t)), h.clone().add(V(0, -0.26, 0)), 40); dof(lerp(2.0, 1.6, u), 0.012); shadowR = 4; });
// 15 — "Your brain had gone quiet." the viewer: your activity drains away
shot(28.6, 'scan-quiet', (t) => { setLook('scan'); MRIBED.position.set(BEDX, BEDTOP - 0.1, 0.3); drawScan('you', eio(clamp((t - 28.75) / 1.35)));
  const u = eio((t - 28.6) / 1.95); look(MONP.clone().add(V(lerp(-2.75, -2.5, u), 0.08, 0)), MONP.clone().add(V(0, -0.2, 0)), 40); shadowR = 4; });
// 16 — "And it convinced you the silence was death." dusk at the grave, the camera pulls back and rises
shot(30.55, 'dusk-pullback', (t) => { setLook('dusk'); graveScene(t, 'calm'); const u = eio((t - 30.55) / 2.85);
  look(V(STAND.x + lerp(1.1, 1.8, u), lerp(1.2, 3.2, u), STAND.z + lerp(1.9, 5.6, u)), V(STAND.x - 0.15, lerp(0.95, 0.75, u), STAND.z - 0.5), 44); shadowR = 10; });
SHOTS.sort((a, b) => a.t0 - b.t0);

// ---------- overlay: one-word captions + cards ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const backOut = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const ALLW = FL.flatMap(l => l.words);
const CAP_Y = +(Q.get('capy') || 0.71);
function caption(t) { let i = -1; for (let k = 0; k < ALLW.length; k++) if (t >= ALLW[k].t - 0.02) i = k; if (i < 0) return; const w = ALLW[i], nx = ALLW[i + 1], end = nx ? Math.min(nx.t - 0.02, w.e + 0.35) : w.e + 0.35; if (t > end) return;
  const txt = w.w.replace(/["“”.,]/g, '').toUpperCase(); const S = WW / 1080, p = backOut((t - w.t + 0.02) / 0.12);
  og.save(); og.translate(WW / 2, HH * CAP_Y); og.scale(S * (0.82 + 0.18 * p), S * (0.82 + 0.18 * p)); og.font = '104px InterB'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const k = Math.min(1, 900 / og.measureText(txt).width); og.scale(k, k); og.lineWidth = 22; og.strokeStyle = '#000'; og.strokeText(txt, 0, 0); og.fillStyle = '#fff'; og.fillText(txt, 0, 0); og.restore(); }
function checkCard(text, t0, t, t1, y) { if (t < t0 || t > t1) return; const k = backOut((t - t0) / 0.3) * clamp((t1 - t) / 0.2), S = WW / 1080; og.save(); og.translate(WW / 2, y * S); og.scale(k * S, k * S); og.rotate(-0.03);
  og.font = '120px Anton'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineCap = 'round'; const w = og.measureText(text).width; og.translate(-60, 0);
  og.lineWidth = 24; og.strokeStyle = '#000'; og.strokeText(text, 0, 0); og.fillStyle = '#ffffff'; og.fillText(text, 0, 0);
  const x = w / 2 + 50, p = clamp((t - t0 - 0.1) / 0.2); og.beginPath(); og.moveTo(x, 0); og.lineTo(x + 30 * Math.min(1, p * 2), 30 * Math.min(1, p * 2)); if (p > 0.5) og.lineTo(x + 30 + 60 * (p - 0.5) * 2, 30 - 80 * (p - 0.5) * 2);
  og.lineWidth = 44; og.strokeStyle = '#000'; og.stroke(); og.lineWidth = 24; og.strokeStyle = '#4fe06a'; og.stroke(); og.restore(); }
function card(text, t0, t, t1, y = 330, sz = 120, colr = '#ffe36b') { if (t < t0 || t > t1) return; const k = backOut((t - t0) / 0.3) * clamp((t1 - t) / 0.2), S = WW / 1080; og.save(); og.translate(WW / 2, y * S); og.scale(k * S, k * S); og.rotate(-0.03);
  og.font = `${sz}px Anton`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = sz * 0.2; og.strokeStyle = '#000'; og.strokeText(text, 0, 0); og.fillStyle = colr; og.fillText(text, 0, 0); og.restore(); }

// ---------- frame ----------
const TRANS = [CLIP, PEN, PLATE, BLANKET, CLOCK, ...STEAM];
function resetScene() { TRANS.forEach(o => (o.visible = false)); ALL.forEach(c => { c.root.visible = false; c.root.rotation.set(0, 0, 0); }); dofOn = null; shadowR = 9; MRIBED.position.set(BEDX, BEDTOP - 0.1, 0.35); }
function renderShot(S, t) { resetScene(); S.fn(t); ALL.forEach(c => SR.updateLimbs(c));
  const f = focus.clone(); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUNDIR, 40); const sc = sun.shadow.camera; sc.left = sc.bottom = -shadowR; sc.right = sc.top = shadowR; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
  post.bokeh.enabled = !!dofOn; if (dofOn) { post.bokeh.uniforms.focus.value = dofOn[0]; post.bokeh.uniforms.aperture.value = dofOn[1]; }
  U.uTime.value = t; post.render(); }
function render(t) { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].t0) i = k;
  og.clearRect(0, 0, WW, HH); renderShot(SHOTS[i], t); og.drawImage(canvas, 0, 0);
  checkCard('BREATHING', wt(2, 'breath') + 0.05, t, E(2) + 0.35, 300); checkCard('TALKING', wt(3, 'talk') + 0.05, t, E(3) + 0.35, 300);
  card('"MY BRAIN IS DEAD"', wt(4, 'brain') - 0.05, t, E(4) + 0.35, 300, 100, '#ffe36b');
  if (!Q.has('nocap')) caption(t);
  return out2.toDataURL('image/jpeg', 0.92); }
// QA helper: after rendering t, every visible head as [name, x0, x1, y0, y1] in frame fractions (a head partly outside 0…1 is cut by the edge)
const NAMES = new Map([[hero, 'you'], [doc, 'doctor'], [sci, 'scientist'], [cops[0], 'cop1'], [cops[1], 'cop2']]);
window.qaHeads = (t) => { render(t); const R2 = camera.matrixWorld.clone(), right = V(1, 0, 0).transformDirection(R2), upv = V(0, 1, 0).transformDirection(R2); const out = [];
  for (const c of ALL) { if (!c.root.visible) continue; const h = headC(c), r = 0.25; const pts = [h.clone().addScaledVector(right, r), h.clone().addScaledVector(right, -r), h.clone().addScaledVector(upv, r), h.clone().addScaledVector(upv, -r)];
    if (h.clone().sub(camera.position).dot(V(0, 0, -1).transformDirection(R2)) < 0.05) continue; const pr = pts.map(p => p.project(camera)).map(p => [(p.x + 1) / 2, (1 - p.y) / 2]);
    out.push([NAMES.get(c), Math.min(...pr.map(p => p[0])), Math.max(...pr.map(p => p[0])), Math.min(...pr.map(p => p[1])), Math.max(...pr.map(p => p[1]))]); }
  return out; };
window.DUR = DUR; window.frame = render; window.SHOTS = SHOTS.map(s => [s.t0, s.name]); window.ready = true;
