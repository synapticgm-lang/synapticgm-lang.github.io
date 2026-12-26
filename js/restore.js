(function () {
  "use strict";

  var root = document.querySelector("[data-restore]");
  if (!root) {
    return;
  }

  var tapButton = root.querySelector("[data-restore-tap]");
  var muteButton = root.querySelector("[data-restore-mute]");
  var againButton = root.querySelector("[data-restore-again]");
  var dust = root.querySelector("[data-restore-dust]");
  var fill = root.querySelector("[data-restore-fill]");
  var bar = root.querySelector("[data-restore-bar]");
  var count = root.querySelector("[data-restore-count]");
  var live = root.querySelector("[data-restore-live]");
  var complete = root.querySelector("[data-restore-complete]");
  var fx = root.querySelector("[data-restore-fx]");
  var pops = root.querySelector("[data-restore-pops]");
  var stage = root.querySelector("[data-restore-stage]");

  var taps = 0;
  var maxTaps = 4;
  var muted = false;
  var audioContext = null;
  var holdTimer = 0;
  var holdFired = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ensureAudio() {
    if (muted) {
      return null;
    }
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
      return null;
    }
    if (!audioContext) {
      audioContext = new Ctor();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
    return audioContext;
  }

  function chime(done) {
    var ctx = ensureAudio();
    if (!ctx) {
      return;
    }
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(done ? 660 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(done ? 990 : 740, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (done ? 0.42 : 0.22));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (done ? 0.45 : 0.24));
  }

  function spawnBurst(kind, amount) {
    if (reduceMotion) {
      return;
    }
    var rect = stage.getBoundingClientRect();
    for (var i = 0; i < amount; i += 1) {
      var node = document.createElement("span");
      node.className = kind;
      node.style.left = 42 + Math.random() * 16 + "%";
      node.style.top = 28 + Math.random() * 24 + "%";
      if (kind === "restore-spark") {
        node.style.setProperty("--dx", Math.round((Math.random() - 0.5) * 90) + "px");
        node.style.setProperty("--dy", Math.round(-20 - Math.random() * 70) + "px");
      }
      fx.appendChild(node);
      window.setTimeout(function (el) {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }, 700, node);
    }
    return rect;
  }

  function spawnPops() {
    var coin = document.createElement("span");
    var fame = document.createElement("span");
    coin.className = "restore-pop";
    fame.className = "restore-pop";
    coin.textContent = "+25 Coins";
    fame.textContent = "+10 Fame";
    fame.style.top = "40%";
    pops.appendChild(coin);
    pops.appendChild(fame);
    window.setTimeout(function () {
      if (coin.parentNode) {
        coin.parentNode.removeChild(coin);
      }
      if (fame.parentNode) {
        fame.parentNode.removeChild(fame);
      }
    }, 850);
  }

  function render() {
    var progress = taps / maxTaps;
    dust.style.opacity = String(Math.max(0, 1 - progress));
    fill.style.width = progress * 100 + "%";
    bar.setAttribute("aria-valuenow", String(taps));
    count.textContent = taps + " / " + maxTaps;
    root.classList.toggle("is-restored", taps >= maxTaps);
    tapButton.disabled = taps >= maxTaps;
    complete.hidden = taps < maxTaps;
  }

  function brush() {
    if (taps >= maxTaps) {
      return;
    }
    taps += 1;
    spawnBurst("restore-puff", 5);
    spawnBurst("restore-spark", taps >= maxTaps ? 16 : 6);
    spawnPops();
    if (taps >= maxTaps) {
      live.textContent = "Golden Ankh restored.";
      chime(true);
    } else {
      live.textContent = "Dust brushed away. " + taps + " of " + maxTaps + ".";
      chime(false);
    }
    render();
  }

  function reset() {
    taps = 0;
    live.textContent = "The Golden Ankh is dusty again.";
    fx.innerHTML = "";
    pops.innerHTML = "";
    render();
    tapButton.focus();
  }

  tapButton.addEventListener("click", function (event) {
    if (holdFired) {
      event.preventDefault();
      holdFired = false;
      return;
    }
    brush();
  });

  tapButton.addEventListener("pointerdown", function () {
    holdFired = false;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(function () {
      holdFired = true;
      brush();
    }, 380);
  });

  tapButton.addEventListener("pointerup", function () {
    window.clearTimeout(holdTimer);
  });

  tapButton.addEventListener("pointerleave", function () {
    window.clearTimeout(holdTimer);
  });

  muteButton.addEventListener("click", function () {
    muted = !muted;
    muteButton.setAttribute("aria-pressed", muted ? "true" : "false");
    muteButton.textContent = muted ? "Sound off" : "Sound on";
  });

  againButton.addEventListener("click", reset);

  render();
})();
