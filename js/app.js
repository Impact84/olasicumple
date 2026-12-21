/* =========================================================
   APP PRINCIPAL:
   - Burbujas Lagoona en el fondo
   - Easter Egg Global al hacer clic: "Amochi" / "Mi Amochi"
   - Intro 3D + Cuenta regresiva al 26 de Diciembre
   - Interacciones de Michis & Mapa Cajamarca-Lima-Huancayork
   - Galería 3D Coverflow + Lightbox
   - Reproductor Vinilo + Mini Player
   - Carta 3D + Deseos flotantes
   - Gran Cierre: Torta 3D con Banderillas + Canción automática + Micrófono
========================================================= */

// Helper global de vibración suave (Android / dispositivos táctiles compatibles)
window.triggerHaptic = function (pattern = 20) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch {
    // Ignorar si el navegador bloquea vibración
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initBackgroundBubbles();
  initAmochiClickEasterEgg();
  initNavbarAndReveal();
  initTiltCards();

  const player = initMusicPlayer();

  // Inicializar minijuegos, galería, mapa, carta y torta (permanecen ocultos mientras body.is-locked esté activo)
  initMichisSection();
  const distanceCtrl = initDistanceMap(player);
  initGameTabs();

  let catcherCtrl = null;
  let balloonsCtrl = null;
  let couponsCtrl = null;
  if (window.BirthdayGames) {
    catcherCtrl = window.BirthdayGames.initMichiCatcher();
    balloonsCtrl = window.BirthdayGames.initSecretBalloons();
    couponsCtrl = window.BirthdayGames.initScratchCoupons();
  }

  initGallery3D(player);
  initLetterAndWishes();
  initCakeSection(player);

  // =========================================================
  // FLUJO DE BLOQUEO HASTA EL 26 DE DICIEMBRE -> REGALO 3D -> WEB COMPLETA
  // + MODO SECRETO DE DESARROLLADOR
  // =========================================================
  const introEl = document.getElementById('gift-intro');
  const devPill = document.getElementById('devModePill');
  const devReplayGiftBtn = document.getElementById('devReplayGiftBtn');
  const devResetAllBtn = document.getElementById('devResetAllBtn');
  const devRelockBtn = document.getElementById('devRelockBtn');

  let siteUnlocked = false;
  let giftPromptShown = false;
  let devBypassActive = false;

  const giftBoxCtrl = window.Scene3D
    ? window.Scene3D.initGiftBox(() => {
        // Cuando termina de abrirse el regalo 3D: cerrar overlay, desbloquear toda la web y arrancar música
        if (introEl) {
          introEl.classList.add('closing');
          setTimeout(() => introEl.classList.add('hidden'), 750);
        }
        unlockFullExperience(true);
      })
    : { startAndShow: () => unlockFullExperience(true) };

  function showGiftBoxStage() {
    if (!introEl) {
      unlockFullExperience(true);
      return;
    }
    giftPromptShown = true;
    introEl.classList.remove('hidden', 'closing');
    // Esperar un frame para que el canvas tenga dimensiones reales antes de renderizar en 3D
    requestAnimationFrame(() => {
      giftBoxCtrl.startAndShow();
    });
  }

  function unlockFullExperience(playMusic = true) {
    siteUnlocked = true;
    document.body.classList.remove('is-locked');

    // Recalcular tamaños de canvas que estaban ocultos (Torta 3D, Cupones Raspa y Gana, Globos, Galería)
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
      if (couponsCtrl && couponsCtrl.refresh) couponsCtrl.refresh();
      if (balloonsCtrl && balloonsCtrl.refresh) balloonsCtrl.refresh();
    });

    if (playMusic) player.tryPlay();
  }

  function relockExperience() {
    siteUnlocked = false;
    giftPromptShown = false;
    devBypassActive = false;
    document.body.classList.add('is-locked');
    if (introEl) introEl.classList.add('hidden');
    if (devPill) devPill.classList.add('hidden');
    player.pause();
    const cakeAudio = document.getElementById('cakeAudioPlayer');
    if (cakeAudio) cakeAudio.pause();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function activateDevAccess() {
    devBypassActive = true;
    if (devPill) devPill.classList.remove('hidden');
    showGiftBoxStage();
  }

  if (devReplayGiftBtn) {
    devReplayGiftBtn.addEventListener('click', () => showGiftBoxStage());
  }
  if (devResetAllBtn) {
    devResetAllBtn.addEventListener('click', () => {
      localStorage.removeItem('andrea_kisses');
      localStorage.removeItem('andrea_hugs');
      localStorage.removeItem('andrea_catcher_best');
      localStorage.removeItem('andrea_reward_unlocked');
      if (distanceCtrl && distanceCtrl.reset) distanceCtrl.reset();
      if (catcherCtrl && catcherCtrl.reset) catcherCtrl.reset();
      if (balloonsCtrl && balloonsCtrl.refresh) balloonsCtrl.refresh();

      const originalText = devResetAllBtn.textContent;
      devResetAllBtn.textContent = '✅ Reiniciado';
      devResetAllBtn.disabled = true;
      setTimeout(() => {
        devResetAllBtn.textContent = originalText;
        devResetAllBtn.disabled = false;
      }, 1400);
    });
  }
  if (devRelockBtn) {
    devRelockBtn.addEventListener('click', () => relockExperience());
  }

  // Cuenta regresiva conectada al regalo 3D + accesos secretos de desarrollador
  initCountdown({
    isDevUnlocked: () => devBypassActive || siteUnlocked,
    onCountdownReached: () => {
      if (!siteUnlocked && !giftPromptShown) {
        showGiftBoxStage();
      }
    },
  });

  initSecretDeveloperTriggers(activateDevAccess);
});

