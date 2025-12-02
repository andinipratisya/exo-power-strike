// EXO POWER STRIKE - Desktop Shooter Game
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let W = canvas.width = innerWidth;
let H = canvas.height = innerHeight - 80;

window.addEventListener('resize', () => {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight - 80;
});
// ============================================
// MOBILE CONTROLS SETUP
// ============================================

const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;

// Joystick elements
const joystickArea = document.getElementById('joystick-area');
const joystickStick = document.getElementById('joystick-stick');

// Mobile buttons
const shootBtn = document.getElementById('shoot-btn');
const powerBtn = document.getElementById('power-btn');
const pauseBtn = document.getElementById('pause-btn');

// Joystick state
let joystickActive = false;
let joystickStartX = 0;
let joystickStartY = 0;
let joystickCurrentX = 0;
let joystickCurrentY = 0;
const joystickMaxDistance = 40; // max distance stick can move from center

// Mobile shooting state
let mobileShootActive = false;

// UI Elements
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const comboEl = document.getElementById('combo');
const comboNumEl = document.getElementById('combo-num');
const charNameEl = document.getElementById('char-name');
const charPowerEl = document.getElementById('char-power');
const charAvatarEl = document.getElementById('char-avatar');
const powerBarEl = document.getElementById('power-bar');
const overlay = document.getElementById('overlay');
const menuTitle = document.getElementById('menu-title');
const menuSubtitle = document.getElementById('menu-subtitle');
const resumeBtn = document.getElementById('resume');
const restartBtn = document.getElementById('restart');
const changeCharBtn = document.getElementById('change-char');
const charSelectOverlay = document.getElementById('char-select-overlay');
const startGameBtn = document.getElementById('start-game-btn');
const charCards = document.querySelectorAll('.char-card');
const bgmSelect = document.getElementById('bgm-select');
const bgmToggle = document.getElementById('bgm-toggle');

// Credits modal elements
const infoBtn = document.getElementById('info-btn');
const creditsOverlay = document.getElementById('credits-overlay');
const closeCreditsBtn = document.getElementById('close-credits');

// Info button click
infoBtn.addEventListener('click', () => {
  playClick();
  creditsOverlay.classList.remove('hidden');
  
  // Pause game if playing
  if (running && gameStarted && !gameOver) {
    running = false;
  }
});

// Close credits
closeCreditsBtn.addEventListener('click', () => {
  playClick();
  creditsOverlay.classList.add('hidden');
});

// Close on overlay click (outside modal)
creditsOverlay.addEventListener('click', (e) => {
  if (e.target === creditsOverlay) {
    playClick();
    creditsOverlay.classList.add('hidden');
  }
});

// Close with ESC key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !creditsOverlay.classList.contains('hidden')) {
    creditsOverlay.classList.add('hidden');
  }
});

// Game State
let score = 0;
let lives = 3;
let combo = 0;
let comboTimer = 0;
let running = false;
let gameOver = false;
let gameStarted = false;
let lastTime = 0;
let spawnTimer = 0;
let spawnInterval = isMobile ? 1200 : 800; // Lebih lambat di mobile
let enemies = [];
let bullets = [];
let particles = [];
let powerups = [];
let keys = { left:false, right:false, up:false, down:false, space:false, shift:false, m:false };

// Audio Setup
let bgm, laserAudio, loseAudio, powerAudio, DFTFAudio, LSAudio, CMBAudio, LOTTOAudio, TMPAudio, gameoverAudio, clickAudio;
let bgmPlaying = false;

