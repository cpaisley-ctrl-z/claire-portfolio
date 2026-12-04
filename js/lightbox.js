/* ==========================================================
   Click any image to see it large (with its caption, if it has one).
   Works on every page that loads this file; styles are included here
   so pages don't need an extra stylesheet.
   Esc, the close button, or a click anywhere closes it.
   To leave an image out, give it data-no-zoom.
   ========================================================== */
(function () {
  // Which images can be enlarged. Images inside links (e.g. homepage project cards) are left alone.
  var SELECTOR = [
    '.cs-body img',                       // new case study pages
    '.about-photo img',                   // homepage about portrait
    '.case-figure img', '.case-hero-media img',   // older case study pages
    '.about-media img', '.about-photo-wrap img',  // older about page
    '[data-zoom] img', 'img[data-zoom]'
  ].join(',');

  /* ---------- Styles (design system values, with fallbacks for older pages) ---------- */
  var css = '' +
    '.zoomable{cursor:zoom-in}' +
    '.zoomable:focus-visible{outline:2px solid var(--sapphire,#0056B8);outline-offset:4px}' +
    'dialog.zoom{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:var(--s10,80px) var(--s5,40px) var(--s5,40px);' +
      'border:0;background:rgba(250,252,254,.97);color:var(--ink,#1D1B0C);cursor:zoom-out;box-sizing:border-box}' +
    'dialog.zoom[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--s2,16px);animation:zoom-in .25s ease}' +
    'dialog.zoom::backdrop{background:transparent}' +
    'dialog.zoom img{display:block;max-width:min(1280px,100%);max-height:calc(100vh - 176px);width:auto;height:auto;object-fit:contain}' +
    'dialog.zoom p{margin:0;max-width:60ch;text-align:center;font:500 16px/1.4 Helvetica,"Helvetica Neue",Arial,sans-serif}' +
    'dialog.zoom p:empty{display:none}' +
    '.zoom-close{position:absolute;top:var(--s3,24px);right:var(--s3,24px);display:flex;align-items:center;justify-content:center;' +
      'width:var(--s6,48px);height:var(--s6,48px);padding:0;border:0;border-radius:50%;background:var(--sapphire,#0056B8);color:#fff;cursor:pointer;transition:background-color .2s ease,color .2s ease}' +
    '.zoom-close:hover{background:var(--alice-blue,#D8EAFE);color:var(--sapphire,#0056B8)}' +
    '.zoom-close:focus-visible{outline:2px solid var(--sapphire,#0056B8);outline-offset:2px}' +
    '.zoom-close svg{width:20px;height:20px}' +
    '@keyframes zoom-in{from{opacity:0}to{opacity:1}}' +
    '@media (max-width:640px){dialog.zoom{padding:var(--s10,80px) var(--s2,16px) var(--s3,24px)}dialog.zoom img{max-height:calc(100vh - 160px)}}' +
    '@media (prefers-reduced-motion:reduce){dialog.zoom[open]{animation:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- The enlarged view ---------- */
  var box = document.createElement('dialog');
  box.className = 'zoom';
  box.setAttribute('aria-label', 'Enlarged image');
  box.innerHTML =
    '<button class="zoom-close" type="button" aria-label="Close">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>' +
    '</button><img alt=""><p></p>';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  var caption = box.querySelector('p');
  var opener = null;

  function captionFor(img) {
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    return cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function open(img) {
    opener = img;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    caption.textContent = captionFor(img);
    if (typeof box.showModal === 'function') box.showModal();
    else box.setAttribute('open', '');
  }
  function close() {
    if (box.open && typeof box.close === 'function') box.close();
    else box.removeAttribute('open');
  }

  box.addEventListener('click', close);           // any click closes
  box.addEventListener('close', function () {
    big.removeAttribute('src');
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  });

  /* ---------- Hook up images ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(SELECTOR), function (img) {
    if (img.closest('a') || img.hasAttribute('data-no-zoom') || img.closest('dialog')) return;
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge image' + (img.alt ? ': ' + img.alt : ''));
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });

  /* Homepage rotating cards: clicking the front card enlarges it
     (side cards still rotate forward; a swipe doesn't count as a click). */
  var deck = document.querySelector('.deck');
  if (deck) {
    var sx = 0, sy = 0;
    deck.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    deck.addEventListener('click', function (e) {
      if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) return;
      var card = e.target.closest('.deck-card');
      if (card && card.getAttribute('data-pos') === '0') {
        var img = card.querySelector('img');
        if (img) open(img);
      }
    });
    Array.prototype.forEach.call(deck.querySelectorAll('.deck-card'), function (card) {
      card.classList.add('zoomable');
    });
    // only the front card shows the zoom cursor
    style.textContent += '.deck-card.zoomable{cursor:default}.deck-card.zoomable[data-pos="0"]{cursor:zoom-in}' +
      '.deck-card.zoomable[data-pos="1"],.deck-card.zoomable[data-pos="-1"]{cursor:pointer}';
  }
})();
