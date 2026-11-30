(function () {
  "use strict";

  const host = document.querySelector(".showcase-scene");
  const canvas = document.getElementById("webglHero");
  if (!host) return;
  if (!canvas || !window.THREE) {
    host.classList.add("no-webgl");
    return;
  }

  const T = window.THREE;
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false, powerPreference: "default" });
  } catch (_) {
    host.classList.add("no-webgl");
    return;
  }
  /* Cap resolution: high DPR + AA was the main source of scroll/input jank. */
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
  if (T.ACESFilmicToneMapping) {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 7.2);

  const rig = new T.Group();
  rig.rotation.set(-0.18, -0.22, 0);
  scene.add(rig);

  function renderFrame() {
    renderer.render(scene, camera);
  }

  scene.add(new T.AmbientLight(0xffffff, 0.85));
  const key = new T.DirectionalLight(0xffd9a0, 1.45);
  key.position.set(-4, 6, 7);
  scene.add(key);
  const fill = new T.DirectionalLight(0x146b52, 0.85);
  fill.position.set(5, -2, 4);
  scene.add(fill);
  const rimLight = new T.DirectionalLight(0xffffff, 0.65);
  rimLight.position.set(0, 3, -6);
  scene.add(rimLight);

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function panel(ctx, w, h) {
    ctx.save();
    ctx.shadowColor = "rgba(39,49,59,.16)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    roundRect(ctx, 14, 14, w - 28, h - 28, 30);
    ctx.fillStyle = "rgba(255,255,255,.94)";
    ctx.fill();
    ctx.restore();
    roundRect(ctx, 14, 14, w - 28, h - 28, 30);
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function makeTexture(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    const tex = new T.CanvasTexture(c);
    if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
    if (renderer.capabilities.getMaxAnisotropy) tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 2);
    return tex;
  }

  const envTex = makeTexture(512, 256, function (ctx, w, h) {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, "#f7f0e2");
    base.addColorStop(0.48, "#fbf8f1");
    base.addColorStop(0.56, "#d8d2c4");
    base.addColorStop(1, "#27313b");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const warmX = w * 0.24, warmY = h * 0.29, warmR = w * 0.24;
    const warm = ctx.createRadialGradient(warmX, warmY, 8, warmX, warmY, warmR);
    warm.addColorStop(0, "rgba(255,238,200,.96)");
    warm.addColorStop(1, "rgba(255,238,200,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w * 0.55, h);

    const greenX = w * 0.76, greenY = h * 0.33, greenR = w * 0.22;
    const green = ctx.createRadialGradient(greenX, greenY, 8, greenX, greenY, greenR);
    green.addColorStop(0, "rgba(20,107,82,.5)");
    green.addColorStop(1, "rgba(20,107,82,0)");
    ctx.fillStyle = green;
    ctx.fillRect(w * 0.52, 0, w * 0.48, h);

    ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.fillRect(w * 0.12, h * 0.17, w * 0.18, 9);
    ctx.fillRect(w * 0.68, h * 0.13, w * 0.15, 7);
  });
  envTex.mapping = T.EquirectangularReflectionMapping;
  scene.environment = envTex;

  const shadowTex = makeTexture(256, 128, function (ctx, w, h) {
    const g = ctx.createRadialGradient(128, 64, 6, 128, 64, 122);
    g.addColorStop(0, "rgba(39,49,59,.4)");
    g.addColorStop(0.55, "rgba(39,49,59,.18)");
    g.addColorStop(1, "rgba(39,49,59,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  const mainCanvas = document.createElement("canvas");
  mainCanvas.width = 768;
  mainCanvas.height = 480;
  const mainCtx = mainCanvas.getContext("2d");
  const mainTex = new T.CanvasTexture(mainCanvas);
  if (T.sRGBEncoding) mainTex.encoding = T.sRGBEncoding;
  if (renderer.capabilities.getMaxAnisotropy) mainTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 2);

  function drawMain(progress) {
    const ctx = mainCtx;
    const w = mainCanvas.width;
    const h = mainCanvas.height;
    ctx.clearRect(0, 0, w, h);
    panel(ctx, w, h);
    ctx.fillStyle = "#27313b";
    ctx.font = "800 26px system-ui, sans-serif";
    ctx.fillText("Today's pulse", 48, 72);
    roundRect(ctx, w - 168, 44, 120, 42, 21);
    ctx.fillStyle = "rgba(20,107,82,.12)";
    ctx.fill();
    ctx.fillStyle = "#146b52";
    ctx.font = "800 24px system-ui, sans-serif";
    ctx.fillText("+" + Math.round(42 * progress) + "%", w - 148, 72);

    const kpis = [
      [Math.round(128 * progress), "Orders"],
      [Math.round(21 * progress), "Pending"],
      ["Rs " + Math.round(84 * progress) + "k", "Collected"]
    ];
    const col = (w - 96) / 3;
    kpis.forEach(function (kpi, i) {
      const x = 48 + i * col;
      ctx.fillStyle = "#146b52";
      ctx.font = "800 44px system-ui, sans-serif";
      ctx.fillText(String(kpi[0]), x, 150);
      ctx.fillStyle = "#6b6f68";
      ctx.font = "500 20px system-ui, sans-serif";
      ctx.fillText(kpi[1], x, 182);
    });

    const bars = [0.46, 0.68, 0.52, 0.82, 0.62, 0.94, 0.72, 0.88];
    const base = h - 54;
    const step = (w - 96) / bars.length;
    bars.forEach(function (value, i) {
      const bh = 120 * value * progress;
      if (bh <= 1) return;
      const x = 48 + i * step;
      const gradient = ctx.createLinearGradient(0, base - bh, 0, base);
      gradient.addColorStop(0, "#146b52");
      gradient.addColorStop(1, "rgba(20,107,82,.25)");
      roundRect(ctx, x, base - bh, Math.max(16, step - 8), bh, 9);
      ctx.fillStyle = gradient;
      ctx.fill();
    });
    mainTex.needsUpdate = true;
  }
  drawMain(reduce ? 1 : 0);

  const orderTex = makeTexture(640, 360, function (ctx, w, h) {
    panel(ctx, w, h);
    ctx.fillStyle = "#27313b";
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillText("Latest orders", 54, 86);
    const rows = [["#SM-1042", "Confirmed"], ["#SM-1041", "Packed"], ["#SM-1040", "New"]];
    rows.forEach(function (row, i) {
      const y = 150 + i * 56;
      ctx.fillStyle = "#6b6f68";
      ctx.font = "600 24px system-ui, sans-serif";
      ctx.fillText(row[0], 54, y);
      roundRect(ctx, w - 210, y - 32, 160, 42, 21);
      ctx.fillStyle = "rgba(20,107,82,.12)";
      ctx.fill();
      ctx.fillStyle = "#146b52";
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.fillText(row[1], w - 190, y - 3);
    });
  });

  const paymentTex = makeTexture(700, 280, function (ctx, w, h) {
    panel(ctx, w, h);
    roundRect(ctx, 50, 78, 84, 84, 42);
    ctx.fillStyle = "rgba(20,107,82,.12)";
    ctx.fill();
    ctx.strokeStyle = "#146b52";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(70, 120);
    ctx.lineTo(82, 132);
    ctx.lineTo(104, 108);
    ctx.stroke();
    ctx.fillStyle = "#27313b";
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("Payment received", 158, 118);
    ctx.fillStyle = "#6b6f68";
    ctx.font = "500 24px system-ui, sans-serif";
    ctx.fillText("Order #SM-1042 · Rs 3,200", 158, 158);
  });

  function chipTexture(text, color) {
    return makeTexture(540, 120, function (ctx, w, h) {
      roundRect(ctx, 8, 8, w - 16, h - 16, 52);
      ctx.fillStyle = "rgba(255,255,255,.96)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 60, 16, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "#27313b";
      ctx.font = "800 34px system-ui, sans-serif";
      ctx.fillText(text, 104, 73);
    });
  }

  function roundedShape(w, h, r) {
    const s = new T.Shape();
    const x = -w / 2;
    const y = -h / 2;
    const rad = Math.min(r, w / 2, h / 2);
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad);
    s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad);
    s.quadraticCurveTo(x, y, x + rad, y);
    return s;
  }

  function makeCard(tex, w, h, x, y, z, rx, ry, rz, opts) {
    const options = opts || {};
    const depth = options.depth || 0.28;
    const radius = options.radius || 0.14;
    const bevel = Math.min(0.05, h * 0.08);

    const geo = new T.ExtrudeGeometry(roundedShape(w, h, radius), {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 8,
      steps: 1
    });
    geo.center();
    geo.computeBoundingBox();
    const halfDepth = (geo.boundingBox.max.z - geo.boundingBox.min.z) / 2;

    const group = new T.Group();

    /* Standard material avoids the expensive clearcoat pass on low-end GPUs. */
    const body = new T.Mesh(geo, new T.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.06,
      roughness: 0.22,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 1,
      side: T.DoubleSide
    }));
    group.add(body);

    const edges = new T.LineSegments(
      new T.EdgesGeometry(geo, 22),
      new T.LineBasicMaterial({ color: 0xd8b878, transparent: true, opacity: 0.62, toneMapped: false })
    );
    edges.renderOrder = 3;
    group.add(edges);

    const face = new T.Mesh(
      new T.PlaneGeometry(w - 0.1, h - 0.1),
      new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false })
    );
    face.position.z = halfDepth + 0.006;
    face.renderOrder = 2;
    group.add(face);

    const shadow = new T.Mesh(
      new T.PlaneGeometry(w + 0.28, h + 0.28),
      new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7, toneMapped: false })
    );
    shadow.position.set(0.04, -0.16, -halfDepth - 0.06);
    shadow.renderOrder = 0;
    group.add(shadow);

    group.position.set(x, y, z);
    group.rotation.set(rx || 0, ry || 0, rz || 0);
    rig.add(group);
    return group;
  }

  const cardGroups = [
    makeCard(mainTex, 5.1, 3.2, 0, 0, 0, -0.1, -0.08, -0.02),
    makeCard(orderTex, 2.25, 1.27, 2.25, 1.1, 0.7, 0, 0.02, 0.05, { depth: 0.22 }),
    makeCard(paymentTex, 2.45, 0.98, -2.15, -1, 1, 0, -0.02, -0.05, { depth: 0.22 }),
    makeCard(chipTexture("12 new orders", "#146b52"), 1.7, 0.38, -2.45, 1.25, 1.35, 0, 0, 0.02, { depth: 0.16, radius: 0.19 }),
    makeCard(chipTexture("Payment cleared", "#b08a3e"), 1.8, 0.38, 2.4, -0.15, 1.5, 0, 0, -0.02, { depth: 0.16, radius: 0.19 }),
    makeCard(chipTexture("Stock low · 3 items", "#b4545f"), 1.95, 0.38, -0.5, -1.75, 1.25, 0, 0, 0.01, { depth: 0.16, radius: 0.19 })
  ];

  cardGroups.forEach(function (group, i) {
    group.userData.finalPos = group.position.clone();
    group.userData.startPos = group.position.clone().add(new T.Vector3(i % 2 ? 0.45 : -0.45, 0.85 + i * 0.08, -0.3));
    if (!reduce) {
      group.position.copy(group.userData.startPos);
      group.scale.setScalar(0.82);
    }
  });

  const coinFaceTex = makeTexture(256, 256, function (ctx, w, h) {
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fillStyle = "#d7b262";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,242,205,.9)";
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.fillStyle = "rgba(74,50,14,.7)";
    ctx.font = "900 132px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₹", 128, 136);
  });

  const coinGeometry = new T.CylinderGeometry(0.38, 0.38, 0.09, 48);
  const coinMaterial = new T.MeshStandardMaterial({
    color: 0xb08a3e,
    metalness: 0.95,
    roughness: 0.16,
    envMapIntensity: 1.8
  });
  const rimGeometry = new T.TorusGeometry(0.36, 0.022, 8, 48);
  const rimMaterial = new T.MeshStandardMaterial({
    color: 0xf0d390,
    metalness: 1,
    roughness: 0.18,
    envMapIntensity: 2
  });

  const coins = [];
  for (let i = 0; i < 6; i++) {
    const coin = new T.Group();

    const disc = new T.Mesh(coinGeometry, coinMaterial);
    disc.rotation.x = Math.PI / 2;
    coin.add(disc);

    const rim = new T.Mesh(rimGeometry, rimMaterial);
    rim.position.z = 0.05;
    coin.add(rim);

    const face = new T.Mesh(
      new T.PlaneGeometry(0.72, 0.72),
      new T.MeshBasicMaterial({ map: coinFaceTex, transparent: true, depthWrite: false, toneMapped: false })
    );
    face.position.z = 0.055;
    coin.add(face);

    coin.position.set(2.35 + i * 0.08, -1.55 + i * 0.05, 1.55 + i * 0.07);
    coin.rotation.z = 0.1 * i;
    rig.add(coin);
    coins.push(coin);
  }

  const glowTex = makeTexture(256, 256, function (ctx, w, h) {
    const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    gradient.addColorStop(0, "rgba(176,138,62,.24)");
    gradient.addColorStop(1, "rgba(176,138,62,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
  glow.scale.set(7.5, 7.5, 1);
  glow.position.set(-2.2, 1.4, -1.2);
  rig.add(glow);

  const coinGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
  coinGlow.scale.set(3.6, 3.6, 1);
  coinGlow.position.set(2.55, -1.35, 0.9);
  rig.add(coinGlow);

  const dotTex = makeTexture(64, 64, function (ctx, w, h) {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0, "rgba(255,232,180,1)");
    g.addColorStop(0.4, "rgba(216,184,120,.7)");
    g.addColorStop(1, "rgba(216,184,120,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  const particleCount = 90;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 10;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.2;
    particlePositions[i * 3 + 2] = -1.8 + Math.random() * 1.4;
  }
  const particleGeo = new T.BufferGeometry();
  particleGeo.setAttribute("position", new T.BufferAttribute(particlePositions, 3));
  const particles = new T.Points(particleGeo, new T.PointsMaterial({
    color: 0xe8c877,
    size: 0.055,
    map: dotTex,
    transparent: true,
    opacity: 0.72,
    blending: T.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  }));
  rig.add(particles);

  const ringMat = new T.MeshBasicMaterial({
    color: 0xb08a3e,
    transparent: true,
    opacity: 0.5,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const ring = new T.Mesh(new T.TorusGeometry(2.9, 0.012, 8, 180), ringMat);
  ring.position.z = -0.4;
  ring.rotation.x = 0.26;
  rig.add(ring);

  const ring2 = new T.Mesh(
    new T.TorusGeometry(3.35, 0.008, 8, 180),
    ringMat.clone()
  );
  ring2.material.opacity = 0.28;
  ring2.position.z = -0.55;
  ring2.rotation.x = -0.3;
  rig.add(ring2);

  const sweepTex = makeTexture(256, 512, function (ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(255,244,216,0)");
    g.addColorStop(0.5, "rgba(255,244,216,.85)");
    g.addColorStop(1, "rgba(255,244,216,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const sweep = new T.Sprite(new T.SpriteMaterial({
    map: sweepTex,
    transparent: true,
    opacity: 0.32,
    blending: T.AdditiveBlending,
    depthWrite: false
  }));
  sweep.scale.set(1.1, 6, 1);
  sweep.position.set(-4, 0, 1.85);
  rig.add(sweep);

  const pointer = { x: 0, y: 0 };
  const pointerTarget = { x: 0, y: 0 };
  host.addEventListener("pointermove", function (event) {
    const rect = host.getBoundingClientRect();
    pointerTarget.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerTarget.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  host.addEventListener("pointerleave", function () {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
  });

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderFrame();
  }

  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(host);
  else window.addEventListener("resize", resize);
  /* Let the loading glow paint once, then crossfade the live scene in. */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { host.classList.add("webgl-active"); });
  });

  canvas.addEventListener("webglcontextlost", function (event) {
    event.preventDefault();
    host.classList.remove("webgl-active");
    host.classList.add("no-webgl");
  });

  if (!reduce) {
    const clock = new T.Clock();
    const authScreen = document.getElementById("authScreen");
    let lastCounterTime = -1;
    let countersDone = false;
    let lastFrame = 0;

    /* Only animate while the login showcase is actually on screen, and cap to ~30fps.
       This keeps the workspace scroll/input smooth after sign-in. */
    function animate(now) {
      requestAnimationFrame(animate);
      if (document.hidden || !authScreen || authScreen.hidden) return;
      if (now - lastFrame < 32) return;
      lastFrame = now;

      const t = clock.getElapsedTime();

      let introProgress = 1;
      cardGroups.forEach(function (group, i) {
        const p = Math.max(0, Math.min(1, (t - i * 0.09) / 1.15));
        const e = 1 - Math.pow(1 - p, 3);
        group.position.lerpVectors(group.userData.startPos, group.userData.finalPos, e);
        group.scale.setScalar(0.82 + 0.18 * e);
        if (i === 0) introProgress = e;
      });
      if (introProgress < 1) {
        if (t - lastCounterTime > 0.05) {
          drawMain(introProgress);
          lastCounterTime = t;
        }
      } else if (!countersDone) {
        drawMain(1);
        countersDone = true;
      }

      pointer.x += (pointerTarget.x - pointer.x) * 0.055;
      pointer.y += (pointerTarget.y - pointer.y) * 0.055;
      camera.position.x = pointer.x * 0.42;
      camera.position.y = -pointer.y * 0.3;
      camera.lookAt(0, 0, 0);

      rig.rotation.y = -0.22 + Math.sin(t * 0.35) * 0.1 + pointer.x * 0.04;
      rig.rotation.x = -0.18 + Math.sin(t * 0.28) * 0.06 + pointer.y * 0.03;
      rig.position.y = Math.sin(t * 0.55) * 0.1;

      ring.rotation.z = t * 0.12;
      ring2.rotation.z = -t * 0.08;
      particles.rotation.z = t * 0.015;
      sweep.position.x = -4.5 + ((t * 0.9) % 9);
      sweep.material.opacity = 0.22 + Math.sin(t * 1.4) * 0.1;

      coins.forEach(function (coin, i) {
        coin.rotation.z = 0.1 * i + Math.sin(t * 0.8 + i) * 0.05;
      });

      renderFrame();
    }
    requestAnimationFrame(animate);
  }
})();