try {
  bgm = new Audio('assets/power.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  bgm = new Audio('assets/LS.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  bgm = new Audio('assets/DFTF.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  bgm = new Audio('assets/CMB.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  bgm = new Audio('assets/LOTTO.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  bgm = new Audio('assets/TMP.mp3');
  bgm.loop = true;
  bgm.volume = 0.7;
} catch(e) { bgm = null; }

try {
  laserAudio = new Audio('assets/laser.mp3');
  laserAudio.volume = 0.4;
} catch(e) { laserAudio = null; }

try {
  loseAudio = new Audio('assets/lose.mp3');
  loseAudio.volume = 0.5;
} catch(e) { loseAudio = null; }

try {
  powerAudio = new Audio('assets/power-use.mp3');
  powerAudio.volume = 0.6;
} catch(e) { powerAudio = null; }

try {
  gameoverAudio = new Audio('assets/gameover.mp3');
  gameoverAudio.volume = 0.5;
} catch(e) { gameoverAudio = null; }

try {
  clickAudio = new Audio('assets/click.mp3');
  clickAudio.volume = 0.6;
} catch(e) { clickAudio = null; }

// Play Click Sound (Tambahkan setelah Audio Setup)
function playClick(){
  if (clickAudio) {
    try {
      clickAudio.currentTime = 0;
      clickAudio.play().catch(e => {});
    } catch(e) {}
  }
}

// BGM Controls
bgmSelect.onchange = () => {
  if (bgm) bgm.pause();
  try {
    bgm = new Audio(bgmSelect.value);
    bgm.loop = true;
    bgm.volume = 0.3;
    if (bgmPlaying) {
      bgm.play().catch(e => {});
    }
  } catch(e) {
    bgm = null;
  }
};

bgmToggle.onclick = () => {
  playClick();  // TAMBAHKAN INI
  if (!bgm) return;
  if (!bgmPlaying) {
    bgm.play().catch(e => {});
    bgmPlaying = true;
    bgmToggle.textContent = '⏸ Pause';
  } else {
    bgm.pause();
    bgmPlaying = false;
    bgmToggle.textContent = '▶ Play';
  }
};

// Character Data
const characters = {
  baekhyun: {
    name: 'BAEKHYUN',
    power: 'Light Beam',
    color: '#fff9e6',
    special: 'piercing',
    cooldown: 8000,
    img: null
  },
  chanyeol: {
    name: 'CHANYEOL',
    power: 'Flame Burst',
    color: '#ff6b35',
    special: 'area',
    cooldown: 10000,
    img: null
  },
  kai: {
    name: 'KAI',
    power: 'Teleport Dash',
    color: '#9d4edd',
    special: 'dash',
    cooldown: 7000,
    img: null
  },
  suho: {
    name: 'SUHO',
    power: 'Water Shield',
    color: '#06d6a0',
    special: 'shield',
    cooldown: 12000,
    img: null
  },
  chen: {
    name: 'CHEN',
    power: 'Chain Lightning',
    color: '#ffd60a',
    special: 'lightning',
    cooldown: 9000,
    img: null
  },
  sehun: {
    name: 'SEHUN',
    power: 'Wind Tornado',
    color: '#00d9ff',
    special: 'wind',
    cooldown: 10000,
    img: null
  },
  xiumin: {
    name: 'XIUMIN',
    power: 'Frost Freeze',
    color: '#b8e6ff',
    special: 'freeze',
    cooldown: 11000,
    img: null
  },
  kyungsoo: {
    name: 'D.O.',
    power: 'Earth Slam',
    color: '#8b4513',
    special: 'earthquake',
    cooldown: 9000,
    img: null
  },
  lay: {
    name: 'LAY',
    power: 'Healing Wave',
    color: '#90ee90',
    special: 'heal',
    cooldown: 15000,
    img: null
  }
};

let selectedChar = 'chanyeol';
let currentChar = characters[selectedChar];
let powerCooldown = 0;
let specialActive = false;
let specialTimer = 0;

// Player
const player = {
  x: W/2,
  y: H - 120,
  w: 60,
  h: 60,
  vx: 0,
  vy: 0,
  speed: 7,
  shootCooldown: 0,
  invincible: 0
};

// Load character images
Object.keys(characters).forEach(key => {
  const img = new Image();
  img.src = `assets/${key}.png`;
  img.onerror = () => { characters[key].img = null; };
  img.onload = () => { characters[key].img = img; };
});

// Load enemy images
const meteorImg = new Image();
meteorImg.src = 'assets/meteor.png';
meteorImg.onerror = () => { meteorImg.loaded = false; };
meteorImg.onload = () => { meteorImg.loaded = true; };

const redForceImg = new Image();
redForceImg.src = 'assets/red-force.png';
redForceImg.onerror = () => { redForceImg.loaded = false; };
redForceImg.onload = () => { redForceImg.loaded = true; };

// Character Selection
charCards.forEach(card => {
  card.addEventListener('click', () => {
    playClick();  // TAMBAHKAN INI
    charCards.forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedChar = card.dataset.char;
  });
});

startGameBtn.addEventListener('click', () => {
  playClick();
  currentChar = characters[selectedChar];
  charNameEl.textContent = currentChar.name;
  charPowerEl.textContent = currentChar.power;
  charAvatarEl.src = `assets/${selectedChar}.png`;
  charSelectOverlay.style.display = 'none';
  gameStarted = true;
  running = true;
  resetGame();
  
  // 👇 PRELOAD AUDIO DULU (sebelum game loop)
  [loseAudio, gameoverAudio, laserAudio].forEach(audio => {
    if (audio) {
      audio.volume = 0;
      audio.play().then(() => audio.pause()).catch(e => {});
      audio.volume = audio === laserAudio ? 0.4 : 0.5;
    }
  });
  
  // Start BGM (Ubah menjadi pause)
  if (bgm) {
    bgm.currentTime = 0;
    bgm.pause();
    bgmPlaying = false;
    bgmToggle.textContent = '▶ Play';
  }
  
  // 👇 LOOP TERAKHIR (setelah semua setup)
  lastTime = performance.now();
  loop(lastTime);
});

// Game Controls
resumeBtn.onclick = () => {
  playClick();  // TAMBAHKAN INI
  togglePause();
};

restartBtn.onclick = () => {
  playClick();  // TAMBAHKAN INI
  overlay.classList.add('hidden');
  resetGame();
  running = true;
  gameOver = false;
  
  // Restart BGM (Diubah menjadi pause)
  if (bgm) {
    bgm.currentTime = 0;
    bgm.pause();
    bgmPlaying = false;
    bgmToggle.textContent = '▶ Play';
  }
  
  lastTime = performance.now();
  loop(lastTime);
};

changeCharBtn.onclick = () => {
  playClick();  // TAMBAHKAN INI
  overlay.classList.add('hidden');
  charSelectOverlay.style.display = 'grid';
  gameStarted = false;
  running = false;
  
  // Stop BGM
  if (bgm) {
    bgm.pause();
    bgmPlaying = false;
    bgmToggle.textContent = '▶ Play';
  }
};
// Pause menu music controls
const pauseBgmSelect = document.getElementById('pause-bgm-select');
const pauseBgmToggle = document.getElementById('pause-bgm-toggle');
const pauseMusicDiv = document.getElementById('pause-music');

// Sync pause menu BGM with main BGM
pauseBgmSelect.onchange = () => {
  bgmSelect.value = pauseBgmSelect.value;
  if (bgm) bgm.pause();
  try {
    bgm = new Audio(pauseBgmSelect.value);
    bgm.loop = true;
    bgm.volume = 0.3;
    if (bgmPlaying) {
      bgm.play().catch(e => {});
    }
  } catch(e) {
    bgm = null;
  }
};

pauseBgmToggle.onclick = () => {
  playClick();
  if (!bgm) return;
  if (!bgmPlaying) {
    bgm.play().catch(e => {});
    bgmPlaying = true;
    pauseBgmToggle.textContent = '⏸ Pause';
    bgmToggle.textContent = '⏸';
  } else {
    bgm.pause();
    bgmPlaying = false;
    pauseBgmToggle.textContent = '▶ Play';
    bgmToggle.textContent = '▶';
  }
};

function togglePause(){
  if (gameOver) return;
  running = !running;
  overlay.classList.toggle('hidden', running);
  if (!running) {
    menuTitle.textContent = 'PAUSED';
    menuSubtitle.textContent = '';
    resumeBtn.style.display = 'inline-block';
    pauseMusicDiv.style.display = 'block'; // Show music controls
    
    // Sync music controls
    pauseBgmSelect.value = bgmSelect.value;
    pauseBgmToggle.textContent = bgmPlaying ? '⏸ Pause' : '▶ Play';
  }
  if (running) {
    lastTime = performance.now();
    loop(lastTime);
  }
}

function resetGame(){
  score = 0;
  lives = 3;
  combo = 0;
  enemies = [];
  bullets = [];
  particles = [];
  powerups = [];
  powerCooldown = 0;
  specialActive = false;
  spawnInterval = isMobile ? 1200 : 800;
  player.x = W/2;
  player.y = H - 120;
  scoreEl.textContent = 'Score: 0';
  updateLivesDisplay();
  comboEl.classList.add('hidden');
}

function updateLivesDisplay(){
  livesEl.textContent = '❤️ '.repeat(lives);
}

function updateCombo(){
  if (combo > 2) {
    comboEl.classList.remove('hidden');
    comboNumEl.textContent = combo;
  } else {
    comboEl.classList.add('hidden');
  }
}

// Input
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.code === 'Space') { keys.space = true; e.preventDefault(); }
  if (e.key === 'Shift') { keys.shift = true; e.preventDefault(); }
  if (e.key === 'm' || e.key === 'M') { keys.m = true; e.preventDefault(); }  // BOOST
  if (e.key === 'p' || e.key === 'P') togglePause();
});

addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.code === 'Space') keys.space = false;
  if (e.key === 'Shift') keys.shift = false;
  if (e.key === 'm' || e.key === 'M') keys.m = false;  // BOOST
});

// Spawn Enemy
function spawnEnemy(){
  const type = Math.random() < 0.15 ? 'red-force' : 'meteor';
  
  let size;

  if (type === 'red-force') {
    // Red Force lebih besar
    const baseSize = isMobile ? 80 : 140;     // ↑ desktop: 100 → 120
    const randomAdd = isMobile ? 40 : 70;     // ↑ desktop: 70 → 80
    size = baseSize + Math.random() * randomAdd;

  } else {
    // Meteor ukuran normal tapi desktop dibesarin dikit
    const baseSize = isMobile ? 40 : 75;      // ↑ desktop: 50 → 65
    const randomAdd = isMobile ? 30 : 60;     // ↑ desktop: 40 → 50
    size = baseSize + Math.random() * randomAdd;
  }

  
  // Adjust speed based on device
  const baseSpeed = isMobile ? 1.5 : 2;
  const randomSpeed = isMobile ? 1.5 : 2;
  
  enemies.push({
    x: Math.random()*(W - size),
    y: -size,
    w: size,
    h: size,
    vy: baseSpeed + Math.random() * randomSpeed,
    vx: (Math.random()-0.5) * (isMobile ? 1 : 1.5),
    hp: type === 'red-force' ? 3 : 1,
    maxHp: type === 'red-force' ? 3 : 1,
    type: type,
    rotate: Math.random()*Math.PI*2,
    rotSpeed: (Math.random()-0.5)*0.05
  });
}

