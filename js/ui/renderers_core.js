(function () {
  window.CPR = window.CPR || {};
  window.CPR.UI = window.CPR.UI || {};

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stepHead(stepMeta, idx, total, title, teachHtml, extraRight) {
    var num = String(idx + 1).padStart(2, '0');
    return '<div class="step-eyebrow">PASSO ' + num + ' / ' + String(total).padStart(2, '0') + ' // ' + esc(stepMeta.pathTag) + ' • ' + esc(stepMeta.bookPage) + '</div>' +
      '<div class="stage-header">' +
        '<div>' +
          '<h2 class="glitch-title" data-text="' + esc(title) + '">' + esc(title) + '</h2>' +
          '<p class="step-teach">' + teachHtml + '</p>' +
        '</div>' +
        (extraRight || '') +
      '</div>';
  }

  function lineField(id, label, field, value) {
    return '<div class="line-field">' +
      '<label for="' + id + '">' + label + ':</label>' +
      '<input type="text" id="' + id + '" value="' + esc(value) + '" data-field="' + field + '" autocomplete="off">' +
    '</div>';
  }

  function renderStepWelcome(char, stepMeta, idx, total) {
    var portraitHtml = char.portraitDataUrl
      ? '<img src="' + esc(char.portraitDataUrl) + '" alt="Retrato">'
      : '<svg viewBox="0 0 120 144" width="84" height="100" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="60" cy="48" r="24" stroke="var(--red-core)" stroke-width="2" fill="#000"/>' +
          '<path d="M22 132C22 104 38 90 60 90C82 90 98 104 98 132" stroke="var(--red-core)" stroke-width="2" fill="#000" opacity="0.65"/>' +
          '<rect x="40" y="42" width="40" height="7" fill="var(--red-core)"/>' +
        '</svg>';

    return stepHead(
      stepMeta, idx, total,
      'Quem é você nas ruas?',
      'Em Night City, ninguém usa o nome de batismo. Escolha seu <strong>Codinome</strong> (seu nome nas ruas) e, se quiser, um apelido e foto. Isso identifica sua ficha na mesa.'
    ) +
    '<div class="welcome-id" style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;">' +
        '<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">' +
          '<div class="portrait-box">' + portraitHtml + '</div>' +
          '<label class="btn btn-sm" style="cursor:pointer;">Foto<input type="file" accept="image/*" id="inp-portrait-file" style="display:none;"></label>' +
          (char.portraitDataUrl ? '<button class="btn btn-sm" data-action="clear-portrait">Remover</button>' : '') +
        '</div>' +
        '<div style="flex:1;min-width:240px;display:grid;gap:22px;">' +
          lineField('inp-handle', 'Nome', 'handle', char.handle) +
          lineField('inp-aliases', 'Apelidos', 'aliases', char.aliases) +
          lineField('inp-notes', 'Conceito', 'sheetRuntime.notes', char.sheetRuntime.notes) +
        '</div>' +
    '</div>';
  }

  // lista com setas dos lados (as setas só aparecem no celular, ver mobile.css)
  function pickCarousel(listHtml, what) {
    var arrow = function (delta) {
      return '<button type="button" class="stat-wheel-arrow pick-arrow" data-action="cycle-pick" data-delta="' + delta + '" aria-label="' + (delta < 0 ? 'Anterior: ' : 'Próximo: ') + what + '">' + (delta < 0 ? '&lsaquo;' : '&rsaquo;') + '</button>';
    };
    return '<div class="pick-carousel">' + arrow(-1) + listHtml + arrow(1) + '</div>';
  }

  var METHOD_OPTIONS = [
    { id: 'streetrat', tag: 'STREETRAT', title: 'Streetrat (Modelos Prontos)', sub: 'Mais rápido', desc: 'Seus Atributos, Perícias e Equipamentos vêm de modelos prontos da sua Classe. Ideal para jogar rápido.' },
    { id: 'edgerunner', tag: 'EDGERUNNER', title: 'Edgerunner (Rápido e Direto)', sub: 'Equilibrado', desc: 'Você rola 1d10 para cada Atributo na tabela da Classe e distribui 86 pontos nas 20 Perícias dela.' },
    { id: 'complete', tag: 'COMPLETO', title: 'Pacote Completo (Calculado)', sub: 'Total liberdade', desc: 'Você compra tudo do zero com 62 pontos de Atributos, 86 pontos de Perícias livres e 2.550eb (+800eb para Moda).' }
  ];

  function renderMethodLegend(char) {
    var active = METHOD_OPTIONS.find(function (m) { return m.id === char.method; }) || METHOD_OPTIONS[0];
    return '<div class="card cut-panel-red method-legend-panel">' +
      '<div class="method-legend-head">' +
        '<h3 class="method-legend-title" data-text="' + esc(active.title) + '">' + esc(active.title) + '</h3>' +
        '<div class="method-legend-badges">' +
          '<span class="badge badge-red">' + active.tag + '</span>' +
          '<span class="badge">' + esc(active.sub) + '</span>' +
        '</div>' +
      '</div>' +
      '<p class="method-legend-desc">' + esc(active.desc) + '</p>' +
    '</div>';
  }

  function renderMethodTierSelect(char) {
    if (char.method !== 'complete') return '';
    var D = window.CPR.DATA;
    return '<div class="card method-tier-panel"><label class="field-label" for="inp-power-tier">Nível de Campanha (Pontos de Atributo — Pág. 78)</label>' +
      '<select id="inp-power-tier" data-action="set-power-tier">' +
      D.POWER_TIERS.map(function (t) { return '<option value="' + t.id + '"' + (char.powerTier === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') +
      '</select></div>';
  }

  function renderStepMethod(char, stepMeta, idx, total) {
    var cards = METHOD_OPTIONS.map(function (m) {
      var isSel = char.method === m.id;
      var sel = isSel ? ' selected' : '';
      return '<div class="card selectable-card method-card' + sel + '" role="button" tabindex="0" aria-pressed="' + (isSel ? 'true' : 'false') + '" data-action="set-method" data-method="' + m.id + '">' +
        '<h3 class="method-card-title" data-text="' + esc(m.title) + '">' + esc(m.title) + '</h3>' +
      '</div>';
    }).join('');

    return stepHead(
      stepMeta, idx, total,
      'Escolha seu Método',
      'O Cyberpunk RED possui <strong>3 caminhos oficiais</strong> para montar sua ficha. Essa escolha define como você vai gerar seus atributos, perícias e equipamentos nos próximos passos.'
    ) + pickCarousel('<div class="method-cards-row">' + cards + '</div>', 'método') +
    '<div id="method-legend-slot">' + renderMethodLegend(char) + '</div>' +
    '<div id="method-tier-slot">' + renderMethodTierSelect(char) + '</div>';
  }

  function renderRoleDetail(char) {
    var D = window.CPR.DATA;
    var activeRole = D.ROLES.find(function (r) { return r.id === char.role; }) || D.ROLES[0];
    var quoteHtml = activeRole.quote
      ? '<blockquote class="role-detail-quote">' + esc(activeRole.quote) + '</blockquote>'
      : '';
    var bullets = (activeRole.whatTheyDo || []).map(function (item) {
      return '<li>' + esc(item) + '</li>';
    }).join('');
    var whatHtml = bullets
      ? '<div class="role-detail-section">' +
          '<div class="role-detail-section-label">O que essa Classe faz</div>' +
          '<ul class="role-detail-list">' + bullets + '</ul>' +
        '</div>'
      : '';

    var panelInner =
      '<div class="role-detail-top">' +
        '<div class="role-detail-head">' +
          '<h3 class="role-detail-name" data-text="' + esc(activeRole.name) + '">' + esc(activeRole.name) + '</h3>' +
          '<span class="badge badge-red">' + esc(activeRole.roleAbilityName) + ' • Rank 4</span>' +
        '</div>' +
        '<div class="role-detail-tagline">' + esc(activeRole.tagline) + '</div>' +
        quoteHtml +
        '<p class="role-detail-summary">' + esc(activeRole.description || activeRole.summary) + '</p>' +
        whatHtml +
      '</div>' +
      '<div class="card-inset role-detail-ability">' +
        '<div class="role-detail-ability-head">' +
          '<h4 class="role-detail-ability-title">Habilidade de Classe // ' + esc(activeRole.roleAbilityName) + ' (Rank 4)</h4>' +
          '<span class="badge badge-red">Rank 4</span>' +
        '</div>' +
        '<p class="role-detail-ability-desc">' + esc(activeRole.roleAbilitySummary) + '</p>' +
      '</div>';

    return '<div class="card cut-panel-red role-detail-panel">' + panelInner + '</div>';
  }

  /* ------------------------------------------------------------------
     Cyberpunk glitch reveal for the role detail card.
     Top half tears in from the right, bottom half from the left, both
     shredded into random horizontal slices with RGB split, noise blocks,
     blackout frames and a scrambled-title decode on lock.
     ------------------------------------------------------------------ */
  var GLITCH_CHARS = '!<>-_\\/[]{}=+*^?#01ABCDEFX$%&@';

  function rnd(min, max) { return min + Math.random() * (max - min); }

  function scrambleText(el, finalText, duration) {
    if (!el || el.children.length > 0) return;
    var start = performance.now();
    var len = finalText.length;
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var revealed = Math.floor(p * len);
      var out = '';
      for (var i = 0; i < len; i++) {
        var ch = finalText[i];
        if (i < revealed || ch === ' ') out += ch;
        else out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    }
    requestAnimationFrame(tick);
  }

  function stopGlitchPanel(slot) {
    if (!slot) return;
    if (slot._rgTimer) clearTimeout(slot._rgTimer);
    if (slot._rgDelayTimer) clearTimeout(slot._rgDelayTimer);
    var stale = slot.querySelector(':scope > .rg-overlay');
    if (stale) stale.remove();
    slot.classList.remove('is-glitching', 'rg-host-glitching', 'rg-lite-glitching', 'rg-lock');
    if (slot._rgLite) {
      slot.style.transform = '';
      slot.style.opacity = '';
      slot.style.filter = '';
      slot._rgLite = false;
    }
  }

  function runGlitchOverlay(host, panel, titleSelector, selfHosted) {
    if (!host || !panel) return;
    stopGlitchPanel(host);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var width = panel.offsetWidth || 600;
    var height = panel.offsetHeight || 220;
    var isHeavy = panel.querySelectorAll('*').length > 90;

    var overlay = document.createElement('div');
    overlay.className = 'rg-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    var slices = [];
    var ghostR = null;
    var ghostC = null;

    if (!isHeavy) {
      var panelCloneTemplate = panel.cloneNode(true);
      function buildBands(from, to, dir) {
        var y = from;
        while (y < to - 0.01) {
          var h = Math.random() < 0.25 ? rnd(3, 5.5) : rnd(6, 12);
          if (y + h > to) h = to - y;
          var el = document.createElement('div');
          el.className = 'rg-slice';
          el.style.clipPath = 'inset(' + y.toFixed(2) + '% 0 ' + (100 - y - h).toFixed(2) + '% 0)';
          el.appendChild(panelCloneTemplate.cloneNode(true));
          overlay.appendChild(el);
          slices.push({ el: el, dir: dir, lag: rnd(0, 0.35), amp: rnd(0.4, 1.3) });
          y += h;
        }
      }
      buildBands(0, 50, 1);    // top: from the right
      buildBands(50, 100, -1); // bottom: from the left

      ghostR = document.createElement('div');
      ghostR.className = 'rg-ghost is-red';
      ghostR.appendChild(panelCloneTemplate.cloneNode(true));
      ghostC = document.createElement('div');
      ghostC.className = 'rg-ghost is-cyan';
      ghostC.appendChild(panelCloneTemplate.cloneNode(true));
      overlay.appendChild(ghostR);
      overlay.appendChild(ghostC);
    }

    var blocks = [];
    var blockCount = isHeavy ? 5 : 7;
    for (var b = 0; b < blockCount; b++) {
      var blk = document.createElement('div');
      blk.className = 'rg-block';
      overlay.appendChild(blk);
      blocks.push(blk);
    }

    var seam = document.createElement('div');
    seam.className = 'rg-seam';
    overlay.appendChild(seam);
    var noise = document.createElement('div');
    noise.className = 'rg-noise';
    overlay.appendChild(noise);

    if (isHeavy) {
      host._rgLite = true;
      host.classList.add('rg-lite-glitching');
    } else if (selfHosted) {
      host.classList.add('rg-host-glitching');
    } else {
      host.classList.add('is-glitching');
    }
    host.appendChild(overlay);

    var totalFrames = 8;
    var frame = 0;
    var travel = Math.min(120, width * 0.18);

    function randomBand() {
      var t = rnd(0, 92);
      return 'inset(' + t.toFixed(1) + '% 0 ' + Math.max(0, 100 - t - rnd(2, 16)).toFixed(1) + '% 0)';
    }

    function step() {
      frame++;
      var p = frame / totalFrames;
      var chaos = Math.max(0, 1 - p * 1.05);

      var blackout = frame > 2 && frame < totalFrames - 2 && Math.random() < 0.16;
      overlay.style.opacity = blackout ? String(rnd(0, 0.25)) : '1';
      overlay.classList.toggle('is-flash', !blackout && Math.random() < 0.12);

      if (isHeavy) {
        var hx = (Math.random() < 0.6 ? rnd(-10, 10) : 0) * chaos;
        var hskew = (Math.random() < 0.35 ? rnd(-2.5, 2.5) : 0) * chaos;
        host.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,0,0) skewX(' + hskew.toFixed(1) + 'deg)';
        host.style.opacity = Math.random() < 0.15 * chaos ? '0.45' : '1';
        host.style.filter = chaos > 0.25
          ? 'drop-shadow(' + (3 * chaos).toFixed(1) + 'px 0 0 rgba(255,0,43,0.75)) drop-shadow(' + (-3 * chaos).toFixed(1) + 'px 0 0 rgba(0,240,255,0.6))'
          : '';
      } else {
        slices.forEach(function (s) {
          var local = Math.min(1, Math.max(0, (p - s.lag) / (1 - s.lag)));
          var eased = 1 - Math.pow(1 - local, 3);
          var base = s.dir * travel * (1 - eased);
          var jitter = Math.random() < 0.55 ? rnd(-1, 1) * 22 * chaos * s.amp : 0;
          var skew = Math.random() < 0.3 ? rnd(-6, 6) * chaos : 0;
          var x = base + jitter;
          s.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(1) + 'deg)';
          s.el.style.opacity = local <= 0 ? '0' : (Math.random() < 0.1 * chaos ? '0' : '1');
          s.el.classList.toggle('is-hot', Math.random() < 0.14 * chaos);
          s.el.classList.toggle('is-inv', Math.random() < 0.06 * chaos);
        });

        var rgbOff = 2 + 8 * chaos;
        ghostR.style.transform = 'translate3d(' + (rgbOff + rnd(-3, 3) * chaos).toFixed(1) + 'px,' + rnd(-1, 1).toFixed(1) + 'px,0)';
        ghostC.style.transform = 'translate3d(' + (-rgbOff + rnd(-3, 3) * chaos).toFixed(1) + 'px,' + rnd(-1, 1).toFixed(1) + 'px,0)';
        ghostR.style.clipPath = randomBand();
        ghostC.style.clipPath = randomBand();
        ghostR.style.opacity = String(0.9 * chaos + 0.15);
        ghostC.style.opacity = String(0.9 * chaos + 0.15);
      }

      blocks.forEach(function (blk) {
        if (Math.random() < 0.55 * chaos + 0.05) {
          var bx = rnd(0, width * 0.8).toFixed(1);
          var by = rnd(0, height * 0.96).toFixed(1);
          var sx = rnd(0.04, 0.20).toFixed(3);
          var sy = rnd(0.15, 0.85).toFixed(2);
          blk.style.opacity = '1';
          blk.style.transform = 'translate3d(' + bx + 'px,' + by + 'px,0) scale(' + sx + ',' + sy + ')';
          blk.className = 'rg-block ' + (['is-red', 'is-cyan', 'is-white', 'is-dark'][Math.floor(Math.random() * 4)]);
        } else {
          blk.style.opacity = '0';
        }
      });

      seam.style.opacity = String(chaos > 0.1 ? rnd(0.5, 1) : 0);
      seam.style.transform = 'translate3d(' + rnd(-6, 6).toFixed(1) + 'px,0,0) scaleY(' + rnd(1, 2).toFixed(1) + ')';
      noise.style.transform = 'translate3d(0,' + Math.floor(rnd(-16, 16)) + 'px,0)';

      if (frame < totalFrames) {
        host._rgTimer = setTimeout(step, Math.random() < 0.25 ? 36 : 22);
      } else {
        finish();
      }
    }

    function finish() {
      overlay.remove();
      host.classList.remove('is-glitching', 'rg-host-glitching', 'rg-lite-glitching');
      if (host._rgLite) {
        host.style.transform = '';
        host.style.opacity = '';
        host.style.filter = '';
        host._rgLite = false;
      }
      void host.offsetWidth;
      host.classList.add('rg-lock');
      var title = titleSelector ? panel.querySelector(titleSelector) : null;
      if (title) scrambleText(title, title.getAttribute('data-text') || title.textContent, 160);
      host._rgTimer = setTimeout(function () { host.classList.remove('rg-lock'); }, 240);
    }

    step();
  }

  function glitchRevealPanel(slot, panelSelector, titleSelector) {
    if (!slot) return;
    stopGlitchPanel(slot);
    var panel = slot.querySelector(panelSelector);
    if (!panel) return;
    runGlitchOverlay(slot, panel, titleSelector, false);
  }

  // card de método/classe que entra pelas setas
  function glitchRevealPick(card) {
    runGlitchOverlay(card, card, '.method-card-title, .role-list-name', true);
  }

  function glitchRevealRole(slot) {
    glitchRevealPanel(slot, ':scope > .role-detail-panel', '.role-detail-name');
  }

  function glitchRevealMethod(slot) {
    glitchRevealPanel(slot, ':scope > .method-legend-panel', '.method-legend-title');
  }

  function glitchRevealTier(slot) {
    glitchRevealPanel(slot, ':scope > .method-tier-panel', '.holo-select-value');
  }

  function glitchRevealCyberdeck(slot) {
    glitchRevealPanel(slot, ':scope > .cyberdeck-holo-field', '.cyberdeck-holo-tag');
  }

  function glitchRevealStatLegend(slot) {
    glitchRevealPanel(slot, ':scope > .stat-wheel-legend', '.stat-wheel-legend-title');
  }

  function glitchRevealStatCard(card) {
    if (!card) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.classList.remove('is-wheel-glitching');
    void card.offsetWidth;
    card.classList.add('is-wheel-glitching');
    clearTimeout(card._wheelGlitchTimer);
    card._wheelGlitchTimer = setTimeout(function () {
      card.classList.remove('is-wheel-glitching');
    }, 240);
    var abbr = card.querySelector('.stat-wheel-abbr');
    if (abbr) scrambleText(abbr, abbr.getAttribute('data-text') || abbr.textContent, 150);
  }

  function glitchRevealStage(stage) {
    if (!stage) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var headTitle = stage.querySelector('.stage-header h2.glitch-title');
    if (headTitle) {
      scrambleText(headTitle, headTitle.getAttribute('data-text') || headTitle.textContent, 180);
    }

    var roleSlot = stage.querySelector('#role-detail-slot');
    if (roleSlot) glitchRevealRole(roleSlot);

    var legendSlot = stage.querySelector('#method-legend-slot');
    if (legendSlot) glitchRevealMethod(legendSlot);

    var tierSlot = stage.querySelector('#method-tier-slot');
    if (tierSlot) glitchRevealTier(tierSlot);

    var statLegendSlot = stage.querySelector('#stat-wheel-legend-slot');
    if (statLegendSlot) glitchRevealStatLegend(statLegendSlot);

    var targets = [];
    stage.querySelectorAll('.method-card, .role-list, .sheet-page, .stat-wheel-shell').forEach(function (el) {
      targets.push({ el: el, title: 'h3, .sheet-page-banner, .stat-wheel-abbr' });
    });

    stage.querySelectorAll('.welcome-id').forEach(function (el) {
      targets.push({ el: el, title: '.line-field label' });
    });

    stage.querySelectorAll('.card').forEach(function (card) {
      if (card.classList.contains('method-card')) return;
      if (card.closest('#role-detail-slot, #method-legend-slot, #method-tier-slot, #stat-wheel-legend-slot, .role-list, .sheet-page, .stat-wheel-shell')) return;
      targets.push({ el: card, title: 'h3, h4, .field-label' });
    });

    stage.querySelectorAll('.grid-5 > .card-inset').forEach(function (pill) {
      if (pill.closest('.card, .sheet-page')) return;
      targets.push({ el: pill, title: '.mono' });
    });

    targets.forEach(function (item, idx) {
      var delay = Math.min(idx * 30, 120);
      if (delay === 0) {
        runGlitchOverlay(item.el, item.el, item.title, true);
      } else {
        item.el._rgDelayTimer = setTimeout(function () {
          if (document.body.contains(item.el)) {
            runGlitchOverlay(item.el, item.el, item.title, true);
          }
        }, delay);
      }
    });
  }

  function renderStepRole(char, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var listItems = D.ROLES.map(function (r) {
      var isSel = r.id === char.role;
      var sel = isSel ? ' selected' : '';
      return '<div class="card selectable-card role-list-item' + sel + '" role="button" tabindex="0" aria-pressed="' + (isSel ? 'true' : 'false') + '" data-action="set-role" data-role="' + r.id + '">' +
        '<span class="role-list-name" data-text="' + esc(r.name) + '">' + esc(r.name) + '</span>' +
      '</div>';
    }).join('');

    return stepHead(
      stepMeta, idx, total,
      'Escolha sua Classe',
      'Sua <strong>Classe</strong> é o que define sua reputação e seu papel em Night City. Todo personagem inicial começa no <strong>Rank 4</strong> da sua Habilidade de Classe exclusiva.'
    ) +
    '<div class="role-split-layout">' +
      pickCarousel('<div class="role-list">' + listItems + '</div>', 'classe') +
      '<div id="role-detail-slot" class="role-detail-slot">' + renderRoleDetail(char) + '</div>' +
    '</div>';
  }

  function renderStepRoleAbility(char, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var role = char.role;
    var cfg = char.roleConfig || {};
    var body = '';
    var teach = 'Configure os pontos iniciais da sua Habilidade de Classe no Rank 4.';

    if (role === 'Solo') {
      teach = 'Como <strong>Solo (Consciência de Combate Rank 4)</strong>, você tem <strong>4 pontos</strong> para distribuir entre bônus táticos antes ou durante o combate.';
      var sa = cfg.soloAwareness || {};
      var used = (sa.damageDeflection * 2) + (sa.fumbleRecovery ? 4 : 0) + (sa.initiativeReaction || 0) + (sa.precisionAttack ? 3 : 0) + (sa.spotWeakness || 0) + (sa.threatDetection || 0);
      body = '<div class="card cut-panel-red">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<h3>Consciência de Combate (Rank 4)</h3>' +
          '<span class="badge ' + (used > 4 ? 'badge-red' : 'badge-ok') + '">Usados: ' + used + ' / 4 pts</span>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><span>Deflexão de Dano (2 pts = -1 dano/rodada)</span><div class="stepper"><button data-action="solo-aw" data-key="damageDeflection" data-delta="-1">-</button><span class="step-val">' + (sa.damageDeflection || 0) + '</span><button data-action="solo-aw" data-key="damageDeflection" data-delta="1">+</button></div></div></div>' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><span>Reação de Iniciativa (1 pt = +1 Iniciativa)</span><div class="stepper"><button data-action="solo-aw" data-key="initiativeReaction" data-delta="-1">-</button><span class="step-val">' + (sa.initiativeReaction || 0) + '</span><button data-action="solo-aw" data-key="initiativeReaction" data-delta="1">+</button></div></div></div>' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><span>Identificar Fraqueza (1 pt = +1 dano 1º ataque)</span><div class="stepper"><button data-action="solo-aw" data-key="spotWeakness" data-delta="-1">-</button><span class="step-val">' + (sa.spotWeakness || 0) + '</span><button data-action="solo-aw" data-key="spotWeakness" data-delta="1">+</button></div></div></div>' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><span>Detecção de Ameaças (1 pt = +1 Percepção)</span><div class="stepper"><button data-action="solo-aw" data-key="threatDetection" data-delta="-1">-</button><span class="step-val">' + (sa.threatDetection || 0) + '</span><button data-action="solo-aw" data-key="threatDetection" data-delta="1">+</button></div></div></div>' +
          '<div class="card-inset"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" data-action="solo-aw-bool" data-key="precisionAttack"' + (sa.precisionAttack ? ' checked' : '') + '> <span>Ataque Preciso (3 pts = +1 em Ataques)</span></label></div>' +
          '<div class="card-inset"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" data-action="solo-aw-bool" data-key="fumbleRecovery"' + (sa.fumbleRecovery ? ' checked' : '') + '> <span>Recuperação de Falha (4 pts = ignora falha crítica 1)</span></label></div>' +
        '</div></div>';
    } else if (role === 'Tech') {
      teach = 'Como <strong>Tech (Criador Rank 4)</strong>, você possui <strong>8 pontos de especialidade</strong> (máximo 4 em cada) para consertar, melhorar, fabricar ou inventar tecnologia.';
      var tm = cfg.techMaker || { field: 2, upgrade: 2, fabrication: 2, invention: 2 };
      var sum = (tm.field || 0) + (tm.upgrade || 0) + (tm.fabrication || 0) + (tm.invention || 0);
      var specs = [
        { k: 'field', n: 'Especialidade de Campo', d: 'Soma em perícias de Técnica e permite reparo improvisado em 1 Ação.' },
        { k: 'upgrade', n: 'Especialidade em Melhoria', d: 'Melhora armas (+Qualidade), armaduras (+1 SP), cibernéticos (-1d6 HL) ou slots.' },
        { k: 'fabrication', n: 'Especialidade em Fabricação', d: 'Fabrica itens existentes usando materiais de uma categoria abaixo.' },
        { k: 'invention', n: 'Especialidade em Invenção', d: 'Cria protótipos e melhorias inéditas (mín. categoria Dispendioso).' }
      ];
      body = '<div class="card cut-panel-red">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3>Criador (Rank 4 — 8 Pontos)</h3><span class="badge ' + (sum === 8 ? 'badge-ok' : 'badge-amber') + '">Total: ' + sum + ' / 8</span></div>' +
        '<div class="grid-2">' + specs.map(function (sp) {
          return '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><strong>' + sp.n + '</strong><div class="stepper"><button data-action="tech-maker" data-key="' + sp.k + '" data-delta="-1">-</button><span class="step-val">' + (tm[sp.k] || 0) + '</span><button data-action="tech-maker" data-key="' + sp.k + '" data-delta="1">+</button></div></div><div style="font-size:12px;color:var(--ink-secondary);">' + sp.d + '</div></div>';
        }).join('') + '</div></div>';
    } else if (role === 'Medtech') {
      teach = 'Como <strong>Medtech (Medicina Rank 4)</strong>, você distribui <strong>4 pontos</strong> entre Cirurgia (+2 Cirurgia/pt), Fármacos e Criogenia.';
      var mm = cfg.medtechMedicine || { surgery: 2, pharma: 1, cryo: 1, pharmaDrugs: ['Speedheal'] };
      var mSum = (mm.surgery || 0) + (mm.pharma || 0) + (mm.cryo || 0);
      var drugs = ['Antibiótico', 'Rapidetox', 'Speedheal', 'Stim', 'Surge'];
      body = '<div class="card cut-panel-red">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3>Medicina (Rank 4 — 4 Pontos)</h3><span class="badge ' + (mSum === 4 ? 'badge-ok' : 'badge-amber') + '">Total: ' + mSum + ' / 4</span></div>' +
        '<div class="grid-3">' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Cirurgia</strong><div class="stepper"><button data-action="med-spec" data-key="surgery" data-delta="-1">-</button><span class="step-val">' + (mm.surgery || 0) + '</span><button data-action="med-spec" data-key="surgery" data-delta="1">+</button></div></div><div style="font-size:12px;color:var(--ink-secondary);margin-top:4px;">+2 em Cirurgia por ponto (Nível ' + ((mm.surgery || 0) * 2) + ').</div></div>' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Fármacos</strong><div class="stepper"><button data-action="med-spec" data-key="pharma" data-delta="-1">-</button><span class="step-val">' + (mm.pharma || 0) + '</span><button data-action="med-spec" data-key="pharma" data-delta="1">+</button></div></div><div style="font-size:12px;color:var(--ink-secondary);margin-top:4px;">+1 em Tecnologia Médica e libera 1 fármaco/pt.</div></div>' +
          '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Sistemas Criogênicos</strong><div class="stepper"><button data-action="med-spec" data-key="cryo" data-delta="-1">-</button><span class="step-val">' + (mm.cryo || 0) + '</span><button data-action="med-spec" data-key="cryo" data-delta="1">+</button></div></div><div style="font-size:12px;color:var(--ink-secondary);margin-top:4px;">+1 em Tecnologia Médica e Cryopump/Cryotanks.</div></div>' +
        '</div>' +
        (mm.pharma > 0 ? '<div class="card-inset" style="margin-top:12px;"><label class="field-label">Fármacos Conhecidos (até ' + mm.pharma + '):</label><div style="display:flex;flex-wrap:wrap;gap:10px;">' + drugs.map(function (dr) {
          var chk = (mm.pharmaDrugs || []).indexOf(dr) !== -1;
          return '<label style="display:flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" data-action="med-drug" value="' + dr + '"' + (chk ? ' checked' : '') + '> ' + dr + '</label>';
        }).join('') + '</div></div>' : '') +
      '</div>';
    } else if (role === 'Exec') {
      teach = 'Como <strong>Exec (Trabalho em Equipe Rank 4)</strong>, você ganha <strong>1 Membro de Equipe Corporativo</strong>. Escolha a função dele e role os atributos.';
      var et = cfg.execTeam || { type: 'bodyguard', statRoll: 1, loyalty: 4, name: 'Vance' };
      var tmDef = D.EXEC_TEAM_MEMBERS[et.type] || D.EXEC_TEAM_MEMBERS.bodyguard;
      var row = tmDef.statRows[Math.max(0, Math.min(5, (et.statRoll || 1) - 1))];
      body = '<div class="card cut-panel-red">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3>Membro de Equipe Corporativo</h3><button class="btn btn-sm btn-amber" data-action="roll-exec-team">Rolar Atributos &amp; Lealdade</button></div>' +
        '<div class="grid-3" style="margin-bottom:12px;">' +
          '<div><label class="field-label">Função</label><select data-action="exec-team-type">' + Object.keys(D.EXEC_TEAM_MEMBERS).map(function (k) { return '<option value="' + k + '"' + (et.type === k ? ' selected' : '') + '>' + esc(D.EXEC_TEAM_MEMBERS[k].name) + '</option>'; }).join('') + '</select></div>' +
          '<div><label class="field-label">Nome</label><input type="text" data-field="roleConfig.execTeam.name" value="' + esc(et.name || '') + '"></div>' +
          '<div><label class="field-label">Lealdade (1d6+1)</label><input type="number" min="1" max="10" data-field="roleConfig.execTeam.loyalty" value="' + (et.loyalty || 4) + '"></div>' +
        '</div>' +
        '<div class="card-inset" style="font-size:13px;"><div><strong>Disfarce:</strong> ' + esc(tmDef.coverJobs) + '</div><div class="mono" style="margin-top:6px;color:var(--red-core);">INT ' + row.INT + ' | REF ' + row.REF + ' | DEX ' + row.DEX + ' | TECH ' + row.TECH + ' | COOL ' + row.COOL + ' | WILL ' + row.WILL + ' | MOVE ' + row.MOVE + ' | BODY ' + row.BODY + ' | EMP ' + row.EMP + '</div><div style="margin-top:4px;color:var(--ink-secondary);"><strong>Equipamento:</strong> ' + esc(tmDef.gear.join(', ')) + '</div></div></div>';
    } else if (role === 'Nomad') {
      teach = 'Como <strong>Nomad (Moto Rank 4)</strong>, você tem <strong>4 pontos na Frota da Família</strong> para escolher veículos (Ranks 1–4) ou instalar melhorias.';
      var nm = cfg.nomadMoto || { vehicles: ['compact_groundcar'], upgrades: [] };
      var usedPts = (nm.vehicles || []).length + (nm.upgrades || []).length;
      body = '<div class="card cut-panel-red">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3>Frota da Família (4 Pontos)</h3><span class="badge ' + (usedPts <= 4 ? 'badge-ok' : 'badge-red') + '">Usados: ' + usedPts + ' / 4</span></div>' +
        '<div class="grid-2">' +
          '<div class="card-inset"><label class="field-label">Veículos (1 pt cada)</label>' + D.NOMAD_VEHICLES.map(function (v) {
            var has = (nm.vehicles || []).indexOf(v.id) !== -1;
            return '<label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;cursor:pointer;"><input type="checkbox" data-action="nomad-vehicle" value="' + v.id + '"' + (has ? ' checked' : '') + '><span><strong>' + esc(v.name) + '</strong> (SDP ' + v.sdp + ', ' + v.speed + ')</span></label>';
          }).join('') + '</div>' +
          '<div class="card-inset"><label class="field-label">Melhorias Rank 1 (1 pt cada)</label><div style="max-height:170px;overflow-y:auto;">' + D.NOMAD_UPGRADES.map(function (u) {
            var has = (nm.upgrades || []).indexOf(u.id) !== -1;
            return '<label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:6px;cursor:pointer;font-size:12px;"><input type="checkbox" data-action="nomad-upgrade" value="' + u.id + '"' + (has ? ' checked' : '') + '><span><strong>' + esc(u.name) + ':</strong> ' + esc(u.effect) + '</span></label>';
          }).join('') + '</div></div>' +
        '</div></div>';
    } else if (role === 'Fixer') {
      teach = 'Como <strong>Fixer (Operador Rank 4)</strong>, sua habilidade <em>Jogo de Cintura</em> concede fluência gratuita (<strong>Nível 4</strong>) em um idioma extra de uma cultura local.';
      var fixerLangs = [];
      var seenFixerLang = {};
      (D.LIFEPATH_GENERAL.culturalOrigins || []).forEach(function (c) {
        (c.languages || []).forEach(function (lang) {
          if (!seenFixerLang[lang]) { seenFixerLang[lang] = true; fixerLangs.push(lang); }
        });
      });
      var currentFixerLang = cfg.fixerLanguage || 'Japonês';
      if (currentFixerLang && !seenFixerLang[currentFixerLang]) {
        fixerLangs.push(currentFixerLang);
      }
      fixerLangs.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
      body = '<div class="card cut-panel-red"><div style="max-width:340px;margin:0 auto;"><label class="field-label">Idioma Adicional (Grátis Nível 4)</label><select data-field="roleConfig.fixerLanguage">' +
        fixerLangs.map(function (lang) {
          return '<option value="' + esc(lang) + '"' + (currentFixerLang === lang ? ' selected' : '') + '>' + esc(lang) + '</option>';
        }).join('') +
      '</select></div></div>';
    }

    return stepHead(stepMeta, idx, total, 'Habilidade de ' + char.role + ' (Rank 4)', teach) + body;
  }

  function renderSelectRow(key, label, list, val) {
    var opts = list.map(function (item) {
      var text = typeof item === 'string' ? item : item.title;
      return '<option value="' + esc(text) + '"' + (val === text ? ' selected' : '') + '>' + esc(text) + '</option>';
    }).join('');
    return '<div class="card-inset">' +
      '<div class="select-row-head" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
        '<label class="field-label" style="margin:0;">' + esc(label) + '</label>' +
        '<button class="btn btn-sm" data-action="roll-lp-gen" data-key="' + key + '">1d10</button>' +
      '</div>' +
      '<select data-action="set-lp-gen" data-key="' + key + '">' + opts + '</select>' +
    '</div>';
  }

  function renderStepLpCulture(char, stepMeta, idx, total) {
    var G = window.CPR.DATA.LIFEPATH_GENERAL;
    var gen = char.lifepath.general;
    var regionObj = G.culturalOrigins.find(function (c) { return c.region === gen.culturalRegion; }) || G.culturalOrigins[0];

    return stepHead(
      stepMeta, idx, total,
      'Origem Cultural & Idioma',
      'De onde sua família veio molda sua cultura. O idioma nativo escolhido aqui entra automaticamente na sua ficha com <strong>Nível 4 grátis</strong> (sem gastar pontos de perícia).',
      '<button class="btn btn-sm btn-amber" data-action="roll-lp-culture">Rolar 1d10</button>'
    ) +
    '<div class="card cut-panel-red"><div class="grid-2">' +
      '<div><label class="field-label">Região Cultural</label><select data-action="set-lp-culture">' +
        G.culturalOrigins.map(function (c) { return '<option value="' + esc(c.region) + '"' + (gen.culturalRegion === c.region ? ' selected' : '') + '>' + esc(c.region) + '</option>'; }).join('') +
      '</select></div>' +
      '<div><label class="field-label">Idioma Nativo (Grátis Nível 4)</label><select data-action="set-lp-gen" data-key="nativeLanguage">' +
        regionObj.languages.map(function (lang) { return '<option value="' + esc(lang) + '"' + (gen.nativeLanguage === lang ? ' selected' : '') + '>' + esc(lang) + '</option>'; }).join('') +
      '</select></div>' +
    '</div></div>';
  }

  function renderStepLpStyle(char, stepMeta, idx, total) {
    var G = window.CPR.DATA.LIFEPATH_GENERAL;
    var gen = char.lifepath.general;
    return stepHead(
      stepMeta, idx, total,
      'Personalidade & Estilo',
      'Em Cyberpunk, <strong>Estilo é tudo</strong>. Defina como você age e o visual que projeta quando entra em um clube ou zona de combate.',
      '<button class="btn btn-sm btn-amber" data-action="roll-lp-sub" data-sub="0">Rolar Tudo (1d10)</button>'
    ) +
    '<div class="card"><div class="grid-2">' +
      renderSelectRow('personality', 'Personalidade', G.personality, gen.personality) +
      renderSelectRow('clothingStyle', 'Estilo de Roupa', G.clothingStyle, gen.clothingStyle) +
      renderSelectRow('hairstyle', 'Corte de Cabelo', G.hairstyle, gen.hairstyle) +
      renderSelectRow('affectation', 'Marca Pessoal', G.affectation, gen.affectation) +
    '</div></div>';
  }

  function renderStepLpValues(char, stepMeta, idx, total) {
    var G = window.CPR.DATA.LIFEPATH_GENERAL;
    var gen = char.lifepath.general;
    return stepHead(
      stepMeta, idx, total,
      'Motivações & Valores',
      'O que mantém seu personagem vivo quando tudo dá errado? Escolha o que você valoriza, como enxerga os outros e o item/pessoa que mais importa.',
      '<button class="btn btn-sm btn-amber" data-action="roll-lp-values">Rolar Tudo (1d10)</button>'
    ) +
    '<div class="card"><div class="grid-2">' +
      renderSelectRow('valueMost', 'O que você mais valoriza?', G.valueMost, gen.valueMost) +
      renderSelectRow('feelingsAboutPeople', 'O que pensa das pessoas?', G.feelingsAboutPeople, gen.feelingsAboutPeople) +
      renderSelectRow('mostValuedPerson', 'Pessoa mais valiosa', G.mostValuedPerson, gen.mostValuedPerson) +
      renderSelectRow('mostValuedPossession', 'Posse mais valiosa', G.mostValuedPossession, gen.mostValuedPossession) +
    '</div></div>';
  }

  function renderStepLpFamily(char, stepMeta, idx, total) {
    var G = window.CPR.DATA.LIFEPATH_GENERAL;
    var gen = char.lifepath.general;
    var fbObj = G.familyBackground.find(function (f) { return f.title === gen.familyBackground; }) || G.familyBackground[0];
    return stepHead(
      stepMeta, idx, total,
      'Família, Passado & Objetivo',
      'Descubra onde você cresceu, qual crise atingiu sua família após a 4ª Guerra Corporativa e qual é o seu grande objetivo de vida.',
      '<button class="btn btn-sm btn-amber" data-action="roll-lp-sub" data-sub="1">Rolar Tudo (1d10)</button>'
    ) +
    '<div class="card"><div class="grid-2">' +
      renderSelectRow('familyBackground', 'Origem Familiar Original', G.familyBackground, gen.familyBackground) +
      renderSelectRow('childhoodEnvironment', 'Ambiente da Infância', G.childhoodEnvironment, gen.childhoodEnvironment) +
      renderSelectRow('familyCrisis', 'Crise Familiar', G.familyCrisis, gen.familyCrisis) +
      renderSelectRow('lifeGoals', 'Objetivo de Vida', G.lifeGoals, gen.lifeGoals) +
    '</div>' +
    '<div class="card-inset" style="margin-top:12px;font-size:13px;color:var(--ink-secondary);"><strong>' + esc(fbObj.title) + ':</strong> ' + esc(fbObj.desc) + '</div></div>';
  }

  function renderStepLpTies(char, stepMeta, idx, total) {
    var G = window.CPR.DATA.LIFEPATH_GENERAL;
    var gen = char.lifepath.general;
    var rollMsg = (char.wizard && char.wizard.lastRollMsg) ? '<span class="badge badge-red">' + esc(char.wizard.lastRollMsg) + '</span>' : '';

    var friendsHtml = (gen.friends || []).map(function (fr, i) {
      return '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;"><select data-action="set-lp-friend" data-idx="' + i + '">' +
        G.friends.map(function (o) { return '<option value="' + esc(o) + '"' + (fr === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') +
      '</select><button class="btn btn-sm" data-action="remove-lp-friend" data-idx="' + i + '">X</button></div>';
    }).join('');

    var loveHtml = (gen.loveAffairs || []).map(function (lv, i) {
      return '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;"><select data-action="set-lp-love" data-idx="' + i + '">' +
        G.tragicLoveAffairs.map(function (o) { return '<option value="' + esc(o) + '"' + (lv === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') +
      '</select><button class="btn btn-sm" data-action="remove-lp-love" data-idx="' + i + '">X</button></div>';
    }).join('');

    var enemiesHtml = (gen.enemies || []).map(function (en, i) {
      return '<div class="card-inset" style="margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><strong>Inimigo #' + (i + 1) + '</strong><button class="btn btn-sm" data-action="remove-lp-enemy" data-idx="' + i + '">Remover</button></div>' +
        '<div class="grid-2">' +
          '<div><label class="field-label">Quem?</label><select data-action="set-lp-enemy" data-idx="' + i + '" data-sub="who">' + G.enemies.who.map(function (o) { return '<option value="' + esc(o) + '"' + (en.who === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>' +
          '<div><label class="field-label">Causa</label><select data-action="set-lp-enemy" data-idx="' + i + '" data-sub="cause">' + G.enemies.cause.map(function (o) { return '<option value="' + esc(o) + '"' + (en.cause === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>' +
          '<div><label class="field-label">Recursos</label><select data-action="set-lp-enemy" data-idx="' + i + '" data-sub="throwAtYou">' + G.enemies.throwAtYou.map(function (o) { return '<option value="' + esc(o) + '"' + (en.throwAtYou === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>' +
          '<div><label class="field-label">Vingança</label><select data-action="set-lp-enemy" data-idx="' + i + '" data-sub="sweetRevenge">' + G.enemies.sweetRevenge.map(function (o) { return '<option value="' + esc(o) + '"' + (en.sweetRevenge === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>' +
        '</div></div>';
    }).join('');

    return stepHead(
      stepMeta, idx, total,
      'Amigos, Inimigos & Amores',
      'Para cada categoria abaixo, o livro manda rolar <strong>1d10 − 7 (mínimo 0)</strong> para descobrir quantos laços você já fez na rua.',
      rollMsg
    ) +
    '<div class="card"><div class="grid-2" style="margin-bottom:14px;">' +
      '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>Amigos (' + (gen.friends || []).length + ')</strong><div style="display:flex;gap:6px;"><button class="btn btn-sm btn-amber" data-action="roll-lp-friends">1d10−7</button><button class="btn btn-sm" data-action="add-lp-friend">+</button></div></div>' + (friendsHtml || '<div style="font-size:12px;color:var(--ink-muted);">Nenhum amigo.</div>') + '</div>' +
      '<div class="card-inset"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>Amores Trágicos (' + (gen.loveAffairs || []).length + ')</strong><div style="display:flex;gap:6px;"><button class="btn btn-sm btn-amber" data-action="roll-lp-love">1d10−7</button><button class="btn btn-sm" data-action="add-lp-love">+</button></div></div>' + (loveHtml || '<div style="font-size:12px;color:var(--ink-muted);">Nenhum amor trágico.</div>') + '</div>' +
    '</div>' +
    '<div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>Inimigos (' + (gen.enemies || []).length + ')</strong><div style="display:flex;gap:6px;"><button class="btn btn-sm btn-amber" data-action="roll-lp-enemies">1d10−7</button><button class="btn btn-sm" data-action="add-lp-enemy">+ Inimigo</button></div></div>' + (enemiesHtml || '<div style="font-size:12px;color:var(--ink-muted);">Nenhum inimigo.</div>') + '</div></div>';
  }

  function renderStepLpRole(char, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var roleFields = D.LIFEPATH_ROLES[char.role] || [];
    var roleState = char.lifepath.roleSpecific || {};
    var roleHtml = roleFields.map(function (f) {
      if (f.condition && roleState[f.condition.key] !== f.condition.value) return '';
      var curVal = roleState[f.key] || f.options[0];
      return '<div class="card-inset">' +
        '<div class="select-row-head" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
          '<label class="field-label" style="margin:0;">' + esc(f.label) + '</label>' +
          (f.dice ? '<button class="btn btn-sm" data-action="roll-lp-role" data-key="' + f.key + '">1d' + f.dice + '</button>' : '') +
        '</div>' +
        '<select data-action="set-lp-role" data-key="' + f.key + '">' +
          f.options.map(function (o) { return '<option value="' + esc(o) + '"' + (curVal === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') +
        '</select></div>';
    }).join('');

    return stepHead(
      stepMeta, idx, total,
      'Trajetória da Classe: ' + char.role,
      'Cada Classe tem sua própria trajetória de trabalho: clientes, território, oficina, bando ou inimigos que estão na sua cola.',
      '<button class="btn btn-sm btn-amber" data-action="roll-all-role-lifepath">Rolar Tudo</button>'
    ) + '<div class="card"><div class="grid-2">' + roleHtml + '</div></div>';
  }

  function renderStatWheelLegend(statDef) {
    if (!statDef) return '';
    return '<div class="card stat-wheel-legend">' +
      '<div class="stat-wheel-legend-head">' +
        '<h3 class="stat-wheel-legend-title" data-text="' + esc(statDef.name) + '">' + esc(statDef.name) + '</h3>' +
        '<div class="stat-wheel-legend-badges">' +
          '<span class="badge">' + esc(statDef.id) + '</span>' +
          '<span class="badge">' + esc(statDef.group) + '</span>' +
          '<span class="badge">2 a 8</span>' +
        '</div>' +
      '</div>' +
      '<p class="stat-wheel-legend-desc">' + esc(statDef.desc) + '</p>' +
    '</div>';
  }

  function statWheelOffset(i, activeIdx, total) {
    var d = (i - activeIdx) % total;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  }

  function renderStepStats(char, validation, stepMeta, idx, total, uiState) {
    var D = window.CPR.DATA;
    var E = window.CPR.ENGINE;
    var tpl = D.STAT_TEMPLATES[char.role] || D.STAT_TEMPLATES.Solo;
    var statOrder = E.STAT_ORDER;
    var teach = '';
    var methodUI = '';

    if (char.method === 'streetrat') {
      teach = 'No método <strong>Streetrat</strong>, role 1d10 (ou clique em uma linha) na tabela de <strong>' + esc(char.role) + '</strong>. Os 10 valores são copiados na ordem exata.';
      var rowsHtml = tpl.map(function (row, i) {
        var rNum = i + 1;
        var sel = char.statTemplateRow === rNum ? ' row-selected' : '';
        return '<tr class="' + sel + '" style="cursor:pointer;" data-action="pick-stat-row" data-row="' + rNum + '"><td class="mono"><strong>' + rNum + '</strong></td>' + row.map(function (v) { return '<td class="mono">' + v + '</td>'; }).join('') + '</tr>';
      }).join('');
      methodUI = '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><h3>Tabela Streetrat — ' + esc(char.role) + ' (Linha ' + (char.statTemplateRow || 1) + ')</h3><button class="btn btn-amber" data-action="roll-streetrat-stats">Rolar 1d10</button></div><div style="overflow-x:auto;"><table class="cpr-table"><thead><tr><th>Dado</th>' + statOrder.map(function (s) { return '<th>' + s + '</th>'; }).join('') + '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div></div>';
    } else if (char.method === 'edgerunner') {
      teach = 'No método <strong>Edgerunner</strong>, role <strong>1d10 para cada Atributo individualmente</strong> na tabela da sua Classe.';
      methodUI = '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><h3>Edgerunner — 1d10 por Atributo</h3><button class="btn btn-amber" data-action="roll-edgerunner-all">Rolar Todos os 10</button></div><div class="grid-5">' +
        D.STATS.map(function (st, colIdx) {
          return '<div class="card-inset" style="text-align:center;" title="' + esc(st.desc) + '"><div class="field-label">' + st.id + '</div><div class="mono" style="font-size:24px;font-weight:700;color:var(--red-core);margin:4px 0;">' + char.stats[st.id] + '</div><button class="btn btn-sm" data-action="roll-edgerunner-one" data-stat="' + st.id + '" data-col="' + colIdx + '">1d10</button><div style="font-size:10px;color:var(--ink-muted);margin-top:4px;">' + esc(st.desc.split('.')[0]) + '</div></div>';
        }).join('') + '</div></div>';
    } else {
      teach = 'No método <strong>Pacote Completo</strong>, distribua <strong>' + validation.statBudget + ' pontos</strong> entre os 10 atributos (mínimo <strong>2</strong>, máximo <strong>8</strong>). Gire a roda para ajustar cada atributo.';
      var remaining = validation.statBudget - validation.statSum;
      var len = D.STATS.length;
      var activeIdx = uiState && typeof uiState.statWheelIndex === 'number'
        ? ((uiState.statWheelIndex % len) + len) % len
        : 0;
      var activeStat = D.STATS[activeIdx];
      var budgetCls = remaining === 0 ? 'badge-ok' : (remaining < 0 ? 'badge-red' : 'badge-amber');

      var cardsHtml = D.STATS.map(function (st, i) {
        var val = char.stats[st.id];
        var off = statWheelOffset(i, activeIdx, len);
        var posCls = off === 0 ? 'is-center' : (off === -1 ? 'is-prev' : (off === 1 ? 'is-next' : (off < 0 ? 'is-far-left' : 'is-far-right')));
        var isCenter = off === 0;
        return '<div class="card stat-wheel-card ' + posCls + '" data-stat-idx="' + i + '" data-stat-id="' + st.id + '"' +
          (!isCenter ? ' data-action="stat-wheel-goto" data-idx="' + i + '"' : '') +
          ' role="option" aria-selected="' + (isCenter ? 'true' : 'false') + '">' +
          '<div class="stat-wheel-card-head">' +
            '<span class="stat-wheel-abbr" data-text="' + st.id + '">' + st.id + '</span>' +
            '<span class="badge stat-wheel-group">' + esc(st.group) + '</span>' +
          '</div>' +
          '<div class="stat-wheel-stepper">' +
            '<button type="button" class="stat-wheel-adj" data-action="adj-stat" data-stat="' + st.id + '" data-delta="-1" aria-label="Diminuir ' + st.id + '"' +
              (!isCenter ? ' tabindex="-1"' : '') + (val <= 2 ? ' disabled' : '') + '>-</button>' +
            '<span class="stat-wheel-val mono" data-stat-val="' + st.id + '" data-text="' + val + '">' + val + '</span>' +
            '<button type="button" class="stat-wheel-adj" data-action="adj-stat" data-stat="' + st.id + '" data-delta="1" aria-label="Aumentar ' + st.id + '"' +
              (!isCenter ? ' tabindex="-1"' : '') + (val >= 8 ? ' disabled' : '') + '>+</button>' +
          '</div>' +
        '</div>';
      }).join('');

      methodUI = '<div class="stat-wheel-shell">' +
        '<div class="stat-wheel-top">' +
          '<span class="badge stat-wheel-budget ' + budgetCls + '" id="stat-wheel-budget">Pontos de Atributo: <strong class="mono">' + remaining + '</strong></span>' +
        '</div>' +
        '<div class="stat-wheel-stage" id="stat-wheel-stage" role="listbox" aria-label="Seleção de Atributos em Roda">' +
          '<button type="button" class="stat-wheel-arrow stat-wheel-prev" data-action="stat-wheel-step" data-delta="-1" aria-label="Atributo anterior">&lsaquo;</button>' +
          '<div class="stat-wheel-viewport" id="stat-wheel-viewport">' + cardsHtml + '</div>' +
          '<button type="button" class="stat-wheel-arrow stat-wheel-next" data-action="stat-wheel-step" data-delta="1" aria-label="Próximo atributo">&rsaquo;</button>' +
        '</div>' +
      '</div>' +
      '<div id="stat-wheel-legend-slot">' + renderStatWheelLegend(activeStat) + '</div>';
    }

    return stepHead(stepMeta, idx, total, 'Atributos Primários', teach) + methodUI;
  }

  function renderStepDerived(char, validation, stepMeta, idx, total) {
    var d = validation.derived;
    var bodyVal = Number(char.stats.BODY || 6);
    var willVal = Number(char.stats.WILL || 6);
    var empVal = Number(char.stats.EMP || 6);

    var willCols = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    var bodyRows = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    var hpTableHtml = '<table class="cpr-table mono" style="font-size:12px;text-align:center;"><thead><tr><th>BODY \\ WILL</th>' +
      willCols.map(function (w) { return '<th style="text-align:center;' + (w === willVal ? 'color:var(--red-core);' : '') + '">' + w + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      bodyRows.map(function (b) {
        return '<tr><th style="text-align:center;' + (b === bodyVal ? 'color:var(--red-core);' : '') + '">' + b + '</th>' +
          willCols.map(function (w) {
            var hp = 10 + 5 * Math.ceil((b + w) / 2);
            var isMatch = (b === bodyVal && w === willVal);
            return '<td style="' + (isMatch ? 'background:var(--red-core);color:var(--accent-on-primary,#fff);font-weight:700;' : (b === bodyVal || w === willVal ? 'background:rgba(var(--accent-rgb),0.08);' : '')) + '">' + hp + '</td>';
          }).join('') +
        '</tr>';
      }).join('') + '</tbody></table>';

    var empCols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    var empTableHtml = '<table class="cpr-table mono" style="font-size:12px;text-align:center;"><thead><tr><th>EMP</th>' +
      empCols.map(function (e) { return '<th style="text-align:center;' + (e === empVal ? 'color:var(--red-core);' : '') + '">' + e + '</th>'; }).join('') +
      '</tr></thead><tbody><tr><th>HUM</th>' +
      empCols.map(function (e) { return '<td style="' + (e === empVal ? 'background:var(--red-core);color:var(--accent-on-primary,#fff);font-weight:700;' : '') + '">' + (e * 10) + '</td>'; }).join('') +
      '</tr></tbody></table>';

    return stepHead(
      stepMeta, idx, total,
      'Vida & Humanidade (Derivados)',
      'Seus atributos geram automaticamente seus <strong>Pontos de Vida (PV)</strong>, o limite de <strong>Gravemente Ferido</strong> (-2 em ações), o <strong>Teste de Morte</strong> (igual ao BODY) e sua <strong>Humanidade</strong> (EMP × 10).'
    ) +
    '<div class="grid-5 derived-row" style="margin-bottom:16px;">' +
      '<div class="card-inset"><div class="field-label">Pontos de Vida (PV)</div><div class="mono" style="font-size:24px;font-weight:700;color:var(--red-core);">' + d.maxHP + '</div><div class="derived-note" style="font-size:11px;color:var(--ink-muted);">BODY ' + d.effectiveBODY + ' + WILL ' + willVal + '</div></div>' +
      '<div class="card-inset"><div class="field-label">Gravemente Ferido</div><div class="mono" style="font-size:24px;font-weight:700;color:var(--amber-signal);">' + d.seriouslyWounded + '</div><div class="derived-note" style="font-size:11px;color:var(--ink-muted);">-2 em ações abaixo disto</div></div>' +
      '<div class="card-inset"><div class="field-label">Teste de Morte</div><div class="mono" style="font-size:24px;font-weight:700;">' + d.deathSave + '</div><div class="derived-note" style="font-size:11px;color:var(--ink-muted);">Role abaixo no 1d10</div></div>' +
      '<div class="card-inset"><div class="field-label">Humanidade Base</div><div class="mono" style="font-size:24px;font-weight:700;color:var(--red-core);">' + d.baseHumanity + '</div><div class="derived-note" style="font-size:11px;color:var(--ink-muted);">EMP ' + empVal + ' × 10</div></div>' +
      '<div class="card-inset"><div class="field-label">Esquiva de Balas</div><div class="mono derived-dodge" style="font-size:18px;font-weight:700;color:' + (d.canDodgeBullets ? 'var(--green-ok)' : 'var(--ink-muted)') + ';">' + (d.canDodgeBullets ? 'SIM (REF ' + d.effectiveREF + ')' : 'NÃO (REF ' + d.effectiveREF + ')') + '</div><div class="derived-note" style="font-size:11px;color:var(--ink-muted);">Exige REF 8+</div></div>' +
    '</div>' +
    '<div class="card" style="margin-bottom:14px;"><h3 style="margin-bottom:10px;">Tabela Oficial de Pontos de Vida — BODY × WILL (Pág. 79)</h3><div style="overflow-x:auto;">' + hpTableHtml + '</div></div>' +
    '<div class="card"><h3 style="margin-bottom:10px;">Tabela Oficial de Humanidade — EMP × 10 (Pág. 80)</h3><div style="overflow-x:auto;">' + empTableHtml + '</div></div>';
  }

  window.CPR.UI.esc = esc;
  window.CPR.UI.stepHead = stepHead;
  window.CPR.UI.pickCarousel = pickCarousel;
  window.CPR.UI.renderStepWelcome = renderStepWelcome;
  window.CPR.UI.renderMethodLegend = renderMethodLegend;
  window.CPR.UI.renderMethodTierSelect = renderMethodTierSelect;
  window.CPR.UI.renderStepMethod = renderStepMethod;
  window.CPR.UI.renderRoleDetail = renderRoleDetail;
  window.CPR.UI.glitchRevealRole = glitchRevealRole;
  window.CPR.UI.glitchRevealPick = glitchRevealPick;
  window.CPR.UI.glitchRevealMethod = glitchRevealMethod;
  window.CPR.UI.glitchRevealTier = glitchRevealTier;
  window.CPR.UI.glitchRevealCyberdeck = glitchRevealCyberdeck;
  window.CPR.UI.glitchRevealStatLegend = glitchRevealStatLegend;
  window.CPR.UI.glitchRevealStatCard = glitchRevealStatCard;
  window.CPR.UI.glitchRevealStage = glitchRevealStage;
  window.CPR.UI.stopGlitchPanel = stopGlitchPanel;
  window.CPR.UI.renderStatWheelLegend = renderStatWheelLegend;
  window.CPR.UI.statWheelOffset = statWheelOffset;
  window.CPR.UI.renderStepRole = renderStepRole;
  window.CPR.UI.renderStepRoleAbility = renderStepRoleAbility;
  window.CPR.UI.renderStepLpCulture = renderStepLpCulture;
  window.CPR.UI.renderStepLpStyle = renderStepLpStyle;
  window.CPR.UI.renderStepLpValues = renderStepLpValues;
  window.CPR.UI.renderStepLpFamily = renderStepLpFamily;
  window.CPR.UI.renderStepLpTies = renderStepLpTies;
  window.CPR.UI.renderStepLpRole = renderStepLpRole;
  window.CPR.UI.renderStepStats = renderStepStats;
  window.CPR.UI.renderStepDerived = renderStepDerived;
})();
