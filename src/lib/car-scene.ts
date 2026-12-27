import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Boshtet: +x është para veturës, +y lart, z anash. Të gjitha format ndërtohen në kod, pa skedarë 3D. */

const FRONT_X = 1.42;
const REAR_X = -1.38;
const WHEEL_R = 0.44;
const CYAN = 0x38d5ff;
const VIOLET = 0x9b7bff;

/** Seksion i trupit: [x, fundi, supi, maja, gjysmëgjerësia]. */
type Station = [number, number, number, number, number];

/** Lidh seksionet në një sipërfaqe të lëmuar. */
function loft(stations: Station[], roundness = 2.6): THREE.BufferGeometry {
  const curve = (k: number) => new THREE.CatmullRomCurve3(stations.map((s) => new THREE.Vector3(s[0], s[k], 0)), false, "centripetal");
  const curves = [1, 2, 3, 4].map(curve);
  const rings = 56;
  const around = 40;
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const pts = curves.map((c) => c.getPoint(i / rings));
    const x = pts[0].x;
    const [bottom, shoulder, top, half] = pts.map((p) => p.y);
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const z = Math.sign(c) * Math.abs(c) ** (2 / roundness) * half;
      const lift = Math.sign(s) * Math.abs(s) ** (2 / roundness);
      positions.push(x, shoulder + lift * (s > 0 ? top - shoulder : shoulder - bottom), z);
    }
  }
  const w = around + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * w + j;
      index.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  }
  // Mbyllja e dy skajeve.
  for (const [ring, flip] of [[0, false], [rings, true]] as const) {
    const start = ring * w;
    for (let j = 1; j < around - 1; j++) index.push(start, start + (flip ? j + 1 : j), start + (flip ? j : j + 1));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function fender(rear: boolean): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const r = WHEEL_R + 0.06;
  if (rear) {
    s.moveTo(r, 0);
    s.lineTo(1.0, 0.0);
    s.bezierCurveTo(0.85, 0.35, 0.5, 0.62, 0.1, 0.66);
    s.bezierCurveTo(-0.35, 0.72, -0.75, 0.86, -1.12, 1.02);
    s.bezierCurveTo(-1.0, 0.72, -0.85, 0.42, -0.72, 0.12);
    s.lineTo(-r, 0);
  } else {
    s.moveTo(r, 0);
    s.bezierCurveTo(0.7, 0.02, 0.78, 0.05, 0.84, 0.0);
    s.bezierCurveTo(0.72, 0.38, 0.36, 0.6, 0.02, 0.6);
    s.bezierCurveTo(-0.45, 0.6, -0.85, 0.34, -1.25, 0.12);
    s.lineTo(-1.1, -0.02);
    s.lineTo(-r, 0);
  }
  s.absarc(0, 0, r, Math.PI, 0, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 28 });
  g.translate(0, 0, -0.15);
  return g;
}

function stadium(halfLength: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-halfLength, -radius);
  s.lineTo(halfLength, -radius);
  s.absarc(halfLength, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-halfLength, radius);
  s.absarc(-halfLength, 0, radius, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

function buildWheel(): THREE.Group {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(WHEEL_R - 0.09, 0.1, 14, 48).scale(1, 1, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x0b1020, roughness: 0.6 }),
  );
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.1, 40).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x1a2450, metalness: 0.9, roughness: 0.3 }),
  );
  wheel.add(tire, disc);
  const neon = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const spoke = new THREE.BoxGeometry(0.2, 0.035, 0.02);
  for (const side of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.02, 8, 48), neon(VIOLET));
    ring.position.z = side * 0.1;
    const hub = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 24), neon(CYAN));
    hub.position.z = side * 0.09;
    wheel.add(ring, hub);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bar = new THREE.Mesh(spoke, neon(i % 2 ? CYAN : VIOLET));
      bar.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, side * 0.075);
      bar.rotation.z = a + 0.35;
      wheel.add(bar);
    }
  }
  return wheel;
}

