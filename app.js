// Dejavu Intelligent Machines — Interactive Product Showcase & Dual-MCP Demo

// 1. 60fps Interactive Background Particle Mesh
(function initBackgroundMesh() {
  const canvas = document.getElementById("bg-mesh");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0;
  const mouse = { x: -9999, y: -9999 };
  const NODE_COUNT = 52;
  const nodes = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  const palette = ["#38bdf8", "#818cf8", "#f59e0b"];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: 1.2 + Math.random() * 1.6,
      color: palette[i % palette.length]
    });
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      const dxm = a.x - mouse.x;
      const dym = a.y - mouse.y;
      const distM = Math.hypot(dxm, dym);
      if (distM < 140 && distM > 1) {
        a.x += (dxm / distM) * 0.45;
        a.y += (dym / distM) * 0.45;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 155) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = "rgba(148, 163, 184, " + ((1 - d / 155) * 0.14).toFixed(3) + ")";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

// 2. Scroll Reveal & Active Nav Highlighting
(function initRevealAndNav() {
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.1 });
  reveals.forEach((el) => io.observe(el));

  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  const navIo = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        navLinks.forEach((l) => {
          l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id);
        });
      }
    }
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach((s) => navIo.observe(s));
})();

// 3. Dual MCP Layer (Grok + Claude) Live Interactive Orchestrator
(function initMcpOrchestrator() {
  const WORKFLOWS = {
    clothing: {
      label: "Clothing Tech Pack & Costing",
      steps: [
        {
          pill: "1. write_handoff",
          actor: "grok",
          node: "node-grok",
          path: "path-grok-to-bridge",
          color: "#38bdf8",
          method: "tools/call → write_handoff",
          latency: 38,
          payload: {
            from_agent: "grok-bot",
            to_agent: "claude-code",
            project: "clothing-ops-kit",
            summary: "450 GSM Hoodie RFQ: FOB $18.50, MOQ 150, HTS 6110.20 (16.5% duty)"
          }
        },
        {
          pill: "2. claude_status",
          actor: "bridge",
          node: "node-bridge",
          path: null,
          color: "#818cf8",
          method: "tools/call → claude_status",
          latency: 22,
          payload: {
            transport: "stdio + 127.0.0.1:8765/mcp",
            redaction_gate: "PASSED (0 secret patterns)",
            bus_db: "bridge.sqlite3 (0600)"
          }
        },
        {
          pill: "3. ask_claude",
          actor: "claude",
          node: "node-claude",
          path: "path-bridge-to-claude",
          color: "#f59e0b",
          method: "tools/call → ask_claude",
          latency: 284,
          payload: {
            task: "Audit landed cost formula, AQL 2.5 QC tolerances & reorder point",
            log_handoff: true,
            verified_landed_cost: "$27.60 / unit",
            margin_at_88_dtc: "68.6% (Break-even: 48 units)"
          }
        },
        {
          pill: "4. update_handoff_status",
          actor: "claude",
          node: "node-bridge",
          path: "path-claude-to-bridge",
          color: "#f59e0b",
          method: "tools/call → update_handoff_status",
          latency: 31,
          payload: {
            handoff_id: "hnd_clth_0419",
            status: "done",
            checks: ["GSM ±5% verified", "Duty on FOB verified", "Excel formulas locked"]
          }
        },
        {
          pill: "5. set_project_status",
          actor: "done",
          node: "node-grok",
          path: "path-bridge-to-grok",
          color: "#10b981",
          method: "tools/call → set_project_status",
          latency: 26,
          payload: {
            project: "clothing-ops-kit",
            status: "RELEASE_READY",
            artifact: "Hoodie_450GSM_Costing_QC_v2.xlsx"
          }
        }
      ],
      artifact: {
        title: "Verified Clothing Costing & QC Spec",
        subtitle: "Cross-checked by Grok (routing) + Claude (formula & tolerance audit)",
        items: [
          { k: "True Landed Cost", v: "$27.60 / unit" },
          { k: "Target DTC Margin", v: "68.6% at $88" },
          { k: "Break-Even Volume", v: "48 of 150 units" },
          { k: "QC Tolerance Gate", v: "AQL 2.5 · GSM ±5%" }
        ]
      }
    },
    music: {
      label: "Drum Kit & Split Sheet Packaging",
      steps: [
        {
          pill: "1. create_task_note",
          actor: "grok",
          node: "node-grok",
          path: "path-grok-to-bridge",
          color: "#38bdf8",
          method: "tools/call → create_task_note",
          latency: 34,
          payload: {
            from_agent: "grok-bot",
            project: "music-drum-kits",
            tags: "boom-bap,trap,split-sheet",
            note: "Index 64 WAV one-shots (24-bit/44.1kHz) + producer beat lease template"
          }
        },
        {
          pill: "2. write_handoff",
          actor: "bridge",
          node: "node-bridge",
          path: null,
          color: "#818cf8",
          method: "tools/call → write_handoff",
          latency: 19,
          payload: {
            to_agent: "claude-desktop",
            redaction_gate: "PASSED",
            payload_hash: "sha256:9f4c...2a1b"
          }
        },
        {
          pill: "3. ask_claude",
          actor: "claude",
          node: "node-claude",
          path: "path-bridge-to-claude",
          color: "#f59e0b",
          method: "tools/call → ask_claude",
          latency: 256,
          payload: {
            task: "Verify royalty-free license language & split-sheet publishing fields",
            splits_sum_check: "100.0% enforced",
            clearance_clauses: ["Master %", "Publishing %", "PRO / IPI fields"]
          }
        },
        {
          pill: "4. update_handoff_status",
          actor: "claude",
          node: "node-bridge",
          path: "path-claude-to-bridge",
          color: "#f59e0b",
          method: "tools/call → update_handoff_status",
          latency: 28,
          payload: {
            handoff_id: "hnd_mus_0821",
            status: "done",
            license: "100% Royalty-Free One-Shots · Non-Exclusive Lease Ready"
          }
        },
        {
          pill: "5. set_project_status",
          actor: "done",
          node: "node-grok",
          path: "path-bridge-to-grok",
          color: "#10b981",
          method: "tools/call → set_project_status",
          latency: 24,
          payload: {
            project: "music-drum-kits",
            status: "PACKAGED_FOR_GUMROAD",
            artifact: "Dejavu_DrumKit_SplitSheet_Bundle.zip"
          }
        }
      ],
      artifact: {
        title: "Release-Ready Drum Kit & Split Sheet Bundle",
        subtitle: "Audio metadata indexed by Grok · Ownership & lease clauses audited by Claude",
        items: [
          { k: "Audio Spec", v: "24-bit / 44.1kHz WAV" },
          { k: "License Clearance", v: "100% Royalty-Free" },
          { k: "Split Sheet Guard", v: "100% Sum Formula" },
          { k: "Storefront Target", v: "Gumroad Catalog (33)" }
        ]
      }
    },
    ai: {
      label: "AI Prompt & Document QA",
      steps: [
        {
          pill: "1. read_agents_md",
          actor: "grok",
          node: "node-grok",
          path: "path-grok-to-bridge",
          color: "#38bdf8",
          method: "tools/call → read_agents_md",
          latency: 29,
          payload: {
            from_agent: "grok-bot",
            project: "ai-prompt-packs",
            redacted_secrets: 0,
            scope: "Validate grounded Document QA prompt pack against creator SOPs"
          }
        },
        {
          pill: "2. write_handoff",
          actor: "bridge",
          node: "node-bridge",
          path: null,
          color: "#818cf8",
          method: "tools/call → write_handoff",
          latency: 21,
          payload: {
            to_agent: "claude-code",
            protocol: "MCP 2026-07-28",
            deterministic_mode: true
          }
        },
        {
          pill: "3. ask_claude",
          actor: "claude",
          node: "node-claude",
          path: "path-bridge-to-claude",
          color: "#f59e0b",
          method: "tools/call → ask_claude",
          latency: 298,
          payload: {
            task: "Stress-test citation grounding & hallucination refusal prompts",
            test_cases_passed: "18 / 18",
            schema_valid: true
          }
        },
        {
          pill: "4. update_handoff_status",
          actor: "claude",
          node: "node-bridge",
          path: "path-claude-to-bridge",
          color: "#f59e0b",
          method: "tools/call → update_handoff_status",
          latency: 27,
          payload: {
            handoff_id: "hnd_ai_1104",
            status: "done",
            output_format: "JSON + Markdown Starter Kit"
          }
        },
        {
          pill: "5. set_project_status",
          actor: "done",
          node: "node-grok",
          path: "path-bridge-to-grok",
          color: "#10b981",
          method: "tools/call → set_project_status",
          latency: 23,
          payload: {
            project: "ai-prompt-packs",
            status: "VERIFIED_TEMPLATE_READY",
            artifact: "Dejavu_Grounded_DocQA_Pack_v3.json"
          }
        }
      ],
      artifact: {
        title: "Verified Grounded Document QA Prompt Pack",
        subtitle: "Dual-model verified for strict citation grounding and zero-hallucination fallbacks",
        items: [
          { k: "Eval Suite", v: "18 / 18 Passed" },
          { k: "Citation Rule", v: "Exact Quote Required" },
          { k: "Prompt Schema", v: "Strict JSON + MD" },
          { k: "Redaction Gate", v: "0 Secrets Leaked" }
        ]
      }
    }
  };

  let currentKey = "clothing";
  let runToken = 0;
  let hasAutoRun = false;

  const tabs = document.querySelectorAll(".workflow-tab");
  const runBtn = document.getElementById("mcp-run-btn");
  const resetBtn = document.getElementById("mcp-reset-btn");
  const fastToggle = document.getElementById("mcp-fast-toggle");
  const statusDot = document.getElementById("mcp-status-dot");
  const statusText = document.getElementById("mcp-status-text");
  const stepPillsEl = document.getElementById("mcp-step-pills");
  const termEl = document.getElementById("mcp-terminal");
  const latencyBadge = document.getElementById("mcp-latency-badge");
  const outputStatus = document.getElementById("mcp-output-status");
  const outputBody = document.getElementById("mcp-output-body");
  const packetGroup = document.getElementById("mcp-packet");
  const packetDot = document.getElementById("mcp-packet-dot");
  const packetRing = document.getElementById("mcp-packet-ring");

  function clearVisuals() {
    document.querySelectorAll(".mcp-node").forEach((n) => n.classList.remove("active"));
    document.querySelectorAll(".mcp-path").forEach((p) => p.classList.remove("active"));
    packetGroup.setAttribute("opacity", "0");
  }

  function renderPills() {
    const wf = WORKFLOWS[currentKey];
    stepPillsEl.innerHTML = wf.steps
      .map((s, idx) => '<span class="step-pill" data-step="' + idx + '">' + s.pill + "</span>")
      .join("");
  }

  function resetOrchestrator() {
    runToken++;
    clearVisuals();
    renderPills();
    statusDot.className = "status-dot";
    statusText.textContent = "Ready — " + WORKFLOWS[currentKey].label;
    latencyBadge.textContent = "0 ms";
    termEl.innerHTML = '<div class="term-placeholder">Click <strong>▶ Run Live Trace</strong> to stream JSON-RPC 2.0 tool calls across Grok → Dejavú MCP Bridge → Claude.</div>';
    outputStatus.textContent = "Awaiting run";
    outputBody.innerHTML = '<p class="muted">Final verified deliverable from the dual-model pipeline appears here once the trace completes.</p>';
  }

  function animatePacket(pathId, color, durationMs, token) {
    return new Promise((resolve) => {
      if (!pathId) {
        setTimeout(resolve, durationMs * 0.55);
        return;
      }
      const pathEl = document.getElementById(pathId);
      if (!pathEl) return resolve();
      pathEl.classList.add("active");
      const totalLen = pathEl.getTotalLength();
      packetDot.setAttribute("fill", color);
      packetRing.setAttribute("stroke", color);
      packetGroup.setAttribute("opacity", "1");

      const start = performance.now();
      function frame(now) {
        if (token !== runToken) return resolve();
        const t = Math.min((now - start) / durationMs, 1);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const pt = pathEl.getPointAtLength(eased * totalLen);
        packetGroup.setAttribute("transform", "translate(" + pt.x.toFixed(1) + "," + pt.y.toFixed(1) + ")");
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          packetGroup.setAttribute("opacity", "0");
          pathEl.classList.remove("active");
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  async function runTrace() {
    const token = ++runToken;
    const wf = WORKFLOWS[currentKey];
    const speedMult = fastToggle.checked ? 0.5 : 1;

    clearVisuals();
    renderPills();
    termEl.innerHTML = "";
    statusDot.className = "status-dot running";
    statusText.textContent = "Running " + wf.label + "...";
    outputStatus.textContent = "Streaming...";
    outputBody.innerHTML = '<p class="muted">Coordinating Grok and Claude through Dejavú MCP Bridge...</p>';

    let totalMs = 0;

    for (let i = 0; i < wf.steps.length; i++) {
      if (token !== runToken) return;
      const step = wf.steps[i];
      const pills = stepPillsEl.querySelectorAll(".step-pill");
      pills.forEach((p, idx) => {
        p.classList.toggle("active", idx === i);
        if (idx < i) p.classList.add("done");
      });

      document.querySelectorAll(".mcp-node").forEach((n) => n.classList.remove("active"));
      const activeNode = document.getElementById(step.node);
      if (activeNode) activeNode.classList.add("active");

      await animatePacket(step.path, step.color, 650 * speedMult, token);
      if (token !== runToken) return;

      totalMs += step.latency;
      latencyBadge.textContent = totalMs + " ms";

      const entry = document.createElement("div");
      entry.className = "log-entry " + step.actor;
      entry.innerHTML =
        '<div class="log-meta"><span>STEP ' + (i + 1) + "/5 · JSON-RPC 2.0</span><span>" + step.latency + " ms</span></div>" +
        '<div class="log-method">' + step.method + "</div>" +
        '<div class="log-payload">' + JSON.stringify(step.payload, null, 2) + "</div>";
      termEl.appendChild(entry);
      termEl.scrollTop = termEl.scrollHeight;

      await new Promise((r) => setTimeout(r, 340 * speedMult));
    }

    if (token !== runToken) return;
    stepPillsEl.querySelectorAll(".step-pill").forEach((p) => {
      p.classList.remove("active");
      p.classList.add("done");
    });
    statusDot.className = "status-dot done";
    statusText.textContent = "Complete — " + wf.label + " (" + totalMs + " ms deterministic trace)";
    outputStatus.textContent = "Verified ✓";

    const art = wf.artifact;
    outputBody.innerHTML =
      "<strong>" + art.title + "</strong>" +
      '<p class="muted" style="margin:4px 0 0;font-size:0.8rem;">' + art.subtitle + "</p>" +
      '<div class="artifact-kv">' +
      art.items.map((it) => '<div class="artifact-item"><span>' + it.k + "</span><strong>" + it.v + "</strong></div>").join("") +
      "</div>";
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      currentKey = tab.dataset.workflow;
      runTrace();
    });
  });

  runBtn.addEventListener("click", runTrace);
  resetBtn.addEventListener("click", resetOrchestrator);
  resetOrchestrator();

  // Auto-run once when user scrolls to Dual MCP section
  const mcpSection = document.getElementById("mcp-orchestrator");
  const autoIo = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !hasAutoRun) {
      hasAutoRun = true;
      setTimeout(runTrace, 350);
      autoIo.disconnect();
    }
  }, { threshold: 0.25 });
  autoIo.observe(mcpSection);
})();