// Shoot Bullet
function shoot(){
  bullets.push({
    x: player.x + player.w/2 - 3,
    y: player.y,
    w: 6,
    h: 20,
    vy: -12,
    color: currentChar.color
  });
  
  // Play laser sound
  if (laserAudio) {
    try {
      laserAudio.currentTime = 0;
      laserAudio.play().catch(e => {});
    } catch(e) {}
  }
}

// Special Power
function activateSpecial(){
  if (powerCooldown > 0) return;
  
  powerCooldown = currentChar.cooldown;
  specialActive = true;
  
  // Play power sound
  if (powerAudio) {
    try {
      powerAudio.currentTime = 0;
      powerAudio.play().catch(e => {});
    } catch(e) {}
  }
  
  switch(currentChar.special){
    case 'piercing': // Baekhyun
      specialTimer = 3000;
      for(let i=0; i<5; i++){
        bullets.push({
          x: player.x + player.w/2 - 4,
          y: player.y,
          w: 8,
          h: 40,
          vy: -15,
          piercing: true,
          color: '#fff9e6'
        });
      }
      break;
      
    case 'area': // Chanyeol
      specialTimer = 2000;
      for(let i=0; i<30; i++){
        particles.push({
          x: player.x + player.w/2,
          y: player.y,
          vx: (Math.random()-0.5)*10,
          vy: -Math.random()*8,
          life: 1,
          decay: 0.02,
          size: 8 + Math.random()*6,
          color: '#ff6b35',
          damage: true
        });
      }
      break;
      
   case 'dash': // Kai
      specialTimer = 1500;
      player.invincible = 1500;
      
      // Teleport to safe location
      let safeX, safeY;
      let attempts = 0;
      let isSafe = false;
      
      while (!isSafe && attempts < 50) {
        safeX = 100 + Math.random() * (W - 200);
        safeY = H * 0.3 + Math.random() * (H * 0.5);
        
        isSafe = true;
        // Check if position is far from all enemies
        for (let e of enemies) {
          const dist = Math.hypot(safeX - (e.x + e.w/2), safeY - (e.y + e.h/2));
          if (dist < 150) {
            isSafe = false;
            break;
          }
        }
        attempts++;
      }
      
      // Create teleport effect at old position
      createParticles(player.x + player.w/2, player.y + player.h/2, '#9d4edd', 30);
      
      // Teleport
      if (isSafe) {
        player.x = safeX - player.w/2;
        player.y = safeY - player.h/2;
      }
      
      // Create teleport effect at new position
      createParticles(player.x + player.w/2, player.y + player.h/2, '#9d4edd', 30);
      break;
      
    case 'shield': // Suho
      specialTimer = 3000;
      player.invincible = 3000;
      player.shield = 3000;
      
      // Shield visual particles
      for (let i = 0; i < 20; i++) {
        particles.push({
          x: player.x + player.w/2,
          y: player.y + player.h/2,
          vx: Math.cos(i * Math.PI / 10) * 3,
          vy: Math.sin(i * Math.PI / 10) * 3,
          life: 1,
          decay: 0.005,
          size: 6,
          color: '#06d6a0',
          damage: false
        });
      }
      break;
      
    case 'lightning': // Chen
      specialTimer = 500;
      // Chain lightning to nearest 5 enemies
      let targets = [...enemies].sort((a,b) => {
        let distA = Math.hypot(a.x - player.x, a.y - player.y);
        let distB = Math.hypot(b.x - player.x, b.y - player.y);
        return distA - distB;
      }).slice(0, 5);
      
      targets.forEach(e => {
        e.hp -= 2;
        createParticles(e.x + e.w/2, e.y + e.h/2, '#ffd60a', 15);
      });
      break;

       case 'freeze': // Xiumin
      specialTimer = 2000;
      // Freeze all enemies for 2 seconds
      enemies.forEach(e => {
        e.frozen = true;
        e.frozenTimer = 2000;
        e.originalVy = e.vy;
        e.originalVx = e.vx;
        e.vy = 0;
        e.vx = 0;
        createParticles(e.x + e.w/2, e.y + e.h/2, '#b8e6ff', 20);
      });
      break;
      
    case 'wind': // Sehun
      specialTimer = 1500;
      // Push all enemies upward
      enemies.forEach(e => {
        e.vy = -8; // Push up
        createParticles(e.x + e.w/2, e.y + e.h/2, '#00d9ff', 25);
      });
      break;
      
    case 'earthquake': // D.O.
      specialTimer = 1000;
      // Screen shake + damage enemies in bottom area
      player.screenShake = 1000;
      player.shakeIntensity = 15;
      
      enemies.forEach(e => {
        // Damage enemies in bottom 40% of screen
        if (e.y > H * 0.6) {
          e.hp -= 3;
          createParticles(e.x + e.w/2, e.y + e.h/2, '#8b4513', 30);
        }
      });
      break;
      
    case 'heal': // Lay
      specialTimer = 2000;
      // Restore 1 life (max 3)
      if (lives < 3) {
        lives++;
        updateLivesDisplay();
        createParticles(player.x + player.w/2, player.y + player.h/2, '#90ee90', 40);
      }
      break;
  }
}