/** Vendos skenën në `container` dhe kthen funksionin që e pastron. */
export function mountCarScene(container: HTMLElement, animate: boolean): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xcfe8ff, 2.4);
  key.position.set(3, 6, -4);
  const rim = new THREE.DirectionalLight(0x8f6bff, 2.2);
  rim.position.set(-5, 2, 3);
  const under = new THREE.PointLight(0x2aa8ff, 9, 7);
  under.position.set(0.8, 0.3, -2);
  scene.add(key, rim, under);

  const time = { value: 0 };
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x2f6fe0, metalness: 0.75, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const paintLight = new THREE.MeshPhysicalMaterial({ color: 0x7fb2ff, metalness: 0.7, roughness: 0.32, clearcoat: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x050a18, metalness: 0.4, roughness: 0.06, clearcoat: 1, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a1226, metalness: 0.5, roughness: 0.5 });
  const led = new THREE.MeshBasicMaterial({ color: 0xd8f6ff, toneMapped: false });
  const tail = new THREE.MeshBasicMaterial({ color: 0xff3d7f, toneMapped: false });

  // Trupi: lëviz i ndarë nga rrotat, si mbi amortizatorë.
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    body.add(mesh);
    return mesh;
  };
  add(loft([
    [2.42, 0.24, 0.3, 0.35, 0.3], [2.2, 0.17, 0.32, 0.45, 0.6], [1.7, 0.14, 0.4, 0.6, 0.7], [1.0, 0.13, 0.46, 0.72, 0.7],
    [0.3, 0.13, 0.48, 0.79, 0.76], [-0.5, 0.13, 0.5, 0.84, 0.8], [-1.2, 0.14, 0.52, 0.86, 0.76], [-1.9, 0.2, 0.54, 0.8, 0.68], [-2.25, 0.34, 0.55, 0.7, 0.56],
  ]), paint);
  add(loft([
    [1.05, 0.66, 0.68, 0.72, 0.34], [0.6, 0.66, 0.74, 0.94, 0.5], [0.05, 0.68, 0.8, 1.15, 0.56], [-0.5, 0.7, 0.82, 1.2, 0.55],
    [-1.1, 0.72, 0.82, 1.08, 0.46], [-1.75, 0.74, 0.78, 0.84, 0.3],
  ], 2.3), glass);
  add(loft([
    [0.02, 1.08, 1.12, 1.165, 0.3], [-0.5, 1.12, 1.17, 1.225, 0.34], [-1.1, 1.0, 1.05, 1.1, 0.28], [-1.85, 0.76, 0.79, 0.85, 0.14],
  ], 3), paint);
  // Vijat e çelëta mbi kapak.
  for (const side of [-1, 1]) {
    const stripe = add(loft([[2.1, 0.43, 0.45, 0.475, 0.06], [1.6, 0.56, 0.6, 0.635, 0.1], [1.1, 0.64, 0.69, 0.725, 0.09]], 3), paintLight, 0, 0, side * 0.26);
    stripe.rotation.y = side * 0.06;
    add(new THREE.BoxGeometry(1.7, 0.1, 0.12), dark, 0.05, 0.2, side * 0.82);
    add(new THREE.BoxGeometry(1.6, 0.022, 0.02), new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false }), 0.05, 0.255, side * 0.885);
    add(fender(false), paint, FRONT_X, WHEEL_R, side * 0.86);
    add(fender(true), paint, REAR_X, WHEEL_R, side * 0.9);
    // Dritat LED të përparme dhe rrezja e tyre.
    add(new THREE.SphereGeometry(0.065, 20, 14).scale(0.7, 1, 1), led, 2.2, 0.37, side * 0.47);
    const halo = add(new THREE.TorusGeometry(0.1, 0.012, 8, 32), led, 2.21, 0.37, side * 0.47);
    halo.rotation.y = Math.PI / 2;
    const beam = add(
      new THREE.ConeGeometry(0.5, 2.2, 32, 1, true).translate(0, -1.1, 0).rotateZ(Math.PI / 2),
      new THREE.ShaderMaterial({
        ...additive,
        side: THREE.DoubleSide,
        vertexShader: "varying float v; void main(){ v = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: "varying float v; void main(){ gl_FragColor = vec4(.35,.78,1., pow(v,2.2)*.42); }",
      }),
      2.24, 0.36, side * 0.47,
    );
    beam.rotation.set(0, -side * 0.05, -0.06);
    add(new THREE.BoxGeometry(0.03, 0.04, 0.34), tail, -2.26, 0.6, side * 0.3);
    // Pasqyrat.
    add(new THREE.SphereGeometry(0.075, 16, 12).scale(1.3, 0.7, 1), paint, 0.72, 0.92, side * 0.7);
    const arm = add(new THREE.BoxGeometry(0.03, 0.03, 0.22), dark, 0.7, 0.87, side * 0.58);
    arm.rotation.x = side * -0.35;
  }
  add(new THREE.BoxGeometry(0.4, 0.035, 1.5), dark, 2.2, 0.15, 0);
  add(new THREE.BoxGeometry(0.02, 0.05, 0.62), dark, 2.4, 0.27, 0);

  const wheels = [[FRONT_X, -1], [FRONT_X, 1], [REAR_X, -1], [REAR_X, 1]].map(([x, side]) => {
    const wheel = buildWheel();
    wheel.position.set(x, WHEEL_R, side * 0.9);
    return wheel;
  });

  // Platforma ovale e xhamit me kornizë neon.
  const deck = new THREE.Group();
  const outline = stadium(1.75, 1.75);
  const slab = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 48 }).rotateX(-Math.PI / 2).translate(0, -0.2, 0),
    new THREE.MeshPhysicalMaterial({ color: 0x2b8fe6, metalness: 0.1, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.42 }),
  );
  const rail = new THREE.CatmullRomCurve3(outline.getSpacedPoints(120).slice(0, -1).map((p) => new THREE.Vector3(p.x, 0, -p.y)), true);
  const neonRail = new THREE.Mesh(new THREE.TubeGeometry(rail, 240, 0.024, 8, true), new THREE.MeshBasicMaterial({ color: 0x7fe6ff, toneMapped: false }));
  const lowerRail = new THREE.Mesh(new THREE.TubeGeometry(rail, 240, 0.09, 8, true), new THREE.MeshBasicMaterial({ color: 0x0a9cff, opacity: 0.35, ...additive }));
  lowerRail.position.y = -0.12;
  // Rrjeta dhe vijat e dritës që rrëshqasin nga para mbrapa.
  const track = new THREE.Mesh(
    new THREE.ShapeGeometry(stadium(1.75, 1.7), 48).rotateX(-Math.PI / 2).translate(0, 0.012, 0),
    new THREE.ShaderMaterial({
      ...additive,
      uniforms: { time },
      vertexShader: "varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `
        uniform float time; varying vec2 p;
        float line(float v, float w){ float d = abs(fract(v)-.5); return smoothstep(.5-w, .5, d); }
        float rand(float n){ return fract(sin(n*91.7)*4375.5); }
        void main(){
          float x = p.x + time*4.2;
          float grid = line(x*1.4,.05)*.4 + line(p.y*2.2,.045)*.28;
          float lane = floor(p.y*7.);
          float across = 1.-abs(fract(p.y*7.)-.5)*2.;
          float dash = fract(p.x*.22 + time*(1.3+rand(lane)*1.1) + rand(lane+7.));
          float streak = smoothstep(.62,1.,1.-dash)*smoothstep(.45,1.,across)*step(.35,rand(lane+3.));
          float shade = 1. - .85*smoothstep(1.05,.55,abs(p.y))*smoothstep(2.6,1.9,abs(p.x));
          vec3 c = mix(vec3(.12,.62,1.), vec3(.7,.95,1.), streak);
          gl_FragColor = vec4(c, (grid + streak*.95)*shade);
        }`,
    }),
  );
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 7.5).rotateX(-Math.PI / 2).translate(0, -0.5, 0),
    new THREE.ShaderMaterial({
      ...additive,
      vertexShader: "varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec2 u; void main(){ gl_FragColor = vec4(.02,.5,1., pow(max(0.,1.-length(u)),1.6)*.75); }",
    }),
  );
  // Hija nën veturë.
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.9).rotateX(-Math.PI / 2).translate(0, 0.008, 0),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec2 u; void main(){ gl_FragColor = vec4(.0,.02,.08, smoothstep(1.,.35,length(u))*.7); }",
    }),
  );
  glow.renderOrder = -2;
  shadow.renderOrder = 1;
  track.renderOrder = 2;
  deck.add(glow, slab, lowerRail, neonRail, shadow, track);

  // Rrymat e ajrit mbi kapak, çati dhe anash.
  const wind = new THREE.Group();
  for (let i = 0; i < 15; i++) {
    const z = (i / 14 - 0.5) * 2.5;
    const mid = Math.max(0, 1 - Math.abs(z) / 1.25);
    const lift = 0.06 + (i % 3) * 0.07;
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.5, 0.42 + lift, z * 0.9), new THREE.Vector3(2.4, 0.5 + lift, z), new THREE.Vector3(1.3, 0.98 - mid * 0.18 + lift, z),
      new THREE.Vector3(0, 1.02 + mid * 0.28 + lift, z * 1.04), new THREE.Vector3(-1.1, 1.12 + mid * 0.12 + lift, z * 1.04), new THREE.Vector3(-2.4, 1.2 - mid * 0.2 + lift, z), new THREE.Vector3(-3.7, 1.0 + lift, z * 0.92),
    ]);
    wind.add(new THREE.Mesh(
      new THREE.TubeGeometry(path, 70, 0.0085, 5),
      new THREE.ShaderMaterial({
        ...additive,
        uniforms: { time, seed: { value: (i * 0.618) % 1 }, speed: { value: 0.75 + (i % 4) * 0.16 } },
        vertexShader: "varying float v; void main(){ v = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: `uniform float time, seed, speed; varying float v;
          void main(){ float d = fract(time*speed + seed - v); float a = smoothstep(.38,0.,d)*smoothstep(0.,.02,d);
          gl_FragColor = vec4(.72,.93,1., a*smoothstep(0.,.12,v)*smoothstep(1.,.8,v)*.9); }`,
      }),
    ));
  }

  const car = new THREE.Group();
  car.add(body, ...wheels);
  scene.add(deck, car, wind);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    camera.aspect = w / h;
    // Distanca përshtatet, që platforma të mos pritet në ekrane të ngushta.
    const distance = Math.max(10.6, 18.2 / camera.aspect);
    camera.position.set(0.56, 0.52, -0.76).normalize().multiplyScalar(distance);
    camera.lookAt(0.05, 0.3, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  };

  let last = 0;
  const frame = (now: number) => {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    time.value += dt;
    const t = time.value;
    for (const wheel of wheels) wheel.rotation.z -= dt * 17;
    body.position.y = Math.sin(t * 23) * 0.007 + Math.sin(t * 9.3) * 0.009;
    body.rotation.z = Math.sin(t * 6.1) * 0.0035;
    body.rotation.x = Math.sin(t * 7.7) * 0.004;
    renderer.render(scene, camera);
  };

  time.value = 0.8;
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(container);
  // Jashtë ekranit nuk vizatohet asgjë, që të mos harxhohet bateria.
  const visible = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(animate && entry.isIntersecting ? frame : null);
  });
  visible.observe(container);

  return () => {
    visible.disconnect();
    sizes.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mat: THREE.Material) => mat.dispose());
    });
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