/* =========================================================
   EASTER EGG GLOBAL AL HACER CLIC: "Amochi" (De Olasi)
========================================================= */
function initAmochiClickEasterEgg() {
  let toggleLabel = false;

  document.addEventListener('click', (e) => {
    // No mostrar el easter egg mientras la web esté bloqueada antes del 26
    if (document.body.classList.contains('is-locked')) return;
    // Evitar estampar cuando interactúa con botones, enlaces, inputs, globos o canvas interactivos
    if (
      e.target.closest('button') ||
      e.target.closest('a') ||
      e.target.closest('input') ||
      e.target.closest('canvas') ||
      e.target.closest('.gift-intro') ||
      e.target.closest('.envelope-3d') ||
      e.target.closest('.c3d-card')
    ) {
      return;
    }

    const stamp = document.createElement('div');
    stamp.className = 'amochi-click-stamp';

    const uniqueId = 'amochi-curve-' + Math.random().toString(36).slice(2, 9);
    const label = toggleLabel ? 'Mi Amochi' : 'Amochi';
    const strokeColor = toggleLabel ? '#ff6b9d' : '#2ef2d5';
    toggleLabel = !toggleLabel;

    stamp.innerHTML = `
      <svg viewBox="0 0 130 95" width="92" height="68" style="overflow: visible; filter: drop-shadow(0 2px 8px ${strokeColor});">
        <path id="${uniqueId}" d="M 14 72 Q 65 12 116 72" fill="transparent" />
        <text font-family="'Outfit', sans-serif" font-size="21" fill="${strokeColor}" font-weight="800" letter-spacing="0.5">
          <textPath href="#${uniqueId}" startOffset="50%" text-anchor="middle">${label} 💖</textPath>
        </text>
      </svg>
    `;

    stamp.style.left = `${e.pageX}px`;
    stamp.style.top = `${e.pageY}px`;
    document.body.appendChild(stamp);

    setTimeout(() => stamp.remove(), 1550);
  });
}

/* =========================================================
   FONDO ANIMADO DE BURBUJAS LAGOONA & BRILLOS
========================================================= */
function initBackgroundBubbles() {
  const canvas = document.getElementById('bgBubblesCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const bubbles = Array.from({ length: 42 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 3 + Math.random() * 14,
    vy: 0.25 + Math.random() * 0.65,
    vx: (Math.random() - 0.5) * 0.35,
    hue: Math.random() > 0.45 ? '46, 242, 213' : Math.random() > 0.4 ? '255, 107, 157' : '192, 132, 252',
    alpha: 0.1 + Math.random() * 0.25,
  }));

  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    bubbles.forEach((b) => {
      b.y -= b.vy;
      b.x += b.vx + Math.sin(b.y * 0.01) * 0.2;
      if (b.y < -30) {
        b.y = canvas.height + 30;
        b.x = Math.random() * canvas.width;
      }

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${b.hue}, ${b.alpha + 0.18})`;
      ctx.fillStyle = `rgba(${b.hue}, ${b.alpha * 0.42})`;
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha + 0.25})`;
      ctx.fill();
    });
  }
  animate();
}

/* =========================================================
   NAVBAR MÓVIL + SCROLL REVEAL
========================================================= */
function initNavbarAndReveal() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const progressBar = document.getElementById('scrollProgressBar');
  const navAnchors = navLinks ? Array.from(navLinks.querySelectorAll('a[href^="#"]')) : [];
  const sectionTargets = navAnchors
    .map((a) => {
      const id = a.getAttribute('href').slice(1);
      return { link: a, el: document.getElementById(id) };
    })
    .filter((item) => item.el);

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  let scrollTicking = false;
  function updateScrollUI() {
    scrollTicking = false;
    const isLocked = document.body.classList.contains('is-locked');

    if (isLocked) {
      if (progressBar) progressBar.style.width = '0%';
      sectionTargets.forEach((item, idx) => {
        item.link.classList.toggle('active', idx === 0);
      });
      return;
    }

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;

    const probeY = scrollTop + window.innerHeight * 0.34;
    let activeItem = sectionTargets[0];
    for (const item of sectionTargets) {
      if (item.el.offsetParent === null) continue;
      if (item.el.offsetTop <= probeY) activeItem = item;
    }
    sectionTargets.forEach((item) => {
      item.link.classList.toggle('active', item === activeItem);
    });
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollUI();

  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => observer.observe(el));
}

/* =========================================================
   EFECTO 3D TILT + BRILLO PERLADO (SOLO DISPOSITIVOS CON HOVER)
========================================================= */
function initTiltCards() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cards = document.querySelectorAll('.tilt-card, .kpi-item');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 14; // máx ±7°
      const rotX = (0.5 - py) * 14;

      card.style.transition = 'transform 0.08s ease-out';
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-opacity', '1');
    });

    card.addEventListener('pointerleave', () => {
      card.style.transition = 'transform 0.35s ease, border-color 0.25s ease, box-shadow 0.25s ease';
      card.style.transform = '';
      card.style.setProperty('--glare-opacity', '0');
    });
  });
}

/* =========================================================
   ACCESOS SECRETOS DE DESARROLLADOR (OCULTOS PARA ELLA)
   1. Teclado: Ctrl + Shift + U  o  escribir "amochi26"
   2. URL: ?dev=1
========================================================= */
function initSecretDeveloperTriggers(onTriggerDev) {
  // 1. Parámetro URL ?dev=1
  const params = new URLSearchParams(window.location.search);
  if (params.get('dev') === '1') {
    onTriggerDev();
  }

  // 2. Atajo Ctrl + Shift + U o escribir la clave "amochi26"
  let typedBuffer = '';
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'U' || e.key === 'u')) {
      e.preventDefault();
      onTriggerDev();
      return;
    }
    if (e.key && e.key.length === 1) {
      typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-8);
      if (typedBuffer === 'amochi26') {
        typedBuffer = '';
        onTriggerDev();
      }
    }
  });
}