// Collision
function coll(a,b){
  return !(a.x + a.w < b.x || a.x > b.x + b.w || 
           a.y + a.h < b.y || a.y > b.y + b.h);
}

// Particles
function createParticles(x, y, color, count){
  for (let i=0; i<count; i++){
    particles.push({
      x: x,
      y: y,
      vx: (Math.random()-0.5)*8,
      vy: (Math.random()-0.5)*8,
      life: 1,
      decay: 0.02 + Math.random()*0.02,
      size: 3 + Math.random()*5,
      color: color,
      damage: false
    });
  }
}

// Background
function drawBackground(t){
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0, '#0d1642');
  g.addColorStop(1, '#050a1f');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  // Stars
  for (let i=0;i<100;i++){
    const sx = (i*123 + Math.floor(t/30) * (i%3+1)) % W;
    const sy = (i*271 % H);
    const r = (i%7 === 0) ? 2.5 : 1.2;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + (i%5)/10) + ')';
    ctx.fillRect(sx, sy, r, r);
  }
}

// Draw Player
function drawPlayer(dt, t){
  // Movement dengan boost
let speedMultiplier = keys.m ? 2.5 : 1;  // 2.5x lebih cepat (super boost!)
  
  player.vx = 0;
  player.vy = 0;
  if (keys.left) player.vx = -player.speed * speedMultiplier;
  if (keys.right) player.vx = player.speed * speedMultiplier;
  if (keys.up) player.vy = -player.speed * speedMultiplier;
  if (keys.down) player.vy = player.speed * speedMultiplier;
  
  player.x += player.vx;
  player.y += player.vy;
  // Boundaries
  player.x = Math.max(10, Math.min(W - player.w - 10, player.x));
  player.y = Math.max(10, Math.min(H - player.h - 10, player.y));
  
  // Shooting
  if (keys.space && player.shootCooldown <= 0) {
    shoot();
    player.shootCooldown = 150;
  }
  if (player.shootCooldown > 0) player.shootCooldown -= dt;
  
  // Special Power
  if (keys.shift) {
    activateSpecial();
  }
  
  // Cooldowns
  if (powerCooldown > 0) powerCooldown -= dt;
  if (specialTimer > 0) specialTimer -= dt;
  else specialActive = false;
  
  if (player.invincible > 0) player.invincible -= dt;
  
  // Update power bar
  const powerPercent = Math.max(0, 100 - (powerCooldown / currentChar.cooldown * 100));
  powerBarEl.style.width = powerPercent + '%';
  
  // Glow
  const cx = player.x + player.w/2;
  const cy = player.y + player.h/2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  
  const glowColor = specialActive ? currentChar.color : 
                    player.invincible > 0 ? '#06d6a0' : '#7bdff6';
  
  for (let i=0;i<4;i++){
    ctx.beginPath();
    ctx.fillStyle = glowColor + (0.15 * (1 - i/5)).toString(16).slice(2,4);
    ctx.arc(cx, cy, player.w*0.7 + i*8, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
  
  // Draw character
  if (currentChar.img && currentChar.img.complete) {
    if (player.invincible <= 0 || Math.floor(t/100) % 2 === 0) {
      ctx.drawImage(currentChar.img, player.x, player.y, player.w, player.h);
    }
  } else {
    ctx.fillStyle = currentChar.color;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 15, player.y + 15, 10, 10);
    ctx.fillRect(player.x + 35, player.y + 15, 10, 10);
  }
}

// Update Enemies
function updateEnemies(dt){
  for (let i = enemies.length-1; i >= 0; i--){
    const e = enemies[i];
    e.y += e.vy * dt/16;
    e.x += e.vx * dt/16;
    e.rotate += e.rotSpeed;
    
    // Draw
    ctx.save();
    ctx.translate(e.x + e.w/2, e.y + e.h/2);
    ctx.rotate(e.rotate);
    
    if (e.type === 'red-force') {
      // Red Force enemy - use image if available
      if (redForceImg.loaded) {
        ctx.drawImage(redForceImg, -e.w/2, -e.h/2, e.w, e.h);
      } else {
        // Fallback pixel art
        ctx.fillStyle = '#ff0033';
        ctx.fillRect(-e.w/2, -e.h/2, e.w, e.h);
        ctx.fillStyle = '#330000';
        ctx.fillRect(-e.w/3, -e.h/3, e.w/1.5, e.h/1.5);
      }
      
      // HP bar
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(e.x, e.y - 10, e.w, 6);
      ctx.fillStyle = '#ff0033';
      ctx.fillRect(e.x, e.y - 10, e.w * (e.hp/e.maxHp), 6);
      ctx.save();
      ctx.translate(e.x + e.w/2, e.y + e.h/2);
      ctx.rotate(e.rotate);
    } else {
      // Meteor - use image if available
      if (meteorImg.loaded) {
        ctx.drawImage(meteorImg, -e.w/2, -e.h/2, e.w, e.h);
      } else {
        // Fallback pixel art
        ctx.fillStyle = '#ff6644';
        ctx.fillRect(-e.w/2, -e.h/2, e.w, e.h);
        ctx.fillStyle = '#ff9966';
        ctx.fillRect(-e.w/3, -e.h/3, e.w/1.5, e.h/1.5);
      }
    }
    ctx.restore();
    
    // Collision with player
    if (coll(e, player) && player.invincible <= 0) {
      lives--;
      updateLivesDisplay();
      player.invincible = 1500;
      createParticles(e.x + e.w/2, e.y + e.h/2, '#ff6644', 25);
      enemies.splice(i,1);
      combo = 0;
      updateCombo();
      
      // Play lose sound
      if (loseAudio) {
        loseAudio.currentTime = 0;
        loseAudio.play().catch(err => console.log('Audio play failed'));
      }
      
      if (lives <= 0) {
        gameOver = true;
        running = false;
        menuTitle.textContent = 'GAME OVER';
        menuSubtitle.textContent = `Final Score: ${score}`;
        resumeBtn.style.display = 'none';
        overlay.classList.remove('hidden');
        
        // Stop BGM & play game over sound
        if (bgm) {
          bgm.pause();
          bgmPlaying = false;
        }
        if (gameoverAudio) {
          setTimeout(() => {
            gameoverAudio.currentTime = 0;
            gameoverAudio.play().catch(err => console.log('Gameover audio failed'));
          }, 100);
        }
      }
      continue;
    }
    
    // Off screen
   if (e.y > H + 100 || e.hp <= 0) {
      if (e.hp <= 0) {
        score += e.type === 'red-force' ? 15 : 10;
        combo++;
        comboTimer = 2000;
        updateCombo();
        scoreEl.textContent = 'Score: ' + score;
        createParticles(e.x + e.w/2, e.y + e.h/2, currentChar.color, 20);
        
        // Chance untuk drop life powerup (2% untuk meteor, 5% untuk red-force)
        const dropChance = e.type === 'red-force' ? 0.05 : 0.02;
        if (Math.random() < dropChance) {
          powerups.push({
            x: e.x + e.w/2 - 17.5,
            y: e.y,
            w: 35,
            h: 35,
            vy: 3,
            type: 'life'
          });
        }
      } else {
        combo = 0;
        updateCombo();
      }
      enemies.splice(i,1);
    }
  }
}

// Update Bullets
function updateBullets(dt){
  for (let i = bullets.length-1; i >= 0; i--){
    const b = bullets[i];
    b.y += b.vy * dt/16;
    
    ctx.fillStyle = b.color || '#7bdff6';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    
    // Collision with enemies
    let hit = false;
    for (let j = enemies.length-1; j >= 0; j--){
      if (coll(b, enemies[j])) {
        enemies[j].hp--;
        hit = true;
        if (!b.piercing) break;
      }
    }
    
    if ((hit && !b.piercing) || b.y < -50) {
      bullets.splice(i,1);
    }
  }
}

// Update Particles
function updateParticles(dt){
  for (let i = particles.length-1; i >= 0; i--){
    const p = particles[i];
    p.x += p.vx * dt/16;
    p.y += p.vy * dt/16;
    p.vy += 0.2;
    p.life -= p.decay;
    
    if (p.damage) {
      // Flame particles can damage
      for (let j = enemies.length-1; j >= 0; j--){
        const e = enemies[j];
        if (Math.hypot(p.x - (e.x + e.w/2), p.y - (e.y + e.h/2)) < e.w/2 + p.size) {
          e.hp -= 0.1;
        }
      }
    }
    
    if (p.life > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = p.color + Math.floor(p.life * 255).toString(16).padStart(2,'0');
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.restore();
    } else {
      particles.splice(i,1);
    }
  }
}

// Combo timer
function updateComboTimer(dt){
  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) {
      combo = 0;
      updateCombo();
    }
  }
}

