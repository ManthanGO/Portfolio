/* ==========================================================================
   Hero entrance animation — driver script
   Targets the existing markup by id/class, so no HTML edits are required:
     #Title        -> h1.Name        (split into animated letters)
     #tagline      -> p.description  (split into typed lines)
   Pair with hero-animation.css. Include with <script src="hero-animation.js" defer></script>
   anywhere on the page — it waits for DOMContentLoaded internally.
   ========================================================================== */

(function () {
  function init() {
    var nameEl = document.getElementById('Title');
    var taglineEl = document.getElementById('tagline');
    if (!nameEl || !taglineEl) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var letterDuration = 700; // ms — keep in sync with --hero-letter-duration in the CSS
    var stagger = 45;         // ms between each letter starting

    // ---- 1. Split the name into animated letters ----
    var nameText = nameEl.textContent;
    nameEl.textContent = '';
    var letterSpans = [];

    nameText.split('').forEach(function (char, i) {
      var span = document.createElement('span');
      span.className = 'hero-letter';
      span.style.setProperty('--d', (i * stagger) + 'ms');

      if (char === ' ') {
        span.classList.add('space');
        span.innerHTML = '&nbsp;';
      } else {
        span.textContent = char;
        if (Math.random() < 0.18) span.classList.add('is-glitching');
        letterSpans.push(span);
      }
      nameEl.appendChild(span);
    });

    var totalNameTime = reduceMotion ? 0 : (nameText.length * stagger + letterDuration);

    // ---- 2. Prepare the tagline as separate lines (it currently uses <br>) ----
    var lines = taglineEl.innerHTML
      .split(/<br\s*\/?>/i)
      .map(function (s) { return s.replace(/<[^>]+>/g, '').trim(); })
      .filter(Boolean);

    taglineEl.innerHTML = '';
    var lineEls = lines.map(function () {
      var el = document.createElement('span');
      el.className = 'hero-type-line';
      taglineEl.appendChild(el);
      return el;
    });

    function typeLine(lineIndex) {
      if (lineIndex >= lines.length) return;
      var el = lineEls[lineIndex];
      var text = lines[lineIndex];
      el.classList.add('is-typing');

      var cursor = document.createElement('span');
      cursor.className = 'hero-type-cursor';
      el.appendChild(cursor);

      var charIndex = 0;
      var baseSpeed = 22; // ms per character

      function typeChar() {
        if (charIndex < text.length) {
          cursor.insertAdjacentText('beforebegin', text[charIndex]);
          charIndex++;
          setTimeout(typeChar, baseSpeed + Math.random() * 18);
        } else {
          cursor.remove();
          el.classList.remove('is-typing');
          el.classList.add('is-done');
          setTimeout(function () { typeLine(lineIndex + 1); }, 220);
        }
      }
      typeChar();
    }

    function startTagline() {
      if (reduceMotion) {
        lineEls.forEach(function (el, i) {
          el.textContent = lines[i];
          el.classList.add('is-done');
        });
        return;
      }
      typeLine(0);
    }

    // ---- 3. Orchestrate: name lands, then tagline types ----
    if (reduceMotion) {
      letterSpans.forEach(function (s) {
        s.style.opacity = '1';
        s.style.transform = 'none';
      });
      startTagline();
    } else {
      setTimeout(function () {
        // lock in the final letter state so later hover pulses don't fight the entrance animation
        letterSpans.forEach(function (s) {
          s.classList.remove('is-glitching');
          s.style.animation = 'none';
          s.style.opacity = '1';
          s.style.transform = 'none';
          s.style.filter = 'none';
        });
        nameEl.classList.add('hero-reveal-complete');
        startTagline();
      }, totalNameTime);
    }

    // ---- 4. Hover micro-interaction: re-glitch a few letters ----
    nameEl.addEventListener('mouseenter', function () {
      if (reduceMotion) return;
      letterSpans
        .filter(function () { return Math.random() < 0.35; })
        .forEach(function (s) {
          s.classList.remove('glitch-pulse');
          void s.offsetWidth; // restart the animation
          s.classList.add('glitch-pulse');
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();