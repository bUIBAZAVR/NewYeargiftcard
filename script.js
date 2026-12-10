/* ================= Снег на canvas ================= */
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let flakes = [];

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const FLAKE_COUNT = Math.min(140, Math.floor(window.innerWidth / 6));
for (let i = 0; i < FLAKE_COUNT; i++) {
  flakes.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    speed: Math.random() * 1 + .4,
    drift: Math.random() * 0.8 - 0.4,
    opacity: Math.random() * 0.6 + 0.35,
    swing: Math.random() * Math.PI * 2,
  });
}

function drawFlake(f) {
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
  ctx.shadowColor = 'rgba(200,230,255,.8)';
  ctx.shadowBlur = f.r * 2;
  ctx.fill();
  ctx.shadowBlur = 0;
}

function animateSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const f of flakes) {
    f.swing += 0.01;
    f.y += f.speed;
    f.x += f.drift + Math.sin(f.swing) * 0.4;
    if (f.y > canvas.height + 5) { f.y = -5; f.x = Math.random() * canvas.width; }
    if (f.x > canvas.width + 5) f.x = -5;
    if (f.x < -5) f.x = canvas.width + 5;
    drawFlake(f);
  }
  requestAnimationFrame(animateSnow);
}
animateSnow();

/* ================= Появление блоков при скролле ================= */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ================= Виниловый проигрыватель ================= */
const playBtn = document.getElementById('play-btn');
const record = document.getElementById('record');
const tonearm = document.getElementById('tonearm');
const led = document.getElementById('led');
const caption = document.getElementById('player-caption');
let vinylOn = false;

const captions = [
  'нажми ▶ — и оно закрутится',
  ' крутится, как и всё в этом году… но ты — лучший трек ♡',
];

playBtn.addEventListener('click', () => {
  vinylOn = !vinylOn;
  record.classList.toggle('spinning', vinylOn);
  tonearm.classList.toggle('on', vinylOn);
  led.classList.toggle('on', vinylOn);
  playBtn.textContent = vinylOn ? '⏸' : '▶';
  caption.textContent = vinylOn ? captions[1] : captions[0];
});

/* ================= Ёлка: обложки-треки ================= */
const audio = document.getElementById('audio');
const miniPlayer = document.getElementById('mini-player');
const mpCover = document.getElementById('mp-cover');
const mpTitle = document.getElementById('mp-title');
const mpToggle = document.getElementById('mp-toggle');
const mpClose = document.getElementById('mp-close');
const mpDisc = document.getElementById('mp-disc');
const mpBar = document.getElementById('mp-bar');
const ornaments = document.querySelectorAll('.ornament');

/* Оверлей с увеличенной обложкой */
const zoomOverlay = document.createElement('div');
zoomOverlay.className = 'zoom-overlay';
zoomOverlay.innerHTML = '<img alt="">';
document.body.appendChild(zoomOverlay);
const zoomImg = zoomOverlay.querySelector('img');

let activeOrnament = null;

function playTrack(btn) {
  const src = btn.dataset.src;
  const title = btn.dataset.title;
  const cover = btn.querySelector('img').src;

  // если этот же трек уже играет — просто пауза/продолжить
  if (activeOrnament === btn && !audio.paused) {
    togglePlay();
    return;
  }

  if (activeOrnament) activeOrnament.classList.remove('active');
  activeOrnament = btn;
  btn.classList.add('active');

  audio.src = src;
  audio.play().catch(() => {
    mpTitle.textContent = title + ' (нет файла?)';
  });

  mpTitle.textContent = title;
  mpCover.src = cover;

  // эффект "картинка приближается"
  zoomImg.src = cover;
  zoomOverlay.classList.add('show');
  setTimeout(() => zoomOverlay.classList.remove('show'), 900);

  miniPlayer.classList.remove('hidden');
  mpDisc.classList.remove('paused');
  mpToggle.textContent = '⏸';
}

function togglePlay() {
  if (audio.paused) {
    audio.play();
    mpToggle.textContent = '⏸';
    mpDisc.classList.remove('paused');
  } else {
    audio.pause();
    mpToggle.textContent = '▶';
    mpDisc.classList.add('paused');
  }
}

function stopPlay() {
  audio.pause();
  audio.removeAttribute('src');
  miniPlayer.classList.add('hidden');
  if (activeOrnament) {
    activeOrnament.classList.remove('active');
    activeOrnament = null;
  }
}

ornaments.forEach(btn => btn.addEventListener('click', () => playTrack(btn)));
mpToggle.addEventListener('click', togglePlay);
mpClose.addEventListener('click', stopPlay);
zoomOverlay.addEventListener('click', () => zoomOverlay.classList.remove('show'));

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    mpBar.style.width = (audio.currentTime / audio.duration) * 100 + '%';
  }
});
audio.addEventListener('ended', () => {
  mpToggle.textContent = '▶';
  mpDisc.classList.add('paused');
});

/* Тап по оверлею останавливает показ, но не музыку */
