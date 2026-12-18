// Contained bottom-edge signal horizon: four layered translucent wave ridges
// with an occasional luminous signal pulse gliding smoothly along a curve.
(function () {
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "field";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  var CURVES = [
    { y: 0.42, phase: 0.0, stroke: 0.18, fill: 0.025, freq: 4.2, speed: 0.55 },
    { y: 0.56, phase: 1.3, stroke: 0.15, fill: 0.025, freq: 5.1, speed: 0.44 },
    { y: 0.70, phase: 2.7, stroke: 0.12, fill: 0.022, freq: 3.7, speed: 0.62 },
    { y: 0.83, phase: 4.1, stroke: 0.09, fill: 0.020, freq: 4.8, speed: 0.38 },
  ];

  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var width = 0, height = 0, ink = "#111111", frame = 0, startMs = 0;
  var pulse = null, nextPulse = 1.5;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink = getComputedStyle(canvas).color;
  }

  function curveY(c, nx, t) {
    var base = height * c.y;
    var amp1 = height * 0.11;
    var amp2 = height * 0.06;
    return base
      + Math.sin(nx * c.freq + t * c.speed + c.phase) * amp1
      + Math.sin(nx * 2.3 - t * 0.32 + c.phase * 1.5) * amp2;
  }

  function spawnPulse(t) {
    pulse = {
      curve: Math.floor(Math.random() * CURVES.length),
      dir: Math.random() < 0.5 ? 1 : -1,
      startedAt: t,
      duration: 4.2,
    };
  }

  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 1;

    var step = 6;
    for (var i = 0; i < CURVES.length; i++) {
      var c = CURVES[i];

      // Translucent ridge fill
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (var x = 0; x <= width + step; x += step) {
        ctx.lineTo(x, curveY(c, x / width, t));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.globalAlpha = c.fill;
      ctx.fill();

      // Crisp hairline crest
      ctx.beginPath();
      for (var x2 = 0; x2 <= width + step; x2 += step) {
        var y2 = curveY(c, x2 / width, t);
        if (x2 === 0) ctx.moveTo(x2, y2);
        else ctx.lineTo(x2, y2);
      }
      ctx.globalAlpha = c.stroke;
      ctx.stroke();
    }

    // Traveling signal highlight gliding smoothly along one curve
    if (pulse) {
      var progress = (t - pulse.startedAt) / pulse.duration;
      if (progress >= 1) {
        pulse = null;
        nextPulse = t + 2.2 + Math.random() * 2.5;
      } else {
        var pc = CURVES[pulse.curve];
        var head = pulse.dir === 1 ? progress : 1 - progress;
        var span = 0.16;
        var segStart = Math.max(0, head - span);
        var segEnd = Math.min(1, head + span);
        var envelope = Math.sin(progress * Math.PI);

        ctx.lineWidth = 1.6;
        var xStart = Math.floor(segStart * width);
        var xEnd = Math.ceil(segEnd * width);
        var prevX = xStart;
        var prevY = curveY(pc, prevX / width, t);
        for (var sx = xStart + 4; sx <= xEnd; sx += 4) {
          var nx = sx / width;
          var sy = curveY(pc, nx, t);
          var dist = Math.abs(nx - head) / span;
          var glow = Math.max(0, 1 - dist);
          ctx.globalAlpha = glow * glow * 0.55 * envelope;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          prevX = sx;
          prevY = sy;
        }
        ctx.lineWidth = 1;
      }
    }

    ctx.globalAlpha = 1;
  }

  function tick(ms) {
    if (!startMs) startMs = ms;
    var t = (ms - startMs) / 1000;
    if (!pulse && t >= nextPulse) spawnPulse(t);
    draw(t);
    frame = requestAnimationFrame(tick);
  }

  function start() {
    cancelAnimationFrame(frame);
    ink = getComputedStyle(canvas).color;
    if (still.matches || document.hidden) {
      pulse = null;
      draw(0);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  resize();
  start();

  addEventListener("resize", function () {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    resize();
    start();
  });
  document.addEventListener("visibilitychange", start);
  still.addEventListener("change", start);
  new MutationObserver(start).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", start);
})();
