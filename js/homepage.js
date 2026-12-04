/* ==========================================================
   Homepage: nav reveal, rotating cards, experience accordion,
   copy-email button.
   ========================================================== */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav appears once the name has scrolled out of view ---------- */
  var nav = document.querySelector('.site-nav');
  var name = document.querySelector('.hero-name');
  if (nav && name && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      // Show only when the name is gone off the top (not when it's below the fold).
      var gone = !e.isIntersecting && e.boundingClientRect.top < 0;
      nav.classList.toggle('is-visible', gone);
    }).observe(name);
  } else if (nav) {
    nav.classList.add('is-visible');
  }

  /* ---------- Rotating cards (right to left) ---------- */
  var deck = document.querySelector('.deck');
  if (deck) {
    // ---- Tweak the feel here ----
    var HOLD_MS = 2000;     // how long each card sits at the front
    // (slide speed is the .7s transition on .deck-card in homepage.css)
    // -----------------------------
    var cards = Array.prototype.slice.call(deck.querySelectorAll('.deck-card'));
    var n = cards.length;
    var current = 0;
    var timer = null;
    var paused = false;

    function place() {
      cards.forEach(function (card, i) {
        var off = ((i - current) % n + n) % n;     // 0..n-1
        if (off > n / 2) off -= n;                  // -n/2..n/2
        var pos = Math.max(-2, Math.min(2, off));
        var prev = card.getAttribute('data-pos');
        // A hidden card wrapping from far left to far right jumps without animating.
        if (prev !== null && Math.abs(pos - Number(prev)) > 2) {
          card.classList.add('no-anim');
          card.setAttribute('data-pos', pos);
          card.offsetWidth;   // apply before re-enabling the transition
          card.classList.remove('no-anim');
        } else {
          card.setAttribute('data-pos', pos);
        }
        card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      });
    }
    function go(step) { current = (current + step + n) % n; place(); }
    function start() {
      stop();
      if (reduceMotion || paused || document.hidden) return;
      timer = setInterval(function () { go(1); }, HOLD_MS + 700);
    }
    function stop() { clearInterval(timer); timer = null; }

    // Tap a side card to bring it forward.
    deck.addEventListener('click', function (e) {
      var card = e.target.closest('.deck-card');
      if (!card || swiped) { swiped = false; return; }
      var pos = Number(card.getAttribute('data-pos'));
      if (pos === 1 || pos === -1) { go(pos); start(); }
    });
    // Swipe on touch screens.
    var sx = null, swiped = false;
    deck.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    deck.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); start(); }
    });
    // Pause while hovered, and while the tab is in the background.
    deck.addEventListener('mouseenter', function () { paused = true; stop(); });
    deck.addEventListener('mouseleave', function () { paused = false; start(); });
    document.addEventListener('visibilitychange', start);

    place();
    start();
  }

  /* ---------- Experience: plus / minus to open and close ---------- */
  document.querySelectorAll('.job-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var job = btn.closest('.job');
      var open = !job.classList.contains('is-open');
      job.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- Copy email ----------
     The button holds all three labels; data-state picks which one shows,
     so nothing under the pointer is swapped out mid-click. */
  document.querySelectorAll('.copy-email').forEach(function (btn) {
    var email = btn.getAttribute('data-email');
    var copiedTimer = null;
    btn.innerHTML =
      '<span class="lbl-idle">' + btn.textContent + '</span>' +
      '<span class="lbl-hover">Copy <span class="email">' + email + '</span></span>' +
      '<span class="lbl-done">Copied!</span>';
    btn.setAttribute('data-state', 'idle');
    function set(state) { btn.setAttribute('data-state', state); }
    function settle() { if (!copiedTimer) set('idle'); }
    btn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).catch(fallback);
      } else { fallback(); }
      set('done');
      clearTimeout(copiedTimer);
      copiedTimer = setTimeout(function () { copiedTimer = null; settle(); }, 1800);
    });
    function fallback() {
      var t = document.createElement('textarea');
      t.value = email; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(t);
    }
  });
})();
