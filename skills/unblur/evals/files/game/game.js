// Tiny browser shooter on a 320x180 canvas.
const ctx = document.getElementById("game").getContext("2d");
const keys = {};
const SPEED = 120; // px per second
const player = { x: 40, y: 90 };
const bullets = Array.from({ length: 64 }, () => ({ alive: false, x: 0, y: 0 }));
let shake = 0;
let last = performance.now();

function fire() {
  const b = bullets.find((b) => !b.alive);
  if (!b) return;
  b.alive = true;
  b.x = player.x;
  b.y = player.y;
}

function onHit() {
  shake = 0.2;
}

function frame(now) {
  const dt = (now - last) / 1000;
  last = now;

  if (keys.ArrowUp) player.y -= SPEED * dt;
  if (keys.ArrowDown) player.y += SPEED * dt;
  for (const b of bullets) {
    if (!b.alive) continue;
    b.x += 400 * dt;
    if (b.x > 320) b.alive = false;
  }

  shake = Math.max(0, shake - dt);
  const offset = shake > 0 ? (Math.random() - 0.5) * 6 : 0;
  ctx.setTransform(1, 0, 0, 1, offset, offset);
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, 320, 180);
  ctx.fillStyle = "#6f6";
  ctx.fillRect(player.x, player.y, 8, 8);
  ctx.fillStyle = "#ff6";
  for (const b of bullets) if (b.alive) ctx.fillRect(b.x, b.y, 3, 1);

  requestAnimationFrame(frame);
}

addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === " ") fire();
});
addEventListener("keyup", (e) => (keys[e.key] = false));
requestAnimationFrame(frame);
