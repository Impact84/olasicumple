/* =========================================================
   ESCENAS 3D CON THREE.JS:
   1. Caja de Regalo 3D interactiva (Intro)
   2. Torta de Cumpleaños Lagoona Blue Glam 3D con Banderillas Personalizadas
========================================================= */

window.Scene3D = (function () {
  // ---------------------------------------------------------
  // Helper: Textura sutil de escamas Lagoona para la Caja de Regalo 3D
  // ---------------------------------------------------------
  function createLagoonaBoxTexture() {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 256, 256);
    bg.addColorStop(0, '#0d9488');
    bg.addColorStop(0.5, '#0891b2');
    bg.addColorStop(1, '#115e59');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Patrón delicado de escamas perladas
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.22)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 8; col++) {
        const cx = col * 36 + (row % 2 ? 18 : 0);
        const cy = row * 28;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createGiftTagTexture() {
    const cv = document.createElement('canvas');
    cv.width = 240;
    cv.height = 110;
    const ctx = cv.getContext('2d');

    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(8, 8, 224, 94, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#db2777';
    ctx.font = 'bold 26px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Para Mi Amochi', 124, 50);

    ctx.fillStyle = '#0d9488';
    ctx.font = 'bold 22px "Outfit", sans-serif';
    ctx.fillText('26 · 12 💖', 124, 82);

    return new THREE.CanvasTexture(cv);
  }

  // ---------------------------------------------------------
  // 1. CAJA DE REGALO 3D DE LUJO (REALISTA Y MUY DETALLADA)
  // ---------------------------------------------------------
  function initGiftBox(onUnwrapped) {
    const canvas = document.getElementById('giftCanvas');
    const tapCountEl = document.getElementById('giftTapCount');
    const hintEl = document.getElementById('giftHint');
    const openBtn = document.getElementById('openGiftBtn');

    if (!canvas || typeof THREE === 'undefined') {
      if (openBtn) openBtn.addEventListener('click', onUnwrapped);
      return { resetAndShow: () => {} };
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 2.35, 6.1);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    function syncSize() {
      const w = canvas.clientWidth || 380;
      const h = canvas.clientHeight || 340;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    syncSize();

    // Iluminación cinematográfica de 4 puntos + luz mágica interna
    scene.add(new THREE.AmbientLight(0xe0f7fa, 0.85));

    const mainDir = new THREE.DirectionalLight(0xffffff, 1.35);
    mainDir.position.set(5, 8, 6);
    scene.add(mainDir);

    const aquaLight = new THREE.PointLight(0x2ef2d5, 3.2, 22);
    aquaLight.position.set(4.2, 3.5, 4.5);
    scene.add(aquaLight);

    const coralLight = new THREE.PointLight(0xff6b9d, 3.0, 22);
    coralLight.position.set(-4.2, 2.8, 4.2);
    scene.add(coralLight);

    const goldRim = new THREE.PointLight(0xfbbf24, 2.0, 18);
    goldRim.position.set(0, 5, -4);
    scene.add(goldRim);

    // Luz mágica que sale desde ADENTRO de la caja al ir abriéndola
    const innerMagicLight = new THREE.PointLight(0xffd166, 0, 12);
    innerMagicLight.position.set(0, 0.5, 0);
    scene.add(innerMagicLight);

    // Materiales PBR de lujo
    const boxTex = createLagoonaBoxTexture();
    const boxMat = new THREE.MeshPhysicalMaterial({
      map: boxTex,
      color: 0x14b8a6,
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });

    const innerPanelMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      roughness: 0.32,
      metalness: 0.2,
      clearcoat: 0.5,
    });

    const silkRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xff5c93,
      roughness: 0.24,
      metalness: 0.25,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18,
      emissive: 0x4c0519,
      emissiveIntensity: 0.22,
    });

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      roughness: 0.16,
      metalness: 0.88,
      clearcoat: 0.8,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.1,
      metalness: 0.3,
      clearcoat: 1.0,
    });

    const crystalHeartMat = new THREE.MeshPhysicalMaterial({
      color: 0xff6b9d,
      emissive: 0xff2a85,
      emissiveIntensity: 0.55,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: 1.0,
    });

    // Sombra/halo suave debajo de la caja
    const shadowRing = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.9, 40),
      new THREE.MeshBasicMaterial({ color: 0x2ef2d5, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
    );
    shadowRing.rotation.x = -Math.PI / 2;
    shadowRing.position.y = -1.25;
    scene.add(shadowRing);

    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    // --- CUERPO DE LA CAJA CON PANELES EN RELIEVE Y ESQUINEROS DORADOS ---
    const bodyGroup = new THREE.Group();
    giftGroup.add(bodyGroup);

    // Caja hueca visual: paredes + interior oscuro luminoso
    const baseBox = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.72, 2.16), boxMat);
    baseBox.position.y = -0.16;
    bodyGroup.add(baseBox);

    // Boca brillante interior arriba de la caja (se ve cuando la tapa salta)
    const innerGlowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.96, 1.96),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.85 })
    );
    innerGlowPlane.rotation.x = -Math.PI / 2;
    innerGlowPlane.position.y = 0.71;
    bodyGroup.add(innerGlowPlane);

    // Marcos decorativos en las 4 caras + esquineros metálicos dorados
    for (let i = 0; i < 4; i++) {
      const sideFrame = new THREE.Group();
      sideFrame.rotation.y = (i * Math.PI) / 2;
      const recessed = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.24, 0.04), innerPanelMat);
      recessed.position.set(0, -0.16, 1.075);
      const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(1.74, 1.32, 0.02), goldMat);
      goldBorder.position.set(0, -0.16, 1.07);
      sideFrame.add(goldBorder, recessed);
      bodyGroup.add(sideFrame);
    }

    // Pilares dorados en las 4 esquinas verticales y zócalo inferior
    const cornerOffsets = [
      [1.08, 1.08],
      [-1.08, 1.08],
      [1.08, -1.08],
      [-1.08, -1.08],
    ];
    cornerOffsets.forEach(([cx, cz]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.74, 12), goldMat);
      pillar.position.set(cx, -0.16, cz);
      bodyGroup.add(pillar);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), goldMat);
      foot.position.set(cx, -1.03, cz);
      bodyGroup.add(foot);
    });

    // Cintas de seda laterales con filos dorados (se abren al explotar)
    const sideRibbonsGroup = new THREE.Group();
    bodyGroup.add(sideRibbonsGroup);

    const vRib1 = new THREE.Mesh(new THREE.BoxGeometry(2.23, 1.75, 0.38), silkRibbonMat);
    vRib1.position.y = -0.16;
    const vRib1Gold = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.75, 0.43), goldMat);
    vRib1Gold.position.y = -0.16;

    const vRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.75, 2.23), silkRibbonMat);
    vRib2.position.y = -0.16;
    const vRib2Gold = new THREE.Mesh(new THREE.BoxGeometry(0.43, 1.75, 2.24), goldMat);
    vRib2Gold.position.y = -0.16;

    sideRibbonsGroup.add(vRib1Gold, vRib1, vRib2Gold, vRib2);

    // --- TESORO INTERNO: CORAZÓN DE CRISTAL LAGOONA QUE EMERGE AL ABRIR ---
    const treasureGroup = new THREE.Group();
    treasureGroup.position.set(0, 0.2, 0);
    treasureGroup.scale.setScalar(0.01);
    giftGroup.add(treasureGroup);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.55, -0.5, 0.55, -0.5, 0.2);
    heartShape.bezierCurveTo(-0.5, -0.15, 0, -0.35, 0, -0.55);
    heartShape.bezierCurveTo(0, -0.35, 0.5, -0.15, 0.5, 0.2);
    heartShape.bezierCurveTo(0.5, 0.55, 0, 0.55, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.07,
      bevelThickness: 0.07,
    });
    heartGeo.center();
    const heartMesh = new THREE.Mesh(heartGeo, crystalHeartMat);
    const heartHalo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 12, 40), goldMat);
    treasureGroup.add(heartMesh, heartHalo);

    // --- TAPA DE LUJO + PERLAS + MOÑO DE 8 LAZOS + ETIQUETA COLGANTE ---
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 0.82;
    giftGroup.add(lidGroup);

    const lidBox = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.4, 2.36), boxMat);
    lidGroup.add(lidBox);

    const lidGoldRim = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 2.4), goldMat);
    lidGoldRim.position.y = -0.18;
    lidGroup.add(lidGoldRim);

    // Perlas alrededor de toda la tapa
    const pearlGeo = new THREE.SphereGeometry(0.052, 10, 10);
    for (let side = 0; side < 4; side++) {
      for (let k = -4; k <= 4; k++) {
        const p = new THREE.Mesh(pearlGeo, pearlMat);
        const pos = k * 0.24;
        if (side === 0) p.position.set(pos, 0.02, 1.2);
        if (side === 1) p.position.set(pos, 0.02, -1.2);
        if (side === 2) p.position.set(1.2, 0.02, pos);
        if (side === 3) p.position.set(-1.2, 0.02, pos);
        lidGroup.add(p);
      }
    }

    // Cintas cruzadas en la tapa
    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.43, 0.38), silkRibbonMat);
    const lidRib1G = new THREE.Mesh(new THREE.BoxGeometry(2.43, 0.42, 0.43), goldMat);
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.43, 2.42), silkRibbonMat);
    const lidRib2G = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.42, 2.43), goldMat);
    lidGroup.add(lidRib1G, lidRib1, lidRib2G, lidRib2);

    // Moño escultórico de 8 lazos de seda + joya central
    const bowRoot = new THREE.Group();
    bowRoot.position.y = 0.22;
    lidGroup.add(bowRoot);

    const loopGeo = new THREE.TorusGeometry(0.34, 0.095, 14, 32);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const tierLift = i % 2 === 0 ? 0.16 : 0.26;
      const loop = new THREE.Mesh(loopGeo, silkRibbonMat);
      loop.scale.set(1.15, 0.72, 0.9);
      loop.position.set(Math.cos(ang) * 0.32, tierLift, Math.sin(ang) * 0.32);
      loop.rotation.y = -ang;
      loop.rotation.z = 0.42 + (i % 2) * 0.22;
      bowRoot.add(loop);
    }

    // Colitas de cinta cayendo sobre la tapa
    for (let s of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.85), silkRibbonMat);
      tail.position.set(s * 0.34, 0.03, 0.56);
      tail.rotation.set(0.22, s * 0.32, 0);
      bowRoot.add(tail);
    }

    // Broche central dorado con gema perlada
    const broochBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 20), goldMat);
    broochBase.position.y = 0.24;
    const broochGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), pearlMat);
    broochGem.position.y = 0.34;
    bowRoot.add(broochBase, broochGem);

    // Etiqueta colgante 3D ("Para Mi Amochi • 26·12")
    const tagPivot = new THREE.Group();
    tagPivot.position.set(0.95, 0.08, 1.22);
    lidGroup.add(tagPivot);

    const tagCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 8), goldMat);
    tagCord.position.y = -0.16;
    tagPivot.add(tagCord);

    const tagTex = createGiftTagTexture();
    const tagCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.38, 0.03),
      new THREE.MeshBasicMaterial({ map: tagTex })
    );
    tagCard.position.set(0.1, -0.42, 0.03);
    tagCard.rotation.z = -0.14;
    tagPivot.add(tagCard);

    // --- PARTÍCULAS ORBITALES Y EXPLOSIÓN 3D AL ABRIR ---
    const orbitSparkles = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.065, 0);
    for (let i = 0; i < 26; i++) {
      const col = i % 3 === 0 ? 0x2ef2d5 : i % 3 === 1 ? 0xfbbf24 : 0xff6b9d;
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: col }));
      const angle = (i / 26) * Math.PI * 2;
      const radius = 1.95 + (i % 4) * 0.26;
      m.userData = { angle, radius, yBase: (Math.random() - 0.5) * 2.1, speed: 0.55 + Math.random() * 0.65 };
      scene.add(m);
      orbitSparkles.push(m);
    }

    // Fuente 3D de confeti/estrellas que salen disparadas de adentro al toque 3
    const eruptionItems = [];
    const eruptColors = [0x2ef2d5, 0xff6b9d, 0xfbbf24, 0xc084fc, 0xffffff];
    for (let i = 0; i < 55; i++) {
      const geo =
        i % 2 === 0 ? new THREE.BoxGeometry(0.12, 0.03, 0.22) : new THREE.SphereGeometry(0.065, 10, 10);
      const p = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: eruptColors[i % eruptColors.length], transparent: true, opacity: 0 })
      );
      p.userData = { active: false, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, life: 0 };
      scene.add(p);
      eruptionItems.push(p);
    }

    function launch3DEruption() {
      eruptionItems.forEach((p) => {
        const ang = Math.random() * Math.PI * 2;
        const spread = 0.02 + Math.random() * 0.075;
        p.position.set((Math.random() - 0.5) * 0.6, 0.65, (Math.random() - 0.5) * 0.6);
        p.userData.vx = Math.cos(ang) * spread;
        p.userData.vz = Math.sin(ang) * spread;
        p.userData.vy = 0.09 + Math.random() * 0.11;
        p.userData.rx = (Math.random() - 0.5) * 0.25;
        p.userData.ry = (Math.random() - 0.5) * 0.25;
        p.userData.life = 1;
        p.userData.active = true;
        p.material.opacity = 1;
      });
    }

    // Estado de animación física de la caja
    let taps = 0;
    let shakePower = 0;
    let jumpVel = 0;
    let jumpY = 0;
    let squash = 0;
    let spinBoost = 0;
    let rotY = 0.45;
    let opening = false;
    let openProgress = 0;
    let running = false;
    let rafId = null;

    // Permitir arrastrar el regalo para admirarlo en 3D
    let dragging = false;
    let lastPointerX = 0;
    let dragMoved = false;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragMoved = false;
      lastPointerX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointerX;
      if (Math.abs(dx) > 4) dragMoved = true;
      lastPointerX = e.clientX;
      rotY += dx * 0.012;
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    function resetState() {
      taps = 0;
      shakePower = 0;
      jumpVel = 0;
      jumpY = 0;
      squash = 0;
      spinBoost = 0;
      opening = false;
      openProgress = 0;
      innerMagicLight.intensity = 0;
      lidGroup.position.set(0, 0.82, 0);
      lidGroup.rotation.set(0, 0, 0);
      sideRibbonsGroup.scale.set(1, 1, 1);
      sideRibbonsGroup.visible = true;
      treasureGroup.scale.setScalar(0.01);
      treasureGroup.position.set(0, 0.2, 0);
      camera.position.set(0, 2.35, 6.1);
      eruptionItems.forEach((p) => {
        p.userData.active = false;
        p.material.opacity = 0;
      });
      if (tapCountEl) tapCountEl.textContent = '0';
      if (hintEl) hintEl.innerHTML = 'Toca el regalo 3D para abrirlo (<span id="giftTapCount">0</span>/3) 🎁';
    }

    function triggerTap() {
      if (opening) return;
      taps++;
      window.triggerHaptic?.(taps >= 3 ? [40, 30, 70] : 25);

      const liveTapSpan = document.getElementById('giftTapCount');
      if (liveTapSpan) liveTapSpan.textContent = String(Math.min(taps, 3));

      // Física jugosa y muy notoria en cada toque: squash + salto alto + giro rápido + luz filtrándose
      squash = 0.26;
      jumpVel = 0.14 + taps * 0.035;
      shakePower = 0.34 + taps * 0.08;
      spinBoost = 0.2 + taps * 0.08;
      innerMagicLight.intensity = taps * 2.2;

      if (taps === 1 && hintEl) {
        hintEl.innerHTML = '✨ ¡Algo brilla adentro! Sigue tocando (<span id="giftTapCount">1</span>/3) ✨';
      } else if (taps === 2 && hintEl) {
        hintEl.innerHTML = '🔥 ¡Un toque más para desatar el lazo! (<span id="giftTapCount">2</span>/3) 🎁';
      }

      if (typeof confetti === 'function') {
        confetti({
          particleCount: 30 + taps * 15,
          spread: 68,
          origin: { y: 0.55 },
          colors: ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc'],
        });
      }

      if (taps >= 3) {
        opening = true;
        innerMagicLight.intensity = 7.5;
        launch3DEruption();
        if (hintEl) hintEl.textContent = '🎉 ¡FELIZ CUMPLEAÑOS MI AMOCHI! 🎉';

        if (typeof confetti === 'function') {
          const colors = ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc', '#ffffff'];
          confetti({ particleCount: 160, spread: 120, origin: { y: 0.52 }, colors });
          setTimeout(() => confetti({ particleCount: 100, spread: 100, origin: { y: 0.45 }, colors }), 450);
        }

        setTimeout(() => {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
          onUnwrapped();
        }, 1650);
      }
    }

    canvas.addEventListener('click', () => {
      if (!dragMoved) triggerTap();
    });
    if (openBtn) {
      openBtn.addEventListener('click', () => triggerTap());
    }

    const clock = new THREE.Clock();
    function animate() {
      if (!running) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Rotación suave + impulso al tocar
      rotY += 0.009 + spinBoost;
      spinBoost *= 0.91;
      giftGroup.rotation.y = rotY;

      // Salto con gravedad y rebote elástico
      jumpY += jumpVel;
      if (jumpY > 0) {
        jumpVel -= 0.011;
      } else {
        jumpY = 0;
        jumpVel = 0;
      }

      // Squash & Stretch caricaturesco pero elegante
      squash *= 0.84;
      const sx = 1 + squash * 0.65;
      const sy = 1 - squash * 0.55;
      giftGroup.scale.set(sx, sy, sx);

      const idleFloat = Math.sin(t * 2.3) * 0.11;
      giftGroup.position.y = idleFloat + jumpY;
      shadowRing.scale.setScalar(Math.max(0.65, 1 - (idleFloat + jumpY) * 0.25));

      // Sacudida de la caja y balanceo realista de la etiqueta colgante
      if (shakePower > 0.004) {
        giftGroup.rotation.z = Math.sin(t * 46) * shakePower;
        giftGroup.rotation.x = Math.cos(t * 38) * shakePower * 0.45;
        tagPivot.rotation.z = Math.sin(t * 35) * shakePower * 1.8;
        shakePower *= 0.9;
      } else {
        giftGroup.rotation.z = 0;
        giftGroup.rotation.x = 0;
        tagPivot.rotation.z = Math.sin(t * 2.8) * 0.08;
      }

      // Entreabrir la tapa ligeramente en los toques 1 y 2 para dejar escapar luz mágica
      if (!opening && taps > 0) {
        const peekLift = taps * 0.11 + Math.sin(t * 14) * 0.025;
        lidGroup.position.y = 0.82 + peekLift;
        lidGroup.rotation.z = Math.sin(t * 16) * 0.06 * taps;
      }

      // Apertura épica en el toque 3
      if (opening) {
        openProgress = Math.min(openProgress + 0.028, 1);
        const ease = 1 - Math.pow(1 - openProgress, 3);

        // Las cintas laterales se desatan/expanden
        sideRibbonsGroup.scale.set(1 + ease * 0.5, 1 - ease * 0.7, 1 + ease * 0.5);
        if (openProgress > 0.45) sideRibbonsGroup.visible = false;

        // La tapa sale volando girando en 3D
        lidGroup.position.y = 0.95 + ease * 3.6;
        lidGroup.position.x = ease * 1.35;
        lidGroup.rotation.z = -ease * 1.45;
        lidGroup.rotation.x = -ease * 1.1;

        // El corazón de cristal Lagoona emerge brillando del centro
        const heartEase = Math.min(1, openProgress * 1.45);
        treasureGroup.scale.setScalar(0.05 + heartEase * 1.18);
        treasureGroup.position.y = 0.35 + heartEase * 1.55;
        treasureGroup.rotation.y = t * 3.2;
        heartHalo.rotation.x = t * 2.4;

        // Acercamiento cinematográfico suave de cámara
        camera.position.z = 6.1 - ease * 1.05;
        camera.lookAt(0, 0.45 + ease * 0.65, 0);
      }

      // Partículas de la explosión 3D
      eruptionItems.forEach((p) => {
        if (p.userData.active && p.userData.life > 0) {
          p.position.x += p.userData.vx;
          p.position.y += p.userData.vy;
          p.position.z += p.userData.vz;
          p.userData.vy -= 0.0032;
          p.rotation.x += p.userData.rx;
          p.rotation.y += p.userData.ry;
          p.userData.life -= 0.013;
          p.material.opacity = Math.max(0, p.userData.life);
        }
      });

      // Estrellitas orbitando
      orbitSparkles.forEach((s) => {
        const a = s.userData.angle + t * s.userData.speed;
        s.position.set(
          Math.cos(a) * s.userData.radius,
          s.userData.yBase + Math.sin(t * 2.2 + a) * 0.25,
          Math.sin(a) * s.userData.radius
        );
        s.rotation.y = t * 2;
        s.rotation.x = t * 1.5;
      });

      renderer.render(scene, camera);
    }

    function startAndShow() {
      syncSize();
      resetState();
      if (!running) {
        running = true;
        clock.start();
        animate();
      }
    }

    window.addEventListener('resize', () => {
      if (running) syncSize();
    });

    return { startAndShow };
  }

  // ---------------------------------------------------------
  // Helper: Textura Canvas para las Banderillas de la Torta
  // ---------------------------------------------------------
  function createFlagTexture(label, bg1, bg2, borderHex) {
    const cv = document.createElement('canvas');
    cv.width = 280;
    cv.height = 116;
    const ctx = cv.getContext('2d');

    // Forma de banderilla redondeada elegante (se lee perfecto por ambos lados)
    const x = 8, y = 10, w = 264, h = 96, r = 22;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, 270, 116);
    grad.addColorStop(0, bg1);
    grad.addColorStop(1, bg2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 5;
    ctx.strokeStyle = borderHex || '#ffffff';
    ctx.stroke();

    // Texto nítido
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 31px "Outfit", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 6;
    ctx.fillText(label, 140, 60);

    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  // ---------------------------------------------------------
  // 2. TORTA DE CUMPLEAÑOS LAGOONA BLUE GLAM 3D + BANDERILLAS
  // ---------------------------------------------------------
  function initBirthdayCake(onBlownOut, onInteract) {
    const canvas = document.getElementById('cakeCanvas');
    if (!canvas || typeof THREE === 'undefined') return { blowOut: () => {}, relight: () => {} };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, canvas.clientWidth / Math.max(canvas.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 3.5, 8.5);
    camera.lookAt(0, 1.25, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    // Iluminación glam oceánica
    scene.add(new THREE.AmbientLight(0xdff8ff, 0.88));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(5, 9, 6);
    scene.add(keyLight);

    const aquaRim = new THREE.PointLight(0x2ef2d5, 2.4, 18);
    aquaRim.position.set(-4.5, 3.2, 4);
    scene.add(aquaRim);

    const coralRim = new THREE.PointLight(0xff6b9d, 2.2, 18);
    coralRim.position.set(4.5, 2.5, 3.5);
    scene.add(coralRim);

    const candleGlowLight = new THREE.PointLight(0xffb74d, 2.8, 14);
    candleGlowLight.position.set(0, 4.1, 0.5);
    scene.add(candleGlowLight);

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Materiales Lagoona Glam
    const pedestalMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.65, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.18 });
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.38, roughness: 0.14 });
    const tier1Mat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.34, metalness: 0.14 });
    const tier2Mat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.3, metalness: 0.16 });
    const tier3Mat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.3, metalness: 0.15 });
    const coralGlazeMat = new THREE.MeshStandardMaterial({ color: 0xff6b9d, roughness: 0.16, metalness: 0.12 });
    const aquaGlazeMat = new THREE.MeshStandardMaterial({ color: 0x2ef2d5, roughness: 0.16, metalness: 0.18 });
    const lavenderCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.45,
    });

    // Pedestal elegante
    const pedFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.55, 0.36, 40), pedestalMat);
    pedFoot.position.y = -0.78;
    cakeGroup.add(pedFoot);

    const pedPlate = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.35, 0.22, 56), pedestalMat);
    pedPlate.position.y = -0.46;
    cakeGroup.add(pedPlate);

    const plateGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(2.73, 0.05, 12, 56), goldMat);
    plateGoldTrim.rotation.x = Math.PI / 2;
    plateGoldTrim.position.y = -0.36;
    cakeGroup.add(plateGoldTrim);

    function addDrips(radius, topY, count, mat) {
      const topRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.1, 14, 52), mat);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.y = topY;
      cakeGroup.add(topRing);

      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const dripLen = 0.2 + (i % 3) * 0.14;
        const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, dripLen, 6, 10), mat);
        drip.position.set(Math.cos(a) * (radius + 0.02), topY - dripLen * 0.55 - 0.05, Math.sin(a) * (radius + 0.02));
        cakeGroup.add(drip);
      }
    }

    function addPearlRing(radius, y, count, size, mat) {
      const geo = new THREE.SphereGeometry(size, 12, 12);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const p = new THREE.Mesh(geo, mat);
        p.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
        cakeGroup.add(p);
      }
    }

    function addShellGems(radius, y, count, mat) {
      const geo = new THREE.OctahedronGeometry(0.12, 0);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const gem = new THREE.Mesh(geo, mat);
        gem.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
        gem.rotation.set(0.4, -a, 0.25);
        gem.scale.set(1.1, 1.35, 0.55);
        cakeGroup.add(gem);
      }
    }

    // --- PISO 1 (Base Océano Profundo) ---
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.28, 1.05, 56), tier1Mat);
    tier1.position.y = 0.18;
    cakeGroup.add(tier1);
    addPearlRing(2.29, -0.28, 28, 0.095, pearlMat);
    addDrips(2.22, 0.69, 22, coralGlazeMat);
    addShellGems(2.26, 0.15, 10, lavenderCrystalMat);

    // --- PISO 2 (Medio Lagoona Aqua) ---
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.68, 0.92, 56), tier2Mat);
    tier2.position.y = 1.15;
    cakeGroup.add(tier2);
    addPearlRing(1.69, 0.74, 22, 0.085, goldMat);
    addDrips(1.62, 1.6, 16, aquaGlazeMat);
    addShellGems(1.66, 1.14, 8, coralGlazeMat);

    // --- PISO 3 (Cima Coral Pearl Pink) ---
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.78, 56), tier3Mat);
    tier3.position.y = 2.0;
    cakeGroup.add(tier3);
    addPearlRing(1.13, 1.66, 16, 0.075, pearlMat);
    addDrips(1.06, 2.38, 12, goldMat);

    // =========================================================
    // BANDERILLAS PERSONALIZADAS EN LA TORTA 3D
    // (Excel, SAP, Huancayork, Tú y Yo, Cusi, Frijol, Bolillo, Lagoona)
    // =========================================================
    const flagSpecs = [
      // Piso 1 (borde exterior a altura y = 0.72)
      { label: '💖 Tú y Yo', bg1: '#ec4899', bg2: '#be185d', border: '#fde68a', tierR: 1.94, baseY: 0.68, angleDeg: 15 },
      { label: '💚 Excel', bg1: '#16a34a', bg2: '#15803d', border: '#bbf7d0', tierR: 1.94, baseY: 0.68, angleDeg: 87 },
      { label: '🏔️ Huancayork', bg1: '#f59e0b', bg2: '#b45309', border: '#fef3c7', tierR: 1.94, baseY: 0.68, angleDeg: 159 },
      { label: '💙 SAP', bg1: '#0284c7', bg2: '#1e40af', border: '#bae6fd', tierR: 1.94, baseY: 0.68, angleDeg: 231 },
      { label: '🫧 Lagoona', bg1: '#14b8a6', bg2: '#0e7490', border: '#99f6e4', tierR: 1.94, baseY: 0.68, angleDeg: 303 },
      // Piso 2 (borde medio a altura y = 1.60)
      { label: '👑 Cusi', bg1: '#a855f7', bg2: '#7e22ce', border: '#f3e8ff', tierR: 1.36, baseY: 1.58, angleDeg: 50 },
      { label: '🐾 Frijol', bg1: '#06b6d4', bg2: '#0369a1', border: '#cffafe', tierR: 1.36, baseY: 1.58, angleDeg: 170 },
      { label: '🍞 Bolillo', bg1: '#eab308', bg2: '#ca8a04', border: '#fef9c3', tierR: 1.36, baseY: 1.58, angleDeg: 290 },
    ];

    const flagMeshes = [];
    flagSpecs.forEach((spec, idx) => {
      const rad = (spec.angleDeg * Math.PI) / 180;
      const fx = Math.cos(rad) * spec.tierR;
      const fz = Math.sin(rad) * spec.tierR;

      const flagHolder = new THREE.Group();
      flagHolder.position.set(fx, spec.baseY, fz);
      // Orientar hacia afuera del pastel para que se lea perfecto al girar
      flagHolder.rotation.y = -rad + Math.PI / 2;

      // Palito dorado de la banderilla
      const poleH = 0.72;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, poleH, 10), goldMat);
      pole.position.y = poleH / 2;
      flagHolder.add(pole);

      // Esferita dorada arriba del palito
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), goldMat);
      finial.position.y = poleH + 0.02;
      flagHolder.add(finial);

      // Banderilla legible al derecho por ambos lados (frente y dorso sin espejo)
      const tex = createFlagTexture(spec.label, spec.bg1, spec.bg2, spec.border);
      const flagMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.FrontSide,
      });
      const flagW = 0.84;
      const flagH = 0.35;
      const bannerGroup = new THREE.Group();
      bannerGroup.position.set(flagW / 2 + 0.015, poleH - flagH / 2 - 0.03, 0);

      const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(flagW, flagH), flagMat);
      frontPlane.position.z = 0.003;
      const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(flagW, flagH), flagMat);
      backPlane.rotation.y = Math.PI;
      backPlane.position.z = -0.003;

      bannerGroup.add(frontPlane, backPlane);
      bannerGroup.userData = { baseRotY: 0.16, phase: idx * 0.9 };
      flagHolder.add(bannerGroup);

      // Inclinar ligeramente hacia afuera para que luzca genial desde cualquier ángulo
      flagHolder.rotation.x = 0.1;

      cakeGroup.add(flagHolder);
      flagMeshes.push(bannerGroup);
    });

    // --- TOPPER CENTRAL FLOTANTE ---
    const topperGroup = new THREE.Group();
    topperGroup.position.set(0, 3.05, 0);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), lavenderCrystalMat);
    crystal.scale.set(1, 1.35, 0.75);
    const topperHalo = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 10, 32), goldMat);
    topperHalo.rotation.x = Math.PI / 2.6;
    topperGroup.add(crystal, topperHalo);
    cakeGroup.add(topperGroup);

    // --- 7 VELITAS FESTIVAS EN ANILLO ---
    const flames = [];
    const smokes = [];
    const candleColors = [0x2ef2d5, 0xfbbf24, 0xff6b9d, 0xc084fc, 0x38bdf8, 0xfde047, 0x5eead4];
    const numCandles = 7;

    for (let i = 0; i < numCandles; i++) {
      const a = (i / numCandles) * Math.PI * 2;
      const r = 0.74;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r;

      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.74, 16),
        new THREE.MeshStandardMaterial({ color: candleColors[i], roughness: 0.25, metalness: 0.12 })
      );
      candle.position.set(cx, 2.75, cz);
      cakeGroup.add(candle);

      const holder = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 16), goldMat);
      holder.rotation.x = Math.PI / 2;
      holder.position.set(cx, 2.41, cz);
      cakeGroup.add(holder);

      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.013, 0.1, 8),
        new THREE.MeshBasicMaterial({ color: 0x1e293b })
      );
      wick.position.set(cx, 3.16, cz);
      cakeGroup.add(wick);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(cx, 3.3, cz);

      const outerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.095, 0.3, 14),
        new THREE.MeshBasicMaterial({ color: 0xff8c00 })
      );
      const innerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.052, 0.18, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff8c4 })
      );
      innerFlame.position.y = -0.03;

      const flameHalo = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.25 })
      );

      flameGroup.add(outerFlame, innerFlame, flameHalo);
      flameGroup.userData = { phase: i * 1.1 };
      cakeGroup.add(flameGroup);
      flames.push(flameGroup);

      const smoke = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0 })
      );
      smoke.position.set(cx, 3.25, cz);
      smoke.userData = { baseY: 3.25, active: false, life: 0 };
      cakeGroup.add(smoke);
      smokes.push(smoke);
    }

    // Burbujas Lagoona orbitando
    const bubbles = [];
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.35,
    });
    for (let i = 0; i < 24; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + Math.random() * 0.11, 14, 14), bubbleMat);
      const ang = (i / 24) * Math.PI * 2;
      const rad = 2.85 + Math.random() * 1.45;
      b.userData = { ang, rad, y: -0.6 + Math.random() * 4.4, speed: 0.3 + Math.random() * 0.5 };
      scene.add(b);
      bubbles.push(b);
    }

    // Fuegos artificiales 3D al apagar las velas
    const burstParticles = [];
    const burstColors = [0x2ef2d5, 0xff6b9d, 0xfbbf24, 0xc084fc, 0xffffff];
    for (let i = 0; i < 44; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: burstColors[i % burstColors.length], transparent: true, opacity: 0 })
      );
      p.userData = { active: false, vx: 0, vy: 0, vz: 0, life: 0 };
      scene.add(p);
      burstParticles.push(p);
    }

    function trigger3DFireworks() {
      burstParticles.forEach((p) => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.7;
        const spd = 0.05 + Math.random() * 0.09;
        p.position.set(0, 3.2, 0);
        p.userData.vx = Math.sin(phi) * Math.cos(theta) * spd;
        p.userData.vy = Math.cos(phi) * spd + 0.03;
        p.userData.vz = Math.sin(phi) * Math.sin(theta) * spd;
        p.userData.life = 1;
        p.userData.active = true;
        p.material.opacity = 1;
      });
    }

    // Interacción arrastrar para rotar 360°
    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0;
    let autoSpin = true;

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      autoSpin = false;
      prevX = e.clientX;
      if (onInteract) onInteract();
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetRotY += dx * 0.012;
    });
    window.addEventListener('pointerup', () => {
      isDragging = false;
    });

    let candlesLit = true;

    function blowOut() {
      if (!candlesLit) return;
      candlesLit = false;
      window.triggerHaptic?.([50, 30, 70]);
      flames.forEach((f) => (f.visible = false));
      candleGlowLight.intensity = 0;
      smokes.forEach((s) => {
        s.userData.active = true;
        s.userData.life = 1;
        s.position.y = s.userData.baseY;
        s.material.opacity = 0.65;
      });
      trigger3DFireworks();

      if (typeof confetti === 'function') {
        const colors = ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc', '#ffffff'];
        confetti({ particleCount: 160, spread: 115, origin: { y: 0.6 }, colors });
        setTimeout(() => confetti({ particleCount: 95, angle: 60, spread: 75, origin: { x: 0.1, y: 0.65 }, colors }), 280);
        setTimeout(() => confetti({ particleCount: 95, angle: 120, spread: 75, origin: { x: 0.9, y: 0.65 }, colors }), 520);
      }
      if (onBlownOut) onBlownOut();
    }

    function relight() {
      candlesLit = true;
      flames.forEach((f) => (f.visible = true));
      candleGlowLight.intensity = 2.8;
      smokes.forEach((s) => {
        s.userData.active = false;
        s.material.opacity = 0;
      });
    }

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoSpin) targetRotY += 0.0042;
      cakeGroup.rotation.y += (targetRotY - cakeGroup.rotation.y) * 0.08;

      topperGroup.position.y = 3.08 + Math.sin(t * 2.5) * 0.08;
      topperGroup.rotation.y = t * 1.4;

      // Suave ondeo de las banderillas con la brisa
      flagMeshes.forEach((fm) => {
        fm.rotation.y = fm.userData.baseRotY + Math.sin(t * 3.2 + fm.userData.phase) * 0.1;
      });

      if (candlesLit) {
        flames.forEach((f) => {
          const flick = Math.sin(t * 15 + f.userData.phase) * 0.16;
          f.scale.set(1 + flick * 0.35, 1 + flick, 1 + flick * 0.35);
          f.rotation.z = Math.sin(t * 11 + f.userData.phase) * 0.12;
        });
        candleGlowLight.intensity = 2.6 + Math.sin(t * 13) * 0.32;
      } else {
        smokes.forEach((s) => {
          if (s.userData.active && s.userData.life > 0) {
            s.userData.life -= 0.014;
            s.position.y += 0.02;
            s.scale.setScalar(1 + (1 - s.userData.life) * 1.5);
            s.material.opacity = Math.max(0, s.userData.life * 0.65);
          }
        });
      }

      burstParticles.forEach((p) => {
        if (p.userData.active && p.userData.life > 0) {
          p.position.x += p.userData.vx;
          p.position.y += p.userData.vy;
          p.position.z += p.userData.vz;
          p.userData.vy -= 0.0018;
          p.userData.life -= 0.015;
          p.material.opacity = Math.max(0, p.userData.life);
        }
      });

      bubbles.forEach((b) => {
        b.userData.y += 0.007 * b.userData.speed;
        if (b.userData.y > 4.2) b.userData.y = -0.6;
        const a = b.userData.ang + t * 0.28 * b.userData.speed;
        b.position.set(Math.cos(a) * b.userData.rad, b.userData.y, Math.sin(a) * b.userData.rad);
      });

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    });

    return { blowOut, relight };
  }

  return { initGiftBox, initBirthdayCake };
})();
