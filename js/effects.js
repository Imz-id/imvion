/* IMVION effects — latar 3D bergerak (Three.js), parallax mouse,
   kartu melayang miring, reveal fade/blur, glow mengikuti kursor.
   Palet: ungu/violet + biru + oranye di atas near-black. Tanpa hijau. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Filter refraksi "liquid glass" ----------
     Distorsi halus pada latar di belakang header/kartu melayang/panel
     lewat backdrop-filter: url(#imvion-liquid). Hanya bila browser
     mendukung backdrop-filter; selain itu CSS memakai blur biasa. */
  if (window.CSS && CSS.supports && (CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)"))) {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    svg.innerHTML =
      '<defs><filter id="imvion-liquid" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="7" result="noise"/>' +
      '<feGaussianBlur in="noise" stdDeviation="2.2" result="soft"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="soft" scale="14" xChannelSelector="R" yChannelSelector="G"/>' +
      "</filter></defs>";
    document.body.appendChild(svg);
    document.documentElement.classList.add("liquid-ready");
  }

  /* ---------- Bar progres scroll gradasi ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Glow kursor ---------- */
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    var gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loopGlow() {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      glow.style.transform = "translate(" + (gx - 260) + "px," + (gy - 260) + "px)";
      requestAnimationFrame(loopGlow);
    })();
  }

  /* ---------- Reveal fade/blur untuk elemen yang belum punya ---------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .bento-cell, .benefit, .faq-item, .cta-band, .wide-photo, .about-block, .doc-article"
  );
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });
  if (reduced || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in-view"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal:not(.in-view)").forEach(function (el) { io.observe(el); });
  }

  /* ---------- Counter statistik hero ---------- */
  document.querySelectorAll(".hero-stats strong").forEach(function (el) {
    var target = parseInt(el.textContent, 10);
    if (isNaN(target) || reduced) return;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* ---------- Tilt 3D kartu mengikuti mouse ---------- */
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".bento-cell, .tool-card, .doc-card, .benefit, .faq-item").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-py * 7) + "deg) rotateY(" + (px * 9) + "deg) translateY(-4px)";
        card.style.setProperty("--mx", ((px + 0.5) * 100) + "%");
        card.style.setProperty("--my", ((py + 0.5) * 100) + "%");
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Parallax hero: foto + kartu melayang ---------- */
  var hero = document.querySelector(".hero, .page-hero");
  var photo = document.querySelector(".hero-photo");
  if (hero && photo && !reduced && window.matchMedia("(pointer: fine)").matches) {
    var layers = photo.querySelectorAll(".float-card");
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      photo.style.transform = "perspective(1100px) rotateX(" + (-py * 6) + "deg) rotateY(" + (px * 8 + 2.5) + "deg) translate(" + (px * 14) + "px," + (py * 10) + "px)";
      layers.forEach(function (layer, i) {
        var depth = (i + 1) * 16;
        layer.style.transform = "translate(" + (-px * depth) + "px," + (-py * depth) + "px) rotate(" + (i === 0 ? -3 : 2) + "deg)";
      });
      hero.style.setProperty("--hx", ((px + 0.5) * 100) + "%");
      hero.style.setProperty("--hy", ((py + 0.5) * 100) + "%");
    });
    hero.addEventListener("pointerleave", function () {
      photo.style.transform = "";
      layers.forEach(function (layer) { layer.style.transform = ""; });
    });
  }

  /* ---------- Latar 3D bergerak (Three.js) di hero / page-hero ---------- */
  var host = document.querySelector(".hero, .page-hero");
  var ambient = false;
  if (!host) {
    /* About & artikel: latar 3D ambient tetap di belakang seluruh halaman,
       supaya kualitas visualnya setara home/tools/dokumentasi. */
    host = document.createElement("div");
    host.className = "ambient-host";
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden";
    document.body.insertBefore(host, document.body.firstChild);
    ambient = true;
  }
  if (reduced) { if (ambient) host.remove(); return; }
  var canvas = document.createElement("canvas");
  canvas.className = ambient ? "hero-3d ambient-3d" : "hero-3d";
  canvas.setAttribute("aria-hidden", "true");
  host.insertBefore(canvas, host.firstChild);

  function startFallback() {
    /* Cadangan 2D bila CDN Three.js gagal: blob gradasi bergerak. */
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var t = 0;
    function resize() { canvas.width = host.clientWidth; canvas.height = host.clientHeight; }
    resize(); window.addEventListener("resize", resize);
    (function draw() {
      t += 0.004;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      [["56,189,248", 0.16], ["139,92,246", 0.30], ["249,115,22", 0.14]].forEach(function (c, i) {
        var x = canvas.width * (0.25 + 0.28 * i + 0.10 * Math.sin(t * (1 + i * 0.4)));
        var y = canvas.height * (0.35 + 0.22 * Math.cos(t * (0.8 + i * 0.3)));
        var rad = Math.max(canvas.width, canvas.height) * 0.42;
        var g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, "rgba(" + c[0] + "," + c[1] + ")");
        g.addColorStop(1, "rgba(" + c[0] + ",0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
      requestAnimationFrame(draw);
    })();
  }

  var testGl = document.createElement("canvas").getContext("webgl2") ||
               document.createElement("canvas").getContext("webgl");
  if (!testGl) { startFallback(); canvas.classList.add("ready"); return; }
  var script = document.createElement("script");
  var base = document.querySelector('script[src*="effects.js"]');
  script.src = (base ? base.getAttribute("src").replace(/effects\.js.*$/, "") : "js/") + "vendor/three.min.js";
  script.onload = function () {
    if (!window.THREE) { startFallback(); return; }
    try { startThree(window.THREE); } catch (e) { startFallback(); }
  };
  script.onerror = function () { startFallback(); canvas.classList.add("ready"); };
  document.head.appendChild(script);

  function startThree(THREE) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0f, 0.036);
    var camera = new THREE.PerspectiveCamera(58, 1, 0.1, 120);
    camera.position.set(0, 9, 20);
    camera.lookAt(0, 0, -6);

    /* Medan titik bergelombang: biru -> ungu -> oranye menurut ketinggian */
    var W = 150, D = 84, SEGX = 150, SEGZ = 84;
    var geo = new THREE.PlaneGeometry(W, D, SEGX, SEGZ);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var cBlue = new THREE.Color(0x38bdf8), cViolet = new THREE.Color(0x8b5cf6),
        cOrange = new THREE.Color(0xf97316), tmp = new THREE.Color();
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    var points = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.09, vertexColors: true, transparent: true, opacity: 0.72,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    points.position.z = -20;
    scene.add(points);

    /* Partikel melayang */
    var pGeo = new THREE.BufferGeometry();
    var pCount = 420, pPos = new Float32Array(pCount * 3), pCol = new Float32Array(pCount * 3);
    var palette = [cBlue, cViolet, cOrange];
    for (var i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 70;
      pPos[i * 3 + 1] = Math.random() * 16 - 2;
      pPos[i * 3 + 2] = -Math.random() * 42 + 6;
      tmp.copy(palette[i % 3]);
      pCol[i * 3] = tmp.r; pCol[i * 3 + 1] = tmp.g; pCol[i * 3 + 2] = tmp.b;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.09, vertexColors: true, transparent: true, opacity: 0.6,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(particles);

    var mx = 0, my = 0;
    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    }, { passive: true });

    function resize() {
      var w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    var visible = true;
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);

    var clock = new THREE.Clock();
    (function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      var t = clock.getElapsedTime();
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), z = pos.getZ(i);
        var y = Math.sin(x * 0.16 + t * 0.9) * 1.5
              + Math.cos(z * 0.22 + t * 0.7) * 1.3
              + Math.sin((x + z) * 0.07 + t * 0.45) * 2.1;
        pos.setY(i, y);
        var k = THREE.MathUtils.clamp((y + 4.4) / 8.8, 0, 1);
        if (k < 0.55) tmp.copy(cBlue).lerp(cViolet, k / 0.55);
        else tmp.copy(cViolet).lerp(cOrange, (k - 0.55) / 0.45);
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
      }
      pos.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      particles.rotation.y = t * 0.02;
      particles.position.y = Math.sin(t * 0.35) * 0.7;
      camera.position.x += (mx * 5 - camera.position.x) * 0.04;
      camera.position.y += (9 - my * 3 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, -6);
      renderer.render(scene, camera);
    })();
    canvas.classList.add("ready");
  }
})();
