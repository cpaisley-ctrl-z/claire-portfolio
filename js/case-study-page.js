/* ==========================================================
   Case study pages: section tracker for the sticky side nav,
   and play phone recordings only while they're on screen.
   ========================================================== */
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Side nav: blue square follows the section being read ---------- */
  var toc = document.querySelector('.toc');
  if (toc) {
    var marker = toc.querySelector('.toc-marker');
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var active = -1;

    function setActive(i) {
      if (i === active) return;
      active = i;
      links.forEach(function (a, j) {
        if (j === i) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      var a = links[i];
      // centre the 8px square on the link's line of text
      var y = a.offsetTop + (a.offsetHeight - marker.offsetHeight) / 2;
      marker.style.setProperty('--y', y + 'px');
    }

    function update() {
      ticking = false;
      // A section counts as "current" once its top passes 40% of the way down the screen.
      var line = window.innerHeight * 0.4;
      var current = 0;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] && targets[i].getBoundingClientRect().top <= line) current = i;
      }
      // At the very bottom of the story, the last section is current even if it's short.
      var lastSection = targets[targets.length - 1];
      if (lastSection && lastSection.getBoundingClientRect().bottom <= window.innerHeight) current = targets.length - 1;
      // After a click in the side nav, keep that link marked: on a short page the
      // browser can't scroll a late section to the top, so the scroll position alone would mark the wrong one.
      if (pinned > -1) current = pinned;
      setActive(current);
    }

    var pinned = -1;
    links.forEach(function (a, j) {
      a.addEventListener('click', function () { pinned = j; setActive(j); });
    });
    // Any scrolling the reader does themselves hands the marker back to the scroll position.
    ['wheel', 'touchmove', 'keydown'].forEach(function (type) {
      window.addEventListener(type, function () { if (pinned > -1) { pinned = -1; onScroll(); } }, { passive: true });
    });

    var ticking = false;
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { active = -1; onScroll(); });
    window.addEventListener('load', function () { active = -1; update(); });
    update();
  }

  /* ---------- Phone recordings: play while visible, pause when scrolled away ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll('video.cs-phone'));
  if (reduceMotion) {
    // No autoplay; give people the controls instead.
    videos.forEach(function (v) { v.controls = true; v.preload = 'metadata'; });
  } else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () { v.controls = true; });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { io.observe(v); });
  } else {
    videos.forEach(function (v) { v.autoplay = true; v.play(); });
  }
})();
