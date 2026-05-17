const canvas = document.getElementById("signalCanvas");
const context = canvas.getContext("2d");

const nodes = Array.from({ length: 28 }, (_, index) => ({
  x: Math.random(),
  y: Math.random(),
  vx: (Math.random() - 0.5) * 0.00055,
  vy: (Math.random() - 0.5) * 0.00055,
  size: index % 7 === 0 ? 4 : 2.4,
}));

function resize() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * pixelRatio);
  canvas.height = Math.floor(window.innerHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function draw() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  context.clearRect(0, 0, width, height);

  for (const node of nodes) {
    node.x += node.vx;
    node.y += node.vy;
    if (node.x < 0.04 || node.x > 0.96) node.vx *= -1;
    if (node.y < 0.08 || node.y > 0.92) node.vy *= -1;
  }

  context.lineWidth = 1;
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const ax = a.x * width;
      const ay = a.y * height;
      const bx = b.x * width;
      const by = b.y * height;
      const distance = Math.hypot(ax - bx, ay - by);
      if (distance < 180) {
        const alpha = 1 - distance / 180;
        context.strokeStyle = `rgba(74, 168, 255, ${alpha * 0.22})`;
        context.beginPath();
        context.moveTo(ax, ay);
        context.lineTo(bx, by);
        context.stroke();
      }
    }
  }

  for (const node of nodes) {
    const x = node.x * width;
    const y = node.y * height;
    context.fillStyle = node.size > 3 ? "rgba(61, 220, 151, 0.95)" : "rgba(238, 244, 255, 0.72)";
    context.beginPath();
    context.arc(x, y, node.size, 0, Math.PI * 2);
    context.fill();
  }

  requestAnimationFrame(draw);
}

resize();
draw();
window.addEventListener("resize", resize);

