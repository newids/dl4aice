/* Dropout 직접 보기 (Ch06 6.3) — 같은 데이터로 Dropout 없음과 있음을 나란히 학습한다.
 * 마운트: <div class="v2-neuron v2-dropout" data-v2-dropout> (본문 조각은 _workspace/widgets/dropout.html)
 * 외부 라이브러리 없음. 색과 기본 모양은 58-neuron.css, 노드 표시는 59-dropout.css. */
/* 작은 다층 신경망(2 → H → H → 1, relu, sigmoid 출력)과 Dropout. 브라우저와 Node 양쪽에서 쓴다. */
(function (root) {
  "use strict";
  function makeRng(seed) {
    var s = seed >>> 0;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    function gauss() { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd()); }
    return { rnd: rnd, gauss: gauss };
  }
  /* 두 무리가 완만한 곡선으로 나뉘는 데이터. flip 비율만큼 정답을 뒤집어 "우연한 점"을 만든다. */
  function makeData(seed, n, flip) {
    var r = makeRng(seed), pts = [];
    for (var i = 0; i < n; i++) {
      var x = r.rnd() * 2 - 1, y = r.rnd() * 2 - 1;
      var edge = 0.35 * Math.sin(2.2 * x);
      var t = y > edge ? 1 : 0;
      var flipped = r.rnd() < flip && Math.abs(y - edge) > 0.12;
      pts.push({ x: x, y: y, t: flipped ? 1 - t : t, flipped: flipped });
    }
    return pts;
  }
  function create(seed, hidden) {
    var r = makeRng(seed), sizes = [2, hidden, hidden, 1], W = [], B = [], mW = [], vW = [], mB = [], vB = [];
    for (var l = 0; l < 3; l++) {
      var w = [], scale = Math.sqrt(2 / sizes[l]);
      for (var o = 0; o < sizes[l + 1]; o++) { var row = []; for (var i = 0; i < sizes[l]; i++) row.push(r.gauss() * scale); w.push(row); }
      W.push(w); B.push(new Array(sizes[l + 1]).fill(0));
      mW.push(w.map(function (row) { return row.map(function () { return 0; }); })); vW.push(w.map(function (row) { return row.map(function () { return 0; }); }));
      mB.push(new Array(sizes[l + 1]).fill(0)); vB.push(new Array(sizes[l + 1]).fill(0));
    }
    return { W: W, B: B, mW: mW, vW: vW, mB: mB, vB: vB, step: 0, epoch: 0, rng: makeRng(seed * 7 + 3), lastMask: null };
  }
  /* masks: 은닉층 두 개의 켜짐(1/(1-p))·꺼짐(0) 배열. 없으면 모든 노드를 쓴다(예측 모드). */
  function forward(net, x, y, masks) {
    var acts = [[x * 2, y * 2]], zs = [];
    for (var l = 0; l < 3; l++) {
      var prev = acts[l], z = [], a = [];
      for (var o = 0; o < net.W[l].length; o++) {
        var s = net.B[l][o];
        for (var i = 0; i < prev.length; i++) s += net.W[l][o][i] * prev[i];
        z.push(s);
        if (l === 2) a.push(1 / (1 + Math.exp(-s)));
        else a.push((s > 0 ? s : 0) * (masks ? masks[l][o] : 1));
      }
      zs.push(z); acts.push(a);
    }
    return { acts: acts, zs: zs, out: acts[3][0] };
  }
  function drawMasks(net, p) {
    var masks = [];
    for (var l = 0; l < 2; l++) {
      var m = [], kept = 0;
      for (var o = 0; o < net.W[l].length; o++) { var on = net.rng.rnd() >= p; m.push(on ? 1 / (1 - p) : 0); if (on) kept++; }
      if (!kept) m[0] = 1 / (1 - p);
      masks.push(m);
    }
    return masks;
  }
  /* 한 step: 배치 하나로 기울기를 구해 Adam으로 고친다. p > 0 이면 이 step에서 쓸 노드를 새로 뽑는다. */
  function trainStep(net, batch, lr, p) {
    var masks = p > 0 ? drawMasks(net, p) : null;
    net.lastMask = masks;
    var gW = net.W.map(function (w) { return w.map(function (row) { return row.map(function () { return 0; }); }); });
    var gB = net.B.map(function (b) { return b.map(function () { return 0; }); });
    batch.forEach(function (pt) {
      var f = forward(net, pt.x, pt.y, masks), delta = [f.out - pt.t];
      for (var l = 2; l >= 0; l--) {
        var prev = f.acts[l], next = new Array(prev.length).fill(0);
        for (var o = 0; o < delta.length; o++) {
          gB[l][o] += delta[o];
          for (var i = 0; i < prev.length; i++) { gW[l][o][i] += delta[o] * prev[i]; next[i] += delta[o] * net.W[l][o][i]; }
        }
        if (l > 0) for (var k = 0; k < next.length; k++) next[k] = f.zs[l - 1][k] > 0 ? next[k] * (masks ? masks[l - 1][k] : 1) : 0;
        delta = next;
      }
    });
    net.step++;
    var m = batch.length, b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, net.step), c2 = 1 - Math.pow(b2, net.step);
    for (var l2 = 0; l2 < 3; l2++) for (var o2 = 0; o2 < net.W[l2].length; o2++) {
      var g = gB[l2][o2] / m;
      net.mB[l2][o2] = b1 * net.mB[l2][o2] + (1 - b1) * g; net.vB[l2][o2] = b2 * net.vB[l2][o2] + (1 - b2) * g * g;
      net.B[l2][o2] -= lr * (net.mB[l2][o2] / c1) / (Math.sqrt(net.vB[l2][o2] / c2) + 1e-8);
      for (var i2 = 0; i2 < net.W[l2][o2].length; i2++) {
        var gw = gW[l2][o2][i2] / m;
        net.mW[l2][o2][i2] = b1 * net.mW[l2][o2][i2] + (1 - b1) * gw; net.vW[l2][o2][i2] = b2 * net.vW[l2][o2][i2] + (1 - b2) * gw * gw;
        net.W[l2][o2][i2] -= lr * (net.mW[l2][o2][i2] / c1) / (Math.sqrt(net.vW[l2][o2][i2] / c2) + 1e-8);
      }
    }
  }
  /* 한 epoch: 학습 데이터를 배치 크기만큼 나눠 차례로 학습한다. */
  function trainEpoch(net, data, lr, p, batchSize) {
    var idx = data.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(net.rng.rnd() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    for (var s = 0; s < idx.length; s += batchSize) trainStep(net, idx.slice(s, s + batchSize).map(function (k) { return data[k]; }), lr, p);
    net.epoch++;
  }
  /* 손실과 정확도는 모든 노드를 켠 상태(예측 모드)로 잰다. */
  function evaluate(net, data) {
    var loss = 0, right = 0;
    data.forEach(function (pt) {
      var a = Math.min(1 - 1e-7, Math.max(1e-7, forward(net, pt.x, pt.y, null).out));
      loss += -(pt.t * Math.log(a) + (1 - pt.t) * Math.log(1 - a));
      if ((a > 0.5 ? 1 : 0) === pt.t) right++;
    });
    return { loss: loss / data.length, acc: right / data.length };
  }
  var api = { makeData: makeData, create: create, forward: forward, trainEpoch: trainEpoch, evaluate: evaluate };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DL4AICE_DROPOUT = api;
})(typeof self !== "undefined" ? self : this);