/* =========================================================
   CUENTA REGRESIVA AL 26 DE DICIEMBRE -> ACTIVA EL REGALO 3D
========================================================= */
function initCountdown({ isDevUnlocked, onCountdownReached }) {
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMins');
  const secsEl = document.getElementById('cdSecs');
  const gridEl = document.getElementById('countdownGrid');
  const bannerEl = document.getElementById('birthdayBanner');
  const labelEl = document.getElementById('countdownLabel');

  // Guardamos el texto inicial escrito en index.html (#countdownLabel) para respetarlo siempre
  const defaultCountdownLabel =
    (labelEl && labelEl.textContent.trim()) ||
    'Cuenta regresiva para desbloquear tu sorpresa (26 de Diciembre)';

  // Fecha objetivo: 26 de diciembre de 2026 a las 00:00:00
  const targetBirthday = new Date(2026, 11, 26, 0, 0, 0);

  function update() {
    const now = new Date();
    const isBirthdayReached =
      now >= targetBirthday || (now.getMonth() === 11 && now.getDate() === 26);

    if (isBirthdayReached || (isDevUnlocked && isDevUnlocked())) {
      gridEl.classList.add('hidden');
      bannerEl.classList.remove('hidden');
      labelEl.textContent = '✨ ¡LLEGÓ TU GRAN DÍA, MI AMOCHI! ✨';
      if (isBirthdayReached && onCountdownReached) {
        onCountdownReached();
      }
      return;
    }

    gridEl.classList.remove('hidden');
    bannerEl.classList.add('hidden');
    labelEl.textContent = defaultCountdownLabel;

    const diff = Math.max(0, targetBirthday - now);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minsEl.textContent = String(m).padStart(2, '0');
    secsEl.textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* =========================================================
   SECCIÓN MICHIS + LIGHTBOX DE LA FOTO REUNIÓN
========================================================= */
function initMichisSection() {
  const reunionPhoto = document.getElementById('reunionPhoto');
  if (reunionPhoto) {
    reunionPhoto.addEventListener('click', () => {
      openLightbox(
        reunionPhoto.src,
        reunionPhoto.alt || 'Bolillo, Cusi y Frijol reunidos celebrando el cumpleaños de mi amochi 🎂🐾'
      );
    });
  }

  const reactions = {
    cusi: ['👑 Cusi ronronea: "¡Feliz cumple mami, te queremos!"', '🐟 Cusi exige comidita y mimos para celebrar.'],
    frijol: ['💙 Frijol se enrolla como frijolito y te da cabezazos de cumpleaños.', '🎉 Frijol dice que ya es mejor amigo de Bolillo.'],
    bolillo: ['🍞 Bolillo activa su Ataque Boli para animarte.', '✨ Bolillo jura portarse bien con Cusi y Frijol.'],
  };

  document.querySelectorAll('.michi-profile').forEach((card) => {
    const btn = card.querySelector('.michi-pet-btn');
    const quote = card.querySelector('.michi-quote');
    const id = card.dataset.michi;
    let idx = 0;

    if (btn) {
      btn.addEventListener('click', (e) => {
        const list = reactions[id] || ['🐾 ¡Miau feliz cumple, amochi!'];
        if (quote) quote.textContent = list[idx % list.length];
        idx++;
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 25,
            spread: 55,
            origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
            colors: ['#2ef2d5', '#ff6b9d', '#fbbf24'],
          });
        }
      });
    }
  });
}

/* =========================================================
   MAPA CAJAMARCA <-> LIMA <-> HUANCAYORK (BEsHOS CON AUDIO + COOLDOWN)
========================================================= */
function initDistanceMap(player) {
  const btn = document.getElementById('sendHugBtn');
  const counterEl = document.getElementById('hugCounter');
  const toastEl = document.getElementById('hugToast');
  const burstLayer = document.getElementById('hugBurstLayer');

  const defaultBtnText = (btn && btn.textContent.trim()) || '😘 Enviar besho';
  const defaultToastText =
    (toastEl && toastEl.textContent.trim()) ||
    'Toca el botón para recibir un besho con audio directo desde Cajamarca 😘💌';

  const kissFiles = Array.from(
    { length: 15 },
    (_, i) => `assets/besos/beso_${String(i + 1).padStart(2, '0')}.ogg`
  );
  const kissAudio = new Audio();
  kissAudio.preload = 'auto';

  const COOLDOWN_MS = 2500; // Máximo audio: 2.43s -> cooldown mínimo de 2.5s
  let isCooldown = false;
  let lastIdx = -1;

  // Limpiar clave antigua si existía para empezar limpio como solo "Beshos enviados"
  if (localStorage.getItem('andrea_hugs') !== null) {
    localStorage.removeItem('andrea_hugs');
  }

  let kisses = Number(localStorage.getItem('andrea_kisses') || 0);
  if (counterEl) counterEl.textContent = String(kisses);

  const kissPhrases = [
    '😘 ¡Ahí te va un besazo directo hasta ti mi amor!',
    '💌 Un besho real desde Cajamarca para mi niña hermosa.',
    '💖 ¡Muac! Guardado en tu contador oficial de beshos.',
    '🫧 Un besho viajando a toda velocidad hasta ti.',
    '🥰 Aunque estemos lejos, este besho va con todo mi cariño.',
  ];

  function launchSvgKiss() {
    if (!burstLayer) return;
    const ns = 'http://www.w3.org/2000/svg';
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('font-size', '22');
    text.textContent = '💋';

    const anim = document.createElementNS(ns, 'animateMotion');
    anim.setAttribute('dur', '1.1s');
    anim.setAttribute('fill', 'freeze');
    anim.setAttribute('path', 'M 125 82 Q 190 195 295 220');

    text.appendChild(anim);
    burstLayer.appendChild(text);
    setTimeout(() => text.remove(), 1200);
  }

  if (btn) {
    btn.addEventListener('click', (e) => {
      if (isCooldown) return;
      isCooldown = true;
      window.triggerHaptic?.([20, 30, 20]);
      btn.disabled = true;
      btn.classList.add('on-cooldown');
      btn.textContent = '😘 Enviando besho...';

      kisses++;
      localStorage.setItem('andrea_kisses', String(kisses));
      if (counterEl) counterEl.textContent = String(kisses);
      if (toastEl) toastEl.textContent = kissPhrases[(kisses - 1) % kissPhrases.length];
      launchSvgKiss();

      if (typeof confetti === 'function') {
        confetti({
          particleCount: 38,
          spread: 72,
          origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
          colors: ['#ff6b9d', '#2ef2d5', '#fbbf24'],
        });
      }

      // Elegir un audio aleatorio distinto al anterior
      let idx = Math.floor(Math.random() * kissFiles.length);
      if (idx === lastIdx && kissFiles.length > 1) {
        idx = (idx + 1) % kissFiles.length;
      }
      lastIdx = idx;

      let minTimeDone = false;
      let audioFinished = false;
      let safetyTimer = null;
      let duckRestoreTimer = null;

      function restoreMusicVolume() {
        clearTimeout(duckRestoreTimer);
        if (player && player.setVolume) player.setVolume(1.0);
      }

      function tryReleaseCooldown() {
        if (!minTimeDone || !audioFinished) return;
        clearTimeout(safetyTimer);
        restoreMusicVolume();
        isCooldown = false;
        btn.disabled = false;
        btn.classList.remove('on-cooldown');
        btn.textContent = defaultBtnText;
      }

      function markAudioDone() {
        if (audioFinished) return;
        audioFinished = true;
        restoreMusicVolume();
        tryReleaseCooldown();
      }

      setTimeout(() => {
        minTimeDone = true;
        tryReleaseCooldown();
      }, COOLDOWN_MS);

      safetyTimer = setTimeout(() => {
        minTimeDone = true;
        markAudioDone();
      }, 3500);

      // Bajar suavemente la música de fondo mientras suena el besho
      if (player && player.setVolume) player.setVolume(0.18);
      duckRestoreTimer = setTimeout(restoreMusicVolume, 2600);

      kissAudio.onended = markAudioDone;
      kissAudio.onerror = markAudioDone;
      kissAudio.pause();
      kissAudio.currentTime = 0;
      kissAudio.src = kissFiles[idx];
      kissAudio.play().catch(() => {
        markAudioDone();
      });
    });
  }

  return {
    reset: () => {
      kisses = 0;
      localStorage.removeItem('andrea_kisses');
      if (counterEl) counterEl.textContent = '0';
      if (toastEl) toastEl.textContent = defaultToastText;
      kissAudio.pause();
      kissAudio.currentTime = 0;
      if (player && player.setVolume) player.setVolume(1.0);
      isCooldown = false;
      if (btn) {
        btn.disabled = false;
        btn.classList.remove('on-cooldown');
        btn.textContent = defaultBtnText;
      }
    },
  };
}

