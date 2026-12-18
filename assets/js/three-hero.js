/* ============ SORIACO — 3D Hero (Three.js) ============ */
(function(){
  const canvas = document.getElementById('hero3d');
  if(!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  scene.add(new THREE.AmbientLight(0xffffff, .85));
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(4,6,6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x29B6D8, .9); rim.position.set(-6,-3,4); scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  /* Outer hexagon ring (extruded) */
  function hexShape(r){
    const s = new THREE.Shape();
    for(let i=0;i<6;i++){
      const a = (Math.PI/3)*i - Math.PI/2;
      const x = Math.cos(a)*r, y = Math.sin(a)*r;
      i===0 ? s.moveTo(x,y) : s.lineTo(x,y);
    }
    s.closePath();
    return s;
  }
  const outer = hexShape(2.6);
  const innerHole = hexShape(1.95);
  outer.holes.push(new THREE.Path(innerHole.getPoints(6).reverse()));
  const ringGeo = new THREE.ExtrudeGeometry(outer, { depth:.55, bevelEnabled:true, bevelThickness:.08, bevelSize:.08, bevelSegments:3 });
  ringGeo.center();
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshStandardMaterial({ color:0x29B6D8, metalness:.35, roughness:.25 }));
  group.add(ring);

  /* Inner green hexagon */
  const innerGeo = new THREE.ExtrudeGeometry(hexShape(1.45), { depth:.5, bevelEnabled:true, bevelThickness:.06, bevelSize:.06, bevelSegments:3 });
  innerGeo.center();
  const inner = new THREE.Mesh(innerGeo, new THREE.MeshStandardMaterial({ color:0x1E8E4E, metalness:.3, roughness:.3 }));
  inner.position.z = .35;
  group.add(inner);

  /* Floating particles */
  const pGeo = new THREE.BufferGeometry();
  const N = 90, pos = new Float32Array(N*3);
  for(let i=0;i<N;i++){ pos[i*3]=(Math.random()-.5)*12; pos[i*3+1]=(Math.random()-.5)*8; pos[i*3+2]=(Math.random()-.5)*4; }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color:0x29B6D8, size:.07, transparent:true, opacity:.7 }));
  scene.add(particles);

  let mx=0, my=0, tx=0, ty=0;
  window.addEventListener('mousemove', e=>{
    tx = (e.clientX/innerWidth - .5)*.7;
    ty = (e.clientY/innerHeight - .5)*.5;
  });

  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  (function animate(){
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    group.rotation.y = t*.45 + mx;
    group.rotation.x = Math.sin(t*.5)*.18 + my;
    group.position.y = Math.sin(t*.9)*.22;
    inner.rotation.y = Math.sin(t*.6)*.25;
    particles.rotation.y = t*.03;
    mx += (tx-mx)*.05; my += (ty-my)*.05;
    renderer.render(scene, camera);
  })();
})();
