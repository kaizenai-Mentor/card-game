// Painted harbour backdrop: dusk gradient, ledger lines, lantern glow,
// slow drifting current glyphs. Pure canvas, no images.

import { SUITS } from "./config.js";

export function paintBackdrop(canvas, timeMs) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  if (!width || !height) return;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#0d2136");
  sky.addColorStop(0.55, "#10293d");
  sky.addColorStop(1, "#081521");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Ruled ledger lines across the table.
  ctx.strokeStyle = "rgba(243, 233, 210, 0.05)";
  ctx.lineWidth = 1;
  for (let y = 42; y < height; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(231, 111, 81, 0.10)";
  ctx.beginPath();
  ctx.moveTo(width * 0.08, 0);
  ctx.lineTo(width * 0.08, height);
  ctx.stroke();

  // Harbour lanterns: soft radial glows along the top and bottom.
  const glow = (x, y, radius, alpha) => {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(255, 214, 120, ${alpha})`);
    grad.addColorStop(1, "rgba(255, 214, 120, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const flicker = 0.9 + Math.sin(timeMs / 420) * 0.1;
  glow(width * 0.06, height * 0.08, 190, 0.30 * flicker);
  glow(width * 0.94, height * 0.08, 190, 0.30 * (2 - flicker));
  glow(width * 0.5, height * 1.02, 340, 0.20);

  // Drifting current glyphs, one lane per suit.
  ctx.textAlign = "center";
  SUITS.forEach((suit, lane) => {
    ctx.fillStyle = suit.color + "2e";
    ctx.font = `${26 + lane * 5}px Georgia, serif`;
    for (let i = 0; i < 5; i += 1) {
      const speed = 0.008 + lane * 0.003;
      const x = ((i * 0.23 + lane * 0.07 + timeMs * speed / 1000) % 1.15) * width - width * 0.07;
      const y = height * (0.16 + lane * 0.22) + Math.sin(timeMs / 900 + i * 1.7 + lane) * 14;
      ctx.fillText(suit.glyph, x, y);
    }
  });

  // Waterline shimmer at the foot of the table.
  ctx.strokeStyle = "rgba(63, 167, 214, 0.22)";
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 14) {
      const y = height - 26 - row * 13 + Math.sin(x / 55 + timeMs / 480 + row * 1.4) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function sizeBackdrop(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
}
