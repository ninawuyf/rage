const el = document.getElementById('pillow');
const snd = document.getElementById('pillowSound');

let posX = window.innerWidth * 0.5;
let posY = window.innerHeight * 0.7;
let grabDX = 0, grabDY = 0;
let dragging = false;
let prevX = 0, prevY = 0, prevT = 0;

function applyTransform(angleDeg = 0){
  el.style.setProperty('--x', posX + 'px');
  el.style.setProperty('--y', posY + 'px');
  el.style.setProperty('--r', angleDeg + 'deg');
}
applyTransform(0);

// Pointer Events（通用触控和鼠标）
el.addEventListener('pointerdown', (e)=>{
  el.setPointerCapture(e.pointerId);
  dragging = true;
  const rect = el.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  grabDX = e.clientX - centerX;
  grabDY = e.clientY - centerY;

  prevX = e.clientX;
  prevY = e.clientY;
  prevT = performance.now();

  // 解锁音频播放策略
  try { snd.play().then(()=>{ snd.pause(); snd.currentTime = 0; }).catch(()=>{}); } catch {}
}, {passive:false});

el.addEventListener('pointermove', (e)=>{
  if (!dragging) return;
  e.preventDefault();

  const now = performance.now();
  const dt = Math.max(1, now - prevT);
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;

  // 跟手移动
  posX = clamp(e.clientX - grabDX, 80, window.innerWidth - 80);
  posY = clamp(e.clientY - grabDY, 120, window.innerHeight - 100);

  // 根据水平速度旋转
  const vx = dx / dt;
  const angle = clamp(vx * 30, -18, 18);
  applyTransform(angle);

  // 计算速度控制羽毛数量
  const speed = Math.hypot(dx, dy) / dt;
  if (speed > 0.35) {
    // ✅ 更稀疏、更自然
    const count = Math.min(4, Math.max(1, Math.floor(speed * 1.5)));
    for (let i = 0; i < count; i++) spawnFeather(posX, posY);
    playSound(speed);
  }

  prevX = e.clientX;
  prevY = e.clientY;
  prevT = now;
}, {passive:false});

el.addEventListener('pointerup', ()=>{
  dragging = false;
  applyTransform(0);
});
el.addEventListener('pointercancel', ()=>{
  dragging = false;
  applyTransform(0);
});

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

// 🪶 生成羽毛
function spawnFeather(cx, cy){
  const f = document.createElement('img');
  f.src = 'feather.png';
  f.className = 'feather';

  // ✅ 随机大小（40–80px）
  const size = 40 + Math.random() * 40;
  f.style.width = size + 'px';

  // ✅ 随机初始位置偏移
  f.style.left = (cx + (Math.random() * 100 - 50)) + 'px';
  f.style.top = (cy + (Math.random() * 60 - 30)) + 'px';
  document.body.appendChild(f);

  // ✅ 随机漂浮方向
  const xMove = Math.random() * 280 - 140;
  const yMove = -(Math.random() * 180 + 80);
  const rot = Math.random() * 720 - 360;
  const dur = 2500 + Math.random() * 800;

  // ✅ 弧线漂浮动画（模拟轻盈下坠）
  const keyframes = [
    { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
    { transform: `translate3d(${xMove/2}px, ${yMove/2}px, 0) rotate(${rot/2}deg)`, opacity: 0.8 },
    { transform: `translate3d(${xMove}px, ${yMove}px, 0) rotate(${rot}deg)`, opacity: 0 }
  ];

  f.animate(keyframes, {
    duration: dur,
    easing: 'ease-out',
    fill: 'forwards'
  });

  setTimeout(() => f.remove(), dur + 100);
}

// 💥 播放轻柔音效
function playSound(speed){
  try {
    snd.currentTime = 0;
    snd.volume = Math.min(0.55, 0.18 + speed * 0.5);
    snd.play().catch(()=>{});
  } catch {}
}

// 🖥 适配窗口变化
window.addEventListener('resize', ()=>{
  posX = clamp(posX, 80, window.innerWidth - 80);
  posY = clamp(posY, 120, window.innerHeight - 100);
  applyTransform(0);
});