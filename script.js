const canvas = document.querySelector(".tech-canvas");
const ctx = canvas.getContext("2d");

const palette = ["#0f766e", "#6d28d9", "#d97706", "#253041"];
let points = [];
let width = 0;
let height = 0;
let animationFrame = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(34, Math.floor((width * height) / 26000));
  points = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.24,
    vy: (Math.random() - 0.5) * 0.24,
    r: 1.4 + Math.random() * 2.2,
    color: palette[index % palette.length],
  }));
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(37, 48, 65, 0.055)";
  ctx.lineWidth = 1;
  const step = width < 700 ? 44 : 64;

  for (let x = 0; x <= width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWave(time) {
  ctx.save();
  ctx.strokeStyle = "rgba(15, 118, 110, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const base = height * 0.7;
  for (let x = 0; x <= width; x += 12) {
    const y = base + Math.sin(x * 0.012 + time * 0.0018) * 20 + Math.sin(x * 0.031) * 8;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function draw(time = 0) {
  ctx.clearRect(0, 0, width, height);
  drawGrid();
  drawWave(time);

  for (const point of points) {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < -20) point.x = width + 20;
    if (point.x > width + 20) point.x = -20;
    if (point.y < -20) point.y = height + 20;
    if (point.y > height + 20) point.y = -20;
  }

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = points[i];
      const b = points[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 145) {
        ctx.strokeStyle = `rgba(37, 48, 65, ${0.12 * (1 - distance / 145)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  for (const point of points) {
    ctx.fillStyle = point.color;
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  animationFrame = requestAnimationFrame(draw);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animationFrame = requestAnimationFrame(draw);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(animationFrame);
  } else {
    animationFrame = requestAnimationFrame(draw);
  }
});
