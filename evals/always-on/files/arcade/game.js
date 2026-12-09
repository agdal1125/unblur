// Tiny browser shooter on a 320x180 canvas.
const ctx = document.getElementById("game").getContext("2d");
const bullets = [];
const player = { x: 40, y: 90 };
let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  for (const b of bullets) b.x += 400 * dt;

  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, 320, 180);
  ctx.fillStyle = "#6f6";
  ctx.fillRect(player.x, player.y, 8, 8);
  ctx.fillStyle = "#ff6";
  for (const b of bullets) ctx.fillRect(b.x, b.y, 3, 1);

  requestAnimationFrame(frame);
}

addEventListener("keydown", (e) => {
  if (e.key === " ") bullets.push({ x: player.x, y: player.y });
});
requestAnimationFrame(frame);
