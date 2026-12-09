/* =========================================================
   Rodrigo Brito de Oliveira · Portefólio
   Vanilla JS, sem bibliotecas. Animações em requestAnimationFrame,
   pausadas quando não estão visíveis (sem lag, poupa bateria).
   ========================================================= */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;

  /* ---------- 1. Letras do nome (cada letra sobe) ---------- */
  let charIndex = 0;
  $$("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", text);
    text.split(" ").forEach((word, wi, words) => {
      const w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      for (const c of word) {
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = c;
        s.style.setProperty("--i", charIndex++);
        w.appendChild(s);
      }
      el.appendChild(w);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------- 2. Arranque estilo BIOS ---------- */
  const boot = $("#boot");
  const bootLog = $("#bootLog");
  const bootLines = [
    ["RBO-BIOS v26.11  ·  (c) Rodrigo Brito de Oliveira", ""],
    ["", ""],
    ["A verificar memória ............. ", "<span class='ok'>OK</span>"],
    ["Eletromecânica ................... ", "<span class='ok'>OK</span>"],
    ["CNC · SolidWorks ................. ", "<span class='ok'>OK</span>"],
    ["Hardware · Windows · XD .......... ", "<span class='ok'>OK</span>"],
    ["Rede ............................. ", "<span class='hl'>A LIGAR</span>"],
    ["", ""],
    ["Perfil: <span class='hl'>Versátil · Prático · Ambicioso</span>", ""],
    ["A arrancar portefólio", "<span class='ok'> ▮▮▮▮▮▮▮▮▮▮ 100%</span>"],
  ];
  let bootDone = false;

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    boot.classList.add("is-done");
    body.classList.remove("is-booting");
    body.classList.add("is-ready");
    try { sessionStorage.setItem("rbo-booted", "1"); } catch (e) {}
    startTyping();
  }

  function runBoot() {
    let i = 0;
    const step = () => {
      if (bootDone) return;
      if (i >= bootLines.length) { setTimeout(finishBoot, 380); return; }
      const [a, b] = bootLines[i++];
      bootLog.insertAdjacentHTML("beforeend", a);
      setTimeout(() => {
        bootLog.insertAdjacentHTML("beforeend", b + "\n");
        setTimeout(step, 70 + Math.random() * 90);
      }, b ? 90 + Math.random() * 120 : 0);
    };
    step();
  }

  let seen = false;
  try { seen = sessionStorage.getItem("rbo-booted") === "1"; } catch (e) {}
  if (reduced || seen) {
    boot.remove();
    bootDone = true;
    body.classList.remove("is-booting");
    requestAnimationFrame(() => { body.classList.add("is-ready"); startTyping(); });
  } else {
    boot.addEventListener("click", finishBoot);
    window.addEventListener("keydown", finishBoot, { once: true });
    runBoot();
  }

  /* ---------- 3. Terminal que escreve sozinho ---------- */
  const typedEl = $("#typed");
  const cmds = [
    "diagnosticar --equipamento",
    "instalar XD --configurar",
    "formar --utilizadores",
    "anydesk --ligar cliente",
    "cablar --bastidor",
    "estado --ticket",
  ];
  const answers = [
    " <span class='ok'>✓ avaria encontrada</span>",
    " <span class='ok'>✓ configurado</span>",
    " <span class='ok'>✓ equipa autónoma</span>",
    " <span class='ok'>✓ ligado</span>",
    " <span class='ok'>✓ em curso</span>",
    " <span class='ok'>✓ RESOLVIDO</span>",
  ];
  let typingStarted = false;
  function startTyping() {
    if (typingStarted || !typedEl) return;
    typingStarted = true;
    if (reduced) { typedEl.innerHTML = cmds[0] + answers[0]; return; }
    let c = 0;
    const typeCmd = () => {
      const cmd = cmds[c];
      let k = 0;
      typedEl.textContent = "";
      const tick = () => {
        typedEl.textContent = cmd.slice(0, ++k);
        if (k < cmd.length) setTimeout(tick, 38 + Math.random() * 50);
        else setTimeout(() => {
          typedEl.innerHTML = cmd + answers[c];
          setTimeout(() => { c = (c + 1) % cmds.length; typeCmd(); }, 1500);
        }, 380);
      };
      tick();
    };
    setTimeout(typeCmd, 700);
  }

  /* ---------- 4. Revelar ao fazer scroll ---------- */
  $$(".path__step").forEach((el, i) => el.style.setProperty("--i", i));

  const revealIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add("is-in");
      revealIO.unobserve(el);
      if (el.matches("[data-ticket]")) setTimeout(() => el.classList.add("is-stamped"), 1250);
      $$("[data-meter]", el).forEach(fillMeter);
    }
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* LEDs das competências: acendem um a um */
  function fillMeter(list) {
    let delay = 0;
    $$("li", list).forEach((li) => {
      const bar = $(".meter__bar", li);
      const level = +li.dataset.level || 0;
      bar.innerHTML = "<i></i>".repeat(5);
      $$("i", bar).forEach((led, n) => {
        if (n < level) setTimeout(() => led.classList.add("on"), reduced ? 0 : delay + n * 90);
      });
      delay += 120;
    });
  }

  /* ---------- 5. Rack: unidade ativa = secção visível ---------- */
  const units = $$(".rack__unit");
  const byId = Object.fromEntries(units.map((u) => [u.getAttribute("href").slice(1), u]));
  const navIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      units.forEach((u) => u.classList.remove("is-active"));
      const u = byId[e.target.id];
      if (u) {
        u.classList.add("is-active");
        if (window.innerWidth <= 960) u.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      }
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("[data-section]").forEach((s) => navIO.observe(s));

  /* uptime no rodapé do rack */
  const uptimeEl = $("#uptime");
  const t0 = Date.now();
  setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    uptimeEl.textContent = "uptime " + String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }, 1000);

  /* ---------- 6. Ligações ainda por preencher ---------- */
  $$("[data-todo]").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

  /* ---------- 7. Botões magnéticos + holofote nos cartões ---------- */
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (finePointer && !reduced) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  /* ---------- 8. Monitor inclina com o rato ---------- */
  const monitor = $(".monitor");
  const hero = $(".hero");
  let tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  if (finePointer && !reduced && monitor) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tiltTY = ((e.clientX - r.left) / r.width - 0.5) * 14;
      tiltTX = -((e.clientY - r.top) / r.height - 0.5) * 10;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { tiltTX = tiltTY = 0; });
  }

  /* ---------- 9. Rede animada no fundo do topo ---------- */
  const canvas = $("#net");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1, nodes = [], netPackets = [], heroVisible = true;

  function sizeNet() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(70, Math.max(24, (W * H) / 22000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 1,
    }));
    netPackets = [];
  }

  const LINK = 140;
  function drawNet(dt) {
    ctx.clearRect(0, 0, W, H);
    const k = dt / 16.7;
    for (const n of nodes) {
      if (!reduced) { n.x += n.vx * k; n.y += n.vy * k; }
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          const o = 1 - Math.sqrt(d2) / LINK;
          ctx.strokeStyle = `rgba(57,255,136,${o * 0.16})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (!reduced && netPackets.length < 14 && Math.random() < 0.0009) netPackets.push({ a, b, t: 0 });
        }
      }
    }
    ctx.fillStyle = "rgba(200,220,230,.55)";
    for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill(); }
    // pacotes a viajar entre nós
    for (let i = netPackets.length - 1; i >= 0; i--) {
      const p = netPackets[i];
      p.t += 0.012 * k;
      if (p.t >= 1) { netPackets.splice(i, 1); continue; }
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = "#39ff88";
      ctx.shadowColor = "#39ff88"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  new IntersectionObserver((e) => { heroVisible = e[0].isIntersecting; }).observe(hero);

  /* ---------- 10. Cabo de rede ao longo da página ---------- */
  const cable = $("#cable");
  const track = $("#cableTrack");
  const live = $("#cableLive");
  const packetsG = $("#packets");
  const jacket = $("#cableJacket");
  const shine = $("#cableShine");
  const printTP = $("#cablePrint");
  const plug = $("#plug");
  let cableLen = 0, samples = [], cableOn = false, liveLen = 0, cableNodes = [];
  const cablePackets = [];
  const SVGNS = "http://www.w3.org/2000/svg";

  function buildCable() {
    const docH = document.documentElement.scrollHeight;
    const vw = document.documentElement.clientWidth;
    const contentLeft = (vw - 1200) / 2 + 24;
    cableOn = vw > 960 && contentLeft > 70 && !reduced;
    cable.style.display = cableOn ? "" : "none";
    if (!cableOn) return;
    cable.setAttribute("height", docH);
    cable.style.height = docH + "px";

    const gx = contentLeft - 40;
    const heads = $$(".section__head").map((h) => h.getBoundingClientRect().top + window.scrollY + 14);
    const pts = [[gx, window.innerHeight * 0.92]];
    heads.forEach((y, i) => pts.push([gx + (i % 2 ? -22 : 22), y]));
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const my = (y1 - y0) * 0.5;
      d += ` C ${x0} ${y0 + my}, ${x1} ${y1 - my}, ${x1} ${y1}`;
    }
    track.setAttribute("d", d);
    live.setAttribute("d", d);
    jacket.setAttribute("d", d);
    shine.setAttribute("d", d);
    cableLen = track.getTotalLength();
    live.style.strokeDasharray = cableLen;
    shine.style.strokeDasharray = cableLen;
    plug._set = false; // novo traçado: reposiciona a ficha no próximo frame

    // impressão ao longo do revestimento, como num cabo verdadeiro
    const PRINT = "CAT6  U/UTP  4PR 24AWG  1000BASE-T  ";
    printTP.textContent = PRINT.repeat(Math.ceil(cableLen / 120) + 1);

    // amostras (comprimento -> y) para saber até onde o cabo está "ligado"
    samples = [];
    const N = 300;
    for (let i = 0; i <= N; i++) {
      const l = (cableLen * i) / N;
      samples.push([l, track.getPointAtLength(l).y]);
    }

    // nós (fichas) junto a cada título
    cableNodes.forEach((n) => n.remove());
    // nós = portas de switch (corpo, entrada RJ45, LED de ligação e de atividade)
    cableNodes = pts.slice(1).map(([x, y]) => {
      const c = document.createElementNS(SVGNS, "g");
      c.setAttribute("class", "cable__node");
      c.setAttribute("transform", `translate(${x} ${y}) scale(1.35)`);
      c.innerHTML =
        '<rect class="port__body" x="-10" y="-8" width="20" height="16" rx="2"/>' +
        '<path class="port__hole" d="M-6 -4 H6 V3 H3 V5 H-3 V3 H-6 Z"/>' +
        '<circle class="port__led port__led--link" cx="-7" cy="-5.6" r="1.3"/>' +
        '<circle class="port__led port__led--act" cx="7" cy="-5.6" r="1.3"/>';
      c._y = y;
      cable.insertBefore(c, packetsG);
      return c;
    });

    if (!cablePackets.length) {
      for (let i = 0; i < 5; i++) {
        const r = document.createElementNS(SVGNS, "circle");
        r.setAttribute("r", i % 2 ? 3 : 3.6);
        r.setAttribute("class", "packet" + (i === 2 ? " packet--amber" : ""));
        packetsG.appendChild(r);
        cablePackets.push({ el: r, pos: Math.random(), speed: 0.08 + Math.random() * 0.07 });
      }
    }
  }

  function lengthAtY(y) {
    let lo = 0, hi = samples.length - 1;
    if (y <= samples[0][1]) return 0;
    if (y >= samples[hi][1]) return cableLen;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid][1] < y) lo = mid; else hi = mid;
    }
    return samples[lo][0];
  }

  function drawCable(dt) {
    if (!cableOn) return;
    const target = lengthAtY(window.scrollY + window.innerHeight * 0.62);
    const prevLen = liveLen;
    liveLen += (target - liveLen) * Math.min(1, dt / 140); // suavizado
    const moved = Math.abs(liveLen - prevLen) > 0.15 || !plug._set;
    if (moved) {
      live.style.strokeDashoffset = cableLen - liveLen;
      shine.style.strokeDashoffset = cableLen - liveLen;
    }

    // a ficha RJ45 vai à frente, orientada segundo a direção do cabo (só quando o cabo mexe)
    if (!moved) { /* parado: não toca no DOM */ }
    else if (liveLen > 30) {
      plug._set = true;
      const a = track.getPointAtLength(Math.max(0, liveLen - 6));
      const b = track.getPointAtLength(liveLen);
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
      plug.setAttribute("transform", `translate(${b.x} ${b.y}) rotate(${ang}) scale(1.7)`);
      plug.classList.add("is-on");
    } else plug.classList.remove("is-on");

    const reach = window.scrollY + window.innerHeight * 0.62;
    for (const n of cableNodes) n.classList.toggle("is-on", n._y < reach);

    // pacotes só correm na parte "ligada" do cabo
    for (const p of cablePackets) {
      p.pos += (p.speed * dt) / 1000;
      if (p.pos > 1) p.pos -= 1;
      if (liveLen < 30) { p.el.style.opacity = 0; continue; }
      const pt = track.getPointAtLength(p.pos * liveLen);
      p.el.setAttribute("cx", pt.x); p.el.setAttribute("cy", pt.y);
      p.el.style.opacity = 1;
    }
  }

  /* ---------- 10b. Fundo: placa de circuito viva ---------- */
  // Sinais de luz que correm pelas linhas da grelha (48 px) e viram nos cruzamentos.
  const amb = $("#ambient");
  const actx = amb.getContext("2d");
  const GRID = 48;
  let AW = 0, AH = 0, ADPR = 1;
  const traces = [];
  const MAX_TRACES = window.innerWidth > 960 ? 9 : 4;

  function sizeAmbient() {
    ADPR = Math.min(window.devicePixelRatio || 1, 1.5);
    AW = window.innerWidth; AH = window.innerHeight;
    amb.width = AW * ADPR; amb.height = AH * ADPR;
    actx.setTransform(ADPR, 0, 0, ADPR, 0, 0);
  }

  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function spawnTrace() {
    const gx = Math.floor(Math.random() * (AW / GRID)) * GRID;
    const gy = Math.floor(Math.random() * (AH / GRID)) * GRID;
    const d = DIRS[(Math.random() * 4) | 0];
    traces.push({
      pts: [[gx, gy]], x: gx, y: gy, dx: d[0], dy: d[1],
      speed: 70 + Math.random() * 70, life: 0, maxLife: 3 + Math.random() * 4,
      amber: Math.random() < 0.18, toNext: GRID,
    });
  }

  function drawAmbient(dt) {
    actx.clearRect(0, 0, AW, AH);
    if (traces.length < MAX_TRACES && Math.random() < 0.03) spawnTrace();
    const s = dt / 1000;
    const cx = AW / 2, cy = AH / 2, maxR = Math.hypot(cx, cy);
    for (let i = traces.length - 1; i >= 0; i--) {
      const t = traces[i];
      t.life += s;
      let move = t.speed * s;
      while (move > 0) {
        const step = Math.min(move, t.toNext);
        t.x += t.dx * step; t.y += t.dy * step;
        t.toNext -= step; move -= step;
        if (t.toNext <= 0) { // cruzamento: às vezes vira 90 graus
          t.toNext = GRID;
          t.pts.push([t.x, t.y]);
          if (Math.random() < 0.35) {
            const turn = Math.random() < 0.5 ? 1 : -1;
            [t.dx, t.dy] = [t.dy * turn, t.dx * -turn];
          }
          if (t.pts.length > 6) t.pts.shift();
        }
      }
      // aparece e desaparece suavemente; mais fraco nas margens, como a grelha
      const fade = Math.min(1, t.life / 0.6, (t.maxLife - t.life) / 0.8);
      const edge = 1 - Math.min(1, Math.hypot(t.x - cx, t.y - cy) / maxR) * 0.85;
      const a = Math.max(0, fade * edge);
      if (t.life >= t.maxLife || t.x < -GRID || t.y < -GRID || t.x > AW + GRID || t.y > AH + GRID) {
        traces.splice(i, 1); continue;
      }
      const rgb = t.amber ? "255,176,32" : "57,255,136";
      actx.lineWidth = 1.5;
      actx.strokeStyle = `rgba(${rgb},${0.22 * a})`;
      actx.beginPath();
      actx.moveTo(t.pts[0][0], t.pts[0][1]);
      for (let k = 1; k < t.pts.length; k++) actx.lineTo(t.pts[k][0], t.pts[k][1]);
      actx.lineTo(t.x, t.y);
      actx.stroke();
      // cabeça do sinal
      actx.fillStyle = `rgba(${rgb},${0.85 * a})`;
      actx.shadowColor = `rgb(${rgb})`; actx.shadowBlur = 10;
      actx.beginPath(); actx.arc(t.x, t.y, 2.2, 0, 6.283); actx.fill();
      actx.shadowBlur = 0;
      // pontos de solda por onde passou
      actx.fillStyle = `rgba(${rgb},${0.35 * a})`;
      for (let k = 1; k < t.pts.length; k++) { actx.beginPath(); actx.arc(t.pts[k][0], t.pts[k][1], 1.6, 0, 6.283); actx.fill(); }
    }
  }

  // grelha que acende à volta do rato
  const glow = $("#gridglow");
  if (finePointer && !reduced) {
    let gx = -999, gy = -999, pending = false;
    window.addEventListener("pointermove", (e) => {
      gx = e.clientX; gy = e.clientY;
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        glow.style.setProperty("--cx", gx + "px");
        glow.style.setProperty("--cy", gy + "px");
        pending = false;
      });
    }, { passive: true });
  }

  /* ---------- 11. Ciclo único de animação ---------- */
  let last = performance.now(), running = true;
  function frame(now) {
    const dt = Math.min(64, now - last);
    last = now;
    if (heroVisible) drawNet(dt);
    if (!reduced) drawAmbient(dt);
    drawCable(dt);
    if (monitor && finePointer && !reduced) {
      tiltX += (tiltTX - tiltX) * 0.08;
      tiltY += (tiltTY - tiltY) * 0.08;
      monitor.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    }
    if (running) requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });

  /* ---------- arranque ---------- */
  let resizeT;
  function layout() { sizeNet(); sizeAmbient(); buildCable(); }
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 150); });
  window.addEventListener("load", layout);
  layout();
  if (reduced) drawNet(16);
  requestAnimationFrame(frame);
})();
