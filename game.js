(function () {
  document.body.style.margin = '0';
  document.body.style.padding = '0';
  document.body.style.overflow = 'hidden';
  document.body.style.background = '#0a0a0a';

  const oldCanvas = document.getElementById('doom-ukraine-canvas');
  if (oldCanvas) oldCanvas.remove();

  const canvas = document.createElement('canvas');
  canvas.id = 'doom-ukraine-canvas';
  canvas.width = 960;
  canvas.height = 600;
  canvas.style.cssText = 'width:100vw;height:100vh;display:block;cursor:crosshair;background:#0a0a0a;user-select:none;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const W = 960, H = 490;

  function createWallTextures() {
    const tex = {};

    const c1 = document.createElement('canvas'); c1.width = 64; c1.height = 64;
    const g1 = c1.getContext('2d');
    g1.fillStyle = '#7d8590'; g1.fillRect(0, 0, 64, 64);
    g1.strokeStyle = '#5c636a'; g1.lineWidth = 2;
    g1.strokeRect(0, 0, 32, 32); g1.strokeRect(32, 0, 32, 32);
    g1.strokeRect(0, 32, 32, 32); g1.strokeRect(32, 32, 32, 32);
    [[6, 6, '#ffd166'], [38, 6, '#1d3557'], [6, 38, '#1d3557'], [38, 38, '#ffe66d']].forEach(([wx, wy, col]) => {
      g1.fillStyle = '#2b2d42'; g1.fillRect(wx - 1, wy - 1, 22, 22);
      g1.fillStyle = col; g1.fillRect(wx, wy, 20, 20);
      g1.fillStyle = '#495057'; g1.fillRect(wx + 9, wy, 2, 20); g1.fillRect(wx, wy + 8, 20, 2);
    });
    tex[1] = c1;

    const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 64;
    const g2 = c2.getContext('2d');
    g2.fillStyle = '#8c3b2b'; g2.fillRect(0, 0, 64, 64);
    g2.fillStyle = '#6e2c20';
    for (let y = 0; y < 64; y += 8) {
      g2.fillRect(0, y, 64, 1);
      for (let x = (y % 16 === 0 ? 0 : 8); x < 64; x += 16) g2.fillRect(x, y, 1, 8);
    }
    g2.fillStyle = '#222'; g2.fillRect(18, 12, 28, 38);
    g2.fillStyle = '#f4a261'; g2.fillRect(20, 14, 24, 34);
    g2.fillStyle = '#5c2418'; g2.fillRect(31, 14, 2, 34); g2.fillRect(20, 28, 24, 2);
    tex[2] = c2;

    const c3 = document.createElement('canvas'); c3.width = 64; c3.height = 64;
    const g3 = c3.getContext('2d');
    g3.fillStyle = '#0057b7'; g3.fillRect(0, 0, 64, 22);
    g3.fillStyle = '#ffd700'; g3.fillRect(0, 22, 64, 22);
    g3.fillStyle = '#d4a373'; g3.fillRect(0, 44, 64, 20);
    g3.fillStyle = '#fff'; g3.fillRect(24, 6, 16, 36);
    g3.fillStyle = '#333'; g3.strokeRect(24, 6, 16, 36);
    tex[3] = c3;

    const c4 = document.createElement('canvas'); c4.width = 64; c4.height = 64;
    const g4 = c4.getContext('2d');
    g4.fillStyle = '#5c636a'; g4.fillRect(0, 0, 64, 64);
    g4.fillStyle = '#343a40'; g4.fillRect(0, 48, 64, 16);
    g4.fillStyle = '#ffd60a'; g4.fillRect(18, 16, 28, 28);
    g4.fillStyle = '#111'; g4.beginPath(); g4.arc(32, 30, 5, 0, Math.PI * 2); g4.fill();
    g4.beginPath(); g4.moveTo(32, 30); g4.arc(32, 30, 11, -0.4, 0.4); g4.fill();
    g4.beginPath(); g4.moveTo(32, 30); g4.arc(32, 30, 11, 1.7, 2.5); g4.fill();
    g4.beginPath(); g4.moveTo(32, 30); g4.arc(32, 30, 11, 3.8, 4.6); g4.fill();
    tex[4] = c4;

    const c5 = document.createElement('canvas'); c5.width = 64; c5.height = 64;
    const g5 = c5.getContext('2d');
    g5.fillStyle = '#3d5a80'; g5.fillRect(0, 0, 64, 64);
    for (let y = 4; y < 60; y += 12) {
      for (let x = 4; x < 60; x += 14) {
        g5.fillStyle = (x + y) % 24 === 0 ? '#ffd166' : '#98c1d9';
        g5.fillRect(x, y, 10, 8);
      }
    }
    tex[5] = c5;

    return tex;
  }
  const wallTextures = createWallTextures();
  const citiesData = [
    { city: '1. КИЕВ', landmark: 'Майдан Незалежности и Крещатик', style: 'capital', zombies: 14, runners: 2, humans: 6, isPripyat: false },
    { city: '2. ХАРЬКОВ', landmark: 'Площадь Свободы и Госпром', style: 'modern', zombies: 16, runners: 3, humans: 6, isPripyat: false },
    { city: '3. ОДЕССА', landmark: 'Дерибасовская и Потёмкинская лестница', style: 'historic', zombies: 17, runners: 3, humans: 6, isPripyat: false },
    { city: '4. ДНЕПР', landmark: 'Сичеславская Набережная и Башни', style: 'modern', zombies: 18, runners: 4, humans: 7, isPripyat: false },
    { city: '5. ЛЬВОВ', landmark: 'Площадь Рынок и Оперный театр', style: 'historic', zombies: 19, runners: 4, humans: 7, isPripyat: false },
    { city: '6. ЗАПОРОЖЬЕ', landmark: 'Остров Хортица и ДнепроГЭС', style: 'industrial', zombies: 20, runners: 4, humans: 7, isPripyat: false },
    { city: '7. КРИВОЙ РОГ', landmark: 'Проспект Почтовый и Карьер', style: 'industrial', zombies: 21, runners: 5, humans: 7, isPripyat: false },
    { city: '8. НИКОЛАЕВ', landmark: 'Флотский бульвар и Верфи', style: 'modern', zombies: 22, runners: 5, humans: 7, isPripyat: false },
    { city: '9. ВИННИЦА', landmark: 'Фонтан Рошен и Водонапорная башня', style: 'historic', zombies: 23, runners: 5, humans: 7, isPripyat: false },
    { city: '10. ПОЛТАВА', landmark: 'Круглая площадь и Белая беседка', style: 'historic', zombies: 24, runners: 6, humans: 8, isPripyat: false },
    { city: '11. ЧЕРНИГОВ', landmark: 'Красный мост и Вал', style: 'historic', zombies: 25, runners: 6, humans: 8, isPripyat: false },
    { city: '12. ЧЕРКАССЫ', landmark: 'Долина роз и Холм Славы', style: 'modern', zombies: 26, runners: 6, humans: 8, isPripyat: false },
    { city: '13. ЖИТОМИР', landmark: 'Площадь Королёва и Скала Чацкого', style: 'modern', zombies: 27, runners: 7, humans: 8, isPripyat: false },
    { city: '14. СУМЫ', landmark: 'Альтанка и Покровская площадь', style: 'historic', zombies: 28, runners: 7, humans: 8, isPripyat: false },
    { city: '15. ХМЕЛЬНИЦКИЙ', landmark: 'Проскуровская и Парк Чекмана', style: 'modern', zombies: 29, runners: 7, humans: 8, isPripyat: false },
    { city: '16. РОВНО', landmark: 'Лебединка и Театральная площадь', style: 'modern', zombies: 30, runners: 8, humans: 8, isPripyat: false },
    { city: '17. ИВАНО-ФРАНКОВСК', landmark: 'Ратуша и Стометровка', style: 'historic', zombies: 31, runners: 8, humans: 9, isPripyat: false },
    { city: '18. ТЕРНОПОЛЬ', landmark: 'Тернопольский пруд и Замок', style: 'historic', zombies: 32, runners: 9, humans: 9, isPripyat: false },
    { city: '19. ЧЕРНОВЦЫ', landmark: 'Университет и улица Кобылянской', style: 'historic', zombies: 34, runners: 9, humans: 9, isPripyat: false },
    { city: '20. ПРИПЯТЬ (ФИНАЛ)', landmark: 'Колесо обозрения, ДК Энергетик и ЧАЭС', style: 'pripyat', zombies: 38, runners: 11, humans: 10, isPripyat: true }
  ];

  const MAP_SIZE = 36;
  function generateCityMap(cfg, seed) {
    const grid = Array.from({ length: MAP_SIZE }, () => Array(MAP_SIZE).fill(0));
    const outerWall = cfg.isPripyat ? 4 : (cfg.style === 'historic' ? 2 : 1);

    for (let i = 0; i < MAP_SIZE; i++) {
      grid[0][i] = outerWall;
      grid[MAP_SIZE - 1][i] = outerWall;
      grid[i][0] = outerWall;
      grid[i][MAP_SIZE - 1] = outerWall;
    }

    const blocks = [, [10, 3, 4, 5], [22, 3, 4, 5], [28, 3, 5, 5],
, [10, 10, 4, 4], [22, 10, 4, 4], [28, 10, 5, 4],
, [10, 22, 4, 4], [22, 22, 4, 4], [28, 22, 5, 4],
, [10, 28, 4, 5], [22, 28, 4, 5], [28, 28, 5, 5]
    ];

    blocks.forEach(([bx, by, bw, bh], idx) => {
      if ((idx + seed) % 7 === 0) return;
      let wallType = 1;
      if (cfg.isPripyat) {
        wallType = (idx % 3 === 0) ? 4 : 5;
      } else if (cfg.style === 'historic') {
        wallType = (idx % 4 === 0) ? 5 : 2;
      } else if (cfg.style === 'modern' || cfg.style === 'capital') {
        wallType = (idx % 2 === 0) ? 5 : 1;
      } else {
        wallType = (idx % 3 === 0) ? 5 : 1;
      }

      for (let y = by; y < by + bh; y++) {
        for (let x = bx; x < bx + bw; x++) {
          if (y === by || y === by + bh - 1 || x === bx || x === bx + bw - 1) {
            grid[y][x] = wallType;
          }
        }
      }
      grid[by][bx + Math.floor(bw / 2)] = 0;
      grid[by + bh - 1][bx + Math.floor(bw / 2)] = 0;
    });

    grid[15][15] = 3; grid[15][20] = 3;
    grid[20][15] = 3; grid[20][20] = 3;
    if (cfg.isPripyat) {
      grid[14][17] = 4; grid[14][18] = 4;
    }

    return grid;
  }
  let currentLevelIdx = 0;
  let map = [];

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const audioCtx = AudioContextClass ? new AudioContextClass() : null;
  let musicEnabled = true, musicStarted = false, stepIndex = 0;

  const doomRiff = [
    82.41, 82.41, 164.81, 82.41, 82.41, 146.83, 82.41, 82.41,
    130.81, 82.41, 82.41, 116.54, 82.41, 82.41, 123.47, 130.81,
    82.41, 82.41, 164.81, 82.41, 82.41, 146.83, 82.41, 82.41,
    130.81, 82.41, 82.41, 116.54, 116.54, 116.54, 116.54, 0
  ];

  function playNoise(duration, vol, filterFreq) {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + duration);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  }

  function playTone(freq, duration, type, vol, slideTo) {
    if (!audioCtx || freq <= 0) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  setInterval(() => {
    if (!musicEnabled || !musicStarted || player.hp <= 0 || zombies.length === 0) return;
    const freq = doomRiff[stepIndex % doomRiff.length];
    if (freq > 0) {
      playTone(freq, 0.12, 'sawtooth', 0.065);
      playTone(freq * 2, 0.09, 'square', 0.03);
    }
    stepIndex++;
  }, 130);

  const sfx = {
    shotgun: () => {
      playNoise(0.28, 0.35, 1400);
      playTone(150, 0.16, 'sawtooth', 0.25, 28);
      setTimeout(() => playTone(320, 0.06, 'square', 0.08, 480), 260);
    },
    allyShot: () => playTone(280, 0.08, 'square', 0.07, 65),
    pickup: () => playTone(520, 0.14, 'sine', 0.15, 880),
    explosion: () => {
      playNoise(0.65, 0.5, 600);
      playTone(95, 0.55, 'sawtooth', 0.35, 18);
    },
    scream: () => {
      playTone(620, 0.14, 'sawtooth', 0.13, 880);
      setTimeout(() => playTone(860, 0.25, 'square', 0.13, 340), 120);
    },
    hurt: () => playTone(120, 0.22, 'sawtooth', 0.2, 50),
    win: () => [261.63, 329.63, 392.00, 523.25].forEach((n, i) => setTimeout(() => playTone(n, 0.22, 'square', 0.15), i * 140)),
    finale: () => [261.63, 329.63, 392.00, 523.25, 659.25, 783.99].forEach((n, i) => setTimeout(() => playTone(n, 0.35, 'square', 0.18), i * 160)),
    lose: () => [196.00, 174.61, 155.56, 130.81].forEach((n, i) => setTimeout(() => playTone(n, 0.28, 'sawtooth', 0.18), i * 200))
  };

  const weatherList = ['Ясно', 'Дождь', 'Туман', 'Гроза'];
  let weatherIdx = 0, weatherTimer = 0, gameMinutes = 18 * 60, lightningFlash = 0;
  const particles = Array.from({ length: 120 }, () => ({ x: Math.random() * W, y: Math.random() * H, speed: 6 + Math.random() * 6 }));

  let player = {}, zombies = [], humans = [], barrels = [], medkits = [], explosions = [], tracers = [];
  let levelCleared = false, gameFinished = false, gameOver = false, screenShake = 0, totalSaved = 0;

  function canMove(x, y) {
    const gx = Math.floor(x), gy = Math.floor(y);
    if (gy < 0 || gy >= MAP_SIZE || gx < 0 || gx >= MAP_SIZE) return false;
    return map[gy][gx] === 0;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(dist * 4);
    for (let i = 1; i < steps; i++) {
      if (!canMove(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps)) return false;
    }
    return true;
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    if (idx === 0) totalSaved = 0;
    const cfg = citiesData[currentLevelIdx];
    map = generateCityMap(cfg, idx + 1);
    document.title = `DOOM: UKRAINE — ${cfg.city} (${idx + 1}/20)`;

    player = { x: 17.5, y: 17.5, dir: 0, hp: 100, shootTimer: 0, grinTimer: 0, hurtTimer: 0, lookDir: 0 };
    zombies = []; humans = []; barrels = []; medkits = []; explosions = []; tracers = [];
    levelCleared = false; gameFinished = false; gameOver = false; screenShake = 0;
    weatherIdx = cfg.isPripyat ? 2 : (idx % 3 === 1 ? 1 : 0);

    const totalZ = cfg.zombies + cfg.runners;
    while (zombies.length < totalZ) {
      const rx = 1.5 + Math.floor(Math.random() * (MAP_SIZE - 3));
      const ry = 1.5 + Math.floor(Math.random() * (MAP_SIZE - 3));
      if (canMove(rx, ry) && Math.hypot(rx - player.x, ry - player.y) > 7.5) {
        const isRunner = zombies.length < cfg.runners;
        zombies.push({ x: rx, y: ry, hp: isRunner ? 3 : (cfg.isPripyat ? 6 : 5), speed: isRunner ? 0.036 : 0.025, isRunner });
      }
    }

    const civilianJackets = ['#0057b7', '#2b9348', '#457b9d', '#e63946', '#3a86ff', '#6d597a'];
    const civilianPants = ['#1d3557', '#222222', '#333333', '#2b2d42'];
    while (humans.length < cfg.humans) {
      const rx = 11.5 + Math.floor(Math.random() * 13);
      const ry = 11.5 + Math.floor(Math.random() * 13);
      if (canMove(rx, ry)) {
        humans.push({
          x: rx, y: ry, dir: Math.random() * Math.PI * 2, shootCd: Math.floor(Math.random() * 45),
          flashTimer: 0, screamCd: 0, isHazmat: cfg.isPripyat,
          jacket: cfg.isPripyat ? '#ffb703' : civilianJackets[humans.length % civilianJackets.length],
          pants: cfg.isPripyat ? '#fb8500' : civilianPants[humans.length % civilianPants.length]
        });
      }
    }

    while (barrels.length < 14) {
      const rx = 2.5 + Math.floor(Math.random() * (MAP_SIZE - 5));
      const ry = 2.5 + Math.floor(Math.random() * (MAP_SIZE - 5));
      if (canMove(rx, ry) && Math.hypot(rx - player.x, ry - player.y) > 3.5) barrels.push({ x: rx, y: ry });
    }

    while (medkits.length < 6) {
      const rx = 2.5 + Math.floor(Math.random() * (MAP_SIZE - 5));
      const ry = 2.5 + Math.floor(Math.random() * (MAP_SIZE - 5));
      if (canMove(rx, ry) && Math.hypot(rx - player.x, ry - player.y) > 4) medkits.push({ x: rx, y: ry });
    }
  }
  loadLevel(0);
  const keys = {};
  window.addEventListener('keydown', e => {
    musicStarted = true;
    keys[e.code] = true;
    if (e.code === 'Space') shootShotgun();
    if (e.code === 'KeyM') musicEnabled = !musicEnabled;
    if (e.code === 'KeyP') weatherIdx = (weatherIdx + 1) % weatherList.length;
    if (e.code === 'KeyR' && gameOver) loadLevel(currentLevelIdx);
    if ((e.code === 'KeyN' || e.code === 'Enter') && (levelCleared || gameFinished)) {
      if (currentLevelIdx < citiesData.length - 1) loadLevel(currentLevelIdx + 1);
      else loadLevel(0);
    }
  });
  window.addEventListener('keyup', e => keys[e.code] = false);

  canvas.addEventListener('mousedown', () => {
    musicStarted = true;
    if (document.pointerLockElement !== canvas && canvas.requestPointerLock) canvas.requestPointerLock();
    shootShotgun();
  });

  window.addEventListener('mousemove', e => {
    if (document.pointerLockElement === canvas) player.dir += e.movementX * 0.0032;
  });

  function triggerExplosion(bx, by) {
    sfx.explosion();
    screenShake = 15;
    explosions.push({ x: bx, y: by, timer: 18 });
    for (let i = zombies.length - 1; i >= 0; i--) {
      if (Math.hypot(zombies[i].x - bx, zombies[i].y - by) < 3.6) zombies.splice(i, 1);
    }
    const pDist = Math.hypot(player.x - bx, player.y - by);
    if (pDist < 2.8) {
      player.hp -= Math.round((2.8 - pDist) * 18);
      player.hurtTimer = 15;
    }
  }

  function shootShotgun() {
    if (gameOver || levelCleared || gameFinished || player.shootTimer > 0) return;
    player.shootTimer = 24;
    player.grinTimer = 25;
    screenShake = 6;
    sfx.shotgun();

    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      const dx = z.x - player.x, dy = z.y - player.y;
      const dist = Math.hypot(dx, dy);
      let angle = Math.atan2(dy, dx) - player.dir;
      while (angle < -Math.PI) angle += Math.PI * 2;
      while (angle > Math.PI) angle -= Math.PI * 2;

      if (Math.abs(angle) < 0.24 && dist < 9.0 && hasLineOfSight(player.x, player.y, z.x, z.y)) {
        z.hp -= dist < 3.5 ? 4 : 2;
        const pushX = (dx / dist) * 0.4, pushY = (dy / dist) * 0.4;
        if (canMove(z.x + pushX, z.y)) z.x += pushX;
        if (canMove(z.x, z.y + pushY)) z.y += pushY;
        if (z.hp <= 0) zombies.splice(i, 1);
      }
    }

    for (let i = barrels.length - 1; i >= 0; i--) {
      const b = barrels[i];
      const dx = b.x - player.x, dy = b.y - player.y;
      const dist = Math.hypot(dx, dy);
      let angle = Math.atan2(dy, dx) - player.dir;
      while (angle < -Math.PI) angle += Math.PI * 2;
      while (angle > Math.PI) angle -= Math.PI * 2;

      if (Math.abs(angle) < 0.22 && dist < 10 && hasLineOfSight(player.x, player.y, b.x, b.y)) {
        barrels.splice(i, 1);
        triggerExplosion(b.x, b.y);
      }
    }
  }

  function update() {
    if (player.hp <= 0) { if (!gameOver) { gameOver = true; sfx.lose(); } return; }
    if (zombies.length === 0) {
      if (!levelCleared && !gameFinished) {
        totalSaved += humans.length;
        if (currentLevelIdx === citiesData.length - 1) { gameFinished = true; sfx.finale(); }
        else { levelCleared = true; sfx.win(); }
      }
      return;
    }

    gameMinutes = (gameMinutes + 0.04) % (24 * 60);
    weatherTimer++;
    if (weatherTimer > 1100) { weatherTimer = 0; weatherIdx = (weatherIdx + 1) % weatherList.length; }
    if (weatherList[weatherIdx] === 'Гроза' && Math.random() < 0.008) { lightningFlash = 6; playNoise(0.5, 0.25, 300); }
    if (lightningFlash > 0) lightningFlash--;

    if (player.shootTimer > 0) player.shootTimer--;
    if (player.grinTimer > 0) player.grinTimer--;
    if (player.hurtTimer > 0) player.hurtTimer--;
    if (screenShake > 0) screenShake--;
    if (Math.random() < 0.03) player.lookDir = Math.floor(Math.random() * 3) - 1;

    for (let i = explosions.length - 1; i >= 0; i--) { explosions[i].timer--; if (explosions[i].timer <= 0) explosions.splice(i, 1); }
    for (let i = tracers.length - 1; i >= 0; i--) { tracers[i].timer--; if (tracers[i].timer <= 0) tracers.splice(i, 1); }

    const speed = 0.064, rotSpeed = 0.045;
    if (keys['ArrowLeft'] || keys['KeyQ']) player.dir -= rotSpeed;
    if (keys['ArrowRight'] || keys['KeyE']) player.dir += rotSpeed;

    let moveX = 0, moveY = 0;
    if (keys['ArrowUp'] || keys['KeyW']) { moveX += Math.cos(player.dir) * speed; moveY += Math.sin(player.dir) * speed; }
    if (keys['ArrowDown'] || keys['KeyS']) { moveX -= Math.cos(player.dir) * speed; moveY -= Math.sin(player.dir) * speed; }
    if (keys['KeyA']) { moveX += Math.cos(player.dir - Math.PI / 2) * speed * 0.85; moveY += Math.sin(player.dir - Math.PI / 2) * speed * 0.85; }
    if (keys['KeyD']) { moveX += Math.cos(player.dir + Math.PI / 2) * speed * 0.85; moveY += Math.sin(player.dir + Math.PI / 2) * speed * 0.85; }

    if (canMove(player.x + moveX * 3, player.y)) player.x += moveX;
    if (canMove(player.x, player.y + moveY * 3)) player.y += moveY;

    for (let i = medkits.length - 1; i >= 0; i--) {
      if (player.hp < 100 && Math.hypot(medkits[i].x - player.x, medkits[i].y - player.y) < 0.85) {
        player.hp = Math.min(100, player.hp + 30);
        medkits.splice(i, 1);
        sfx.pickup();
      }
    }

    humans.forEach(h => {
      if (h.screamCd > 0) h.screamCd--;
      if (h.shootCd > 0) h.shootCd--;
      if (h.flashTimer > 0) h.flashTimer--;

      let nearestZ = null, minDist = 8.5;
      zombies.forEach(z => {
        const d = Math.hypot(z.x - h.x, z.y - h.y);
        if (d < minDist && hasLineOfSight(h.x, h.y, z.x, z.y)) { minDist = d; nearestZ = z; }
      });

      if (nearestZ) {
        h.dir = Math.atan2(nearestZ.y - h.y, nearestZ.x - h.x);
        if (h.shootCd === 0) {
          h.shootCd = h.isHazmat ? 42 : 55;
          h.flashTimer = 6;
          tracers.push({ x1: h.x, y1: h.y, x2: nearestZ.x, y2: nearestZ.y, timer: 5 });
          if (Math.hypot(player.x - h.x, player.y - h.y) < 15) sfx.allyShot();
          nearestZ.hp -= 1;
          if (nearestZ.hp <= 0) {
            const idx = zombies.indexOf(nearestZ);
            if (idx !== -1) zombies.splice(idx, 1);
          }
        }
        if (minDist < 3.0) {
          const backX = -Math.cos(h.dir) * 0.025, backY = -Math.sin(h.dir) * 0.025;
          if (canMove(h.x + backX * 2, h.y)) h.x += backX;
          if (canMove(h.x, h.y + backY * 2)) h.y += backY;
          if (!h.isHazmat && h.screamCd === 0 && Math.hypot(player.x - h.x, player.y - h.y) < 12) { sfx.scream(); h.screamCd = 240; }
        }
      } else {
        if (Math.random() < 0.02) h.dir += (Math.random() - 0.5) * 1.5;
        const vx = Math.cos(h.dir) * 0.022, vy = Math.sin(h.dir) * 0.022;
        if (canMove(h.x + vx * 2, h.y)) h.x += vx; else h.dir += Math.PI / 2;
        if (canMove(h.x, h.y + vy * 2)) h.y += vy; else h.dir += Math.PI / 2;
      }
    });

    for (let zi = zombies.length - 1; zi >= 0; zi--) {
      const z = zombies[zi];
      let targetX = player.x, targetY = player.y;
      let minDist = Math.hypot(player.x - z.x, player.y - z.y);
      let targetHumanIdx = -1;

      humans.forEach((h, hi) => {
        const d = Math.hypot(h.x - z.x, h.y - z.y);
        if (d < minDist) { minDist = d; targetX = h.x; targetY = h.y; targetHumanIdx = hi; }
      });

      if (minDist > 0.58 && minDist < 18) {
        const vx = ((targetX - z.x) / minDist) * z.speed, vy = ((targetY - z.y) / minDist) * z.speed;
        if (canMove(z.x + vx, z.y)) z.x += vx;
        if (canMove(z.x, z.y + vy)) z.y += vy;
      } else if (minDist <= 0.58) {
        if (targetHumanIdx !== -1) {
          const infected = humans.splice(targetHumanIdx, 1)[0];
          zombies.push({ x: infected.x, y: infected.y, hp: 5, speed: 0.027, isRunner: false });
          sfx.scream();
        } else {
          player.hp -= z.isRunner ? 0.9 : 0.75;
          if (player.hurtTimer === 0) { sfx.hurt(); player.hurtTimer = 22; }
        }
      }
    }
  }
  function drawTopRightMinimap() {
    const scale = 3.5;
    const mapPx = MAP_SIZE * scale;
    const mapX = W - mapPx - 14;
    const mapY = 14;

    ctx.fillStyle = 'rgba(13, 17, 23, 0.85)';
    ctx.fillRect(mapX - 3, mapY - 3, mapPx + 6, mapPx + 6);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(mapX - 3, mapY - 3, mapPx + 6, mapPx + 6);

    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        const c = map[y][x];
        if (c === 0) ctx.fillStyle = '#222';
        else if (c === 1) ctx.fillStyle = '#777';
        else if (c === 2) ctx.fillStyle = '#9e473b';
        else if (c === 3) ctx.fillStyle = '#0057b7';
        else if (c === 4) ctx.fillStyle = '#adb5bd';
        else if (c === 5) ctx.fillStyle = '#457b9d';
        ctx.fillRect(mapX + x * scale, mapY + y * scale, scale, scale);
      }
    }

    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 1;
    tracers.forEach(t => {
      ctx.beginPath();
      ctx.moveTo(mapX + t.x1 * scale, mapY + t.y1 * scale);
      ctx.lineTo(mapX + t.x2 * scale, mapY + t.y2 * scale);
      ctx.stroke();
    });

    ctx.fillStyle = '#ff9f1c';
    barrels.forEach(b => ctx.fillRect(mapX + b.x * scale - 1, mapY + b.y * scale - 1, 2.5, 2.5));

    ctx.fillStyle = '#00f5d4';
    medkits.forEach(m => ctx.fillRect(mapX + m.x * scale - 1, mapY + m.y * scale - 1, 2.5, 2.5));

    humans.forEach(h => {
      ctx.fillStyle = h.isHazmat ? '#ffb703' : '#3fb950';
      ctx.fillRect(mapX + h.x * scale - 1.5, mapY + h.y * scale - 1.5, 3, 3);
    });

    zombies.forEach(z => {
      ctx.fillStyle = z.isRunner ? '#ff9e00' : '#ff2a2a';
      ctx.fillRect(mapX + z.x * scale - 1.5, mapY + z.y * scale - 1.5, 3, 3);
    });

    const px = mapX + player.x * scale, py = mapY + player.y * scale;
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(player.dir) * 9, py + Math.sin(player.dir) * 9);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
  }

  function drawDoomFace(cx, cy) {
    ctx.fillStyle = '#222';
    ctx.fillRect(cx - 38, cy - 42, 76, 84);
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 38, cy - 42, 76, 84);

    ctx.fillStyle = '#4a3520';
    ctx.fillRect(cx - 22, cy - 34, 44, 14);
    ctx.fillStyle = '#e0a96d';
    ctx.fillRect(cx - 20, cy - 22, 40, 48);

    const eyeOffset = player.grinTimer > 0 ? 0 : player.lookDir * 3;
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - 14, cy - 12, 10, 6);
    ctx.fillRect(cx + 4, cy - 12, 10, 6);

    ctx.fillStyle = player.grinTimer > 0 ? '#ffaa00' : '#111';
    ctx.fillRect(cx - 11 + eyeOffset, cy - 12, 4, 6);
    ctx.fillRect(cx + 7 + eyeOffset, cy - 12, 4, 6);

    ctx.fillStyle = '#3b2816';
    ctx.fillRect(cx - 15, cy - 15, 11, 3);
    ctx.fillRect(cx + 4, cy - 15, 11, 3);

    ctx.fillStyle = '#c68b53';
    ctx.fillRect(cx - 3, cy - 4, 6, 10);

    if (player.grinTimer > 0) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - 12, cy + 12, 24, 7);
      ctx.strokeStyle = '#111';
      ctx.strokeRect(cx - 12, cy + 12, 24, 7);
    } else if (player.hurtTimer > 0) {
      ctx.fillStyle = '#600';
      ctx.fillRect(cx - 8, cy + 11, 16, 10);
    } else {
      ctx.fillStyle = '#7a4930';
      ctx.fillRect(cx - 10, cy + 14, 20, 3);
    }

    if (player.hp < 65) {
      ctx.fillStyle = '#b30000';
      ctx.fillRect(cx - 16, cy - 2, 4, 14);
      ctx.fillRect(cx + 10, cy + 16, 6, 10);
    }
    if (player.hp < 35) {
      ctx.fillStyle = '#d90429';
      ctx.fillRect(cx - 6, cy + 18, 12, 8);
      ctx.fillRect(cx + 13, cy - 6, 5, 18);
    }
  }

  function formatGameTime() {
    const hrs = Math.floor(gameMinutes / 60).toString().padStart(2, '0');
    const mins = Math.floor(gameMinutes % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}`;
  }

  function drawStatusBar() {
    const barY = H, barH = canvas.height - H;
    const cfg = citiesData[currentLevelIdx];
    ctx.fillStyle = '#4a4e54';
    ctx.fillRect(0, barY, W, barH);
    ctx.strokeStyle = '#7a8088';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, barY + 2, W - 4, barH - 4);

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(18, barY + 14, 145, 82);
    ctx.fillStyle = '#d90429';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.max(0, Math.ceil(player.hp))}%`, 90, barY + 55);
    ctx.fillStyle = '#adb5bd';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ЗДОРОВЬЕ', 90, barY + 82);

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(176, barY + 14, 235, 82);
    ctx.fillStyle = '#ff7b72';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`ЗОМБИ: ${zombies.length}`, 188, barY + 42);
    const allyLabel = cfg.isPripyat ? 'РХБЗ (КЧС)' : 'ЖИТЕЛИ';
    ctx.fillStyle = cfg.isPripyat ? '#ffb703' : '#3fb950';
    ctx.fillText(`${allyLabel}: ${humans.length}`, 188, barY + 72);

    drawDoomFace(W / 2, barY + barH / 2);

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(545, barY + 14, 395, 82);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`ВРЕМЯ: ${formatGameTime()} | ПОГОДА [P]: ${weatherList[weatherIdx]}`, 558, barY + 35);
    ctx.fillStyle = '#58a6ff';
    ctx.fillText(`${cfg.city}: ${cfg.landmark.slice(0, 28)}`, 558, barY + 57);
    ctx.fillStyle = '#ced4da';
    ctx.font = '12px monospace';
    ctx.fillText(`Клик = мышь | [WASD] Шаг | [M] Музыка: ${musicEnabled ? 'ВКЛ' : 'ВЫКЛ'}`, 558, barY + 79);
  }
  function draw() {
    ctx.save();
    if (screenShake > 0) ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);

    const cfg = citiesData[currentLevelIdx];
    const weather = weatherList[weatherIdx];
    const hour = gameMinutes / 60;
    const isNight = hour >= 20 || hour < 6;

    if (lightningFlash > 0) ctx.fillStyle = '#e0fbfc';
    else if (cfg.isPripyat) ctx.fillStyle = '#1d2d1d';
    else if (isNight) ctx.fillStyle = '#0b132b';
    else if (weather === 'Дождь' || weather === 'Гроза') ctx.fillStyle = '#2b303a';
    else if (weather === 'Туман') ctx.fillStyle = '#4a5759';
    else ctx.fillStyle = '#274c77';
    ctx.fillRect(0, 0, W, H / 2);

    ctx.fillStyle = (weather === 'Дождь' || weather === 'Гроза') ? '#1e2022' : '#2d2d2d';
    ctx.fillRect(0, H / 2, W, H / 2);

    const fov = Math.PI / 3, numRays = 240, zBuffer = [];
    const maxSight = weather === 'Туман' ? 13 : 28;

    for (let i = 0; i < numRays; i++) {
      const rayAngle = (player.dir - fov / 2) + (i / numRays) * fov;
      let dist = 0, hit = 0, hitX = 0, hitY = 0;
      const eyeX = Math.cos(rayAngle), eyeY = Math.sin(rayAngle);

      while (hit === 0 && dist < maxSight) {
        dist += 0.04;
        hitX = player.x + eyeX * dist;
        hitY = player.y + eyeY * dist;
        const testX = Math.floor(hitX);
        const testY = Math.floor(hitY);
        if (testY < 0 || testY >= MAP_SIZE || testX < 0 || testX >= MAP_SIZE) {
          hit = 1; dist = maxSight;
        } else if (map[testY][testX] > 0) {
          hit = map[testY][testX];
        }
      }

      const correctedDist = dist * Math.cos(rayAngle - player.dir);
      zBuffer[i] = correctedDist;

      const heightMultiplier = (hit === 4 || hit === 5) ? 1.65 : (hit === 3 ? 1.25 : 1.0);
      const baseHeight = H / correctedDist;
      const wallHeight = baseHeight * heightMultiplier;
      const wallBottom = (H + baseHeight) / 2;
      const wallTop = wallBottom - wallHeight;
      const stripW = W / numRays;

      const texImg = wallTextures[hit] || wallTextures[1];
      const wallCoord = (hitX + hitY) % 1;
      const texX = Math.floor(wallCoord * 64);
      ctx.drawImage(texImg, texX, 0, 1, 64, i * stripW, wallTop, stripW + 1, wallHeight);

      const darkness = Math.min(0.88, (correctedDist / maxSight) * (isNight ? 1.2 : 0.85));
      ctx.fillStyle = weather === 'Туман'
        ? `rgba(110, 125, 120, ${darkness})`
        : `rgba(10, 12, 16, ${darkness})`;
      ctx.fillRect(i * stripW, wallTop, stripW + 1, wallHeight);
    }
    const entities = [
      ...zombies.map(z => ({ ...z, type: 'zombie', dist: Math.hypot(z.x - player.x, z.y - player.y) })),
      ...humans.map(h => ({ ...h, type: 'human', dist: Math.hypot(h.x - player.x, h.y - player.y) })),
      ...barrels.map(b => ({ ...b, type: 'barrel', dist: Math.hypot(b.x - player.x, b.y - player.y) })),
      ...medkits.map(m => ({ ...m, type: 'medkit', dist: Math.hypot(m.x - player.x, m.y - player.y) })),
      ...explosions.map(e => ({ ...e, type: 'explosion', dist: Math.hypot(e.x - player.x, e.y - player.y) }))
    ].sort((a, b) => b.dist - a.dist);

    entities.forEach(ent => {
      const dx = ent.x - player.x, dy = ent.y - player.y;
      let angle = Math.atan2(dy, dx) - player.dir;
      while (angle < -Math.PI) angle += Math.PI * 2;
      while (angle > Math.PI) angle -= Math.PI * 2;

      if (Math.abs(angle) < fov / 1.4 && ent.dist > 0.3 && ent.dist < maxSight) {
        const screenX = (0.5 + angle / fov) * W;
        const spriteH = (H / ent.dist) * 0.82;
        const spriteW = spriteH * 0.48;
        const rayIndex = Math.floor((screenX / W) * numRays);

        if (rayIndex >= 0 && rayIndex < numRays && ent.dist < zBuffer[rayIndex]) {
          const top = (H - spriteH) / 2 + spriteH * 0.14;

          if (ent.type === 'zombie') {
            ctx.fillStyle = ent.isRunner ? '#9b2226' : '#386641';
            ctx.fillRect(screenX - spriteW / 2, top + spriteH * 0.25, spriteW, spriteH * 0.75);
            ctx.fillStyle = ent.isRunner ? '#ee9b00' : '#a7c957';
            ctx.fillRect(screenX - spriteW * 0.28, top, spriteW * 0.56, spriteH * 0.25);
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(screenX - spriteW * 0.15, top + spriteH * 0.08, 4, 4);
            ctx.fillRect(screenX + spriteW * 0.05, top + spriteH * 0.08, 4, 4);
          } else if (ent.type === 'human') {
            if (ent.isHazmat) {
              ctx.fillStyle = '#ffb703';
              ctx.fillRect(screenX - spriteW / 2, top + spriteH * 0.24, spriteW, spriteH * 0.76);
              ctx.fillStyle = '#fb8500';
              ctx.fillRect(screenX - spriteW * 0.32, top - spriteH * 0.02, spriteW * 0.64, spriteH * 0.28);
              ctx.fillStyle = '#111';
              ctx.fillRect(screenX - spriteW * 0.22, top + spriteH * 0.05, spriteW * 0.44, spriteH * 0.1);
              ctx.fillStyle = '#48cae4';
              ctx.fillRect(screenX - spriteW * 0.18, top + spriteH * 0.06, spriteW * 0.36, spriteH * 0.07);
            } else {
              ctx.fillStyle = ent.jacket;
              ctx.fillRect(screenX - spriteW / 2, top + spriteH * 0.25, spriteW, spriteH * 0.4);
              ctx.fillStyle = ent.pants;
              ctx.fillRect(screenX - spriteW / 2, top + spriteH * 0.65, spriteW, spriteH * 0.35);
              ctx.fillStyle = '#f1c27d';
              ctx.fillRect(screenX - spriteW * 0.26, top, spriteW * 0.52, spriteH * 0.25);
            }
            ctx.fillStyle = '#111';
            ctx.fillRect(screenX + spriteW * 0.15, top + spriteH * 0.38, spriteW * 0.55, spriteH * 0.08);
            if (ent.flashTimer > 0) {
              ctx.fillStyle = '#ffb703';
              ctx.beginPath();
              ctx.arc(screenX + spriteW * 0.75, top + spriteH * 0.42, spriteW * 0.22, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (ent.type === 'barrel') {
            const bH = spriteH * 0.55, bW = spriteW * 0.75, bTop = top + spriteH * 0.45;
            ctx.fillStyle = '#d90429';
            ctx.fillRect(screenX - bW / 2, bTop, bW, bH);
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(screenX - bW / 2, bTop + bH * 0.35, bW, bH * 0.25);
          } else if (ent.type === 'medkit') {
            const mH = spriteH * 0.3, mW = spriteW * 0.65, mTop = top + spriteH * 0.7;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(screenX - mW / 2, mTop, mW, mH);
            ctx.fillStyle = '#e63946';
            ctx.fillRect(screenX - mW * 0.12, mTop + mH * 0.15, mW * 0.24, mH * 0.7);
            ctx.fillRect(screenX - mW * 0.35, mTop + mH * 0.38, mW * 0.7, mH * 0.24);
          } else if (ent.type === 'explosion') {
            const radius = spriteH * (0.6 + (18 - ent.timer) * 0.04);
            ctx.fillStyle = 'rgba(255, 84, 0, 0.85)';
            ctx.beginPath();
            ctx.arc(screenX, top + spriteH * 0.5, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 220, 0, 0.95)';
            ctx.beginPath();
            ctx.arc(screenX, top + spriteH * 0.5, radius * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    });
    if (weather === 'Дождь' || weather === 'Гроза') {
      ctx.strokeStyle = 'rgba(174, 214, 241, 0.55)';
      ctx.lineWidth = 1.5;
      particles.forEach(p => {
        p.y += p.speed * 1.6;
        p.x -= 1.5;
        if (p.y > H) { p.y = 0; p.x = Math.random() * W; }
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 3, p.y + 12);
        ctx.stroke();
      });
    } else if (cfg.isPripyat) {
      ctx.fillStyle = 'rgba(210, 255, 150, 0.45)';
      particles.forEach(p => {
        p.y += p.speed * 0.25;
        p.x += Math.sin(Date.now() * 0.002 + p.y) * 0.6;
        if (p.y > H) { p.y = 0; p.x = Math.random() * W; }
        ctx.fillRect(p.x, p.y, 2.5, 2.5);
      });
    }

    const bob = (keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD']) ? Math.sin(Date.now() * 0.012) * 6 : 0;
    const recoil = player.shootTimer > 12 ? (player.shootTimer - 12) * 5 : 0;
    const pump = (player.shootTimer > 4 && player.shootTimer <= 12) ? 18 : 0;
    const gunX = W / 2 + bob, gunY = H - 135 + recoil + pump;

    if (player.shootTimer > 19) {
      ctx.fillStyle = 'rgba(255, 200, 0, 0.35)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(gunX, gunY - 25, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(gunX, gunY - 25, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#2b2d42';
    ctx.fillRect(gunX - 18, gunY - 25, 36, 95);
    ctx.fillStyle = '#111';
    ctx.fillRect(gunX - 14, gunY - 25, 11, 12);
    ctx.fillRect(gunX + 3, gunY - 25, 11, 12);
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(gunX - 24, gunY + 45, 48, 95);

    if (player.hurtTimer > 0) {
      ctx.fillStyle = `rgba(220, 0, 0, ${player.hurtTimer * 0.025})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 14, H / 2 - 10, 28, 20);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(14, 14, 420, 48);
    ctx.strokeStyle = '#0057b7';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 420, 48);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`ЛОКАЦИЯ: ${cfg.landmark}`, 24, 34);
    ctx.fillStyle = '#adb5bd';
    ctx.font = '12px monospace';
    ctx.fillText(document.pointerLockElement === canvas ? 'Управление: Мышь + WASD | Красные бегуны быстрее!' : 'Кликни по экрану для обзора мышью', 24, 52);

    drawTopRightMinimap();
    ctx.restore();
    drawStatusBar();

    if (gameOver) {
      ctx.fillStyle = 'rgba(140, 0, 0, 0.85)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 44px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ВЫ ПОГИБЛИ', W / 2, H / 2 - 20);
      ctx.font = '20px monospace';
      ctx.fillText(`Город: ${cfg.city} (${cfg.landmark})`, W / 2, H / 2 + 20);
      ctx.fillStyle = '#ffd700';
      ctx.fillText('Нажмите R, чтобы переиграть этот город', W / 2, H / 2 + 60);
    } else if (levelCleared) {
      ctx.fillStyle = 'rgba(0, 87, 183, 0.9)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${cfg.city} ЗАЧИЩЕН!`, W / 2, H / 2 - 45);
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText(`Район: ${cfg.landmark}`, W / 2, H / 2 - 5);
      ctx.fillText(`Выжило союзников: ${humans.length} (Всего спасено: ${totalSaved})`, W / 2, H / 2 + 30);
      ctx.fillStyle = '#90e0ef';
      ctx.fillText(`Нажмите N или Enter -> ${citiesData[currentLevelIdx + 1].city}`, W / 2, H / 2 + 75);
    } else if (gameFinished) {
      ctx.fillStyle = 'rgba(10, 25, 47, 0.95)';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 30, W - 80, H - 60);

      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ПОБЕДА! ВСЕ 20 ГОРОДОВ УКРАИНЫ СПАСЕНЫ!', W / 2, 95);

      ctx.fillStyle = '#fff';
      ctx.font = '18px monospace';
      ctx.fillText('От Крещатика и Дерибасовской до саркофага ЧАЭС в Припяти —', W / 2, 150);
      ctx.fillText('очаг заражения полностью уничтожен, а в Зону отчуждения', W / 2, 180);
      ctx.fillText('вернулся рассвет и тишина.', W / 2, 210);

      ctx.fillStyle = '#3fb950';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`ИТОГОВЫЙ СЧЁТ СПАСЁННЫХ ЛЮДЕЙ И БОЙЦОВ РХБЗ: ${totalSaved}`, W / 2, 275);

      ctx.fillStyle = '#0057b7';
      ctx.fillRect(W / 2 - 120, 305, 240, 28);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(W / 2 - 120, 333, 240, 28);

      ctx.fillStyle = '#ced4da';
      ctx.font = '18px monospace';
      ctx.fillText('Нажмите N или Enter, чтобы начать кампанию заново с Киева', W / 2, 405);
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }
  loop();
})();