// 4. Clothing Brand Operations Kit — Live Landed Cost & QC Inspector
(function initClothingCalculator() {
  const PRESETS = {
    hoodie: { fob: 18.5, freight: 4.2, duty: 16.5, pack: 1.85, moq: 150, retail: 88 },
    tee: { fob: 7.5, freight: 2.1, duty: 16.5, pack: 1.25, moq: 200, retail: 42 },
    cap: { fob: 5.0, freight: 1.4, duty: 7.5, pack: 0.95, moq: 100, retail: 34 }
  };

  const QC_ITEMS = [
    { label: "Fabric GSM weight within ±5%", passed: true },
    { label: "Stitch density (SPI) & seam pull", passed: true },
    { label: "Print / embroidery placement", passed: true },
    { label: "Neck label, care & size tags", passed: true },
    { label: "Measurement spec (chest/length)", passed: false },
    { label: "Polybag, barcode & carton drop", passed: false }
  ];

  const inputs = {
    fob: document.getElementById("in-fob"),
    freight: document.getElementById("in-freight"),
    duty: document.getElementById("in-duty"),
    pack: document.getElementById("in-pack"),
    moq: document.getElementById("in-moq"),
    retail: document.getElementById("in-retail")
  };

  const fmtUSD = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function recalc() {
    const fob = parseFloat(inputs.fob.value);
    const freight = parseFloat(inputs.freight.value);
    const dutyPct = parseFloat(inputs.duty.value);
    const pack = parseFloat(inputs.pack.value);
    const moq = parseInt(inputs.moq.value, 10);
    const retail = parseFloat(inputs.retail.value);

    const dutyAmt = fob * (dutyPct / 100);
    const landed = fob + dutyAmt + freight + pack;
    const profit = retail - landed;
    const margin = retail > 0 ? (profit / retail) * 100 : 0;
    const markup = landed > 0 ? retail / landed : 0;
    const capital = landed * moq;
    const revenue = retail * moq;
    const runProfit = profit * moq;
    const breakEven = retail > 0 ? Math.ceil(capital / retail) : 0;

    document.getElementById("val-fob").textContent = fmtUSD(fob);
    document.getElementById("val-freight").textContent = fmtUSD(freight);
    document.getElementById("val-duty").textContent = dutyPct.toFixed(1) + "%";
    document.getElementById("val-pack").textContent = fmtUSD(pack);
    document.getElementById("val-moq").textContent = moq + " units";
    document.getElementById("val-retail").textContent = fmtUSD(retail);

    document.getElementById("out-landed").textContent = fmtUSD(landed);
    const profitEl = document.getElementById("out-profit");
    profitEl.textContent = fmtUSD(profit);
    profitEl.style.color = profit >= 0 ? "var(--emerald)" : "var(--rose)";

    document.getElementById("out-margin").textContent = margin.toFixed(1) + "%";
    document.getElementById("out-breakeven").textContent =
      breakEven <= moq ? breakEven + " / " + moq : "> MOQ";
    document.getElementById("out-retail-label").textContent = fmtUSD(retail);
    document.getElementById("out-markup").textContent = markup.toFixed(2) + "× Markup";

    const healthEl = document.getElementById("margin-health");
    if (margin >= 60) {
      healthEl.className = "health-badge healthy";
      healthEl.textContent = "Healthy DTC Margin";
    } else if (margin >= 40) {
      healthEl.className = "health-badge tight";
      healthEl.textContent = "Tight Margin — Watch CAC";
    } else {
      healthEl.className = "health-badge danger";
      healthEl.textContent = "Below Target Margin";
    }

    const denom = Math.max(retail, landed, 1);
    document.getElementById("seg-fob").style.width = ((fob / denom) * 100).toFixed(2) + "%";
    document.getElementById("seg-duty").style.width = ((dutyAmt / denom) * 100).toFixed(2) + "%";
    document.getElementById("seg-freight").style.width = ((freight / denom) * 100).toFixed(2) + "%";
    document.getElementById("seg-pack").style.width = ((pack / denom) * 100).toFixed(2) + "%";
    document.getElementById("seg-profit").style.width = (Math.max(0, profit / denom) * 100).toFixed(2) + "%";

    document.getElementById("leg-fob").textContent = fmtUSD(fob);
    document.getElementById("leg-duty").textContent = fmtUSD(dutyAmt);
    document.getElementById("leg-freight").textContent = fmtUSD(freight);
    document.getElementById("leg-pack").textContent = fmtUSD(pack);
    document.getElementById("leg-profit").textContent = fmtUSD(Math.max(0, profit));

    document.getElementById("out-capital").textContent = fmtUSD(capital);
    document.getElementById("out-revenue").textContent = fmtUSD(revenue);
    const runProfEl = document.getElementById("out-run-profit");
    runProfEl.textContent = fmtUSD(runProfit);
    runProfEl.style.color = runProfit >= 0 ? "var(--emerald)" : "var(--rose)";
  }

  Object.values(inputs).forEach((el) => el.addEventListener("input", recalc));

  document.querySelectorAll("[data-garment]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-garment]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const p = PRESETS[btn.dataset.garment];
      Object.entries(p).forEach(([k, v]) => { inputs[k].value = v; });
      recalc();
    });
  });

  // Render QC Checklist
  const qcList = document.getElementById("qc-list");
  const qcVerdict = document.getElementById("qc-verdict");
  const qcFill = document.getElementById("qc-progress-fill");

  function renderQc() {
    const passedCount = QC_ITEMS.filter((i) => i.passed).length;
    const pct = (passedCount / QC_ITEMS.length) * 100;
    qcFill.style.width = pct + "%";
    qcVerdict.textContent = passedCount === QC_ITEMS.length
      ? "6 / 6 Passed — Approve Run ✓"
      : passedCount + " / " + QC_ITEMS.length + " Passed";
    qcVerdict.style.color = passedCount === QC_ITEMS.length ? "var(--emerald)" : "var(--amber)";

    qcList.innerHTML = QC_ITEMS.map((item, idx) =>
      '<li class="qc-item ' + (item.passed ? "passed" : "") + '" data-qc="' + idx + '">' +
      '<span class="qc-check">' + (item.passed ? "✓" : "") + "</span>" +
      "<span>" + item.label + "</span></li>"
    ).join("");

    qcList.querySelectorAll(".qc-item").forEach((li) => {
      li.addEventListener("click", () => {
        const idx = parseInt(li.dataset.qc, 10);
        QC_ITEMS[idx].passed = !QC_ITEMS[idx].passed;
        renderQc();
      });
    });
  }

  recalc();
  renderQc();
})();

