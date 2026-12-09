// Tiny browser shooter on a 320x180 canvas.
const ctx = document.getElementById("game").getContext("2d");
const keys = {};
const player = { x: 40, y: 90 };

function frame() {
  if (keys.ArrowUp) player.y -= 2;
  if (keys.ArrowDown) player.y += 2;

  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, 320, 180);
  ctx.fillStyle = "#6f6";
  ctx.fillRect(player.x, player.y, 8, 8);

  requestAnimationFrame(frame);
}

addEventListener("keydown", (e) => (keys[e.key] = true));
addEventListener("keyup", (e) => (keys[e.key] = false));
requestAnimationFrame(frame);