// Update Powerups
function updatePowerups(dt){
  for (let i = powerups.length-1; i >= 0; i--){
    const p = powerups[i];
    p.y += p.vy * dt/16;
    
    // Draw life powerup (heart)
    ctx.save();
    ctx.fillStyle = '#ff1744';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff1744';
    
    // Draw heart shape
    const cx = p.x + p.w/2;
    const cy = p.y + p.h/2;
    ctx.beginPath();
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❤️', cx, cy);
    ctx.restore();
    
    // Collision with player
    if (coll(p, player)) {
      if (lives < 3) {
        lives++;
        updateLivesDisplay();
        createParticles(p.x + p.w/2, p.y + p.h/2, '#ff1744', 30);
        
        // Play power sound
        if (powerAudio) {
          powerAudio.currentTime = 0;
          powerAudio.play().catch(e => {});
        }
      }
      powerups.splice(i,1);
      continue;
    }
    
    // Remove if off screen
    if (p.y > H + 50) {
      powerups.splice(i,1);
    }
  }
}

// ============================================
// JOYSTICK FUNCTIONS
// ============================================

function handleJoystickStart(e) {
  e.preventDefault();
  joystickActive = true;
  
  const rect = joystickArea.getBoundingClientRect();
  joystickStartX = rect.left + rect.width / 2;
  joystickStartY = rect.top + rect.height / 2;
  
  const touch = e.touches ? e.touches[0] : e;
  updateJoystick(touch.clientX, touch.clientY);
}