// 5. Music & Beat Studio — Live Web Audio API Drum Sampler + 16-Step Sequencer + 60fps Visualizer
(function initDrumStudio() {
  const PADS = [
    { id: "kick", name: "Kick", sub: "Punch Sub", key: "1", color: "#38bdf8" },
    { id: "snare", name: "Snare", sub: "Crisp Snap", key: "2", color: "#f59e0b" },
    { id: "ch", name: "Closed Hat", sub: "Tight Tick", key: "3", color: "#a5b4fc" },
    { id: "oh", name: "Open Hat", sub: "Shimmer", key: "4", color: "#c084fc" },
    { id: "bass808", name: "808 Bass", sub: "Sub Glide", key: "5", color: "#10b981" },
    { id: "clap", name: "Clap", sub: "Layered", key: "6", color: "#fb7185" },
    { id: "rim", name: "Rimshot", sub: "Wood Click", key: "7", color: "#38bdf8" },
    { id: "perc", name: "Perc", sub: "Tuned FM", key: "8", color: "#fbbf24" }
  ];

  const SEQ_TRACKS = PADS.slice(0, 6);

  const BEAT_PRESETS = {
    boombap: {
      bpm: 92,
      grid: {
        kick:    [1,0,0,0, 0,0,0,1, 0,0,1,0, 0,0,0,0],
        snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
        ch:      [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1],
        oh:      [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0],
        bass808: [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
        clap:    [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0]
      }
    },
    trap: {
      bpm: 140,
      grid: {
        kick:    [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0],
        snare:   [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
        ch:      [1,1,1,1, 1,0,1,1, 1,1,1,0, 1,1,1,1],
        oh:      [0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,1,0],
        bass808: [1,0,0,0, 0,0,1,0, 0,0,0,1, 0,0,0,0],
        clap:    [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]
      }
    },
    lofi: {
      bpm: 78,
      grid: {
        kick:    [1,0,0,0, 0,0,0,1, 0,1,0,0, 0,0,0,0],
        snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
        ch:      [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
        oh:      [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
        bass808: [1,0,0,0, 0,0,0,0, 0,1,0,0, 0,0,0,0],
        clap:    [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0]
      }
    },
    drill: {
      bpm: 144,
      grid: {
        kick:    [1,0,0,0, 0,0,0,0, 0,0,0,1, 0,0,1,0],
        snare:   [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
        ch:      [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,1],
        oh:      [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,1,0,0],
        bass808: [1,0,0,0, 0,0,1,0, 0,0,0,1, 0,1,0,0],
        clap:    [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0]
      }
    }
  };

  let audioCtx = null;
  let analyser = null;
  let masterOut = null;
  let noiseBuffer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 6;
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      comp.connect(analyser);
      analyser.connect(audioCtx.destination);
      masterOut = comp;

      const len = audioCtx.sampleRate * 1.0;
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function triggerSound(id) {
    ensureAudio();
    const t = audioCtx.currentTime;

    if (id === "kick") {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(155, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      gain.gain.setValueAtTime(1.0, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain); gain.connect(masterOut);
      osc.start(t); osc.stop(t + 0.35);
    } else if (id === "snare") {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const filt = audioCtx.createBiquadFilter();
      filt.type = "bandpass"; filt.frequency.value = 1800; filt.Q.value = 0.9;
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.75, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      src.connect(filt); filt.connect(ng); ng.connect(masterOut);
      src.start(t); src.stop(t + 0.2);

      const osc = audioCtx.createOscillator();
      const og = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      og.gain.setValueAtTime(0.55, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(og); og.connect(masterOut);
      osc.start(t); osc.stop(t + 0.12);
    } else if (id === "ch" || id === "oh") {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = audioCtx.createBiquadFilter();
      hp.type = "highpass"; hp.frequency.value = 7200;
      const g = audioCtx.createGain();
      const dur = id === "ch" ? 0.065 : 0.28;
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(hp); hp.connect(g); g.connect(masterOut);
      src.start(t); src.stop(t + dur + 0.01);
    } else if (id === "bass808") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(68, t);
      osc.frequency.exponentialRampToValueAtTime(44, t + 0.28);
      g.gain.setValueAtTime(0.95, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      osc.connect(g); g.connect(masterOut);
      osc.start(t); osc.stop(t + 0.55);
    } else if (id === "clap") {
      [0, 0.014, 0.028].forEach((offset) => {
        const src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        const bp = audioCtx.createBiquadFilter();
        bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 1.4;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.55, t + offset);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.14);
        src.connect(bp); bp.connect(g); g.connect(masterOut);
        src.start(t + offset); src.stop(t + offset + 0.16);
      });
    } else if (id === "rim") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.03);
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(g); g.connect(masterOut);
      osc.start(t); osc.stop(t + 0.05);
    } else if (id === "perc") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(460, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.09);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g); g.connect(masterOut);
      osc.start(t); osc.stop(t + 0.13);
    }
  }

  // Render Pads
  const padsEl = document.getElementById("drum-pads");
  const lastHitEl = document.getElementById("last-pad-hit");
  const padButtons = {};

  PADS.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "drum-pad";
    btn.style.setProperty("--pad-color", p.color);
    btn.innerHTML =
      '<span class="pad-key">' + p.key + "</span>" +
      '<span class="pad-name">' + p.name + "</span>" +
      '<span class="pad-sub">' + p.sub + "</span>";
    btn.addEventListener("pointerdown", () => firePad(p));
    padsEl.appendChild(btn);
    padButtons[p.id] = btn;
  });

  function firePad(pad) {
    triggerSound(pad.id);
    const btn = padButtons[pad.id];
    if (btn) {
      btn.classList.add("hit");
      setTimeout(() => btn.classList.remove("hit"), 120);
    }
    lastHitEl.textContent = "Triggered: " + pad.name;
  }

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const pad = PADS.find((p) => p.key === e.key);
    if (pad) firePad(pad);
  });

  // Sequencer State
  let gridState = {};
  let bpm = 92;
  let isPlaying = false;
  let stepIdx = 0;
  let timerId = null;

  const seqGridEl = document.getElementById("seq-grid");
  const playBtn = document.getElementById("seq-play-btn");
  const clearBtn = document.getElementById("seq-clear-btn");
  const bpmInput = document.getElementById("seq-bpm");
  const bpmVal = document.getElementById("seq-bpm-val");

  function loadPreset(key) {
    const preset = BEAT_PRESETS[key];
    bpm = preset.bpm;
    bpmInput.value = bpm;
    bpmVal.textContent = bpm;
    gridState = {};
    SEQ_TRACKS.forEach((tr) => {
      gridState[tr.id] = [...preset.grid[tr.id]];
    });
    renderGrid();
    if (isPlaying) restartClock();
  }

  function renderGrid() {
    seqGridEl.innerHTML = "";
    SEQ_TRACKS.forEach((tr) => {
      const row = document.createElement("div");
      row.className = "seq-row";
      row.innerHTML = '<div class="seq-label"><span class="seq-dot" style="background:' + tr.color + '"></span>' + tr.name + "</div>";
      for (let s = 0; s < 16; s++) {
        const cell = document.createElement("button");
        cell.className = "seq-cell" + (s % 4 === 0 ? " beat-start" : "") + (gridState[tr.id][s] ? " active" : "");
        cell.style.setProperty("--row-color", tr.color);
        cell.dataset.track = tr.id;
        cell.dataset.step = s;
        cell.setAttribute("aria-label", tr.name + " step " + (s + 1));
        cell.addEventListener("click", () => {
          gridState[tr.id][s] = gridState[tr.id][s] ? 0 : 1;
          cell.classList.toggle("active", !!gridState[tr.id][s]);
          if (gridState[tr.id][s]) triggerSound(tr.id);
        });
        row.appendChild(cell);
      }
      seqGridEl.appendChild(row);
    });
  }

  function stepTick() {
    seqGridEl.querySelectorAll(".seq-cell.playing").forEach((c) => c.classList.remove("playing"));
    SEQ_TRACKS.forEach((tr) => {
      const cell = seqGridEl.querySelector('.seq-cell[data-track="' + tr.id + '"][data-step="' + stepIdx + '"]');
      if (cell) cell.classList.add("playing");
      if (gridState[tr.id][stepIdx]) {
        triggerSound(tr.id);
        const btn = padButtons[tr.id];
        if (btn) {
          btn.classList.add("hit");
          setTimeout(() => btn.classList.remove("hit"), 95);
        }
      }
    });
    stepIdx = (stepIdx + 1) % 16;
  }

  function restartClock() {
    clearInterval(timerId);
    const stepMs = (60 / bpm / 4) * 1000;
    timerId = setInterval(stepTick, stepMs);
  }

  playBtn.addEventListener("click", () => {
    ensureAudio();
    isPlaying = !isPlaying;
    if (isPlaying) {
      stepIdx = 0;
      playBtn.textContent = "■ Stop Pattern";
      stepTick();
      restartClock();
    } else {
      clearInterval(timerId);
      playBtn.textContent = "▶ Play Pattern";
      seqGridEl.querySelectorAll(".seq-cell.playing").forEach((c) => c.classList.remove("playing"));
    }
  });

  clearBtn.addEventListener("click", () => {
    SEQ_TRACKS.forEach((tr) => { gridState[tr.id] = new Array(16).fill(0); });
    renderGrid();
  });

  bpmInput.addEventListener("input", () => {
    bpm = parseInt(bpmInput.value, 10);
    bpmVal.textContent = bpm;
    if (isPlaying) restartClock();
  });

  document.querySelectorAll("[data-beat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-beat]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadPreset(btn.dataset.beat);
    });
  });

  loadPreset("boombap");

  // 60fps Audio Spectrum & Waveform Canvas
  const vizCanvas = document.getElementById("audio-viz");
  const vctx = vizCanvas.getContext("2d");
  const freqData = new Uint8Array(128);
  const timeData = new Uint8Array(128);
  let idlePhase = 0;

  function drawViz() {
    const w = vizCanvas.width;
    const h = vizCanvas.height;
    vctx.clearRect(0, 0, w, h);

    if (analyser) {
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);
    }

    const barCount = 48;
    const gap = 4;
    const barW = (w - gap * (barCount + 1)) / barCount;

    for (let i = 0; i < barCount; i++) {
      const val = analyser ? freqData[i] / 255 : (0.08 + 0.05 * Math.sin(idlePhase + i * 0.25));
      const bh = Math.max(4, val * (h - 22));
      const x = gap + i * (barW + gap);
      const y = h - bh;
      const grad = vctx.createLinearGradient(0, y, 0, h);
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(0.55, "#818cf8");
      grad.addColorStop(1, "rgba(245, 158, 11, 0.4)");
      vctx.fillStyle = grad;
      vctx.fillRect(x, y, barW, bh);
    }

    // Oscilloscope overlay
    vctx.beginPath();
    for (let i = 0; i < 128; i++) {
      const x = (i / 127) * w;
      const v = analyser
        ? (timeData[i] - 128) / 128
        : Math.sin(idlePhase * 1.4 + i * 0.14) * 0.08;
      const y = h * 0.42 + v * (h * 0.36);
      if (i === 0) vctx.moveTo(x, y);
      else vctx.lineTo(x, y);
    }
    vctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
    vctx.lineWidth = 2;
    vctx.stroke();

    idlePhase += 0.035;
    requestAnimationFrame(drawViz);
  }
  requestAnimationFrame(drawViz);
})();
