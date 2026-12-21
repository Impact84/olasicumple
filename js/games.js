/* =========================================================
   ZONA DE MINIJUEGOS:
   1. Michi Catcher (Ataque Boli / Dueña de la Casa / Enrollado de Frijol + velocidad suave)
   2. Globos Flotantes con Física Real 2D (movimiento errático, brisa y rebotes)
   3. Cuponera Raspa y Gana
========================================================= */

window.BirthdayGames = (function () {
  // ---------------------------------------------------------
  // 1. MICHI CATCHER (Canvas Arcade Responsivo)
  // ---------------------------------------------------------
  function initMichiCatcher() {
    const canvas = document.getElementById('catcherCanvas');
    const overlay = document.getElementById('catcherOverlay');
    const startBtn = document.getElementById('startCatcherBtn');
    const scoreEl = document.getElementById('catcherScore');
    const livesEl = document.getElementById('catcherLives');
    const bestEl = document.getElementById('catcherBest');
    const rewardBox = document.getElementById('rewardUnlockBox');
    const showRewardBtn = document.getElementById('showRewardBtn');
    const certModal = document.getElementById('certificateModal');
    const closeCertBtn = document.getElementById('closeCertBtn');
    const powerBanner = document.getElementById('charPowerBanner');
    const charBtns = document.querySelectorAll('.char-btn');

    const REWARD_GOAL = 2000;

    if (!canvas) return { reset: () => {} };
    const ctx = canvas.getContext('2d');

    const avatars = {
      bolillo: {
        name: 'Bolillo',
        color: '#fbbf24',
        radius: 30,
        speed: 11.4,
        lives: 3,
        powerDesc:
          '🍞 <strong>|PODER ESPECIAL| Ataque Boli:</strong> Porque simplemente es un bolillo, su habilidad es ser mucho más rápido.',
        img: new Image(),
      },
      cusi: {
        name: 'Cusi',
        color: '#ff6b9d',
        radius: 30,
        speed: 7.4,
        lives: 4,
        powerDesc:
          '👑 <strong>|PODER ESPECIAL| Dueña de la Casa:</strong> Empieza con 4 vidas porque sus súbditos arriesgan su vida por ella.',
        img: new Image(),
      },
      frijol: {
        name: 'Frijol',
        color: '#2ef2d5',
        radius: 44,
        speed: 7.2,
        lives: 3,
        powerDesc:
          '💙 <strong>|PODER ESPECIAL| Enrollado de Frijol:</strong> Se enrolla como un frijolito y su bolita es más grande para atrapar todo fácil.',
        img: new Image(),
      },
    };
    avatars.bolillo.img.src = 'assets/michis/bolillo.jpg';
    avatars.cusi.img.src = 'assets/michis/cusi.jpg';
    avatars.frijol.img.src = 'assets/michis/frijolito.jpg';

    let selectedChar = 'bolillo';
    charBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        charBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        selectedChar = btn.dataset.char;
        if (powerBanner) powerBanner.innerHTML = avatars[selectedChar].powerDesc;
        if (!running && livesEl) {
          livesEl.textContent = '❤️'.repeat(avatars[selectedChar].lives);
        }
      });
    });

    let bestScore = Number(localStorage.getItem('andrea_catcher_best') || 0);
    if (bestEl) bestEl.textContent = String(bestScore);

    let rewardUnlocked =
      localStorage.getItem('andrea_reward_unlocked') === '1' || bestScore >= REWARD_GOAL;
    if (rewardUnlocked && rewardBox) {
      rewardBox.classList.remove('hidden');
    }

    function openCertModal() {
      if (!certModal) return;
      certModal.classList.add('open');
      certModal.setAttribute('aria-hidden', 'false');
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 110,
          spread: 100,
          origin: { y: 0.55 },
          colors: ['#fbbf24', '#2ef2d5', '#ff6b9d', '#ffffff'],
        });
      }
    }

    function closeCertModal() {
      if (!certModal) return;
      certModal.classList.remove('open');
      certModal.setAttribute('aria-hidden', 'true');
    }

    if (showRewardBtn) showRewardBtn.addEventListener('click', openCertModal);
    if (closeCertBtn) closeCertBtn.addEventListener('click', closeCertModal);
    if (certModal) {
      certModal.addEventListener('click', (e) => {
        if (e.target === certModal) closeCertModal();
      });
    }

    let running = false;
    let score = 0;
    let lives = 3;
    let playerX = canvas.width / 2;
    let targetX = canvas.width / 2;
    let items = [];
    let popups = [];
    let trail = [];
    let spawnTimer = 0;
    let keys = { left: false, right: false };

    // Velocidades iniciales lentas y amigables
    const goodTypes = [
      { label: '🎂', points: 10, speed: 1.35, halo: 'rgba(255, 107, 157, 0.32)' },
      { label: '🎁', points: 15, speed: 1.5, halo: 'rgba(251, 191, 36, 0.32)' },
      { label: '🐾', points: 15, speed: 1.45, halo: 'rgba(192, 132, 252, 0.32)' },
      { label: '🫧', points: 25, speed: 1.65, halo: 'rgba(46, 242, 213, 0.38)' },
      { label: '🍜', points: 30, speed: 1.72, halo: 'rgba(251, 146, 60, 0.35)' },
    ];
    const badTypes = [
      { label: '⏰', bad: true, speed: 1.48 },
      { label: 'Error!', bad: true, speed: 1.55 },
    ];

    function updateHud() {
      if (scoreEl) scoreEl.textContent = String(score);
      if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, lives)) || '💔';
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('andrea_catcher_best', String(bestScore));
        if (bestEl) bestEl.textContent = String(bestScore);
      }
      if (score >= REWARD_GOAL && !rewardUnlocked) {
        rewardUnlocked = true;
        localStorage.setItem('andrea_reward_unlocked', '1');
        if (rewardBox) rewardBox.classList.remove('hidden');
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 120,
            spread: 105,
            origin: { y: 0.65 },
            colors: ['#fbbf24', '#2ef2d5', '#ff6b9d', '#ffffff'],
          });
        }
      }
    }

    function startGame() {
      const av = avatars[selectedChar];
      running = true;
      score = 0;
      lives = av.lives;
      items = [];
      popups = [];
      trail = [];
      spawnTimer = 25;
      playerX = canvas.width / 2;
      targetX = canvas.width / 2;
      if (overlay) overlay.classList.add('hidden');
      updateHud();
      loop();
    }

    function endGame() {
      running = false;
      if (overlay) {
        overlay.classList.remove('hidden');
        overlay.querySelector('h3').textContent = `🎉 ¡Puntaje final: ${score} pts!`;
        overlay.querySelector('p').innerHTML =
          score >= REWARD_GOAL || rewardUnlocked
            ? '¡Eres demasiada elegancia amor! Ya tienes disponible el botón <strong>Mostrar recompensa</strong> 🏆'
            : '¡Muy bien jugado cariño! Llega a <strong>2,000 pts</strong> para desbloquear tu premio C:';
        if (startBtn) startBtn.textContent = '🔄 Jugar otra vez';
      }
    }

    function moveToClientX(clientX) {
      const av = avatars[selectedChar];
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      targetX = Math.max(av.radius, Math.min(canvas.width - av.radius, (clientX - rect.left) * scaleX));
    }

    canvas.addEventListener('pointermove', (e) => {
      if (running) moveToClientX(e.clientX);
    });
    canvas.addEventListener(
      'touchmove',
      (e) => {
        if (running && e.touches[0]) {
          e.preventDefault();
          moveToClientX(e.touches[0].clientX);
        }
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
    });

    if (startBtn) startBtn.addEventListener('click', startGame);

    function spawnItem() {
      const isBad = Math.random() < 0.22;
      const pool = isBad ? badTypes : goodTypes;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      // Progresión de velocidad muy gradual y controlada
      const gentleBoost = Math.min(score * 0.0028, 0.85);
      items.push({
        x: 42 + Math.random() * (canvas.width - 84),
        y: -26,
        ...pick,
        vy: pick.speed + gentleBoost,
      });
    }

    function loop() {
      if (!running) return;
      requestAnimationFrame(loop);

      const av = avatars[selectedChar];
      const playerRadius = av.radius;
      const playerY = canvas.height - playerRadius - 20;

      if (keys.left) {
        targetX = Math.max(playerRadius, playerX - av.speed);
        playerX = targetX;
      } else if (keys.right) {
        targetX = Math.min(canvas.width - playerRadius, playerX + av.speed);
        playerX = targetX;
      } else {
        // Suavizado con límite de velocidad (Bolillo llega casi al instante por su Ataque Boli)
        const lerpFactor = selectedChar === 'bolillo' ? 0.36 : 0.18;
        playerX += (targetX - playerX) * lerpFactor;
      }

      // Estela rápida de Bolillo ("Ataque Boli")
      if (selectedChar === 'bolillo') {
        trail.push({ x: playerX, y: playerY, life: 10 });
        if (trail.length > 7) trail.shift();
      } else {
        trail = [];
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Suelo luminoso sutil
      ctx.fillStyle = 'rgba(46, 242, 213, 0.08)';
      ctx.fillRect(0, canvas.height - 16, canvas.width, 16);

      // Frecuencia de aparición suave
      spawnTimer++;
      const spawnInterval = Math.max(38, 66 - Math.floor(score / 22));
      if (spawnTimer > spawnInterval) {
        spawnTimer = 0;
        spawnItem();
      }

      // Actualizar y dibujar items
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;

        ctx.save();
        ctx.globalAlpha = 1;
        if (it.bad) {
          ctx.fillStyle = 'rgba(225, 29, 72, 0.25)';
          ctx.beginPath();
          ctx.arc(it.x, it.y - 6, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ff6b9d';
          ctx.font =
            it.label === '⏰'
              ? '30px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'
              : 'bold 14px "Space Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.label, it.x, it.y - 6);
        } else {
          ctx.fillStyle = it.halo || 'rgba(46, 242, 213, 0.3)';
          ctx.beginPath();
          ctx.arc(it.x, it.y - 4, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = '30px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.label, it.x, it.y - 4);
        }
        ctx.restore();

        // Colisión con el michi (Frijol tiene mayor radio por su poder Enrollado de Frijol)
        const dist = Math.hypot(it.x - playerX, it.y - playerY);
        if (dist < playerRadius + 20) {
          if (it.bad) {
            lives--;
            const msg = selectedChar === 'cusi' && lives >= 1 ? '¡Súbdito al rescate! -1❤️' : '¡Uy! -1❤️';
            popups.push({ x: it.x, y: it.y, text: msg, color: '#ff6b9d', life: 38 });
          } else {
            score += it.points;
            popups.push({ x: it.x, y: it.y, text: `+${it.points}`, color: '#2ef2d5', life: 38 });
          }
          items.splice(i, 1);
          updateHud();
          if (lives <= 0) {
            endGame();
            return;
          }
          continue;
        }

        if (it.y > canvas.height + 30) {
          items.splice(i, 1);
        }
      }

      // Estela dorada de Ataque Boli
      trail.forEach((tr) => {
        tr.life--;
        ctx.save();
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, playerRadius * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 191, 36, ${Math.max(0, tr.life * 0.025)})`;
        ctx.fill();
        ctx.restore();
      });

      // Aura del michi
      ctx.save();
      ctx.beginPath();
      ctx.arc(playerX, playerY, playerRadius + 7, 0, Math.PI * 2);
      ctx.strokeStyle = av.color;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.restore();

      // Dibujar bolita del michi jugador
      ctx.save();
      ctx.beginPath();
      ctx.arc(playerX, playerY, playerRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.strokeStyle = av.color;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.clip();

      if (av.img.complete && av.img.naturalWidth > 0) {
        ctx.drawImage(av.img, playerX - playerRadius, playerY - playerRadius, playerRadius * 2, playerRadius * 2);
      } else {
        ctx.fillStyle = '#0ea5a4';
        ctx.fill();
      }
      ctx.restore();

      // Etiqueta del michi
      ctx.fillStyle = '#e0f7fa';
      ctx.font = 'bold 12px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(av.name, playerX, playerY + playerRadius + 14);

      // Popups de puntaje
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 1.2;
        p.life--;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / 38);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 15px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
        if (p.life <= 0) popups.splice(i, 1);
      }
    }

    return {
      reset: () => {
        running = false;
        score = 0;
        bestScore = 0;
        rewardUnlocked = false;
        items = [];
        popups = [];
        trail = [];
        localStorage.removeItem('andrea_catcher_best');
        localStorage.removeItem('andrea_reward_unlocked');
        if (scoreEl) scoreEl.textContent = '0';
        if (bestEl) bestEl.textContent = '0';
        if (livesEl) livesEl.textContent = '❤️'.repeat(avatars[selectedChar].lives);
        if (rewardBox) rewardBox.classList.add('hidden');
        closeCertModal();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (overlay) {
          overlay.classList.remove('hidden');
          const h3 = overlay.querySelector('h3');
          const p = overlay.querySelector('p');
          if (h3) h3.textContent = '🎂 Michi Catcher: Cumple de Mi Amochi';
          if (p) {
            p.innerHTML =
              'Atrapa tortitas 🎂 (+10), regalos 🎁 (+15), burbujas Lagoona 🫧 (+25) y ajinomens 🍜 (+30).<br />¡Esquiva los despertadores malos ⏰ y las ventanas de excel <code>Error!</code>!';
          }
          if (startBtn) startBtn.textContent = '▶ ¡Jugar ahora!';
        }
      },
    };
  }

  // ---------------------------------------------------------
  // 2. GLOBOS CON FÍSICA REAL 2D (MOVIMIENTO ERRÁTICO Y REBOTES)
  // ---------------------------------------------------------
  function initSecretBalloons() {
    const arena = document.getElementById('balloonsArena');
    const msgBox = document.getElementById('balloonMessageBox');
    const countEl = document.getElementById('balloonsPopped');
    const resetBtn = document.getElementById('resetBalloonsBtn');
    if (!arena) return;

    const secretMessages = [
      '💖 Mi amor, eres lo más bonito que me ha pasado desde aquel 2021. ¡Te adoro con todo mi corazón!',
      '✨ ¡Muchísimos éxitos, cariño! Me llena de orgullo ver todo lo que logras en tu vida profesional.',
      '💻 Que tus tablas de Excel y el SAP siempre te hagan caso a la primera y te dejen descansar amorcito.',
      '🫧 Tienes todo el encanto del mundo entero: única, brillante, linda y súper auténtica.',
      '🎄 Una navidad puede ser especial, pero tu cumple el 26 de diciembre es mi día favorito del año.',
      '😘 Te mando un besho gigante hasta donde estés (y te debo miles más cuando nos veamos c:).',
      '🐱 Cusi y Frijol tienen a la mejor mamá gatuna del mundo… y Bolillo ya quiere conocerlos 🍞.',
      '🏡 Pasalo muy bonito con tu familia; les deseo siempre salud, unión y alegría infinita.',
      '🗺️ Me encanta ir a visitarte a Lima de vez en cuando, y muero por una visita juntos en Huancayo 🏔️.',
      '🌟 Nunca dudes de lo capaz y maravillosa que eres, cariño. Siempre voy a estar apoyándote, SIEMPRE.',
      '🎵 Cada vez que suenan las canciones de nuestra playlist, sonrío como boli pensando en ti.',
      '🎂 ¡Feliz cumpleaños mi amochi! Que este nuevo año te regale pura felicidad. Te amo muchisisísimo 💖',
    ];

    const colors = [
      'radial-gradient(circle at 30% 30%, #67e8f9, #0891b2)',
      'radial-gradient(circle at 30% 30%, #fda4af, #e11d48)',
      'radial-gradient(circle at 30% 30%, #e9d5ff, #9333ea)',
      'radial-gradient(circle at 30% 30%, #fde68a, #d97706)',
    ];
    const emojis = ['🫧', '🎂', '🐾', '✨', '💖', '🎁', '👑', '🐚'];

    let balloonBodies = [];
    let popped = 0;
    let rafId = null;
    let pointer = { x: -999, y: -999 };

    arena.addEventListener('pointermove', (e) => {
      const rect = arena.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    arena.addEventListener('pointerleave', () => {
      pointer.x = -999;
      pointer.y = -999;
    });

    const defaultBalloonPrompt =
      (msgBox && msgBox.textContent.trim()) ||
      '🎈 ¡Atrapa los globos en movimiento para leer tus mensajitos de cumple, mi amochi!';

    function renderBalloons() {
      if (rafId) cancelAnimationFrame(rafId);
      arena.innerHTML = '';
      balloonBodies = [];
      popped = 0;
      if (countEl) countEl.textContent = '0';
      if (msgBox) {
        msgBox.textContent = defaultBalloonPrompt;
      }

      const w = arena.clientWidth || 640;
      const h = arena.clientHeight || 360;
      const bw = 60;
      const bh = 74;

      secretMessages.forEach((text, i) => {
        const el = document.createElement('button');
        el.className = 'balloon';
        el.style.background = colors[i % colors.length];
        el.textContent = emojis[i % emojis.length];
        el.setAttribute('aria-label', `Globo sorpresa ${i + 1}`);

        const body = {
          el,
          x: 20 + ((i % 6) * ((w - bw - 40) / 5.5)) + (Math.random() - 0.5) * 20,
          y: 25 + Math.floor(i / 6) * 145 + (Math.random() - 0.5) * 35,
          vx: (Math.random() - 0.5) * 2.2,
          vy: (Math.random() - 0.5) * 1.9,
          phaseX: Math.random() * Math.PI * 2,
          phaseY: Math.random() * Math.PI * 2,
          freqX: 0.012 + Math.random() * 0.018,
          freqY: 0.014 + Math.random() * 0.02,
          alive: true,
        };

        el.addEventListener('click', (e) => {
          if (!body.alive) return;
          body.alive = false;
          window.triggerHaptic?.(18);
          popped++;
          if (countEl) countEl.textContent = String(popped);
          if (msgBox) msgBox.textContent = text;

          if (typeof confetti === 'function') {
            confetti({
              particleCount: 28,
              spread: 55,
              origin: {
                x: e.clientX / window.innerWidth,
                y: e.clientY / window.innerHeight,
              },
              colors: ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc'],
            });
          }

          el.remove();
          if (popped === secretMessages.length) {
            if (msgBox) {
              msgBox.textContent =
                '🎉 ¡Atrapaste los 12 globos, mi amor! ¡Te amo muchísimo, feliz cumpleaños y mil beshos! 💖';
            }
            if (typeof confetti === 'function') {
              confetti({ particleCount: 130, spread: 105, origin: { y: 0.6 } });
            }
          }
        });

        arena.appendChild(el);
        balloonBodies.push(body);
      });

      let tick = 0;
      function stepPhysics() {
        rafId = requestAnimationFrame(stepPhysics);
        tick++;

        const maxW = (arena.clientWidth || 640) - bw - 8;
        const maxH = (arena.clientHeight || 360) - bh - 26;

        for (let i = 0; i < balloonBodies.length; i++) {
          const b = balloonBodies[i];
          if (!b.alive) continue;

          // Ráfagas de aire erráticas individuales
          b.vx += Math.sin(tick * b.freqX + b.phaseX) * 0.035 + (Math.random() - 0.5) * 0.04;
          b.vy += Math.cos(tick * b.freqY + b.phaseY) * 0.032 + (Math.random() - 0.5) * 0.035;

          // Suave brisa cuando el cursor pasa cerca (sin hacerlos imposibles de tocar)
          const cx = b.x + bw / 2;
          const cy = b.y + bh / 2;
          const dxP = cx - pointer.x;
          const dyP = cy - pointer.y;
          const distP = Math.hypot(dxP, dyP);
          if (distP < 85 && distP > 1) {
            b.vx += (dxP / distP) * 0.055;
            b.vy += (dyP / distP) * 0.055;
          }

          // Límite de velocidad y fricción de aire
          b.vx *= 0.988;
          b.vy *= 0.988;
          const spd = Math.hypot(b.vx, b.vy);
          if (spd > 2.3) {
            b.vx = (b.vx / spd) * 2.3;
            b.vy = (b.vy / spd) * 2.3;
          }

          b.x += b.vx;
          b.y += b.vy;

          // Rebote elástico contra paredes
          if (b.x < 8) {
            b.x = 8;
            b.vx = Math.abs(b.vx) * 0.92 + 0.2;
          } else if (b.x > maxW) {
            b.x = maxW;
            b.vx = -Math.abs(b.vx) * 0.92 - 0.2;
          }

          if (b.y < 8) {
            b.y = 8;
            b.vy = Math.abs(b.vy) * 0.92 + 0.2;
          } else if (b.y > maxH) {
            b.y = maxH;
            b.vy = -Math.abs(b.vy) * 0.92 - 0.2;
          }
        }

        // Colisiones suaves entre globos para que reboten entre sí como globos reales
        for (let i = 0; i < balloonBodies.length; i++) {
          const a = balloonBodies[i];
          if (!a.alive) continue;
          for (let j = i + 1; j < balloonBodies.length; j++) {
            const b = balloonBodies[j];
            if (!b.alive) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = 62;
            if (dist < minDist && dist > 0.1) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) * 0.5;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              a.vx -= nx * 0.18;
              a.vy -= ny * 0.18;
              b.vx += nx * 0.18;
              b.vy += ny * 0.18;
            }
          }
        }

        // Aplicar transformaciones con inclinación física según velocidad horizontal
        for (let i = 0; i < balloonBodies.length; i++) {
          const b = balloonBodies[i];
          if (!b.alive) continue;
          const tilt = Math.max(-14, Math.min(14, b.vx * 7));
          b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
        }
      }

      stepPhysics();
    }

    renderBalloons();
    if (resetBtn) resetBtn.addEventListener('click', renderBalloons);
    return { refresh: renderBalloons };
  }

  // ---------------------------------------------------------
  // 3. CUPONERA RASPA Y GANA (Canvas Scratch-Off)
  // ---------------------------------------------------------
  function initScratchCoupons() {
    const grid = document.getElementById('couponsGrid');
    const revealAllBtn = document.getElementById('revealAllCouponsBtn');
    if (!grid) return;

    const coupons = [
      {
        emoji: '🎒',
        title: 'Capricho cualquiera',
        desc: 'Válido para cualquier cosa especial que te guste, solo dime y te compro',
      },
      {
        emoji: '🍕',
        title: 'Cita Gourmet Cumpleañera',
        desc: 'Tu comida favorita en Lima o en Huancayork, 100% invitada por mí, cariño.',
      },
      {
        emoji: '✈️',
        title: 'Escapada Juntos',
        desc: 'Un viaje nuevo juntos cuando nos veamos, sin excusas amorcito 💖',
      },
      {
        emoji: '🐾',
        title: 'Día de Engreimiento + 1000 Beshos',
        desc: 'Mimos, peli, snacks y 1000 beshos ilimitados (aprobado por Bolillo, Cusi y Frijol).',
      },
    ];

    const canvases = [];

    const foilPainters = [];

    coupons.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'coupon-card';
      card.innerHTML = `
        <div class="coupon-prize">
          <div class="coupon-emoji">${c.emoji}</div>
          <h4>${c.title}</h4>
          <p>${c.desc}</p>
        </div>
        <canvas class="scratch-canvas"></canvas>
      `;
      grid.appendChild(card);

      const canvas = card.querySelector('.scratch-canvas');
      canvases.push(canvas);
      const ctx = canvas.getContext('2d');

      function paintFoil() {
        canvas.width = card.clientWidth || 320;
        canvas.height = card.clientHeight || 178;
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#0f766e');
        grad.addColorStop(0.5, '#06b6d4');
        grad.addColorStop(1, '#db2777');
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'rgba(255,255,255,0.94)';
        ctx.font = 'bold 16px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ RASPA AQUÍ CON TU DEDO ✨', canvas.width / 2, canvas.height / 2 - 4);
        ctx.font = '12px "Space Mono", monospace';
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.fillText('VALE PARA MI AMOCHI • 26·12', canvas.width / 2, canvas.height / 2 + 20);
      }

      let scratching = false;
      let hasScratched = false;
      let revealed = false;
      let moveChecks = 0;
      const AUTO_REVEAL_THRESHOLD = 0.65;

      paintFoil();
      foilPainters.push(() => {
        if (!hasScratched && !revealed && canvas.style.opacity !== '0') paintFoil();
      });

      function checkScratchCoverage() {
        if (revealed || canvas.width <= 0 || canvas.height <= 0) return;
        try {
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let total = 0;
          let cleared = 0;
          const step = 16 * 4; // muestreo cada 16 px para 0 lag
          for (let i = 3; i < data.length; i += step) {
            total++;
            if (data[i] < 128) cleared++;
          }
          if (total > 0 && cleared / total >= AUTO_REVEAL_THRESHOLD) {
            revealed = true;
            canvas.style.opacity = '0';
            canvas.style.pointerEvents = 'none';
            window.triggerHaptic?.([30, 20, 40]);
            if (typeof confetti === 'function') {
              const rect = card.getBoundingClientRect();
              confetti({
                particleCount: 55,
                spread: 75,
                origin: {
                  x: Math.min(0.95, Math.max(0.05, (rect.left + rect.width / 2) / window.innerWidth)),
                  y: Math.min(0.9, Math.max(0.1, (rect.top + rect.height / 2) / window.innerHeight)),
                },
                colors: ['#2ef2d5', '#ff6b9d', '#fbbf24', '#c084fc'],
              });
            }
          }
        } catch {
          // Ignorar si el canvas no permite lectura
        }
      }

      function scratchAt(clientX, clientY) {
        if (revealed) return;
        hasScratched = true;
        const rect = canvas.getBoundingClientRect();
        const x = (clientX - rect.left) * (canvas.width / rect.width);
        const y = (clientY - rect.top) * (canvas.height / rect.height);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 25, 0, Math.PI * 2);
        ctx.fill();

        moveChecks++;
        if (moveChecks % 6 === 0) checkScratchCoverage();
      }

      canvas.addEventListener('pointerdown', (e) => {
        scratching = true;
        scratchAt(e.clientX, e.clientY);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (scratching) scratchAt(e.clientX, e.clientY);
      });
      window.addEventListener('pointerup', () => {
        scratching = false;
      });
    });

    if (revealAllBtn) {
      revealAllBtn.addEventListener('click', () => {
        canvases.forEach((cv) => {
          cv.style.opacity = '0';
          cv.style.pointerEvents = 'none';
        });
        if (typeof confetti === 'function') {
          confetti({ particleCount: 70, spread: 80, origin: { y: 0.7 } });
        }
      });
    }
    return {
      refresh: () => {
        foilPainters.forEach((fn) => fn());
      },
    };
  }

  return { initMichiCatcher, initSecretBalloons, initScratchCoupons };
})();