function handleJoystickMove(e) {
  if (!joystickActive) return;
  e.preventDefault();
  
  const touch = e.touches ? e.touches[0] : e;
  updateJoystick(touch.clientX, touch.clientY);
}

function handleJoystickEnd(e) {
  e.preventDefault();
  joystickActive = false;
  joystickCurrentX = 0;
  joystickCurrentY = 0;
  
  // Reset stick position
  joystickStick.style.transform = 'translate(-50%, -50%)';
  
  // Reset movement keys
  keys.left = false;
  keys.right = false;
  keys.up = false;
  keys.down = false;
}

function updateJoystick(clientX, clientY) {
  // Calculate distance from center
  let deltaX = clientX - joystickStartX;
  let deltaY = clientY - joystickStartY;
  
  // Limit to max distance
  const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  if (distance > joystickMaxDistance) {
    const angle = Math.atan2(deltaY, deltaX);
    deltaX = Math.cos(angle) * joystickMaxDistance;
    deltaY = Math.sin(angle) * joystickMaxDistance;
  }
  
  // Update stick visual position
  joystickStick.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px))`;
  
  // Update movement state
  joystickCurrentX = deltaX / joystickMaxDistance;
  joystickCurrentY = deltaY / joystickMaxDistance;
  
  // Update keys based on joystick
  const threshold = 0.3;
  keys.left = joystickCurrentX < -threshold;
  keys.right = joystickCurrentX > threshold;
  keys.up = joystickCurrentY < -threshold;
  keys.down = joystickCurrentY > threshold;
}

// ============================================
// MOBILE BUTTON HANDLERS
// ============================================

function handleShootStart(e) {
  e.preventDefault();
  mobileShootActive = true;
  keys.space = true;
  
  // Visual feedback
  shootBtn.style.transform = 'scale(0.9)';
}

function handleShootEnd(e) {
  e.preventDefault();
  mobileShootActive = false;
  keys.space = false;
  
  // Reset visual
  shootBtn.style.transform = 'scale(1)';
}

function handlePowerTap(e) {
  e.preventDefault();
  
  // Check if power is on cooldown
  if (powerCooldown > 0) {
    // Shake effect to show it's not ready
    powerBtn.style.animation = 'shake 0.3s';
    setTimeout(() => {
      powerBtn.style.animation = '';
    }, 300);
    return;
  }
  
  keys.shift = true;
  
  // Visual feedback
  powerBtn.style.transform = 'scale(0.9)';
  
  // Add cooling class with dynamic cooldown time
  powerBtn.classList.add('cooling');
  powerBtn.style.setProperty('--cooldown-time', (currentChar.cooldown / 1000) + 's');
  
  // Remove cooling class after cooldown
  setTimeout(() => {
    powerBtn.classList.remove('cooling');
  }, currentChar.cooldown);
  
  setTimeout(() => {
    keys.shift = false;
    powerBtn.style.transform = 'scale(1)';
  }, 200);
}

function handlePauseTap(e) {
  e.preventDefault();
  togglePause();
  
  // Visual feedback
  pauseBtn.style.transform = 'scale(0.9)';
  setTimeout(() => {
    pauseBtn.style.transform = 'scale(1)';
  }, 200);
}

// Main Loop
function loop(ts){
  if (!running) return;
  const dt = ts - lastTime || 16;
  lastTime = ts;
  
 // ============================================
// ATTACH MOBILE EVENT LISTENERS (Support Mouse & Touch)
// ============================================

if (isMobile || true) { // Force enable untuk testing
  // Joystick events - Support both touch and mouse
  joystickArea.addEventListener('touchstart', handleJoystickStart, { passive: false });
  joystickArea.addEventListener('touchmove', handleJoystickMove, { passive: false });
  joystickArea.addEventListener('touchend', handleJoystickEnd, { passive: false });
  
  // Mouse support for desktop testing
  joystickArea.addEventListener('mousedown', (e) => {
    handleJoystickStart(e);
    
    const handleMouseMove = (e) => handleJoystickMove(e);
    const handleMouseUp = (e) => {
      handleJoystickEnd(e);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  });
  
  // Shoot button - Touch & Mouse
  shootBtn.addEventListener('touchstart', handleShootStart, { passive: false });
  shootBtn.addEventListener('touchend', handleShootEnd, { passive: false });
  shootBtn.addEventListener('touchcancel', handleShootEnd, { passive: false });
  
  shootBtn.addEventListener('mousedown', handleShootStart);
  shootBtn.addEventListener('mouseup', handleShootEnd);
  shootBtn.addEventListener('mouseleave', handleShootEnd);
  
  // Power button - Touch & Mouse
  powerBtn.addEventListener('touchstart', handlePowerTap, { passive: false });
  powerBtn.addEventListener('click', handlePowerTap);
  
  // Pause button - Touch & Mouse
  pauseBtn.addEventListener('touchstart', handlePauseTap, { passive: false });
  pauseBtn.addEventListener('click', handlePauseTap);
  
  console.log('Mobile controls enabled! 📱🖱️');
}

// Spawn
spawnTimer += dt;
if (spawnTimer > spawnInterval) {
  spawnTimer = 0;

  const scoreThreshold = isMobile ? 300 : 200; // scaling lebih jarang
  const minInterval = isMobile ? 800 : 500;    // batas minimum lebih besar

  if (score > 0 && score % scoreThreshold === 0 && spawnInterval > minInterval) {
    spawnInterval -= isMobile ? 10 : 20;       // scaling lebih halus
  }

  spawnEnemy();
}

  // Spawn Powerup (Tambahkan setelah fungsi spawnEnemy)
function spawnLifePowerup(){
  powerups.push({
    x: Math.random() * (W - 40),
    y: -40,
    w: 35,
    h: 35,
    vy: 2,
    type: 'life'
  });
}
  drawBackground(ts);
  updateEnemies(dt);
  updateBullets(dt);
  updateParticles(dt);
   updatePowerups(dt);
  drawPlayer(dt, ts);
  updateComboTimer(dt);
  
  // HUD
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(10, H - 50, 200, 38);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '14px monospace';
  ctx.fillText(`Score: ${score} | Combo: x${combo}`, 18, H - 24);
  
  requestAnimationFrame(loop);
}

console.log('EXO Power Strike Ready!');