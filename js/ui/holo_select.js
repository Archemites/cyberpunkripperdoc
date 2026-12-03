(function () {
  window.CPR = window.CPR || {};
  window.CPR.UI = window.CPR.UI || {};

  var popoverEl = null;
  var counterEl = null;
  var viewportEl = null;
  var trackEl = null;
  var btnUpEl = null;
  var btnDownEl = null;

  var activeSelect = null;
  var activeTrigger = null;
  var activeHost = null;
  var itemEls = [];
  var optionsData = [];

  var targetIndex = 0;
  var visualIndex = 0;
  var lastSnappedIndex = -1;
  var rafId = null;
  var glitchTimer = null;

  // Pointer drag state
  var isDragging = false;
  var dragMoved = false;
  var dragStartY = 0;
  var dragStartVisual = 0;
  var wheelLockUntil = 0;

  // Total popover height = 214 (viewport) + 22*2 (arrows) + 12 (padding) = 270px
  var POPOVER_HEIGHT = 270;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function triggerGlitchBurst() {
    if (!popoverEl) return;
    popoverEl.classList.remove('is-glitching');
    void popoverEl.offsetWidth;
    popoverEl.classList.add('is-glitching');
    clearTimeout(glitchTimer);
    glitchTimer = setTimeout(function () {
      if (popoverEl) popoverEl.classList.remove('is-glitching');
    }, 200);
  }

  function updateCounterAndButtons() {
    var total = optionsData.length;
    var current = clamp(Math.round(visualIndex), 0, Math.max(0, total - 1));
    if (counterEl) {
      counterEl.textContent = pad2(current + 1) + ' / ' + pad2(total);
    }
    if (btnUpEl) btnUpEl.disabled = targetIndex <= 0;
    if (btnDownEl) btnDownEl.disabled = targetIndex >= total - 1;
    if (current !== lastSnappedIndex) {
      if (lastSnappedIndex !== -1) triggerGlitchBurst();
      lastSnappedIndex = current;
    }
  }

  function layoutWheel() {
    var len = itemEls.length;
    for (var i = 0; i < len; i++) {
      var el = itemEls[i];
      var d = i - visualIndex;
      var absD = Math.abs(d);

      if (absD > 3.15) {
        el.style.visibility = 'hidden';
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        el.classList.remove('is-center');
        continue;
      }

      var clampedAngle = clamp(d * 0.44, -1.45, 1.45);
      var y = Math.sin(clampedAngle) * 102;
      var rotX = clamp(-d * 25, -75, 75);
      var scale = Math.max(0.68, 1 - absD * 0.13);
      var opacity = Math.max(0, 1 - absD * 0.36);
      var blur = absD < 0.25 ? 0 : Math.min(2.0, (absD - 0.2) * 0.8);

      el.style.visibility = '';
      el.style.pointerEvents = '';
      el.style.transform =
        'translate3d(0, ' + y.toFixed(2) + 'px, 0) rotateX(' + rotX.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')';
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
      el.classList.toggle('is-center', absD < 0.45);
    }
    updateCounterAndButtons();
  }

  function startAnimation() {
    if (rafId !== null) return;
    function tick() {
      if (isDragging) {
        layoutWheel();
        rafId = requestAnimationFrame(tick);
        return;
      }
      var diff = targetIndex - visualIndex;
      if (Math.abs(diff) < 0.0025) {
        visualIndex = targetIndex;
        layoutWheel();
        rafId = null;
        return;
      }
      visualIndex += diff * 0.21;
      layoutWheel();
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function stepBy(delta) {
    if (!optionsData.length) return;
    var next = clamp(targetIndex + delta, 0, optionsData.length - 1);
    if (next !== targetIndex) {
      targetIndex = next;
      startAnimation();
    } else {
      visualIndex = clamp(visualIndex + (delta > 0 ? 0.18 : -0.18), -0.35, optionsData.length - 0.65);
      startAnimation();
    }
  }

  function positionPopover() {
    if (!popoverEl || !activeTrigger) return;
    var rect = activeTrigger.getBoundingClientRect();
    var centerY = rect.top + rect.height / 2;
    var popHeight = popoverEl.offsetHeight || POPOVER_HEIGHT;

    var top = centerY - popHeight / 2;
    var maxTop = window.innerHeight - popHeight - 10;
    top = clamp(top, 10, Math.max(10, maxTop));

    var width = Math.max(rect.width, 240);
    var left = rect.left;
    if (document.documentElement.classList.contains('is-mobile')) left = Math.max(10, rect.left + (rect.width - width) / 2);
    if (left + width > window.innerWidth - 10) {
      left = Math.max(10, window.innerWidth - width - 10);
    }

    popoverEl.style.top = Math.round(top) + 'px';
    popoverEl.style.left = Math.round(left) + 'px';
    popoverEl.style.width = Math.round(width) + 'px';
  }

  function commitSelection() {
    if (!activeSelect || !optionsData.length) {
      closePopover();
      return;
    }
    var chosen = optionsData[clamp(targetIndex, 0, optionsData.length - 1)];
    var sel = activeSelect;
    var trig = activeTrigger;
    var changed = sel.value !== chosen.value;

    sel.value = chosen.value;
    if (trig) {
      var txt = trig.querySelector('.holo-select-trigger-text');
      if (txt) txt.textContent = chosen.text;
    }

    closePopover();

    if (changed) {
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function closePopover() {
    if (!popoverEl) return;
    popoverEl.classList.remove('open');
    popoverEl.setAttribute('aria-hidden', 'true');
    if (activeTrigger) {
      activeTrigger.classList.remove('is-open');
      activeTrigger.setAttribute('aria-expanded', 'false');
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    isDragging = false;
    activeSelect = null;
    activeTrigger = null;
    activeHost = null;
    if (trackEl) trackEl.innerHTML = '';
    itemEls = [];
  }

  function ensurePopover() {
    if (popoverEl) return;

    popoverEl = document.createElement('div');
    popoverEl.className = 'holo-popover no-print';
    popoverEl.setAttribute('role', 'listbox');
    popoverEl.setAttribute('aria-hidden', 'true');

    popoverEl.innerHTML =
      '<div class="holo-holo-field">' +
        '<div class="holo-nav-row">' +
          '<button type="button" class="holo-step-btn" id="holo-btn-up" aria-label="Opção anterior">&#9650;</button>' +
        '</div>' +
        '<div class="holo-wheel-viewport" id="holo-wheel-viewport">' +
          '<div class="holo-reticle"><span class="holo-reticle-counter" id="holo-modal-counter">01 / 01</span></div>' +
          '<div class="holo-wheel-track" id="holo-wheel-track"></div>' +
        '</div>' +
        '<div class="holo-nav-row">' +
          '<button type="button" class="holo-step-btn" id="holo-btn-down" aria-label="Próxima opção">&#9660;</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(popoverEl);

    counterEl = popoverEl.querySelector('#holo-modal-counter');
    viewportEl = popoverEl.querySelector('#holo-wheel-viewport');
    trackEl = popoverEl.querySelector('#holo-wheel-track');
    btnUpEl = popoverEl.querySelector('#holo-btn-up');
    btnDownEl = popoverEl.querySelector('#holo-btn-down');

    btnUpEl.addEventListener('click', function (e) { e.stopPropagation(); stepBy(-1); });
    btnDownEl.addEventListener('click', function (e) { e.stopPropagation(); stepBy(1); });

    // Smooth wheel scrolling
    viewportEl.addEventListener('wheel', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var now = performance.now();
      if (now < wheelLockUntil) return;
      if (Math.abs(e.deltaY) < 4) return;
      wheelLockUntil = now + 70;
      stepBy(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    // Pointer drag (mouse & touch)
    var dragPointerId = null;
    var pointerCaptured = false;

    viewportEl.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      isDragging = true;
      dragMoved = false;
      pointerCaptured = false;
      dragPointerId = e.pointerId;
      dragStartY = e.clientY;
      dragStartVisual = visualIndex;
      startAnimation();
    });

    viewportEl.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var dy = e.clientY - dragStartY;
      if (!dragMoved && Math.abs(dy) > 5) {
        dragMoved = true;
        if (!pointerCaptured && viewportEl.setPointerCapture && dragPointerId !== null) {
          try { viewportEl.setPointerCapture(dragPointerId); pointerCaptured = true; } catch (_) {}
        }
      }
      if (!dragMoved) return;
      var raw = dragStartVisual - dy / 44;
      var minBound = -0.35;
      var maxBound = Math.max(0, optionsData.length - 1) + 0.35;
      visualIndex = clamp(raw, minBound, maxBound);
      targetIndex = clamp(Math.round(visualIndex), 0, Math.max(0, optionsData.length - 1));
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      if (pointerCaptured && viewportEl.releasePointerCapture && e && e.pointerId !== undefined) {
        try { viewportEl.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      pointerCaptured = false;
      dragPointerId = null;
      targetIndex = clamp(Math.round(visualIndex), 0, Math.max(0, optionsData.length - 1));
      startAnimation();
    }

    viewportEl.addEventListener('pointerup', endDrag);
    viewportEl.addEventListener('pointercancel', endDrag);

    // Click outside commits the currently centered holographic option
    document.addEventListener('pointerdown', function (e) {
      if (!popoverEl || !popoverEl.classList.contains('open')) return;
      if (popoverEl.contains(e.target)) return;
      if (activeTrigger && activeTrigger.contains(e.target)) return;
      if (activeHost && activeHost.contains(e.target)) return;
      commitSelection();
    });

    // Reposition smoothly on scroll/resize
    window.addEventListener('resize', function () {
      if (isHoloSelectOpen()) positionPopover();
    });
    window.addEventListener('scroll', function () {
      if (isHoloSelectOpen()) positionPopover();
    }, true);

    // Keyboard navigation when open
    document.addEventListener('keydown', function (e) {
      if (!popoverEl || !popoverEl.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closePopover();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        targetIndex = 0;
        startAnimation();
      } else if (e.key === 'End') {
        e.preventDefault();
        targetIndex = Math.max(0, optionsData.length - 1);
        startAnimation();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        commitSelection();
      }
    });
  }

  function toggleForSelect(sel, triggerBtn, hostEl) {
    if (isHoloSelectOpen() && activeSelect === sel) {
      commitSelection();
      return;
    }
    openForSelect(sel, triggerBtn, hostEl);
  }

  function openForSelect(sel, triggerBtn, hostEl) {
    ensurePopover();

    // If another select was open, commit it first
    if (activeSelect && activeSelect !== sel) {
      commitSelection();
    }

    activeSelect = sel;
    activeTrigger = triggerBtn;
    activeHost = hostEl || null;
    optionsData = Array.prototype.map.call(sel.options, function (opt) {
      return { value: opt.value, text: opt.textContent || opt.label || opt.value };
    });

    var startIdx = sel.selectedIndex >= 0 ? sel.selectedIndex : 0;
    targetIndex = startIdx;
    visualIndex = clamp(startIdx + (startIdx > 0 ? -0.4 : 0.4), -0.4, Math.max(0, optionsData.length - 1) + 0.4);
    lastSnappedIndex = -1;

    trackEl.innerHTML = '';
    itemEls = optionsData.map(function (opt, idx) {
      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'holo-wheel-item';
      item.setAttribute('data-idx', String(idx));

      var span = document.createElement('span');
      span.className = 'holo-item-label';
      span.textContent = opt.text;
      span.setAttribute('data-text', opt.text);
      item.appendChild(span);

      item.addEventListener('click', function (e) {
        e.stopPropagation();
        if (dragMoved) {
          dragMoved = false;
          return;
        }
        if (idx === targetIndex) {
          commitSelection();
        } else {
          targetIndex = idx;
          startAnimation();
        }
      });

      trackEl.appendChild(item);
      return item;
    });

    triggerBtn.classList.add('is-open');
    triggerBtn.setAttribute('aria-expanded', 'true');
    positionPopover();
    popoverEl.classList.add('open');
    popoverEl.setAttribute('aria-hidden', 'false');
    layoutWheel();
    startAnimation();
    triggerGlitchBurst();
  }

  function enhanceHoloSelects(root) {
    var scope = root || document;
    var selects = scope.querySelectorAll('select');
    Array.prototype.forEach.call(selects, function (sel) {
      if (sel.getAttribute('data-holo-enhanced') === '1') return;
      sel.setAttribute('data-holo-enhanced', '1');

      var wrap = document.createElement('div');
      wrap.className = 'holo-select-wrap';

      var parent = sel.parentNode;
      if (!parent) return;
      parent.insertBefore(wrap, sel);
      wrap.appendChild(sel);

      sel.classList.add('holo-native-select');
      sel.tabIndex = -1;
      sel.setAttribute('aria-hidden', 'true');

      var selectedOpt = sel.options[sel.selectedIndex];
      var currentText = selectedOpt ? selectedOpt.textContent : '';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'holo-select-trigger';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      if (sel.id) {
        btn.id = sel.id + '-holo-btn';
        var linkedLabel = document.querySelector('label[for="' + sel.id + '"]');
        if (linkedLabel) linkedLabel.setAttribute('for', btn.id);
      }
      btn.innerHTML =
        '<span class="holo-select-trigger-text"></span>' +
        '<span class="holo-select-trigger-caret"><span>&#9672;</span><span class="caret-glyph">&#9662;</span></span>';
      btn.querySelector('.holo-select-trigger-text').textContent = currentText;

      var host = wrap.parentElement;
      var clickableHost = (host && host.querySelectorAll('select').length === 1 && !host.getAttribute('data-holo-host')) ? host : null;

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleForSelect(sel, btn, clickableHost);
      });

      wrap.appendChild(btn);

      // Make the entire field container (label + bar, or single-select card) act as the button
      if (clickableHost) {
        clickableHost.setAttribute('data-holo-host', '1');
        clickableHost.classList.add('holo-field-clickable');
        clickableHost.addEventListener('click', function (e) {
          // Ignore clicks on other controls inside the same card (e.g. 1d10 roll button, X remove button, inputs)
          var interactive = e.target.closest('button, input, textarea, a');
          if (interactive && interactive !== btn) return;
          e.preventDefault();
          e.stopPropagation();
          toggleForSelect(sel, btn, clickableHost);
        });
      }
    });
  }

  function isHoloSelectOpen() {
    return !!(popoverEl && popoverEl.classList.contains('open'));
  }

  window.CPR.UI.enhanceHoloSelects = enhanceHoloSelects;
  window.CPR.UI.isHoloSelectOpen = isHoloSelectOpen;
})();
