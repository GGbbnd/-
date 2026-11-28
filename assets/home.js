/* Homepage interactions: architecture map, cursor glow, card tilt, command palette. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var NODE_META = {
    "emb-apps": {
      kicker: "嵌入式知识",
      title: "模块应用",
      body: "ROS 基础知识与导航包、Qt、音视频（编码、图像拼接与图像处理），以及 YOLO 相关。后面有新的应用模块，也往这里加。",
      rel: "和项目里的毫米波雷达 ROS、人物离开检测 YOLO 材料能对上。",
      href: "embedded/apps/index.html",
      related: ["emb-apps", "proj-leave", "proj-mmwave"]
    },
    "emb-drivers": {
      kicker: "嵌入式知识",
      title: "驱动",
      body: "WiFi、蓝牙、摄像头、IMU、屏幕驱动。入口已经按外设分开，内容后补。",
      rel: "目前还没有连到具体项目文档。",
      href: "embedded/drivers/index.html",
      related: ["emb-drivers"]
    },
    "emb-isp": {
      kicker: "嵌入式知识",
      title: "ISP",
      body: "基础标定、处理流程，以及内部转换算法介绍。",
      rel: "目前还没有连到具体项目文档。",
      href: "embedded/isp/index.html",
      related: ["emb-isp"]
    },
    "emb-motor": {
      kicker: "嵌入式知识",
      title: "电机控制",
      body: "电机与运动控制相关讲解。现在只先留下入口，还没有写成文档。",
      rel: "目前还没有连到具体项目，内容补上以后再接线。",
      href: "embedded/motor/index.html",
      related: ["emb-motor"]
    },
    "plat-rv1126": {
      kicker: "嵌入式知识",
      title: "RV1126 / 荣品 RV1126B",
      body: "荣品 RV1126B。NPU 是 RKNPU2，模型转换用 RKNN Toolkit2 v2.3.2。当前承载人物离开检测。",
      rel: "仍可从平台页进入。人物离开检测跑在这块板上。",
      href: "platforms/rv1126/index.html",
      related: ["plat-rv1126", "proj-leave"]
    },
    "plat-horizon": {
      kicker: "嵌入式知识",
      title: "地平线 Horizon / RDK X3",
      body: "板上跑 ROS 2 Humble，再叠加 TogetheROS / xros。毫米波雷达项目跑在这块板上。",
      rel: "仍可从平台页进入。毫米波雷达跑在这块板上。",
      href: "platforms/horizon/index.html",
      related: ["plat-horizon", "proj-mmwave"]
    },
    "proj-leave": {
      kicker: "项目",
      title: "人物离开检测",
      body: "跑在荣品 RV1126B 上，Python + RKNN，不走 ROS。人体检测走到有人/无人状态机，再在本机网页预览。",
      rel: "运行于 RV1126 / 荣品 RV1126B。YOLO 相关在嵌入式知识的模块应用里也能找到。",
      href: "projects/person-leave/index.html",
      related: ["emb-apps", "proj-leave", "topic-rail", "topic-train", "topic-opt"]
    },
    "proj-mmwave": {
      kicker: "项目",
      title: "毫米波雷达",
      body: "跑在地平线 X3。相机工作流与 IWR 雷达 ROS 2 节点并行，页面经 rosbridge 订阅话题。",
      rel: "运行于 地平线 Horizon / RDK X3。ROS 基础知识和导航包在嵌入式知识的模块应用里也能找到。",
      href: "projects/mmwave-radar/index.html",
      related: ["emb-apps", "proj-mmwave", "topic-rail", "topic-train", "topic-opt"]
    },
    "topic-vision": {
      kicker: "AI模型",
      title: "视觉链路层",
      body: "采集 → 前处理 → 推理 → 后处理 → 业务。横切各项目，不绑死单一平台。",
      rel: "横切人物离开检测、毫米波雷达，并不只属于其中一个。",
      href: "topics/vision-pipeline.html",
      related: ["proj-leave", "proj-mmwave", "topic-rail", "topic-vision"]
    },
    "topic-ops": {
      kicker: "AI模型",
      title: "算子",
      body: "检测、跟踪、区域判定等可复用模块。这里说的不是单指 NPU 底层算子。",
      rel: "横切人物离开检测、毫米波雷达，并不只属于其中一个。",
      href: "topics/operators.html",
      related: ["proj-leave", "proj-mmwave", "topic-rail", "topic-ops"]
    },
    "topic-train": {
      kicker: "AI模型",
      title: "模型训练",
      body: "数据、标注、导出 ONNX，以及端侧转换前的检查。方法可在各项目里复用。",
      rel: "横切人物离开检测、毫米波雷达，并不只属于其中一个。",
      href: "topics/training.html",
      related: ["proj-leave", "proj-mmwave", "topic-rail", "topic-train"]
    },
    "topic-opt": {
      kicker: "AI模型",
      title: "算子 / 模型优化",
      body: "量化、预编译、链路级提速，以及可验收的帧率与误报。",
      rel: "横切人物离开检测、毫米波雷达，并不只属于其中一个。",
      href: "topics/op-optimize.html",
      related: ["proj-leave", "proj-mmwave", "topic-rail", "topic-opt"]
    },
    "mech-soon": {
      kicker: "机械",
      title: "机械专题",
      body: "这一栏放机构、结构、传动和相关图纸或讲解。现在只先留下入口，还没有写成文档。",
      rel: "目前还没有连到具体项目，内容补上以后再接线。",
      href: "mechanics/index.html",
      related: ["mech-soon"]
    }
  };

  var EDGES = [
    { from: "emb-apps", to: "proj-leave", kind: "soft" },
    { from: "emb-apps", to: "proj-mmwave", kind: "soft" },
    { from: "proj-leave", to: "topic-rail", kind: "soft" },
    { from: "proj-mmwave", to: "topic-rail", kind: "soft" }
  ];

  var NODE_GRID = [
    ["emb-apps", "emb-drivers", "emb-isp", "emb-motor"],
    ["proj-leave", "proj-mmwave"],
    ["mech-soon"],
    ["topic-train", "topic-opt"]
  ];

  /* ---------- Cursor glow ---------- */
  function initGlow() {
    var el = document.getElementById("cursor-glow");
    if (!el || reduceMotion || !finePointer) return;
    var x = window.innerWidth * 0.5;
    var y = 200;
    var tx = x;
    var ty = y;
    var on = false;
    var raf = 0;

    function tick() {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.setProperty("--glow-x", x + "px");
      el.style.setProperty("--glow-y", y + "px");
      var still = Math.abs(tx - x) < 0.4 && Math.abs(ty - y) < 0.4;
      if (!still) raf = requestAnimationFrame(tick);
      else raf = 0;
    }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!on) {
        on = true;
        el.classList.add("is-on");
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ---------- Architecture map ---------- */
  var selectedId = null;
  var hoverId = null;

  function initArch() {
    var stage = document.getElementById("arch-stage");
    var svg = document.getElementById("arch-edges");
    var preview = document.getElementById("arch-preview");
    if (!stage || !svg || !preview) return;

    function nodeEl(id) {
      return stage.querySelector('[data-id="' + id + '"]');
    }

    function relPoint(el, side) {
      var cr = stage.getBoundingClientRect();
      var r = el.getBoundingClientRect();
      var x = r.left + r.width / 2 - cr.left;
      var y;
      if (side === "bottom") y = r.bottom - cr.top;
      else if (side === "top") y = r.top - cr.top;
      else y = r.top + r.height / 2 - cr.top;
      return { x: x, y: y };
    }

    function curve(x1, y1, x2, y2) {
      var dy = Math.max(28, Math.abs(y2 - y1) * 0.48);
      return "M " + x1 + " " + y1 + " C " + x1 + " " + (y1 + dy) + ", " + x2 + " " + (y2 - dy) + ", " + x2 + " " + y2;
    }

    function layoutEdges() {
      var ns = "http://www.w3.org/2000/svg";
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var box = stage.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + Math.max(box.width, 1) + " " + Math.max(box.height, 1));
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");

      EDGES.forEach(function (edge, i) {
        var a = nodeEl(edge.from);
        var b = edge.to === "topic-rail"
          ? document.getElementById("topic-rail")
          : nodeEl(edge.to);
        if (!a || !b) return;
        var p1 = relPoint(a, "bottom");
        var p2 = relPoint(b, "top");
        var path = document.createElementNS(ns, "path");
        path.setAttribute("d", curve(p1.x, p1.y, p2.x, p2.y));
        path.setAttribute("class", "arch-edge" + (edge.kind === "soft" ? " soft" : ""));
        path.setAttribute("data-from", edge.from);
        path.setAttribute("data-to", edge.to);
        path.setAttribute("data-i", String(i));
        svg.appendChild(path);
      });
      applyHighlight();
    }

    function highlightSet(id) {
      if (!id || !NODE_META[id]) return { nodes: {}, edges: [] };
      var meta = NODE_META[id];
      var nodes = {};
      (meta.related || [id]).forEach(function (n) { nodes[n] = true; });
      nodes[id] = true;
      var edges = EDGES.map(function (e, i) {
        var fromOn = nodes[e.from];
        var toOn = e.to === "topic-rail" ? nodes["topic-rail"] || topicTouched(nodes) : nodes[e.to];
        return (fromOn && toOn) ? i : -1;
      }).filter(function (i) { return i >= 0; });
      return { nodes: nodes, edges: edges };
    }

    function topicTouched(nodes) {
      return nodes["topic-rail"] || nodes["topic-vision"] || nodes["topic-ops"] || nodes["topic-train"] || nodes["topic-opt"];
    }

    function applyHighlight() {
      var id = hoverId || selectedId;
      var nodes = stage.querySelectorAll(".arch-node");
      var paths = svg.querySelectorAll(".arch-edge");
      if (!id) {
        stage.classList.remove("is-dimming");
        nodes.forEach(function (n) { n.classList.remove("is-active", "is-related"); });
        paths.forEach(function (p) { p.classList.remove("is-hot", "is-flow"); });
        var tray = document.getElementById("topic-rail");
        if (tray) tray.classList.remove("is-related");
        return;
      }
      var set = highlightSet(id);
      stage.classList.add("is-dimming");
      var focusId = hoverId || selectedId;
      nodes.forEach(function (n) {
        var nid = n.getAttribute("data-id");
        n.classList.toggle("is-active", nid === focusId);
        n.classList.toggle("is-related", !!set.nodes[nid]);
      });
      var tray = document.getElementById("topic-rail");
      if (tray) tray.classList.toggle("is-related", !!set.nodes["topic-rail"] || topicTouched(set.nodes));
      paths.forEach(function (p) {
        var i = Number(p.getAttribute("data-i"));
        var hot = set.edges.indexOf(i) !== -1;
        p.classList.toggle("is-hot", hot);
        /* Short vertical edges look like stubs if dashed; only flow the longer soft curves. */
        p.classList.toggle("is-flow", hot && !reduceMotion && p.classList.contains("soft"));
      });
    }

    function renderPreview(id) {
      var emptyTitle = preview.querySelector("[data-empty-title]");
      var emptyBody = preview.querySelector("[data-empty-body]");
      if (!id || !NODE_META[id]) {
        preview.classList.add("is-empty");
        preview.setAttribute("data-href", "");
        preview.querySelector(".arch-preview-kicker").textContent = "架构图";
        preview.querySelector(".arch-preview-title").textContent = "点选图中的节点";
        preview.querySelector(".arch-preview-body").textContent = "先看它和谁相连，再决定要不要进入。方向键可在节点间移动，Enter 进入。";
        preview.querySelector(".arch-preview-rel").textContent = "";
        preview.querySelector(".arch-enter").setAttribute("href", "#");
        if (emptyTitle) emptyTitle.hidden = false;
        return;
      }
      var m = NODE_META[id];
      preview.classList.remove("is-empty");
      preview.setAttribute("data-href", m.href);
      preview.querySelector(".arch-preview-kicker").textContent = m.kicker;
      preview.querySelector(".arch-preview-title").textContent = m.title;
      preview.querySelector(".arch-preview-body").textContent = m.body;
      preview.querySelector(".arch-preview-rel").textContent = m.rel;
      preview.querySelector(".arch-enter").setAttribute("href", m.href);
    }

    function selectNode(id, opts) {
      selectedId = id;
      var focus = !opts || opts.focus !== false;
      stage.querySelectorAll(".arch-node").forEach(function (n) {
        var on = n.getAttribute("data-id") === id;
        n.setAttribute("aria-selected", on ? "true" : "false");
        if (on && focus) n.focus({ preventScroll: true });
      });
      renderPreview(id);
      applyHighlight();
    }

    function goSelected() {
      var href = preview.getAttribute("data-href");
      if (href) window.location.href = href;
    }

    stage.querySelectorAll(".arch-node").forEach(function (btn) {
      btn.addEventListener("mouseenter", function () {
        hoverId = btn.getAttribute("data-id");
        applyHighlight();
      });
      btn.addEventListener("mouseleave", function () {
        hoverId = null;
        applyHighlight();
      });
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        selectNode(btn.getAttribute("data-id"));
      });
      btn.addEventListener("keydown", function (e) {
        var id = btn.getAttribute("data-id");
        if (e.key === "Enter") {
          e.preventDefault();
          if (selectedId === id) goSelected();
          else selectNode(id);
          return;
        }
        if (e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          selectNode(id);
          return;
        }
        var next = neighbor(id, e.key);
        if (next) {
          e.preventDefault();
          var el = nodeEl(next);
          if (el) el.focus();
        }
      });
    });

    function neighbor(id, key) {
      var r = -1, c = -1;
      for (var i = 0; i < NODE_GRID.length; i++) {
        var idx = NODE_GRID[i].indexOf(id);
        if (idx !== -1) { r = i; c = idx; break; }
      }
      if (r < 0) return null;
      var row = NODE_GRID[r];
      if (key === "ArrowLeft") return row[(c - 1 + row.length) % row.length];
      if (key === "ArrowRight") return row[(c + 1) % row.length];
      if (key === "ArrowUp" || key === "ArrowDown") {
        var nr = key === "ArrowUp" ? r - 1 : r + 1;
        if (nr < 0 || nr >= NODE_GRID.length) return null;
        var nextRow = NODE_GRID[nr];
        var ratio = (c + 0.5) / row.length;
        var nc = Math.min(nextRow.length - 1, Math.floor(ratio * nextRow.length));
        return nextRow[nc];
      }
      return null;
    }

    preview.querySelector(".arch-enter").addEventListener("click", function (e) {
      if (preview.classList.contains("is-empty")) e.preventDefault();
    });

    window.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var pal = document.getElementById("command-palette");
      if (pal && !pal.hidden) return;
      if (isTypingTarget(document.activeElement)) return;
      if (document.activeElement && document.activeElement.classList.contains("arch-node")) return;
      if (document.activeElement && document.activeElement.classList.contains("arch-enter")) return;
      if (selectedId) {
        e.preventDefault();
        goSelected();
      }
    });

    layoutEdges();
    window.addEventListener("resize", debounce(layoutEdges, 80));
    if (window.ResizeObserver) {
      new ResizeObserver(layoutEdges).observe(stage);
    }
    renderPreview(null);
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || el.isContentEditable;
  }

  function debounce(fn, ms) {
    var t = 0;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, ms);
    };
  }

  /* ---------- Bento tilt ---------- */
  function initTilt() {
    if (reduceMotion || !finePointer) return;
    var cards = document.querySelectorAll(".bento-card");
    cards.forEach(function (card) {
      var max = 7.5;
      card.addEventListener("pointerenter", function () {
        card.classList.add("is-tilting");
      });
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (0.5 - py) * max;
        var ry = (px - 0.5) * max;
        card.style.setProperty("--tilt-x", rx.toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", ry.toFixed(2) + "deg");
        card.style.setProperty("--shine-x", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--shine-y", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  /* ---------- Command palette ---------- */
  var GROUP_LABEL = { embedded: "嵌入式知识", platforms: "平台", projects: "项目", mechanics: "机械", models: "AI模型", topics: "专题" };
  var GROUP_ORDER = ["embedded", "platforms", "projects", "mechanics", "models", "topics"];
  var searchIndex = [];
  var EMBEDDED_INDEX = null; /* injected below */

  function loadIndex() {
    if (EMBEDDED_INDEX && EMBEDDED_INDEX.length) {
      searchIndex = EMBEDDED_INDEX;
    }
    try {
      fetch("assets/search-index.json")
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (Array.isArray(data) && data.length) searchIndex = data;
        })
        .catch(function () { /* file:// fallback already set */ });
    } catch (e) { /* ignore */ }
  }

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\s,./\\|_-]+/g, " ")
      .trim();
  }

  function scoreItem(item, query) {
    if (!query) return 1;
    var tokens = normalize(query).split(" ").filter(Boolean);
    if (!tokens.length) return 1;
    var title = normalize(item.title);
    var desc = normalize(item.description);
    var keys = normalize((item.keywords || []).join(" "));
    var hay = title + " " + desc + " " + keys;
    var score = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var part = 0;
      if (title === t) part = 12;
      else if (title.indexOf(t) === 0) part = 9;
      else if (title.indexOf(t) !== -1) part = 7;
      else if (keys.indexOf(t) !== -1) part = 5;
      else if (desc.indexOf(t) !== -1) part = 3;
      else if (fuzzyHas(hay, t)) part = 1;
      else return 0;
      score += part;
    }
    return score;
  }

  function fuzzyHas(hay, token) {
    if (token.length < 3) return false;
    var i = 0;
    for (var h = 0; h < hay.length && i < token.length; h++) {
      if (hay[h] === token[i]) i++;
    }
    return i === token.length;
  }

  function search(query) {
    var ranked = searchIndex
      .map(function (item) {
        return { item: item, score: scoreItem(item, query) };
      })
      .filter(function (x) { return x.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.item.title.localeCompare(b.item.title, "zh");
      })
      .map(function (x) { return x.item; });
    return ranked;
  }

  function initPalette() {
    var root = document.getElementById("command-palette");
    var trigger = document.getElementById("search-trigger");
    var input = document.getElementById("cmd-input");
    var results = document.getElementById("cmd-results");
    var kbd = document.getElementById("search-kbd");
    if (!root || !trigger || !input || !results) return;

    var isMac = /Mac|iPhone|iPad/.test(navigator.platform || "") ||
      (navigator.userAgentData && navigator.userAgentData.platform === "macOS");
    if (kbd) kbd.textContent = isMac ? "⌘K" : "Ctrl+K";

    var active = 0;
    var flat = [];

    function open() {
      root.hidden = false;
      document.body.style.overflow = "hidden";
      input.value = "";
      render("");
      window.setTimeout(function () { input.focus(); }, 10);
    }

    function close() {
      root.hidden = true;
      document.body.style.overflow = "";
      trigger.focus({ preventScroll: true });
    }

    function isOpen() { return !root.hidden; }

    function render(query) {
      var ranked = search(query);
      results.innerHTML = "";
      flat = [];
      if (!ranked.length) {
        active = -1;
        var empty = document.createElement("div");
        empty.className = "cmd-empty";
        empty.textContent = query ? "没有匹配的页面" : "开始输入以搜索";
        results.appendChild(empty);
        return;
      }
      var groups = {};
      ranked.forEach(function (it) {
        (groups[it.group] || (groups[it.group] = [])).push(it);
      });
      GROUP_ORDER.forEach(function (g) {
        if (!groups[g] || !groups[g].length) return;
        var lab = document.createElement("div");
        lab.className = "cmd-group-label";
        lab.textContent = GROUP_LABEL[g] || g;
        results.appendChild(lab);
        groups[g].forEach(function (it) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cmd-item";
          btn.setAttribute("role", "option");
          var idx = flat.length;
          flat.push(it);
          btn.setAttribute("data-idx", String(idx));
          btn.innerHTML = '<span class="cmd-item-title"></span><span class="cmd-item-desc"></span>';
          btn.querySelector(".cmd-item-title").textContent = it.title;
          btn.querySelector(".cmd-item-desc").textContent = it.description || "";
          btn.addEventListener("mouseenter", function () { setActive(idx, false); });
          btn.addEventListener("click", function () { go(idx); });
          results.appendChild(btn);
        });
      });
      var best = ranked[0];
      var bi = best ? flat.indexOf(best) : 0;
      active = bi >= 0 ? bi : 0;
      setActive(active, false);
    }

    function setActive(idx, scroll) {
      active = idx;
      var btns = results.querySelectorAll(".cmd-item");
      btns.forEach(function (b) {
        var on = Number(b.getAttribute("data-idx")) === idx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
        if (on && scroll) {
          var br = b.getBoundingClientRect();
          var rr = results.getBoundingClientRect();
          if (br.top < rr.top || br.bottom > rr.bottom) {
            b.scrollIntoView({ block: "nearest" });
          }
        }
      });
    }

    function go(idx) {
      var it = flat[idx];
      if (it && it.url) window.location.href = it.url;
    }

    trigger.addEventListener("click", function () {
      if (isOpen()) close();
      else open();
    });

    root.addEventListener("click", function (e) {
      if (e.target === root) close();
    });

    input.addEventListener("input", function () {
      render(input.value);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!flat.length) return;
        setActive((active + 1) % flat.length, true);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!flat.length) return;
        setActive((active - 1 + flat.length) % flat.length, true);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (active >= 0) go(active);
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener("keydown", function (e) {
      var keyK = e.key === "k" || e.key === "K";
      if (keyK && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (isOpen()) close();
        else open();
        return;
      }
      if (e.key === "Escape" && isOpen()) {
        e.preventDefault();
        close();
      }
    });
  }

  /* ---------- Entrance gate ---------- */
  function initGate() {
    var gate = document.getElementById("home-gate");
    var start = document.getElementById("gate-start");
    var title = document.getElementById("gate-title");
    var center = document.getElementById("gate-center");
    var atmosphere = document.getElementById("gate-atmosphere");
    var stickers = document.getElementById("gate-stickers");
    var mascot = document.getElementById("gate-mascot");
    var bubble = document.getElementById("gate-bubble");
    var bubbleText = document.getElementById("gate-bubble-text");
    var eyes = mascot ? mascot.querySelectorAll(".face-eye") : [];
    var mx = window.innerWidth * 0.5;
    var my = window.innerHeight * 0.38;
    var fearNow = 0.55;
    var lastBubble = "操！";
    var hoveringBtn = false;

    function mixNums(a, b, t) {
      var out = new Array(a.length);
      for (var i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
      return out;
    }

    function pathFromCubics(p) {
      return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1)
        + "C" + p[2].toFixed(1) + " " + p[3].toFixed(1) + " " + p[4].toFixed(1) + " " + p[5].toFixed(1) + " " + p[6].toFixed(1) + " " + p[7].toFixed(1)
        + "C" + p[8].toFixed(1) + " " + p[9].toFixed(1) + " " + p[10].toFixed(1) + " " + p[11].toFixed(1) + " " + p[12].toFixed(1) + " " + p[13].toFixed(1)
        + "C" + p[14].toFixed(1) + " " + p[15].toFixed(1) + " " + p[16].toFixed(1) + " " + p[17].toFixed(1) + " " + p[18].toFixed(1) + " " + p[19].toFixed(1)
        + "C" + p[20].toFixed(1) + " " + p[21].toFixed(1) + " " + p[22].toFixed(1) + " " + p[23].toFixed(1) + " " + p[24].toFixed(1) + " " + p[25].toFixed(1)
        + "Z";
    }

    function pathFrom3(p) {
      return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1)
        + "C" + p[2].toFixed(1) + " " + p[3].toFixed(1) + " " + p[4].toFixed(1) + " " + p[5].toFixed(1) + " " + p[6].toFixed(1) + " " + p[7].toFixed(1)
        + "C" + p[8].toFixed(1) + " " + p[9].toFixed(1) + " " + p[10].toFixed(1) + " " + p[11].toFixed(1) + " " + p[12].toFixed(1) + " " + p[13].toFixed(1)
        + "C" + p[14].toFixed(1) + " " + p[15].toFixed(1) + " " + p[16].toFixed(1) + " " + p[17].toFixed(1) + " " + p[18].toFixed(1) + " " + p[19].toFixed(1)
        + "Z";
    }

    // fear 1 = scream O, 0 = wide toothy grin. Same point counts so the mouth actually reshapes.
    var MOUTH_SCREAM = [88,124, 90,116,96,114,100,114, 104,114,110,116,112,124, 124,140,120,174,100,178, 80,174,76,140,88,124];
    var MOUTH_MID =    [72,128, 80,116,94,114,100,114, 106,114,120,116,128,128, 138,146,126,176,100,180, 74,176,62,146,72,128];
    var MOUTH_GRIN =   [50,132, 62,116,86,112,100,112, 114,112,138,116,150,132, 156,148,132,176,100,180, 68,176,44,148,50,132];
    var TEETH_SCREAM = [90,122, 96,118,104,118,110,122, 110,127,104,130,100,130, 96,130,90,127,90,122];
    var TEETH_MID =    [78,124, 90,116,110,116,122,124, 121,134,112,138,100,138, 88,138,79,134,78,124];
    var TEETH_GRIN =   [58,128, 78,116,122,116,142,128, 140,140,122,146,100,146, 78,146,60,140,58,128];
    var TONGUE_SCREAM = [100,166,10,12];
    var TONGUE_MID =    [100,168,14,10];
    var TONGUE_GRIN =   [100,172,20,8];
    var GAPS_SCREAM = [92,96,100,104,108, 122,128];
    var GAPS_MID =    [82,91,100,109,118, 123,137];
    var GAPS_GRIN =   [72,85,100,115,128, 126,144];
    var mouthCavity = document.getElementById("mouth-cavity");
    var mouthTeeth = document.getElementById("mouth-teeth");
    var mouthTongue = document.getElementById("mouth-tongue");
    var mouthGaps = document.getElementById("mouth-gaps") ? document.getElementById("mouth-gaps").querySelectorAll("line") : [];

    function shapeAtFear(fear) {
      var a, b, t;
      if (fear > 0.45) {
        t = (fear - 0.45) / 0.55;
        a = "mid";
        b = "scream";
      } else {
        t = fear / 0.45;
        a = "grin";
        b = "mid";
      }
      var mouthA = a === "grin" ? MOUTH_GRIN : MOUTH_MID;
      var mouthB = b === "scream" ? MOUTH_SCREAM : MOUTH_MID;
      var teethA = a === "grin" ? TEETH_GRIN : TEETH_MID;
      var teethB = b === "scream" ? TEETH_SCREAM : TEETH_MID;
      var tongueA = a === "grin" ? TONGUE_GRIN : TONGUE_MID;
      var tongueB = b === "scream" ? TONGUE_SCREAM : TONGUE_MID;
      var gapsA = a === "grin" ? GAPS_GRIN : GAPS_MID;
      var gapsB = b === "scream" ? GAPS_SCREAM : GAPS_MID;
      return {
        mouth: mixNums(mouthA, mouthB, t),
        teeth: mixNums(teethA, teethB, t),
        tongue: mixNums(tongueA, tongueB, t),
        gaps: mixNums(gapsA, gapsB, t)
      };
    }

    function updateMouth(fear) {
      if (!mouthCavity) return;
      var s = shapeAtFear(fear);
      mouthCavity.setAttribute("d", pathFromCubics(s.mouth));
      if (mouthTeeth) mouthTeeth.setAttribute("d", pathFrom3(s.teeth));
      if (mouthTongue) {
        mouthTongue.setAttribute("cx", s.tongue[0].toFixed(1));
        mouthTongue.setAttribute("cy", s.tongue[1].toFixed(1));
        mouthTongue.setAttribute("rx", s.tongue[2].toFixed(1));
        mouthTongue.setAttribute("ry", s.tongue[3].toFixed(1));
      }
      for (var i = 0; i < mouthGaps.length; i++) {
        var x = s.gaps[Math.min(i, 4)];
        mouthGaps[i].setAttribute("x1", x.toFixed(1));
        mouthGaps[i].setAttribute("x2", x.toFixed(1));
        mouthGaps[i].setAttribute("y1", s.gaps[5].toFixed(1));
        mouthGaps[i].setAttribute("y2", s.gaps[6].toFixed(1));
      }
    }

    function setBubble(text) {
      if (!bubbleText || text === lastBubble) return;
      lastBubble = text;
      bubbleText.textContent = text;
      if (!bubble || reduceMotion) return;
      bubble.classList.remove("is-pop");
      void bubble.offsetWidth;
      bubble.classList.add("is-pop");
    }

    function updateMascot() {
      if (!mascot || entered) return;
      var rect = start.getBoundingClientRect();
      var over = hoveringBtn || (
        mx >= rect.left && mx <= rect.right &&
        my >= rect.top && my <= rect.bottom
      );
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dist = Math.hypot(mx - cx, my - cy);
      var reach = Math.max(260, Math.min(window.innerWidth, window.innerHeight) * 0.58);
      var edge = Math.max(rect.width, rect.height) * 0.55;
      var target = over ? 0 : Math.min(1, Math.max(0, (dist - edge) / reach));
      fearNow += (target - fearNow) * (reduceMotion ? 1 : 0.28);
      mascot.style.setProperty("--fear", fearNow.toFixed(3));
      mascot.classList.toggle("is-happy", over);
      mascot.classList.toggle("is-terrified", fearNow > 0.72);
      updateMouth(fearNow);
      setBubble(over ? "干！" : "操！");
      var faceBusy = Math.abs(target - fearNow) > 0.002;

      for (var i = 0; i < eyes.length; i++) {
        var eye = eyes[i];
        var ball = eye.querySelector(".eye-ball");
        if (!ball) continue;
        var er = eye.getBoundingClientRect();
        var ex = er.left + er.width / 2;
        var ey = er.top + er.height / 2;
        var ax = mx - ex;
        var ay = my - ey;
        var len = Math.hypot(ax, ay) || 1;
        var maxX = er.width * 0.18;
        var maxY = er.height * 0.16;
        ball.style.transform = "translate(" + ((ax / len) * maxX).toFixed(2) + "px," + ((ay / len) * maxY).toFixed(2) + "px)";
      }
      return faceBusy;
    }

    function revealApp() {
      document.body.classList.remove("is-gate");
      document.body.classList.add("is-entered");
      initArch();
      initTilt();
      initPalette();
      window.dispatchEvent(new Event("resize"));
    }

    if (!gate || !start) {
      revealApp();
      return;
    }

    var entered = false;
    var raf = 0;
    var faceRaf = 0;
    var px = 0;
    var py = 0;
    var tx = 0;
    var ty = 0;

    function kickFace() {
      if (entered || faceRaf) return;
      function loop() {
        faceRaf = 0;
        if (entered) return;
        if (updateMascot()) faceRaf = requestAnimationFrame(loop);
      }
      faceRaf = requestAnimationFrame(loop);
    }

    function stopParallax() {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (faceRaf) {
        cancelAnimationFrame(faceRaf);
        faceRaf = 0;
      }
    }

    function enter() {
      if (entered) return;
      entered = true;
      start.disabled = true;
      start.blur();
      stopParallax();
      if (atmosphere) atmosphere.style.transform = "";
      if (stickers) stickers.style.transform = "";
      if (center) center.style.transform = "";
      if (reduceMotion) {
        gate.setAttribute("hidden", "");
        revealApp();
        return;
      }
      gate.classList.add("is-exit");
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        gate.setAttribute("hidden", "");
        revealApp();
      }
      setTimeout(function () {
        gate.classList.add("is-exit-fade");
      }, 720);
      setTimeout(finish, 1180);
    }

    start.addEventListener("pointerenter", function () {
      hoveringBtn = true;
      kickFace();
    });
    start.addEventListener("pointerleave", function () {
      hoveringBtn = false;
      kickFace();
    });
    start.addEventListener("click", enter);
    window.addEventListener("keydown", function (e) {
      if (entered) return;
      if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (isTypingTarget(e.target)) return;
        e.preventDefault();
        enter();
      }
    });

    if (!reduceMotion && finePointer && (atmosphere || title)) {
      function tick() {
        px += (tx - px) * 0.06;
        py += (ty - py) * 0.06;
        if (atmosphere) {
          atmosphere.style.transform = "translate3d(" + (px * 28).toFixed(2) + "px," + (py * 20).toFixed(2) + "px,0)";
        }
        if (stickers) {
          stickers.style.transform = "translate3d(" + (px * 40).toFixed(2) + "px," + (py * 28).toFixed(2) + "px,0)";
        }
        if (center) {
          center.style.transform = "translate3d(" + (px * -10).toFixed(2) + "px," + (py * -8).toFixed(2) + "px,0)";
        }
        var faceBusy = updateMascot();
        if (entered) return;
        if (faceBusy || Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) {
          raf = requestAnimationFrame(tick);
        } else {
          raf = 0;
        }
      }
      window.addEventListener("pointermove", function (e) {
        if (entered) return;
        if (e.pointerType && e.pointerType !== "mouse") return;
        mx = e.clientX;
        my = e.clientY;
        tx = (e.clientX / window.innerWidth) - 0.5;
        ty = (e.clientY / window.innerHeight) - 0.5;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    } else {
      function faceTick() {
        raf = 0;
        if (entered) return;
        if (updateMascot()) raf = requestAnimationFrame(faceTick);
      }
      window.addEventListener("pointermove", function (e) {
        if (entered) return;
        if (e.pointerType && e.pointerType !== "mouse") return;
        mx = e.clientX;
        my = e.clientY;
        if (!raf) raf = requestAnimationFrame(faceTick);
      }, { passive: true });
      if (!raf) raf = requestAnimationFrame(faceTick);
    }

    if (!reduceMotion) {
      setTimeout(function () { start.classList.add("is-ready"); }, 2100);
    } else {
      start.classList.add("is-ready");
    }

    start.focus({ preventScroll: true });
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    loadIndex();
    initGlow();
    initGate();
  });

  /* __EMBEDDED_INDEX__ */
  EMBEDDED_INDEX = [{"title": "嵌入式知识", "description": "按模块应用、驱动、ISP、电机控制四块组织。", "url": "embedded/index.html", "group": "embedded", "keywords": ["嵌入式", "知识", "平台", "部署", "视觉链路", "算子", "模块应用", "驱动", "ISP", "电机控制"]}, {"title": "机械", "description": "机构、结构、传动和相关图纸或讲解。入口已留，内容待写入。", "url": "mechanics/index.html", "group": "mechanics", "keywords": ["机械", "机构", "结构", "传动", "mechanics"]}, {"title": "AI模型", "description": "从 best.pt、best.onnx 到荣品 RV1126B 上的 .rknn。训练、量化、NPU 与三种模型文件。", "url": "models/index.html", "group": "models", "keywords": ["AI", "模型", "训练", "优化", "量化", "RKNN", "NPU", "ONNX"]}, {"title": "平台总览", "description": "板型、工具链与板级部署入口，已归入嵌入式知识。", "url": "platforms/index.html", "group": "embedded", "keywords": ["platforms", "SoC", "NPU", "底座", "板型", "嵌入式知识", "平台"]}, {"title": "荣品 RV1126B", "description": "瑞芯微视觉端侧平台。NPU 是 RKNPU2，模型转换用 RKNN Toolkit2 v2.3.2。当前承载项目：人物离开检测。", "url": "platforms/rv1126/index.html", "group": "embedded", "keywords": ["荣品", "RV1126B", "瑞芯微", "Rockchip", "RKNN", "Toolkit2", "RKNPU2", "视觉端侧"]}, {"title": "NPU 与 RKNN", "description": "荣品 RV1126B 的 RKNPU2、RKNN Toolkit2 v2.3.2、精度与量化、.rknn 的内容、转换、板上推理和张量地址。", "url": "platforms/rv1126/npu.html", "group": "models", "keywords": ["NPU", "RKNPU2", "RKNN", "Toolkit2", "量化", "张量", "rknn", "rv1126b", "INT8", "FP16", "Toolkit1", "rknpu1", "旧款"]}, {"title": "端侧部署路径", "description": "人物离开检测从 ONNX 到荣品 RV1126B 板上网页：Toolkit2 2.3.2、非量化 .rknn、板上 RKNNLite。", "url": "platforms/rv1126/deploy.html", "group": "embedded", "keywords": ["部署", "荣品", "RV1126B", "上板", "RKNN", "Toolkit2", "运行"]}, {"title": "附录：烧录速记", "description": "仅在需要重刷系统时查阅。日常开发优先走部署路径。", "url": "platforms/rv1126/flash-note.html", "group": "embedded", "keywords": ["烧录", "刷机", "镜像", "flash", "重刷", "RV1126"]}, {"title": "地平线 Horizon · RDK X3", "description": "毫米波雷达所依赖的平台：板上跑 ROS 2 Humble，再叠加 TogetheROS / xros 的相机工作流与网页。", "url": "platforms/horizon/index.html", "group": "embedded", "keywords": ["Horizon", "地平线", "X3", "RDK", "Humble", "TogetheROS", "xros", "tros", "ROS", "ROS2"]}, {"title": "板端系统与 ROS 环境", "description": "把板端 Humble / TogetheROS 与电脑上的 Jazzy 分开，再记住 /opt 下三条路径各自谁在用。", "url": "platforms/horizon/environment.html", "group": "embedded", "keywords": ["Humble", "Jazzy", "TogetheROS", "xros", "tros", "/opt/ros", "/opt/xros", "/opt/tros", "环境"]}, {"title": "TogetheROS / xros 与 Humble 的关系", "description": "工作流 UI 负责安装并拉起相机链；雷达 sidecar 独立挂在原生 Humble 上。不要用直接 ros2 launch 代替工作流启动相机。", "url": "platforms/horizon/tros.html", "group": "embedded", "keywords": ["TogetheROS", "xros", "tros", "Humble", "workflow", "工作流", "ros2 launch"]}, {"title": "项目", "description": "项目是业务落地单元，必须声明依赖的平台，并可引用专题中的方法。", "url": "projects/index.html", "group": "projects", "keywords": ["projects", "业务", "落地"]}, {"title": "人物离开检测", "description": "在荣品 RV1126B 上完成人体检测 → 有人/无人状态机 → 本机网页预览。Python + RKNN，不走 ROS。", "url": "projects/person-leave/index.html", "group": "projects", "keywords": ["离岗", "离开监测区", "presence", "person leave", "RV1126B", "荣品", "Python", "RKNN", "不走 ROS", "人体检测"]}, {"title": "先看懂全貌 · 训练师交付", "description": "把训练师交付包变成你能读懂的知识库：先展示真实产物，再用白话讲清每一步。", "url": "projects/person-leave/trainer/index.html", "group": "projects", "keywords": ["训练师", "交付包", "全貌", "人物离开"]}, {"title": "交付文件全表", "description": "训练师交付包内全部文件：路径、大小、用途——逐项列出。", "url": "projects/person-leave/trainer/files.html", "group": "projects", "keywords": ["交付文件", "文件清单", "训练师", "产物"]}, {"title": "板端推送与参数", "description": "板上 /userdata/rv_person_presence 有哪些文件，以及 threshold、延时、摄像头、端口等默认参数。", "url": "projects/person-leave/trainer/board-push.html", "group": "projects", "keywords": ["推送", "ADB", "参数", "threshold", "8766", "video22", "置信度", "NMS", "/userdata/rv_person_presence"]}, {"title": "三种模型文件", "description": "把 best.pt / best.onnx / *.rknn 摊开看：体积、用途、以及模型信息原文。", "url": "projects/person-leave/trainer/models.html", "group": "models", "keywords": ["best.pt", "best.onnx", "rknn", "模型", "ONNX", "PyTorch"]}, {"title": "算子是什么 · 训练师交付", "description": "把交付的算子对照表直接铺在网页上，并说明为什么要查 SDK。", "url": "projects/person-leave/trainer/operators.html", "group": "projects", "keywords": ["算子清单", "SDK", "RKNN", "对照表"]}, {"title": "代码在干什么", "description": "把交付脚本原文贴出来，并在每段上面用一句话说明它解决哪一步。", "url": "projects/person-leave/trainer/code.html", "group": "projects", "keywords": ["脚本", "代码", "presence_core", "custom_presence_web", "manage_custom"]}, {"title": "怎么上板出网页", "description": "从转换、预处理对齐，到 ADB 打开 8766 网页——按交付包真实路径写。", "url": "projects/person-leave/trainer/deploy-web.html", "group": "projects", "keywords": ["上板", "网页", "8766", "ADB", "转换", "预处理"]}, {"title": "测试图与结果", "description": "直接展示交付的两张测试图，并对照电脑端参考 JSON 里的框和分数。", "url": "projects/person-leave/trainer/tests.html", "group": "projects", "keywords": ["测试图", "JSON", "检测框", "分数"]}, {"title": "训练参数", "description": "展示 args.yaml、数据集配置和 results.csv，并用白话解释每个关键数字。", "url": "projects/person-leave/trainer/train-params.html", "group": "models", "keywords": ["args.yaml", "results.csv", "超参", "epochs", "数据集"]}, {"title": "优化与排错 · 训练师交付", "description": "按交付文档整理的排查表：先对齐预处理，再谈数据和量化。", "url": "projects/person-leave/trainer/train-debug.html", "group": "models", "keywords": ["排错", "优化", "量化", "预处理", "排查"]}, {"title": "毫米波雷达", "description": "依赖平台地平线 RDK X3。相机工作流与 IWR 雷达 ROS 2 节点并行，页面经 rosbridge 订阅雷达主题。", "url": "projects/mmwave-radar/index.html", "group": "projects", "keywords": ["毫米波", "mmwave", "radar", "IWR", "ROS", "ROS2", "TogetheROS", "地平线", "X3", "rosbridge"]}, {"title": "先看懂全貌 · 毫米波雷达 ROS", "description": "用教师的方式先建立整张图：为什么用 ROS，相机链和雷达链如何并行，节点和话题叫什么。", "url": "projects/mmwave-radar/ros/index.html", "group": "projects", "keywords": ["ROS 框架", "全貌", "相机链", "雷达链", "话题", "节点", "Humble", "TogetheROS"]}, {"title": "设备环境与参数", "description": "把 udev、systemd、端口和自动启动关系一次列清。路径以部署脚本为准。", "url": "projects/mmwave-radar/ros/environment.html", "group": "projects", "keywords": ["udev", "systemd", "端口", "8000", "8080", "9090", "/opt/iwr", "环境"]}, {"title": "相机工作流", "description": "MIPI → JPEG / H.264 → 人体关键点 → ByteTrack → euro_expo_2026 → 网页。由 workflow JSON 启动 universal.launch.py。", "url": "projects/mmwave-radar/ros/camera.html", "group": "projects", "keywords": ["相机", "MIPI", "JPEG", "H.264", "关键点", "ByteTrack", "euro_expo_2026", "universal.launch.py", "workflow"]}, {"title": "雷达 ROS 节点", "description": "从 CP2105 串口到 /iwr 话题，再用参数服务做开始 / 停止。增量安装保持相机工作流不动。", "url": "projects/mmwave-radar/ros/radar.html", "group": "projects", "keywords": ["iwr_radar_node", "CP2105", "串口", "/iwr/targets", "/iwr/vitals", "sidecar"]}, {"title": "消息与话题全表", "description": "iwr_msgs 每个字段，以及相机 / 评估链上源码里出现的话题。类型以仓库能核对到的为准。", "url": "projects/mmwave-radar/ros/messages.html", "group": "projects", "keywords": ["iwr_msgs", "RadarFrame", "RadarTarget", "VitalSigns", "话题", "topic", "消息"]}, {"title": "关键代码精读", "description": "对照仓库原文读 launch、节点、消息、systemd 和页面订阅。不是伪代码。", "url": "projects/mmwave-radar/ros/code.html", "group": "projects", "keywords": ["源码", "launch", "iwr_radar.launch.py", "systemd", "精读"]}, {"title": "网页与 rosbridge", "description": "8000/8001 是静态站，8080 是相机视频，9090 是雷达话题桥。页面用当前主机名连接，不写死 IP。", "url": "projects/mmwave-radar/ros/web.html", "group": "projects", "keywords": ["rosbridge", "9090", "8000", "8080", "TogetheROS", "生命体征", "床位"]}, {"title": "构建与部署 · 毫米波雷达 ROS", "description": "增量安装保住相机工作流；清洁部署会备份后重建。交叉编译必须匹配这块 X3 的 Humble ABI。", "url": "projects/mmwave-radar/ros/deploy.html", "group": "projects", "keywords": ["构建", "部署", "增量", "交叉编译", "colcon", "Humble ABI"]}, {"title": "源码与板端文件全表", "description": "消息、节点、服务单元、脚本、网页、工作流和板上落地路径逐项列出。", "url": "projects/mmwave-radar/ros/files.html", "group": "projects", "keywords": ["文件清单", "板端路径", "/opt/iwr", "服务单元"]}, {"title": "排错 · 毫米波雷达 ROS", "description": "先分链，再查服务、端口、串口和话题。命令都来自仓库或现场记录。", "url": "projects/mmwave-radar/ros/debug.html", "group": "projects", "keywords": ["排错", "debug", "串口", "话题", "服务", "故障"]}, {"title": "方法索引", "description": "视觉链路和算子在嵌入式知识，训练与优化在 AI 模型。", "url": "topics/index.html", "group": "embedded", "keywords": ["topics", "横切", "方法层", "嵌入式知识", "AI模型"]}, {"title": "视觉链路层", "description": "采集 → 前处理 → 推理 → 后处理 → 业务。人物离开等业务挂在后处理与业务逻辑上，但每一层都会影响延迟与误报。", "url": "topics/vision-pipeline.html", "group": "embedded", "keywords": ["视觉链路", "pipeline", "采集", "前处理", "推理", "后处理", "流水线"]}, {"title": "算子", "description": "视觉链路里可复用的算法模块（检测、跟踪、特征等），不是单指 NPU 底层算子。", "url": "topics/operators.html", "group": "embedded", "keywords": ["算子", "检测", "跟踪", "区域判定", "前处理", "operators"]}, {"title": "模型训练", "description": "端侧效果 = 数据分布 × 模型容量 × 导出兼容性。面向行人检测等视觉前置训练。", "url": "topics/training.html", "group": "models", "keywords": ["训练", "数据", "标注", "ONNX", "导出", "training", "数据集"]}, {"title": "算子 / 模型优化", "description": "在可接受的漏检 / 误报下，把端侧链路跑到可用帧率。量化、预编译、链路级提速与验收指标。", "url": "topics/op-optimize.html", "group": "models", "keywords": ["优化", "量化", "帧率", "提速", "Toolkit2", "RKNPU2", "rv1126b"]}, {"title": "模块应用", "description": "ROS 基础知识与导航包、Qt、音视频（编码、图像拼接与图像处理）和 YOLO 相关。", "url": "embedded/apps/index.html", "group": "embedded", "keywords": ["模块应用", "ROS", "Qt", "音视频", "YOLO"]}, {"title": "ROS 基础知识", "description": "节点、包、话题、服务、QoS 等中英文对照，含预设类型、兼容规则、用法和伪代码。按 ROS 2 Humble 讲解。", "url": "embedded/apps/ros.html", "group": "embedded", "keywords": ["ROS", "ROS2", "Humble", "节点", "node", "包", "package", "话题", "topic", "消息", "服务", "service", "QoS", "服务质量", "reliability", "durability", "profile", "伪代码", "colcon", "launch", "TogetheROS"]}, {"title": "导航包", "description": "ROS 基础知识后面的分支。Navigation 2（Nav2）总览，入门三步，以及虚拟车仿真和规划与运控。", "url": "embedded/apps/ros-nav.html", "group": "embedded", "keywords": ["导航", "导航包", "Nav2", "Navigation 2", "AMCL", "costmap", "planner", "controller", "cmd_vel", "NavigateToPose", "行为树", "BT", "tf", "入门", "URDF", "建图", "虚拟车", "仿真", "规划与运控"]}, {"title": "把车接进 TF", "description": "Nav2 入门第一步：URDF、robot_state_publisher，以及 map → odom → base_link 谁来发、怎么用 tf2_echo 检查。", "url": "embedded/apps/ros-nav-tf.html", "group": "embedded", "keywords": ["URDF", "TF", "tf2", "robot_state_publisher", "base_link", "odom", "map", "laser", "坐标系", "入门", "导航"]}, {"title": "建图与地图文件", "description": "Nav2 入门第二步：用 slam_toolbox 或官方 slam_launch 建图，再用 map_saver_cli 保存 pgm 和 yaml。", "url": "embedded/apps/ros-nav-map.html", "group": "embedded", "keywords": ["建图", "SLAM", "slam_toolbox", "map_saver", "yaml", "pgm", "地图", "入门", "导航"]}, {"title": "拉起导航与排错", "description": "Nav2 入门第三步：bringup、关键参数、NavigateToPose，以及走不动时的检查清单。", "url": "embedded/apps/ros-nav-run.html", "group": "embedded", "keywords": ["bringup", "params", "NavigateToPose", "lifecycle", "cmd_vel", "排错", "RViz", "入门", "导航"]}, {"title": "用虚拟车学习", "description": "WSL Ubuntu 24.04 上的 ROS 2 Jazzy + 官方 TurtleBot3 Gazebo 仿真，用来练 Nav2。", "url": "embedded/apps/ros-nav-sim.html", "group": "embedded", "keywords": ["虚拟车", "仿真", "Gazebo", "Jazzy", "WSL", "TurtleBot3", "Nav2", "tb3_simulation_launch"]}, {"title": "规划与运控", "description": "Jazzy 仿真默认规划器 NavFn、运控器 MPPI，从 NavigateToPose 讲到 /cmd_vel。", "url": "embedded/apps/ros-nav-control.html", "group": "embedded", "keywords": ["规划", "运控", "planner", "controller", "NavFn", "MPPI", "DiffDrive", "cmd_vel", "NavigateToPose"]}, {"title": "小车本体架构", "description": "当前 AGV 小车本体上的关键名词，以及从传感器到任务完成的全过程。", "url": "embedded/apps/ros-nav-arch.html", "group": "embedded", "keywords": ["小车本体", "架构", "DDS", "QoS", "域", "话题", "动作", "感知", "感知融合", "定位", "TF", "里程计", "SLAM", "调度", "规划", "行为树", "FollowPath", "控制器", "Regulated Pure Pursuit", "代价地图", "cmd_vel", "思维导图"]}, {"title": "Qt", "description": "Qt 界面与板端应用。入口已留，内容待写入。", "url": "embedded/apps/qt.html", "group": "embedded", "keywords": ["Qt", "界面"]}, {"title": "音视频知识", "description": "编码、图像拼接，以及图像相关的操作与处理。", "url": "embedded/apps/av.html", "group": "embedded", "keywords": ["音视频", "编码", "图像拼接", "图像处理"]}, {"title": "YOLO 相关", "description": "人物离开检测的 YOLOv8n：输入 416，输出是 3549 个候选，权重在 .rknn 里，离开判定在模型外面。", "url": "embedded/apps/yolo.html", "group": "embedded", "keywords": ["YOLO", "YOLOv8n", "检测", "RKNN", "416", "荣品"]}, {"title": "驱动", "description": "WiFi、蓝牙、摄像头、IMU、屏幕驱动。摄像头已写总览和入门三步，其余入口先留着。", "url": "embedded/drivers/index.html", "group": "embedded", "keywords": ["驱动", "driver"]}, {"title": "WiFi 驱动", "description": "无线网卡驱动与联网相关。入口已留，内容待写入。", "url": "embedded/drivers/wifi.html", "group": "embedded", "keywords": ["WiFi", "wifi", "无线"]}, {"title": "蓝牙驱动", "description": "蓝牙控制器与协议栈相关。入口已留，内容待写入。", "url": "embedded/drivers/bluetooth.html", "group": "embedded", "keywords": ["蓝牙", "Bluetooth", "BLE"]}, {"title": "摄像头驱动", "description": "荣品 RV1126B、Linux 6.1 摄像头驱动总览：Sensor、MIPI CSI-2、CIF、ISP 到 /dev/video，以及入门三步。", "url": "embedded/drivers/camera.html", "group": "embedded", "keywords": ["摄像头", "camera", "MIPI", "Sensor", "CIF", "rkcif", "ISP", "rkisp", "V4L2", "RV1126B", "Linux 6.1", "SC132GS", "SC533HGS"]}, {"title": "把 Sensor 写进设备树", "description": "摄像头入门第一步：在 ido-evb1126b-v1a 的 dtsi 里写 I2C、时钟、复位和 CSI endpoint，接到 CIF/ISP。", "url": "embedded/drivers/camera-dts.html", "group": "embedded", "keywords": ["设备树", "DTS", "DTSI", "I2C", "endpoint", "MCLK", "xvclk", "reset", "GPIO", "CSI", "入门", "摄像头"]}, {"title": "Sensor 子设备驱动", "description": "摄像头入门第二步：以 SC132GS 为主、SC533HGS 为辅，看 V4L2 subdev、上电、模式表和开关流。", "url": "embedded/drivers/camera-sensor.html", "group": "embedded", "keywords": ["subdev", "V4L2", "SC132GS", "SC533HGS", "s_stream", "bus_fmt", "Y10", "Bayer", "入门", "摄像头"]}, {"title": "拉起出图与排错", "description": "摄像头入门第三步：用资料包里的 v4l2-ctl / media-ctl 和测试图案拉起出图，并按实录排查 0 字节、IOMMU、iic4 等问题。", "url": "embedded/drivers/camera-run.html", "group": "embedded", "keywords": ["出图", "v4l2-ctl", "media-ctl", "test pattern", "IOMMU", "0字节", "排错", "入门", "摄像头"]}, {"title": "IMU 驱动", "description": "惯性测量单元驱动与数据读取。入口已留，内容待写入。", "url": "embedded/drivers/imu.html", "group": "embedded", "keywords": ["IMU", "陀螺仪", "加速度计"]}, {"title": "屏幕驱动", "description": "显示屏驱动与输出。入口已留，内容待写入。", "url": "embedded/drivers/display.html", "group": "embedded", "keywords": ["屏幕", "显示", "display", "LCD"]}, {"title": "ISP", "description": "基础标定、处理流程，以及内部转换算法介绍。", "url": "embedded/isp/index.html", "group": "embedded", "keywords": ["ISP", "图像信号处理器"]}, {"title": "ISP 基础标定", "description": "ISP 基础标定要做哪些事。入口已留，内容待写入。", "url": "embedded/isp/calibration.html", "group": "embedded", "keywords": ["标定", "calibration", "ISP"]}, {"title": "ISP 流程", "description": "ISP 处理流程和各段关系。入口已留，内容待写入。", "url": "embedded/isp/pipeline.html", "group": "embedded", "keywords": ["ISP", "流程", "pipeline"]}, {"title": "ISP 内部转换算法", "description": "ISP 内部转换与处理算法介绍。入口已留，内容待写入。", "url": "embedded/isp/algorithms.html", "group": "embedded", "keywords": ["ISP", "算法", "转换"]}, {"title": "电机控制", "description": "电机与运动控制。入口已留，内容待写入。", "url": "embedded/motor/index.html", "group": "embedded", "keywords": ["电机", "电机控制", "运动控制", "motor"]}];
})();