/* =========================================================
   TABS DE MINIJUEGOS
========================================================= */
function initGameTabs() {
  const tabs = document.querySelectorAll('.game-tab');
  const views = document.querySelectorAll('.game-view');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      views.forEach((v) => v.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(`game-${tab.dataset.game}`);
      if (target) target.classList.add('active');
    });
  });
}

/* =========================================================
   GALERÍA 3D COVERFLOW (FOTOS RECIENTES + VIDEO) + LIGHTBOX
========================================================= */
let activeMusicPlayerRef = null;
let resumeMusicAfterLightbox = false;

function initGallery3D(player) {
  activeMusicPlayerRef = player || null;
  const stage = document.getElementById('carousel3dStage');
  const captionEl = document.getElementById('carousel3dCaption');
  const counterEl = document.getElementById('photoCounter');
  const prevBtn = document.getElementById('prevPhotoBtn');
  const nextBtn = document.getElementById('nextPhotoBtn');
  if (!stage) return;

  const memories = [
    {
      type: 'video',
      src: 'assets/fotos/recientes/VID-20261209-WA0075.mp4',
      caption: 'Atardecer frente al mar contigo, tus lentes, tus estrellotas por orejas xd y un beso que vale oro 🌊🌅💖',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20261209-WA0034.jpg',
      caption: 'Un besho bien dado para mi mujer, me encanta tu sonrisita 😘✨',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/20261208_135207.jpg',
      caption: 'Demasiado boni y con todo el estilo paseando por Lima, mi modelo favorita 😍⭐',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/20261208_093536.jpg',
      caption: 'Mi estilista personal planchándome el cabello mientras pongo mi mejor cara de boli xdxd 💇‍♂️💞',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/20261208_172451.jpg',
      caption: 'El cielo dorado, el mar de fondo y tú a mi lado… no puedo pedir nada más bonito cariño 🌅🫧',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20261209-WA0037.jpg',
      caption: 'Somos un cíclope, nuestros momentos bolis son únicos 😂❤️',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20261209-WA0076.jpg',
      caption: 'Haciendo sombritas de animalitos juntos, hasta lo más simple contigo se vuelve mágico (perro con sida)🐰🐶✨',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20261209-WA0036.jpg',
      caption: 'Juntitos bajo el cielo, qué feliz me haces cada vez que nos vemos te adoro 🥰',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/20261208_230138.jpg',
      caption: 'Modo bolis juntitos después de un día hermoso, te quiero muchotote 💕',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20260819-WA0003.jpg',
      caption: 'Mi ingeniera favorita rompiéndola con su casco en Ajinomoto, ¡qué orgullo siento por ti! 👷‍♀️✨',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/IMG-20260313-WA0060.jpg',
      caption: 'Bajo el arco de agua iluminado de noche, brillando juntos como siempre ⛲💙',
    },
    {
      type: 'image',
      src: 'assets/fotos/recientes/20260310_120629.jpg',
      caption: 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA 🚤☀️',
    },
    {
      type: 'image',
      src: 'assets/fotos/foto10.jpg',
      caption: 'Nuestra escapada a Ica y esos abrazos tuyos que me recargan el alma 🌴💖',
    },
    {
      type: 'image',
      src: 'assets/fotos/foto2.jpg',
      caption: 'Y nuestra infaltable cábala en el Huaytapallana en Huancayork, donde empezó todo 🏔️❤️',
    },
  ];

  let current = 0;

  const cards = memories.map((m, idx) => {
    const div = document.createElement('div');
    div.className = 'c3d-card';
    if (m.type === 'video') {
      div.innerHTML = `
        <span class="c3d-video-badge">🎬 Video • Toca para audio</span>
        <video src="${m.src}" muted loop playsinline preload="metadata"></video>
      `;
    } else {
      div.innerHTML = `<img src="${m.src}" alt="Recuerdo ${idx + 1}" loading="lazy" />`;
    }

    div.addEventListener('click', () => {
      if (idx === current) {
        openLightbox(m.src, m.caption, m.type);
      } else {
        current = idx;
        render();
      }
    });
    stage.appendChild(div);
    return div;
  });

  function render() {
    const total = memories.length;
    cards.forEach((card, i) => {
      let offset = i - current;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const abs = Math.abs(offset);
      const isCenter = offset === 0;
      card.classList.toggle('is-center', isCenter);

      const inlineVid = card.querySelector('video');
      if (inlineVid) {
        if (isCenter) {
          inlineVid.play().catch(() => {});
        } else {
          inlineVid.pause();
        }
      }

      if (abs > 2) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        card.style.transform = `translateX(${offset * 140}px) scale(0.6)`;
      } else {
        const tx = offset * (window.innerWidth < 600 ? 115 : 195);
        const tz = -abs * 130;
        const ry = -offset * 28;
        const sc = isCenter ? 1 : 0.84 - abs * 0.06;
        card.style.opacity = isCenter ? '1' : String(0.72 - abs * 0.18);
        card.style.zIndex = String(10 - abs);
        card.style.pointerEvents = 'auto';
        card.style.filter = isCenter ? 'none' : 'brightness(0.7)';
        card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`;
      }
    });

    if (captionEl) captionEl.textContent = memories[current].caption;
    if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
  }

  function next() {
    current = (current + 1) % memories.length;
    render();
  }
  function prev() {
    current = (current - 1 + memories.length) % memories.length;
    render();
  }

  if (nextBtn) nextBtn.addEventListener('click', next);
  if (prevBtn) prevBtn.addEventListener('click', prev);

  let touchStartX = 0;
  stage.addEventListener('touchstart', (e) => (touchStartX = e.touches[0].clientX), { passive: true });
  stage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx < -40) next();
    if (dx > 40) prev();
  });

  window.addEventListener('resize', render);

  // Navegación con flechas del teclado en la galería 3D (sin chocar con inputs ni Michi Catcher)
  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('is-locked')) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const catcherOverlay = document.getElementById('catcherOverlay');
    const catcherActive = catcherOverlay && catcherOverlay.classList.contains('hidden');
    if (catcherActive) return;

    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  render();
}

/* Lightbox global para Fotos y Video con sonido */
function openLightbox(src, caption, type = 'image') {
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const vid = document.getElementById('lightboxVideo');
  const cap = document.getElementById('lightboxCaption');
  if (!modal || !img) return;

  if (type === 'video' && vid) {
    img.classList.add('hidden');
    vid.classList.remove('hidden');
    vid.src = src;
    vid.currentTime = 0;

    if (activeMusicPlayerRef && activeMusicPlayerRef.isPlaying()) {
      resumeMusicAfterLightbox = true;
      activeMusicPlayerRef.pause();
    } else {
      resumeMusicAfterLightbox = false;
    }

    vid.play().catch(() => {});
  } else {
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.classList.add('hidden');
    }
    img.classList.remove('hidden');
    img.src = src;
  }

  if (cap) cap.textContent = caption || '';
  modal.classList.add('open');
}

function closeLightbox() {
  const modal = document.getElementById('lightboxModal');
  const vid = document.getElementById('lightboxVideo');
  if (!modal) return;
  modal.classList.remove('open');

  if (vid && !vid.classList.contains('hidden')) {
    vid.pause();
    vid.removeAttribute('src');
    vid.load();
    vid.classList.add('hidden');
    if (resumeMusicAfterLightbox && activeMusicPlayerRef) {
      resumeMusicAfterLightbox = false;
      activeMusicPlayerRef.tryPlay();
    }
  }
}

(function bindLightboxClose() {
  const modal = document.getElementById('lightboxModal');
  const closeBtn = document.getElementById('closeLightboxBtn');
  if (modal) {
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('open')) closeLightbox();
    const certModal = document.getElementById('certificateModal');
    if (certModal && certModal.classList.contains('open')) {
      certModal.classList.remove('open');
      certModal.setAttribute('aria-hidden', 'true');
    }
  });
})();

/* =========================================================
   REPRODUCTOR DE VINILO + PLAYLIST + MINI PLAYER
========================================================= */
function initMusicPlayer() {
  const audio = document.getElementById('audioPlayer');
  const cakeAudio = document.getElementById('cakeAudioPlayer');
  const vinylDisc = document.getElementById('vinylDisc');
  const tonearm = document.getElementById('tonearm');
  const statusBadge = document.getElementById('playerStatusBadge');
  const titleEl = document.getElementById('trackTitle');
  const artistEl = document.getElementById('trackArtist');
  const playBtn = document.getElementById('playPauseBtn');
  const prevBtn = document.getElementById('prevTrackBtn');
  const nextBtn = document.getElementById('nextTrackBtn');
  const seekBar = document.getElementById('seekBar');
  const curTimeEl = document.getElementById('currentTime');
  const totTimeEl = document.getElementById('totalTime');
  const listEl = document.getElementById('playlistList');
  const noticeEl = document.getElementById('audioNotice');

  const miniPlayBtn = document.getElementById('miniPlayBtn');
  const miniNextBtn = document.getElementById('miniNextBtn');
  const miniTitle = document.getElementById('miniTrackTitle');
  const miniArtist = document.getElementById('miniTrackArtist');

  const tracks = [
    {
      title: 'Amor Mío',
      artist: 'Diego Barrera Requintista, Los Miranda',
      src: 'assets/music/amor-mio.mp3',
      yt: 'https://www.youtube.com/results?search_query=Amor+Mio+Diego+Barrera+Requintista',
      hasLocal: true,
    },
    {
      title: 'Dos Oruguitas',
      artist: 'Sebastián Yatra (Encanto)',
      src: 'assets/music/dos-oruguitas.mp3',
      yt: 'https://www.youtube.com/results?search_query=Dos+Oruguitas+Sebastian+Yatra',
      hasLocal: true,
    },
    {
      title: "Can't Take My Eyes Off You",
      artist: 'Joseph Vincent',
      src: 'assets/music/cant-take-my-eyes.mp3',
      yt: 'https://www.youtube.com/results?search_query=Cant+Take+My+Eyes+Off+You+Joseph+Vincent',
      hasLocal: true,
    },
    {
      title: 'Golden Hour',
      artist: 'JVKE',
      src: 'assets/music/golden-hour.mp3',
      yt: 'https://www.youtube.com/results?search_query=JVKE+golden+hour',
      hasLocal: true,
    },
    {
      title: '00:00',
      artist: 'Siddhartha',
      src: 'assets/music/00-00.mp3',
      yt: 'https://www.youtube.com/results?search_query=Siddhartha+00+00',
      hasLocal: true,
    },
    {
      title: 'I Want To Fall In Love',
      artist: 'Playlist',
      src: 'assets/music/i-want-to-fall-in-love.mp3',
      yt: 'https://www.youtube.com/results?search_query=I+Want+To+Fall+In+Love',
      hasLocal: true,
    },
    {
      title: 'Reloj Ingrato (Acústica)',
      artist: 'Playlist',
      src: 'assets/music/reloj-ingrato.mp3',
      yt: 'https://www.youtube.com/results?search_query=Reloj+Ingrato+Acustica',
      hasLocal: true,
    },
    {
      title: 'Vámonos a Marte',
      artist: 'Kevin Kaarl',
      src: 'assets/music/vamonos-a-marte.mp3',
      yt: 'https://www.youtube.com/results?search_query=Kevin+Kaarl+Vamonos+a+Marte',
      hasLocal: true,
    },
    {
      title: 'Chachachá',
      artist: 'Jósean Log',
      src: 'assets/music/chachacha.mp3',
      yt: 'https://www.youtube.com/results?search_query=Josean+Log+Chachacha',
      hasLocal: true,
    },
    {
      title: 'Perfecta',
      artist: 'Miranda!',
      src: 'assets/music/perfecta.mp3',
      yt: 'https://www.youtube.com/results?search_query=Perfecta+Miranda',
      hasLocal: false,
    },
    {
      title: 'Aprender A Quererte',
      artist: 'Morat',
      src: 'assets/music/aprender-a-quererte.mp3',
      yt: 'https://www.youtube.com/results?search_query=Aprender+A+Quererte+Morat',
      hasLocal: false,
    },
    {
      title: 'Serendipity',
      artist: 'Albert Posis',
      src: 'assets/music/serendipity.mp3',
      yt: 'https://www.youtube.com/results?search_query=Serendipity+Albert+Posis',
      hasLocal: false,
    },
    {
      title: 'Bonita',
      artist: 'Cabas',
      src: 'assets/music/bonita.mp3',
      yt: 'https://www.youtube.com/results?search_query=Bonita+Cabas',
      hasLocal: false,
    },
    {
      title: 'Until I Found You',
      artist: 'Stephen Sanchez',
      src: 'assets/music/until-i-found-you.mp3',
      yt: 'https://www.youtube.com/results?search_query=Until+I+Found+You+Stephen+Sanchez',
      hasLocal: false,
    },
    {
      title: 'Photograph',
      artist: 'Ed Sheeran',
      src: 'assets/music/photograph.mp3',
      yt: 'https://www.youtube.com/results?search_query=Photograph+Ed+Sheeran',
      hasLocal: false,
    },
    {
      title: 'Perfect',
      artist: 'Ed Sheeran',
      src: 'assets/music/perfect.mp3',
      yt: 'https://www.youtube.com/results?search_query=Perfect+Ed+Sheeran',
      hasLocal: false,
    },
    {
      title: 'Something About You',
      artist: 'Eyedress, Dent May',
      src: 'assets/music/something-about-you.mp3',
      yt: 'https://www.youtube.com/results?search_query=Something+About+You+Eyedress+Dent+May',
      hasLocal: false,
    },
    {
      title: 'Bugambilia',
      artist: 'Nasa Histoires',
      src: 'assets/music/bugambilia.mp3',
      yt: 'https://www.youtube.com/results?search_query=Bugambilia+Nasa+Histoires',
      hasLocal: false,
    },
    {
      title: 'La Distancia',
      artist: 'Manuel Medrano',
      src: 'assets/music/la-distancia.mp3',
      yt: 'https://www.youtube.com/results?search_query=La+Distancia+Manuel+Medrano',
      hasLocal: false,
    },
    {
      title: 'Die With A Smile',
      artist: 'Lady Gaga, Bruno Mars',
      src: 'assets/music/die-with-a-smile.mp3',
      yt: 'https://www.youtube.com/results?search_query=Die+With+A+Smile+Lady+Gaga+Bruno+Mars',
      hasLocal: false,
    },
    {
      title: "Can't Help Falling in Love",
      artist: 'Haley Reinhart',
      src: 'assets/music/cant-help-falling-in-love.mp3',
      yt: 'https://www.youtube.com/results?search_query=Cant+Help+Falling+in+Love+Haley+Reinhart',
      hasLocal: false,
    },
    {
      title: 'Cozy',
      artist: 'Jeremy Zucker, Lauv, Alexander 23',
      src: 'assets/music/cozy.mp3',
      yt: 'https://www.youtube.com/results?search_query=Cozy+Jeremy+Zucker+Lauv+Alexander+23',
      hasLocal: false,
    },
    {
      title: 'Beso',
      artist: 'Jósean Log',
      src: 'assets/music/beso.mp3',
      yt: 'https://www.youtube.com/results?search_query=Beso+Josean+Log',
      hasLocal: false,
    },
    {
      title: 'Brillas',
      artist: 'León Larregui',
      src: 'assets/music/brillas.mp3',
      yt: 'https://www.youtube.com/results?search_query=Brillas+Leon+Larregui',
      hasLocal: false,
    },
  ];

  const failedTracks = new Set();
  let currentIdx = 0;

  function findNextPlayable(startIdx, step = 1) {
    for (let offset = 1; offset <= tracks.length; offset++) {
      const candidate = (startIdx + offset * step + tracks.length * 4) % tracks.length;
      if (tracks[candidate].hasLocal && !failedTracks.has(candidate)) {
        return candidate;
      }
    }
    return (startIdx + step + tracks.length) % tracks.length;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function renderPlaylist() {
    if (!listEl) return;
    listEl.innerHTML = '';
    tracks.forEach((t, i) => {
      const isAvailable = t.hasLocal && !failedTracks.has(i);
      const row = document.createElement('div');
      row.className = `track-row ${i === currentIdx ? 'active' : ''} ${isAvailable ? '' : 'yt-only'}`;
      row.innerHTML = `
        <div>
          <div class="track-title-row">
            <strong>${i + 1}. ${t.title}</strong>
            ${isAvailable ? '<span class="track-badge-local">♪ MP3</span>' : ''}
          </div>
          <small>${t.artist}</small>
        </div>
        <a class="yt-link" href="${t.yt}" target="_blank" rel="noopener" onclick="event.stopPropagation()">YouTube ↗</a>
      `;
      row.addEventListener('click', () => {
        loadTrack(i, true);
      });
      listEl.appendChild(row);
    });
  }

  function updateUI(playing) {
    if (vinylDisc) vinylDisc.classList.toggle('playing', playing);
    if (tonearm) tonearm.classList.toggle('playing', playing);
    if (playBtn) playBtn.textContent = playing ? '⏸' : '▶';
    if (miniPlayBtn) miniPlayBtn.textContent = playing ? '⏸' : '▶';
    if (statusBadge) statusBadge.textContent = playing ? 'SONANDO 🎶' : 'EN PAUSA';
  }

  function loadTrack(idx, autoPlay = false) {
    currentIdx = (idx + tracks.length) % tracks.length;
    const t = tracks[currentIdx];
    if (titleEl) titleEl.textContent = t.title;
    if (artistEl) artistEl.textContent = t.artist;
    if (miniTitle) miniTitle.textContent = t.title;
    if (miniArtist) miniArtist.textContent = t.artist;
    if (noticeEl) noticeEl.textContent = '';

    audio.src = t.src;
    renderPlaylist();
    if (autoPlay) tryPlay();
    else updateUI(false);
  }

  function tryPlay() {
    if (cakeAudio && !cakeAudio.paused) cakeAudio.pause();
    audio
      .play()
      .then(() => {
        updateUI(true);
        if (noticeEl) noticeEl.textContent = '';
      })
      .catch(() => {
        updateUI(false);
      });
  }

  function pause() {
    audio.pause();
    updateUI(false);
  }

  function togglePlay() {
    if (audio.paused) tryPlay();
    else pause();
  }

  audio.addEventListener('error', () => {
    failedTracks.add(currentIdx);
    updateUI(false);
    renderPlaylist();
    const t = tracks[currentIdx];
    if (noticeEl) {
      noticeEl.textContent = `ℹ️ No se encontró "${t.src}" localmente (puedes abrirla con YouTube ↗).`;
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    if (seekBar) seekBar.value = String((audio.currentTime / audio.duration) * 100);
    if (curTimeEl) curTimeEl.textContent = formatTime(audio.currentTime);
    if (totTimeEl) totTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('ended', () => loadTrack(findNextPlayable(currentIdx, 1), true));

  if (seekBar) {
    seekBar.addEventListener('input', () => {
      if (audio.duration) audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
    });
  }

  if (playBtn) playBtn.addEventListener('click', togglePlay);
  if (miniPlayBtn) miniPlayBtn.addEventListener('click', togglePlay);
  if (prevBtn) prevBtn.addEventListener('click', () => loadTrack(findNextPlayable(currentIdx, -1), true));
  if (nextBtn) nextBtn.addEventListener('click', () => loadTrack(findNextPlayable(currentIdx, 1), true));
  if (miniNextBtn) miniNextBtn.addEventListener('click', () => loadTrack(findNextPlayable(currentIdx, 1), true));

  loadTrack(0, false);
  return {
    tryPlay,
    pause,
    togglePlay,
    isPlaying: () => !audio.paused,
    setVolume: (v) => {
      audio.volume = Math.max(0, Math.min(1, v));
    },
  };
}

/* =========================================================
   CARTA 3D + DESEOS FLOTANTES (REUTILIZABLE DESDE LA TORTA)
========================================================= */
function launchFloatingWish(text, isGolden = false) {
  const wishContainer = document.getElementById('wishFloatContainer');
  if (!wishContainer) return;

  if (wishContainer.parentElement !== document.body) {
    document.body.appendChild(wishContainer);
  }

  const el = document.createElement('div');
  el.className = isGolden ? 'floating-wish golden-wish' : 'floating-wish';
  el.textContent = text;
  wishContainer.appendChild(el);

  const margin = 20;
  const maxLeft = Math.max(margin, window.innerWidth - el.offsetWidth - margin);
  const randomLeft = margin + Math.random() * (maxLeft - margin);
  el.style.left = `${randomLeft}px`;
  el.style.bottom = `${18 + Math.random() * 44}px`;

  setTimeout(() => el.remove(), 4700);

  if (typeof confetti === 'function') {
    confetti({
      particleCount: isGolden ? 75 : 45,
      spread: isGolden ? 90 : 75,
      origin: { y: 0.78 },
      colors: isGolden
        ? ['#fbbf24', '#fde68a', '#2ef2d5', '#ffffff']
        : ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc'],
    });
  }
}

function initLetterAndWishes() {
  const envelope = document.getElementById('envelope3d');
  const envelopeLabel = envelope ? envelope.querySelector('.env-body span') : null;
  const defaultEnvelopeText =
    (envelopeLabel && envelopeLabel.textContent.trim()) || 'Toca para abrir tu carta, mi amor';
  const paper = document.getElementById('letterPaper');
  const wishBtn = document.getElementById('launchWishBtn');
  const wishContainer = document.getElementById('wishFloatContainer');

  if (envelope && paper) {
    envelope.addEventListener('click', () => {
      const opening = !envelope.classList.contains('open');
      envelope.classList.toggle('open', opening);
      paper.classList.toggle('hidden', !opening);
      if (envelopeLabel) {
        envelopeLabel.textContent = opening ? 'Toca para cerrar tu carta 💌' : defaultEnvelopeText;
      }
      window.triggerHaptic?.(25);
      if (opening && typeof confetti === 'function') {
        confetti({ particleCount: 70, spread: 80, origin: { y: 0.65 } });
      }
    });
  }

  const wishes = [
    '✨ Salud y alegría infinita para ti y tu familia mi amor',
    '💖 Que sigas brillando en todo lo que te propongas, cariño',
    '🐾 Que Bolillo, Cusi y Frijol se conozcan muy pronto',
    '🏔️ Que tengamos una visita hermosa juntos por Huancayo',
    '🎂 ¡Feliz 26 de diciembre, que te llegue todo lo bueno del mundo!',
    '🫧 Que sigamos juntos por siempre en nuestra casita como bolis',
  ];

  // Mover el contenedor al body para evitar recortes/encierro por backdrop-filter y overflow: hidden de .glass-card
  if (wishContainer && wishContainer.parentElement !== document.body) {
    document.body.appendChild(wishContainer);
  }

  let wishQueue = [];
  let lastWishIdx = -1;

  function nextWishIndex() {
    if (wishQueue.length === 0) {
      wishQueue = wishes.map((_, i) => i);
      for (let i = wishQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wishQueue[i], wishQueue[j]] = [wishQueue[j], wishQueue[i]];
      }
      if (wishQueue.length > 1 && wishQueue[wishQueue.length - 1] === lastWishIdx) {
        [wishQueue[0], wishQueue[wishQueue.length - 1]] = [wishQueue[wishQueue.length - 1], wishQueue[0]];
      }
    }
    const idx = wishQueue.pop();
    lastWishIdx = idx;
    return idx;
  }

  if (wishBtn) {
    wishBtn.addEventListener('click', () => {
      window.triggerHaptic?.(20);
      launchFloatingWish(wishes[nextWishIndex()], false);
    });
  }
}

/* =========================================================
   GRAN CIERRE: TORTA 3D + CANCIÓN AUTOMÁTICA + MICRÓFONO
========================================================= */
function initCakeSection(player) {
  const cakeSection = document.getElementById('torta');
  const cakeAudio = document.getElementById('cakeAudioPlayer');
  const cakeSongStatus = document.getElementById('cakeSongStatus');
  const cakeSongToggleBtn = document.getElementById('cakeSongToggleBtn');
  const micBtn = document.getElementById('micBlowBtn');
  const manualBtn = document.getElementById('manualBlowBtn');
  const relightBtn = document.getElementById('relightBtn');
  const wishBox = document.getElementById('wishUnlocked');
  const micMeter = document.getElementById('micMeter');
  const micFill = document.getElementById('micFill');

  let micStream = null;
  let micRaf = null;
  let wasPlaylistPlaying = false;
  let userMutedCakeSong = false;

  function updateCakeSongUI(playing) {
    if (cakeSongStatus) {
      cakeSongStatus.classList.toggle('playing', playing);
      cakeSongStatus.textContent = playing
        ? '🎶 Sonando ahora: "Queremos que partan la torta" 🎂'
        : '🎵 Canción de cierre: "Queremos que partan la torta"';
    }
    if (cakeSongToggleBtn) {
      cakeSongToggleBtn.textContent = playing ? '🔇 Pausar canción de torta' : '🔊 Poner canción de torta';
    }
  }

  function startCakeSong(force = false) {
    if (!cakeAudio) return;
    if (!force && userMutedCakeSong) return;
    if (!cakeAudio.paused) return;

    if (player && player.isPlaying()) {
      wasPlaylistPlaying = true;
      player.pause();
    }
    cakeAudio
      .play()
      .then(() => updateCakeSongUI(true))
      .catch(() => updateCakeSongUI(false));
  }

  function stopCakeSong(resumePlaylist = true) {
    if (!cakeAudio || cakeAudio.paused) return;
    cakeAudio.pause();
    updateCakeSongUI(false);
    if (resumePlaylist && wasPlaylistPlaying && player) {
      wasPlaylistPlaying = false;
      player.tryPlay();
    }
  }

  if (cakeSongToggleBtn) {
    cakeSongToggleBtn.addEventListener('click', () => {
      if (cakeAudio.paused) {
        userMutedCakeSong = false;
        startCakeSong(true);
      } else {
        userMutedCakeSong = true;
        stopCakeSong(false);
      }
    });
  }

  if (cakeAudio) {
    cakeAudio.addEventListener('ended', () => {
      updateCakeSongUI(false);
      if (wasPlaylistPlaying && player) {
        wasPlaylistPlaying = false;
        player.tryPlay();
      }
    });
  }

  // Como ahora está al final de la página, la transición desde la playlist es natural al llegar al cierre
  if (cakeSection) {
    const cakeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isLocked = document.body.classList.contains('is-locked');
          const introVisible = !document.getElementById('gift-intro')?.classList.contains('hidden');
          if (entry.isIntersecting && !introVisible && !isLocked) {
            startCakeSong(false);
          } else if (!entry.isIntersecting) {
            stopCakeSong(true);
          }
        });
      },
      { threshold: 0.4 }
    );
    cakeObserver.observe(cakeSection);
  }

  function stopMic() {
    if (micRaf) cancelAnimationFrame(micRaf);
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micMeter) micMeter.classList.add('hidden');
  }

  const cakeCtrl = window.Scene3D
    ? window.Scene3D.initBirthdayCake(
        () => {
          stopMic();
          if (wishBox) wishBox.classList.remove('hidden');
          if (relightBtn) relightBtn.classList.remove('hidden');
        },
        () => {
          startCakeSong(false);
        }
      )
    : { blowOut: () => {}, relight: () => {} };

  if (manualBtn) {
    manualBtn.addEventListener('click', () => {
      startCakeSong(false);
      cakeCtrl.blowOut();
    });
  }

  if (relightBtn) {
    relightBtn.addEventListener('click', () => {
      cakeCtrl.relight();
      if (wishBox) wishBox.classList.add('hidden');
      relightBtn.classList.add('hidden');
    });
  }

  if (micBtn) {
    micBtn.addEventListener('click', async () => {
      startCakeSong(false);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Tu navegador no permite micrófono aquí. ¡Usa el botón "Soplar velitas", mi amor!');
        return;
      }
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioCtx.createMediaStreamSource(micStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        if (micMeter) micMeter.classList.remove('hidden');

        function listen() {
          micRaf = requestAnimationFrame(listen);
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          const pct = Math.min(100, (avg / 55) * 100);
          if (micFill) micFill.style.width = `${pct}%`;

          if (avg > 42) {
            audioCtx.close();
            cakeCtrl.blowOut();
          }
        }
        listen();
      } catch {
        alert('No se pudo activar el micrófono. ¡Puedes apagar las velitas con el botón "Soplar velitas", cariño!');
      }
    });
  }

  // Cajita para que ella escriba y lance su propio deseo dorado al cielo
  const customWishInput = document.getElementById('customWishInput');
  const sendCustomWishBtn = document.getElementById('sendCustomWishBtn');
  const customWishFeedback = document.getElementById('customWishFeedback');

  function submitCustomWish() {
    if (!customWishInput) return;
    const text = customWishInput.value.trim();
    if (!text) {
      if (customWishFeedback) customWishFeedback.textContent = 'Escribe un deseo primero, mi amor ✨';
      customWishInput.focus();
      return;
    }
    window.triggerHaptic?.([25, 20, 35]);
    launchFloatingWish(`🏮 ${text}`, true);
    customWishInput.value = '';
    if (customWishFeedback) customWishFeedback.textContent = '✨ ¡Tu deseo ya subió al cielo, mi amor!';
  }

  if (sendCustomWishBtn) {
    sendCustomWishBtn.addEventListener('click', submitCustomWish);
  }
  if (customWishInput) {
    customWishInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitCustomWish();
      }
    });
  }
}