(function () {
  "use strict";
  if (typeof document === "undefined") return;
  var host = document.querySelector("[data-v2-dropout]");
  if (!host) return;
  var M = (typeof self !== "undefined" ? self : window).DL4AICE_DROPOUT;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function css(name) { return getComputedStyle(host).getPropertyValue(name).trim(); }

  var EPOCHS = 300, LR = 0.01, BATCH = 16, HIDDEN = 32, DATA_SEED = 11, NET_SEED = 5;
  var train = M.makeData(DATA_SEED, 60, 0.12);
  var valid = M.makeData(DATA_SEED + 1000, 300, 0.12);
  var rate = 0.4, nets, hist, timer = null;

  var nodesBox = $("dp-nodes"), nodeEls = [];
  for (var i = 0; i < HIDDEN; i++) { var d = document.createElement("span"); d.className = "dp-node"; nodesBox.appendChild(d); nodeEls.push(d); }

  function reset() {
    nets = { off: M.create(NET_SEED, HIDDEN), on: M.create(NET_SEED, HIDDEN) };
    hist = { off: { tr: [], va: [] }, on: { tr: [], va: [] } };
    paint();
  }

  function paintBoundary(cv, net) {
    var c = cv.getContext("2d"), W = cv.width, H = cv.height, cell = 12;
    var L = 86, R = 26, T = 12, B = 56, PW = W - L - R, PH = H - T - B;
    var pos = css("--nr-pos"), neg = css("--nr-neg"), fg = css("--nr-fg"), surface = css("--nr-surface"), muted = css("--nr-muted");
    function X(v) { return L + (v + 1) / 2 * PW; }
    function Y(v) { return T + (1 - v) / 2 * PH; }
    c.clearRect(0, 0, W, H);
    c.save();
    c.beginPath(); c.rect(L, T, PW, PH); c.clip();
    for (var gx = 0; gx < PW; gx += cell) {
      for (var gy = 0; gy < PH; gy += cell) {
        var a = M.forward(net, (gx + cell / 2) / PW * 2 - 1, 1 - (gy + cell / 2) / PH * 2, null).out;
        c.globalAlpha = 0.06 + Math.abs(a - 0.5) * 0.5;
        c.fillStyle = a > 0.5 ? neg : pos;
        c.fillRect(L + gx, T + gy, cell, cell);
      }
    }
    c.globalAlpha = 1;
    /* 출력이 0.5를 넘나드는 칸의 변에 경계를 긋는다 */
    c.strokeStyle = fg; c.lineWidth = 4; c.lineCap = "round";
    var step = 8, cols = Math.ceil(PW / step), rows = Math.ceil(PH / step), grid = [];
    for (var i = 0; i <= cols; i++) {
      grid.push([]);
      for (var j = 0; j <= rows; j++) grid[i].push(M.forward(net, (i * step) / PW * 2 - 1, 1 - (j * step) / PH * 2, null).out > 0.5);
    }
    c.beginPath();
    for (var x = 0; x < cols; x++) {
      for (var y = 0; y < rows; y++) {
        if (grid[x][y] !== grid[x + 1][y]) { c.moveTo(L + (x + 0.5) * step, T + y * step - step / 2); c.lineTo(L + (x + 0.5) * step, T + y * step + step / 2); }
        if (grid[x][y] !== grid[x][y + 1]) { c.moveTo(L + x * step - step / 2, T + (y + 0.5) * step); c.lineTo(L + x * step + step / 2, T + (y + 0.5) * step); }
      }
    }
    c.stroke();
    train.forEach(function (p) {
      c.beginPath();
      c.arc(X(p.x), Y(p.y), p.flipped ? 10 : 7, 0, Math.PI * 2);
      c.fillStyle = p.t ? neg : pos; c.fill();
      c.lineWidth = p.flipped ? 4 : 2; c.strokeStyle = p.flipped ? fg : surface; c.stroke();
    });
    c.restore();
    c.strokeStyle = muted; c.lineWidth = 1.5; c.strokeRect(L, T, PW, PH);
    c.fillStyle = muted; c.font = "17px " + css("--nr-mono");
    [-1, -0.5, 0, 0.5, 1].forEach(function (v) {
      var label = (v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
      c.beginPath(); c.moveTo(X(v), T + PH); c.lineTo(X(v), T + PH + 7); c.moveTo(L - 7, Y(v)); c.lineTo(L, Y(v)); c.stroke();
      c.textAlign = "center"; c.fillText(label, X(v), T + PH + 25);
      c.textAlign = "right"; c.fillText(label, L - 11, Y(v) + 6);
    });
    c.font = "600 18px " + css("--nr-font"); c.fillStyle = css("--nr-soft");
    c.textAlign = "center"; c.fillText("특성 1", L + PW / 2, H - 8);
    c.save(); c.translate(17, T + PH / 2); c.rotate(-Math.PI / 2); c.fillText("특성 2", 0, 0); c.restore();
    c.textAlign = "left";
  }

  /* 두 그래프의 세로축 범위를 같게 맞춰 좌우를 바로 비교할 수 있게 한다 */
  function lossTop() {
    var top = 1;
    ["off", "on"].forEach(function (k) { hist[k].va.concat(hist[k].tr).forEach(function (v) { if (v > top) top = v; }); });
    return Math.ceil(top * 2) / 2;
  }
  function paintLoss(cv, h, top) {
    var c = cv.getContext("2d"), W = cv.width, H = cv.height, L = 62, R = 24, T = 16, B = 46;
    var muted = css("--nr-muted"), soft = css("--nr-soft");
    function X(e) { return L + (e / EPOCHS) * (W - L - R); }
    function Y(v) { return (H - B) - (Math.min(v, top) / top) * (H - B - T); }
    c.clearRect(0, 0, W, H);
    c.strokeStyle = muted; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(L, T); c.lineTo(L, H - B); c.lineTo(W - R, H - B); c.stroke();
    c.fillStyle = muted; c.font = "16px " + css("--nr-mono");
    [0, top / 2, top].forEach(function (v) {
      c.beginPath(); c.moveTo(L - 6, Y(v)); c.lineTo(L, Y(v)); c.stroke();
      c.textAlign = "right"; c.fillText(v.toFixed(1), L - 10, Y(v) + 5);
    });
    [0, 100, 200, 300].forEach(function (e) {
      c.beginPath(); c.moveTo(X(e), H - B); c.lineTo(X(e), H - B + 6); c.stroke();
      c.textAlign = "center"; c.fillText(e, X(e), H - B + 23);
    });
    c.font = "600 16px " + css("--nr-font"); c.fillStyle = soft;
    c.textAlign = "right"; c.fillText("epoch", W - R, H - 5);
    c.textAlign = "left"; c.fillText("손실", L + 8, T + 12);
    function line(arr, color, dash) {
      if (arr.length < 2) return;
      c.beginPath();
      arr.forEach(function (v, i) { if (i) c.lineTo(X(i + 1), Y(v)); else c.moveTo(X(i + 1), Y(v)); });
      c.setLineDash(dash); c.strokeStyle = color; c.lineWidth = 3.5; c.lineJoin = "round"; c.stroke(); c.setLineDash([]);
    }
    line(h.tr, css("--nr-muted"), [7, 6]);
    line(h.va, css("--nr-signal"), []);
  }

  function paintNodes() {
    var mask = nets.on.lastMask && nets.on.lastMask[0], off = 0;
    nodeEls.forEach(function (el, i) { var isOff = !!mask && mask[i] === 0; el.classList.toggle("is-off", isOff); if (isOff) off++; });
    $("dp-nodes-msg").textContent = mask
      ? "이번 step에서 32개 중 " + off + "개가 꺼졌습니다(점선 원). 다음 step에서는 다른 노드가 꺼집니다. 예측할 때는 32개를 모두 씁니다."
      : "학습을 시작하면 step마다 꺼지는 노드가 바뀝니다.";
  }

  function paint() {
    paintBoundary($("dp-off"), nets.off); paintBoundary($("dp-on"), nets.on);
    var top = lossTop();
    paintLoss($("dp-off-loss"), hist.off, top); paintLoss($("dp-on-loss"), hist.on, top);
    ["off", "on"].forEach(function (k) {
      var tr = M.evaluate(nets[k], train), va = M.evaluate(nets[k], valid);
      $("dp-" + k + "-tr").textContent = tr.loss.toFixed(3);
      $("dp-" + k + "-va").textContent = va.loss.toFixed(3);
      $("dp-" + k + "-gap").textContent = (va.loss - tr.loss).toFixed(3);
      $("dp-cap-" + k).textContent = "검증 정확도 " + Math.round(va.acc * 100) + "%";
    });
    $("dp-epoch").textContent = "epoch " + nets.on.epoch + " / " + EPOCHS;
    $("dp-on-name").textContent = "Dropout " + rate.toFixed(1);
    $("dp-rate-out").textContent = rate.toFixed(1);
    paintNodes();
  }

  function oneEpoch() {
    M.trainEpoch(nets.off, train, LR, 0, BATCH);
    M.trainEpoch(nets.on, train, LR, rate, BATCH);
    ["off", "on"].forEach(function (k) {
      hist[k].tr.push(M.evaluate(nets[k], train).loss);
      hist[k].va.push(M.evaluate(nets[k], valid).loss);
    });
  }

  var runBtn = $("dp-run");
  function minAt(arr) { var m = 0; arr.forEach(function (v, i) { if (v < arr[m]) m = i; }); return m; }
  function setRun(on) {
    clearInterval(timer); timer = null;
    runBtn.textContent = on ? "멈춤" : (nets.on.epoch >= EPOCHS ? "다시 학습" : "둘 다 학습 시작");
    if (!on) return;
    timer = setInterval(function () {
      for (var k = 0; k < 3 && nets.on.epoch < EPOCHS; k++) oneEpoch();
      paint();
      if (nets.on.epoch >= EPOCHS) {
        setRun(false);
        var a = hist.off, b = hist.on, ia = minAt(a.va), ib = minAt(b.va);
        $("dp-msg").textContent =
          "epoch " + EPOCHS + " 뒤: Dropout이 없으면 학습 손실 " + a.tr[EPOCHS - 1].toFixed(3) + ", 검증 손실 " + a.va[EPOCHS - 1].toFixed(3) +
          "입니다(검증 손실이 가장 낮았던 때는 epoch " + (ia + 1) + "의 " + a.va[ia].toFixed(3) + "). Dropout 비율 " + rate.toFixed(1) + "에서는 학습 손실 " +
          b.tr[EPOCHS - 1].toFixed(3) + ", 검증 손실 " + b.va[EPOCHS - 1].toFixed(3) + "입니다(가장 낮았던 때는 epoch " + (ib + 1) + "의 " + b.va[ib].toFixed(3) +
          "). 학습 손실은 왼쪽이 더 낮지만 검증 손실은 오른쪽이 더 낮습니다.";
      }
    }, reduce ? 120 : 40);
  }
  runBtn.addEventListener("click", function () {
    if (timer) { setRun(false); return; }
    if (nets.on.epoch >= EPOCHS) reset();
    setRun(true);
  });
  $("dp-reset").addEventListener("click", function () { setRun(false); reset(); runBtn.textContent = "둘 다 학습 시작"; });
  $("dp-rate").addEventListener("input", function (e) { rate = Number(e.target.value); setRun(false); reset(); runBtn.textContent = "둘 다 학습 시작"; });
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  reset();
})();
