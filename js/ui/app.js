(function () {
  var D = window.CPR.DATA;
  var E = window.CPR.ENGINE;
  var U = window.CPR.UI;

  var roster = [];
  var activeChar = null;
  var diceHistory = [];
  var isTransitioning = false;
  var skillDragAt = 0;
  var cycleDir = 0;
  var uiState = {
    skillCategory: 'Awareness',
    marketTab: 'ranged',
    marketSearch: '',
    cwCategory: 'Neuralware',
    statWheelIndex: 0,
    skillWheel: {}
  };

  function showToast(msg) {
    var el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function persist() {
    var idx = roster.findIndex(function (c) { return c.id === activeChar.id; });
    if (idx === -1) roster.unshift(activeChar);
    else roster[idx] = activeChar;
    E.saveRoster(roster);
    E.setActiveId(activeChar.id);
  }

  function getSteps() {
    return E.getFlowSteps(activeChar.method || 'streetrat', activeChar.role);
  }

  function getCurrentStepIndex() {
    var steps = getSteps();
    var idx = steps.findIndex(function (s) { return s.key === activeChar.wizard.currentKey; });
    return idx === -1 ? 0 : idx;
  }

  function transitionToStepKey(key) {
    var steps = getSteps();
    if (!steps.some(function (s) { return s.key === key; })) return;
    if (key === activeChar.wizard.currentKey) {
      closeDrawers();
      return;
    }
    var stage = document.getElementById('main-stage-content');
    if (!stage || isTransitioning) {
      activeChar.wizard.currentKey = key;
      activeChar.wizard.visited[key] = true;
      persist(); renderAll(); closeDrawers();
      return;
    }
    isTransitioning = true;
    closeDrawers();
    stage.classList.remove('stage-enter');
    stage.classList.add('stage-exit');
    setTimeout(function () {
      activeChar.wizard.currentKey = key;
      activeChar.wizard.visited[key] = true;
      persist();
      renderAll();
      stage.classList.remove('stage-exit');
      stage.classList.add('stage-enter');
      if (U.glitchRevealStage) U.glitchRevealStage(stage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(function () {
        stage.classList.remove('stage-enter');
        isTransitioning = false;
      }, 310);
    }, 165);
  }

  function renderAll() {
    E.normalizeCharacter(activeChar);
    var validation = E.validateCharacter(activeChar);
    renderHeader(validation);
    renderStepMap(validation);
    renderStage(validation);
    renderRosterDrawer();
    renderDiceDrawer();
    var freeChk = document.getElementById('chk-free-mode');
    if (freeChk) freeChk.checked = !!activeChar.wizard.freeMode;
  }

  function renderHeader(validation) {
    var steps = getSteps();
    var curIdx = getCurrentStepIndex();
    var pct = Math.round(((curIdx + 1) / steps.length) * 100);

    var laserEl = document.getElementById('top-laser-fill');
    if (laserEl) laserEl.style.width = pct + '%';

    var stepsBtn = document.getElementById('btn-open-steps');
    if (stepsBtn) {
      var curStep = steps[curIdx];
      var nextTitle = curStep ? curStep.title : '';
      var prevTitle = stepsBtn.getAttribute('data-step-title');
      if (prevTitle === null) {
        stepsBtn.textContent = nextTitle;
        stepsBtn.setAttribute('data-step-title', nextTitle);
      } else if (prevTitle !== nextTitle) {
        stepsBtn.setAttribute('data-step-title', nextTitle);
        clearTimeout(stepsBtn._titleTimer);
        clearTimeout(stepsBtn._enterTimer);
        stepsBtn.classList.remove('is-title-entering');
        stepsBtn.classList.add('is-title-leaving');
        stepsBtn._titleTimer = setTimeout(function () {
          stepsBtn.textContent = nextTitle;
          stepsBtn.classList.remove('is-title-leaving');
          void stepsBtn.offsetWidth;
          stepsBtn.classList.add('is-title-entering');
          stepsBtn._enterTimer = setTimeout(function () {
            stepsBtn.classList.remove('is-title-entering');
          }, 290);
        }, 120);
      }
    }

    var deckCounter = document.getElementById('cyberdeck-step-counter');
    if (deckCounter) {
      deckCounter.textContent = String(curIdx + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
    }

    var prevBtn = document.getElementById('btn-top-prev');
    if (prevBtn) prevBtn.disabled = curIdx === 0;

    var nextBtn = document.getElementById('btn-top-next');
    if (nextBtn) nextBtn.disabled = curIdx >= steps.length - 1;
  }

  function renderStepMap(validation) {
    var listEl = document.getElementById('step-map-list');
    if (!listEl) return;
    var steps = getSteps();
    var curKey = activeChar.wizard.currentKey;
    var free = !!activeChar.wizard.freeMode;
    var visited = activeChar.wizard.visited || {};

    listEl.innerHTML = steps.map(function (st, i) {
      var stObj = (validation.stepStatuses && validation.stepStatuses[st.key]) || { status: 'ok' };
      var dotCls = stObj.status === 'error' ? 'dot-error' : (stObj.status === 'warn' ? 'dot-warn' : 'dot-ok');
      var unlocked = free || !!visited[st.key] || st.key === curKey;
      var cls = 'step-map-btn' + (curKey === st.key ? ' active' : '') + (!unlocked ? ' locked' : '');
      var num = String(i + 1).padStart(2, '0');
      return '<button class="' + cls + '" data-action="go-step-key" data-key="' + st.key + '"' + (!unlocked ? ' disabled' : '') + '>' +
        '<span><span class="mono" style="color:var(--red-core);margin-right:6px;">' + num + '</span>' + U.esc(st.title) + '</span>' +
        '<span class="status-dot ' + dotCls + '"></span>' +
      '</button>';
    }).join('');
  }

  function renderStage(validation) {
    var steps = getSteps();
    var curIdx = getCurrentStepIndex();
    var curStep = steps[curIdx];
    var key = curStep.key;
    var total = steps.length;
    var stage = document.getElementById('main-stage-content');
    var zenStage = document.getElementById('zen-stage');
    if (zenStage) zenStage.classList.toggle('wide', !!curStep.wide);

    var html = '';
    if (key === 'welcome') html = U.renderStepWelcome(activeChar, curStep, curIdx, total);
    else if (key === 'method') html = U.renderStepMethod(activeChar, curStep, curIdx, total);
    else if (key === 'role') html = U.renderStepRole(activeChar, curStep, curIdx, total);
    else if (key === 'role_ability') html = U.renderStepRoleAbility(activeChar, curStep, curIdx, total);
    else if (key === 'lp_culture') html = U.renderStepLpCulture(activeChar, curStep, curIdx, total);
    else if (key === 'lp_style') html = U.renderStepLpStyle(activeChar, curStep, curIdx, total);
    else if (key === 'lp_values') html = U.renderStepLpValues(activeChar, curStep, curIdx, total);
    else if (key === 'lp_family') html = U.renderStepLpFamily(activeChar, curStep, curIdx, total);
    else if (key === 'lp_ties') html = U.renderStepLpTies(activeChar, curStep, curIdx, total);
    else if (key === 'lp_role') html = U.renderStepLpRole(activeChar, curStep, curIdx, total);
    else if (key === 'stats') html = U.renderStepStats(activeChar, validation, curStep, curIdx, total, uiState);
    else if (key === 'derived') html = U.renderStepDerived(activeChar, validation, curStep, curIdx, total);
    else if (key === 'skills') html = U.renderStepSkills(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'weapons_armor') html = U.renderStepWeaponsArmor(activeChar, validation, curStep, curIdx, total);
    else if (key === 'outfit_housing') html = U.renderStepOutfitHousing(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'cyberware') html = U.renderStepCyberware(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'buy_weapons') html = U.renderStepBuyWeapons(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'buy_armor') html = U.renderStepBuyArmor(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'buy_gear') html = U.renderStepBuyGear(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'buy_fashion') html = U.renderStepBuyFashion(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'buy_cyberware') html = U.renderStepBuyCyberware(activeChar, validation, uiState, curStep, curIdx, total);
    else if (key === 'housing') html = U.renderStepHousing(activeChar, validation, uiState, curStep, curIdx, total);
    else html = U.renderStep8(activeChar, validation);

    stage.innerHTML = html;
    if (U.enhanceHoloSelects) U.enhanceHoloSelects(stage);
    placeSkillInk();
  }

  function setInkBox(ink, box) {
    ink.style.transform = 'translate(' + box.x + 'px,' + box.y + 'px)';
    ink.style.width = box.w + 'px';
  }

  // Posiciona o traço sob a sub-aba ativa; com "from", desliza de lá até ela
  function placeSkillInk(from) {
    var nav = document.querySelector('.skill-subtabs');
    if (!nav) return;
    var ink = nav.querySelector('.skill-subtab-ink');
    var tab = nav.querySelector('.skill-subtab.active');
    ink.style.opacity = tab ? '1' : '0';
    if (!tab) return;
    var to = { x: tab.offsetLeft, y: tab.offsetTop + tab.offsetHeight - 1, w: tab.offsetWidth };
    ink._box = to;
    ink.classList.remove('is-sliding', 'is-glitching');
    if (!from) { setInkBox(ink, to); return; }
    setInkBox(ink, from);
    void ink.offsetWidth;
    ink.classList.add('is-sliding', 'is-glitching');
    tab.classList.add('is-glitching');
    setInkBox(ink, to);
    setTimeout(function () {
      ink.classList.remove('is-glitching');
      tab.classList.remove('is-glitching');
    }, 420);
  }

  function renderDiceDrawer() {
    var list = document.getElementById('dice-history-list');
    if (!list) return;
    list.innerHTML = diceHistory.map(function (entry) {
      return '<div class="card-inset" style="margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<strong style="font-size:13px;">' + U.esc(entry.label) + '</strong>' +
          '<span class="mono" style="font-size:18px;font-weight:700;color:' + (entry.crit === 'crit_success' ? 'var(--green-ok)' : 'var(--red-core)') + ';">' + entry.total + '</span>' +
        '</div>' +
        '<div style="font-size:11px;color:var(--ink-secondary);">' + U.esc(entry.detail) + '</div>' +
      '</div>';
    }).join('') || '<div style="color:var(--ink-muted);font-size:13px;">Nenhuma rolagem nesta sessão ainda.</div>';
  }

  function renderRosterDrawer() {
    var list = document.getElementById('roster-list');
    if (!list) return;
    var methodLabels = { streetrat: 'Streetrat', edgerunner: 'Edgerunner', complete: 'Pacote Completo' };
    list.innerHTML = roster.map(function (c) {
      var isCur = c.id === activeChar.id;
      return '<div class="card-inset" style="margin-bottom:8px;border-color:' + (isCur ? 'var(--red-core)' : 'var(--border-subtle)') + ';">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<div><strong>' + U.esc(c.handle || 'Sem Codinome') + '</strong> <span class="badge">' + U.esc(c.role) + '</span></div>' +
          '<span class="badge">' + U.esc(methodLabels[c.method] || c.method) + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button class="btn btn-sm btn-cyan" data-action="load-char" data-id="' + c.id + '">Abrir</button>' +
          '<button class="btn btn-sm" data-action="dup-char" data-id="' + c.id + '">Duplicar</button>' +
          (roster.length > 1 ? '<button class="btn btn-sm" data-action="del-char" data-id="' + c.id + '">Excluir</button>' : '') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function openDrawer(id) {
    if (id === 'drawer-steps') {
      closeDrawers();
      var deck = document.getElementById('drawer-steps');
      var trig = document.getElementById('btn-open-steps');
      if (!deck) return;
      deck.classList.add('open');
      deck.setAttribute('aria-hidden', 'false');
      if (U.glitchRevealCyberdeck) U.glitchRevealCyberdeck(deck);
      if (trig) {
        trig.classList.add('is-open');
        trig.setAttribute('aria-expanded', 'true');
      }
      var activeBtn = deck.querySelector('.step-map-btn.active');
      if (activeBtn && activeBtn.scrollIntoView) {
        activeBtn.scrollIntoView({ block: 'nearest' });
      }
      return;
    }
    closeDrawers();
    document.getElementById('drawer-backdrop').classList.add('open');
    document.getElementById(id).classList.add('open');
  }

  function closeDrawers() {
    document.getElementById('drawer-backdrop').classList.remove('open');
    document.querySelectorAll('.drawer-panel').forEach(function (d) { d.classList.remove('open'); });
    var deck = document.getElementById('drawer-steps');
    if (deck) {
      if (U.stopGlitchPanel) U.stopGlitchPanel(deck);
      deck.classList.remove('open');
      deck.setAttribute('aria-hidden', 'true');
    }
    var trig = document.getElementById('btn-open-steps');
    if (trig) {
      trig.classList.remove('is-open');
      trig.setAttribute('aria-expanded', 'false');
    }
  }

  function rand(n) { return Math.floor(Math.random() * n); }

  function rollAllLifepath(onlyRole) {
    var G = D.LIFEPATH_GENERAL;
    if (!onlyRole) {
      var cObj = G.culturalOrigins[rand(10)];
      activeChar.lifepath.general.culturalRegion = cObj.region;
      activeChar.lifepath.general.nativeLanguage = cObj.languages[rand(cObj.languages.length)];
      activeChar.lifepath.general.personality = G.personality[rand(10)];
      activeChar.lifepath.general.clothingStyle = G.clothingStyle[rand(10)];
      activeChar.lifepath.general.hairstyle = G.hairstyle[rand(10)];
      activeChar.lifepath.general.affectation = G.affectation[rand(10)];
      activeChar.lifepath.general.valueMost = G.valueMost[rand(10)];
      activeChar.lifepath.general.feelingsAboutPeople = G.feelingsAboutPeople[rand(10)];
      activeChar.lifepath.general.mostValuedPerson = G.mostValuedPerson[rand(10)];
      activeChar.lifepath.general.mostValuedPossession = G.mostValuedPossession[rand(10)];
      activeChar.lifepath.general.familyBackground = G.familyBackground[rand(10)].title;
      activeChar.lifepath.general.childhoodEnvironment = G.childhoodEnvironment[rand(10)];
      activeChar.lifepath.general.familyCrisis = G.familyCrisis[rand(10)];
      activeChar.lifepath.general.lifeGoals = G.lifeGoals[rand(10)];
    }
    var rFields = D.LIFEPATH_ROLES[activeChar.role] || [];
    rFields.forEach(function (f) {
      activeChar.lifepath.roleSpecific[f.key] = f.options[rand(f.options.length)];
    });
  }

  function setNestedField(obj, path, val) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]]) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function pushDiceLog(label, total, detail, crit) {
    diceHistory.unshift({ label: label, total: total, detail: detail, crit: crit || '' });
    if (diceHistory.length > 25) diceHistory.pop();
    renderDiceDrawer();
    openDrawer('drawer-dice');
  }

  function setStatWheelIndex(newIdx) {
    var len = D.STATS.length;
    if (!len) return;
    var idx = ((newIdx % len) + len) % len;
    if (idx === uiState.statWheelIndex) return;
    uiState.statWheelIndex = idx;

    var wheelStage = document.getElementById('stat-wheel-stage');
    if (!wheelStage) return;

    var centerCard = null;
    wheelStage.querySelectorAll('.stat-wheel-card').forEach(function (card) {
      var i = Number(card.getAttribute('data-stat-idx'));
      var off = U.statWheelOffset ? U.statWheelOffset(i, idx, len) : (i - idx);
      var isCenter = off === 0;
      card.classList.remove('is-center', 'is-prev', 'is-next', 'is-far-left', 'is-far-right');
      card.classList.add(isCenter ? 'is-center' : (off === -1 ? 'is-prev' : (off === 1 ? 'is-next' : (off < 0 ? 'is-far-left' : 'is-far-right'))));
      card.setAttribute('aria-selected', isCenter ? 'true' : 'false');
      if (isCenter) {
        card.removeAttribute('data-action');
        card.removeAttribute('data-idx');
        centerCard = card;
      } else {
        card.setAttribute('data-action', 'stat-wheel-goto');
        card.setAttribute('data-idx', String(i));
      }
      card.querySelectorAll('.stat-wheel-adj').forEach(function (adjBtn) {
        if (isCenter) adjBtn.removeAttribute('tabindex');
        else adjBtn.setAttribute('tabindex', '-1');
      });
    });

    if (centerCard && U.glitchRevealStatCard) {
      U.glitchRevealStatCard(centerCard);
    }

    var legendSlot = document.getElementById('stat-wheel-legend-slot');
    if (legendSlot && U.renderStatWheelLegend) {
      legendSlot.innerHTML = U.renderStatWheelLegend(D.STATS[idx]);
      if (U.glitchRevealStatLegend) U.glitchRevealStatLegend(legendSlot);
    }
  }

  function setSkillWheelIndex(group, newIdx) {
    if (!group) return;
    var cards = group.querySelectorAll('.skill-wheel-card');
    var len = cards.length;
    if (len < 2) return;
    var cat = group.getAttribute('data-cat');
    var idx = ((newIdx % len) + len) % len;
    uiState.skillWheel[cat] = idx;

    var centerCard = null;
    cards.forEach(function (card) {
      var i = Number(card.getAttribute('data-skill-idx'));
      var off = U.statWheelOffset(i, idx, len);
      var isCenter = off === 0;
      card.classList.remove('is-center', 'is-prev', 'is-next', 'is-far-left', 'is-far-right');
      card.classList.add(isCenter ? 'is-center' : (off === -1 ? 'is-prev' : (off === 1 ? 'is-next' : (off < 0 ? 'is-far-left' : 'is-far-right'))));
      card.setAttribute('aria-selected', isCenter ? 'true' : 'false');
      card.setAttribute('tabindex', isCenter ? '0' : '-1');
      if (isCenter) {
        if (card.classList.contains('weapon-card')) card.setAttribute('data-action', 'open-weapon');
        else card.removeAttribute('data-action');
        card.removeAttribute('data-idx');
        centerCard = card;
      } else {
        card.setAttribute('data-action', 'skill-wheel-goto');
        card.setAttribute('data-idx', String(i));
      }
      card.querySelectorAll('.stat-wheel-adj, .skill-wheel-spec').forEach(function (ctl) {
        if (isCenter) ctl.removeAttribute('tabindex');
        else ctl.setAttribute('tabindex', '-1');
      });
    });

    var counter = group.querySelector('.skill-deck-counter');
    if (counter) counter.textContent = (idx + 1) + ' / ' + len;
    if (centerCard) {
      U.glitchRevealStatCard(centerCard);
      showSkillLegend(group, centerCard.getAttribute('data-skill-id'));
    }
  }

  function getSkillWheelIndex(group) {
    return uiState.skillWheel[group.getAttribute('data-cat')] || 0;
  }

  function showSkillLegend(group, skillId) {
    if (group && group.classList.contains('deck-stack')) return;
    var slot = group && group.querySelector('.skill-wheel-legend-slot');
    if (!slot || (slot._skillId || null) === skillId) return;
    slot._skillId = skillId;
    U.stopGlitchPanel(slot);
    var shop = group.getAttribute('data-shop');
    var sk = !shop && skillId ? D.SKILLS.find(function (s) { return s.id === skillId; }) : null;
    slot.innerHTML = shop ? U.renderShopLegend(shop, skillId) : U.renderSkillWheelLegend(sk);
    if (skillId) U.glitchRevealStatLegend(slot);
  }

  // Troca de sub-aba: a roda antiga sai deslizando e a nova entra do outro lado
  function slideSkillDeck(oldDeck, dir) {
    var box = document.querySelector('.skill-decks');
    var deck = box && box.querySelector('.skill-deck-group');
    if (!deck) return;
    var land = function () {
      var center = deck.querySelector('.skill-wheel-card.is-center');
      if (center) U.glitchRevealStatCard(center);
    };
    if (!oldDeck || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { land(); return; }

    var ghost = oldDeck.cloneNode(true);
    ghost.classList.add('is-leaving');
    ghost.setAttribute('aria-hidden', 'true');
    box.style.setProperty('--dir', dir);
    box.appendChild(ghost);
    box.classList.add('is-sliding');
    deck.classList.add('is-entering');
    setTimeout(function () {
      ghost.remove();
      box.classList.remove('is-sliding');
      deck.classList.remove('is-entering');
      land();
    }, 440);
  }

  // Troca de sub-aba com o traço deslizando e o conteúdo entrando de lado
  function switchSubtab(btn, dir, apply) {
    var oldInk = document.querySelector('.skill-subtab.active') && document.querySelector('.skill-subtab-ink');
    var from = oldInk ? oldInk._box : null;
    var sameTab = btn.classList.contains('active');
    var oldDeck = document.querySelector('.skill-decks > .skill-deck-group:not(.is-leaving)');
    apply();
    renderAll();
    if (sameTab) return;
    placeSkillInk(from);
    slideSkillDeck(oldDeck, cycleDir || dir);
  }

  // Atualiza o card no lugar, sem redesenhar a roda
  function refreshSkillCard(card) {
    var skId = card.getAttribute('data-skill-id');
    var sk = D.SKILLS.find(function (s) { return s.id === skId; });
    var valid = E.validateCharacter(activeChar);
    renderHeader(valid);
    renderStepMap(valid);

    var v = U.getSkillValues(activeChar, valid.derived, sk);
    var valEl = card.querySelector('.stat-wheel-val');
    if (valEl.textContent !== String(v.lvl)) {
      valEl.textContent = String(v.lvl);
      valEl.classList.remove('is-val-glitching');
      void valEl.offsetWidth;
      valEl.classList.add('is-val-glitching');
      clearTimeout(valEl._valGlitchTimer);
      valEl._valGlitchTimer = setTimeout(function () { valEl.classList.remove('is-val-glitching'); }, 190);
    }
    var decBtn = card.querySelector('.stat-wheel-adj[data-delta="-1"]');
    var incBtn = card.querySelector('.stat-wheel-adj[data-delta="1"]');
    if (decBtn) decBtn.disabled = v.lvl <= v.min;
    if (incBtn) incBtn.disabled = v.lvl >= 6;
    var spec = card.querySelector('.skill-wheel-spec');
    if (spec) spec.classList.toggle('is-hidden', v.lvl === 0);
    card.querySelector('.skill-wheel-base strong').innerHTML = U.renderSkillBase(v);

    var stats = valid.skillStats;
    var remEl = document.getElementById('skill-remaining');
    if (remEl) {
      remEl.className = 'badge ' + (stats.remaining === 0 ? 'badge-ok' : (stats.remaining < 0 ? 'badge-red' : 'badge-amber'));
      remEl.textContent = 'Restantes: ' + stats.remaining + ' / 86 pts';
    }
    var meter = document.getElementById('skill-meter');
    if (meter) meter.style.width = Math.min(100, Math.round((stats.spent / stats.budget) * 100)) + '%';
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var act = btn.getAttribute('data-action');

    if (act === 'go-step-key') { transitionToStepKey(btn.getAttribute('data-key')); return; }
    if (act === 'prev-step') {
      var steps = getSteps();
      var idx = getCurrentStepIndex();
      if (idx > 0) transitionToStepKey(steps[idx - 1].key);
      return;
    }
    if (act === 'next-step') {
      var stepsN = getSteps();
      var idxN = getCurrentStepIndex();
      var curKey = stepsN[idxN].key;
      var val = E.validateCharacter(activeChar);
      var st = val.stepStatuses[curKey];
      if (st && st.blockers && st.blockers.length && !activeChar.wizard.freeMode) {
        showToast('Resolva antes de continuar: ' + st.blockers[0]);
        return;
      }
      if (idxN < stepsN.length - 1) transitionToStepKey(stepsN[idxN + 1].key);
      return;
    }

    if (act === 'cycle-pick') {
      // as cópias que o glitch cria dentro de .rg-overlay não contam
      var picks = Array.prototype.filter.call(btn.parentNode.querySelectorAll('.selectable-card, .skill-subtab'), function (c) { return !c.closest('.rg-overlay'); });
      var at = picks.findIndex(function (c) { return c.matches('.selected, .active'); });
      var step = Number(btn.getAttribute('data-delta'));
      cycleDir = step; // ao dar a volta, a roda continua deslizando para o lado da seta
      var next = picks[(at + step + picks.length) % picks.length];
      next.click();
      cycleDir = 0;
      if (next.classList.contains('selectable-card')) {
        U.stopGlitchPanel(next.parentNode); // glitch de entrada da tela ainda em curso
        U.glitchRevealPick(next);
      }
      return;
    }
    if (act === 'set-method') {
      var newMethod = btn.getAttribute('data-method');
      E.applyRoleAndMethod(activeChar, activeChar.role, newMethod);
      persist();
      var methodCards = document.querySelectorAll('.method-card[data-method]');
      if (methodCards.length && activeChar.wizard.currentKey === 'method') {
        E.normalizeCharacter(activeChar);
        var valM = E.validateCharacter(activeChar);
        renderHeader(valM);
        renderStepMap(valM);
        methodCards.forEach(function (card) {
          var isSel = card.getAttribute('data-method') === activeChar.method;
          card.classList.toggle('selected', isSel);
          card.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
        var stepsM = getSteps();
        var curIdxM = getCurrentStepIndex();
        var curStepM = stepsM[curIdxM];
        var eyebrowEl = document.querySelector('#main-stage-content .step-eyebrow');
        if (eyebrowEl && curStepM) {
          eyebrowEl.textContent = 'PASSO ' + String(curIdxM + 1).padStart(2, '0') + ' / ' + String(stepsM.length).padStart(2, '0') + ' // ' + curStepM.pathTag + ' • ' + curStepM.bookPage;
        }
        var legendSlot = document.getElementById('method-legend-slot');
        if (legendSlot && U.renderMethodLegend) {
          legendSlot.innerHTML = U.renderMethodLegend(activeChar);
          if (U.glitchRevealMethod) U.glitchRevealMethod(legendSlot);
        }
        var tierSlot = document.getElementById('method-tier-slot');
        if (tierSlot && U.renderMethodTierSelect) {
          tierSlot.innerHTML = U.renderMethodTierSelect(activeChar);
          if (U.enhanceHoloSelects) U.enhanceHoloSelects(tierSlot);
          if (U.glitchRevealTier) U.glitchRevealTier(tierSlot);
        }
        return;
      }
      renderAll();
      return;
    }
    if (act === 'set-role') {
      var newRole = btn.getAttribute('data-role');
      E.applyRoleAndMethod(activeChar, newRole, activeChar.method);
      persist();
      var roleItems = document.querySelectorAll('.role-list-item[data-role]');
      if (roleItems.length && activeChar.wizard.currentKey === 'role') {
        E.normalizeCharacter(activeChar);
        var valR = E.validateCharacter(activeChar);
        renderHeader(valR);
        renderStepMap(valR);
        roleItems.forEach(function (item) {
          var isSel = item.getAttribute('data-role') === activeChar.role;
          item.classList.toggle('selected', isSel);
          item.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
        var stepsR = getSteps();
        var curIdxR = getCurrentStepIndex();
        var curStepR = stepsR[curIdxR];
        var eyebrowR = document.querySelector('#main-stage-content .step-eyebrow');
        if (eyebrowR && curStepR) {
          eyebrowR.textContent = 'PASSO ' + String(curIdxR + 1).padStart(2, '0') + ' / ' + String(stepsR.length).padStart(2, '0') + ' // ' + curStepR.pathTag + ' • ' + curStepR.bookPage;
        }
        var detailSlot = document.getElementById('role-detail-slot');
        if (detailSlot && U.renderRoleDetail) {
          detailSlot.innerHTML = U.renderRoleDetail(activeChar);
          if (U.glitchRevealRole) U.glitchRevealRole(detailSlot);
        }
        return;
      }
      renderAll();
      return;
    }
    if (act === 'clear-portrait') { activeChar.portraitDataUrl = ''; persist(); renderAll(); return; }

    // Role Configurators
    if (act === 'solo-aw') { var k = btn.getAttribute('data-key'); var sa = activeChar.roleConfig.soloAwareness; sa[k] = Math.max(0, (sa[k] || 0) + Number(btn.getAttribute('data-delta'))); persist(); renderAll(); return; }
    if (act === 'tech-maker') { var tk = btn.getAttribute('data-key'); var tm = activeChar.roleConfig.techMaker; tm[tk] = Math.max(0, Math.min(4, (tm[tk] || 0) + Number(btn.getAttribute('data-delta')))); persist(); renderAll(); return; }
    if (act === 'med-spec') { var mk = btn.getAttribute('data-key'); var mm = activeChar.roleConfig.medtechMedicine; mm[mk] = Math.max(0, Math.min(4, (mm[mk] || 0) + Number(btn.getAttribute('data-delta')))); persist(); renderAll(); return; }
    if (act === 'roll-exec-team') { activeChar.roleConfig.execTeam.statRoll = rand(6) + 1; activeChar.roleConfig.execTeam.loyalty = rand(6) + 2; persist(); renderAll(); return; }

    // Lifepath Rolls
    if (act === 'roll-lp-sub') {
      var subIdx = Number(btn.getAttribute('data-sub'));
      var G = D.LIFEPATH_GENERAL;
      if (subIdx === 0) {
        activeChar.lifepath.general.personality = G.personality[rand(10)];
        activeChar.lifepath.general.clothingStyle = G.clothingStyle[rand(10)];
        activeChar.lifepath.general.hairstyle = G.hairstyle[rand(10)];
        activeChar.lifepath.general.affectation = G.affectation[rand(10)];
      } else if (subIdx === 1) {
        activeChar.lifepath.general.familyBackground = G.familyBackground[rand(10)].title;
        activeChar.lifepath.general.childhoodEnvironment = G.childhoodEnvironment[rand(10)];
        activeChar.lifepath.general.familyCrisis = G.familyCrisis[rand(10)];
        activeChar.lifepath.general.lifeGoals = G.lifeGoals[rand(10)];
      }
      persist(); renderAll(); return;
    }
    if (act === 'roll-lp-values') {
      var Gv = D.LIFEPATH_GENERAL;
      activeChar.lifepath.general.valueMost = Gv.valueMost[rand(10)];
      activeChar.lifepath.general.feelingsAboutPeople = Gv.feelingsAboutPeople[rand(10)];
      activeChar.lifepath.general.mostValuedPerson = Gv.mostValuedPerson[rand(10)];
      activeChar.lifepath.general.mostValuedPossession = Gv.mostValuedPossession[rand(10)];
      persist(); renderAll(); return;
    }
    if (act === 'roll-lp-culture') {
      var cObj2 = D.LIFEPATH_GENERAL.culturalOrigins[rand(10)];
      activeChar.lifepath.general.culturalRegion = cObj2.region;
      activeChar.lifepath.general.nativeLanguage = cObj2.languages[0];
      persist(); renderAll(); return;
    }
    if (act === 'roll-lp-gen') {
      var key = btn.getAttribute('data-key');
      var list = D.LIFEPATH_GENERAL[key];
      var pick = list[rand(list.length)];
      activeChar.lifepath.general[key] = typeof pick === 'string' ? pick : pick.title;
      persist(); renderAll(); return;
    }
    if (act === 'roll-lp-role') {
      var rKey = btn.getAttribute('data-key');
      var fDef = (D.LIFEPATH_ROLES[activeChar.role] || []).find(function (f) { return f.key === rKey; });
      if (fDef) activeChar.lifepath.roleSpecific[rKey] = fDef.options[rand(fDef.options.length)];
      persist(); renderAll(); return;
    }
    if (act === 'roll-all-role-lifepath') { rollAllLifepath(true); persist(); renderAll(); return; }
    if (act === 'roll-lp-friends') {
      var dF = rand(10) + 1; var nF = Math.max(0, dF - 7);
      activeChar.lifepath.general.friends = [];
      for (var i = 0; i < nF; i++) activeChar.lifepath.general.friends.push(D.LIFEPATH_GENERAL.friends[rand(10)]);
      activeChar.wizard.lastRollMsg = 'Amigos: rolou ' + dF + ' − 7 = ' + nF + '!';
      persist(); renderAll(); return;
    }
    if (act === 'add-lp-friend') { activeChar.lifepath.general.friends.push(D.LIFEPATH_GENERAL.friends[0]); persist(); renderAll(); return; }
    if (act === 'remove-lp-friend') { activeChar.lifepath.general.friends.splice(Number(btn.getAttribute('data-idx')), 1); persist(); renderAll(); return; }
    if (act === 'roll-lp-love') {
      var dL = rand(10) + 1; var nL = Math.max(0, dL - 7);
      activeChar.lifepath.general.loveAffairs = [];
      for (var i = 0; i < nL; i++) activeChar.lifepath.general.loveAffairs.push(D.LIFEPATH_GENERAL.tragicLoveAffairs[rand(10)]);
      activeChar.wizard.lastRollMsg = 'Amores: rolou ' + dL + ' − 7 = ' + nL + '!';
      persist(); renderAll(); return;
    }
    if (act === 'add-lp-love') { activeChar.lifepath.general.loveAffairs.push(D.LIFEPATH_GENERAL.tragicLoveAffairs[0]); persist(); renderAll(); return; }
    if (act === 'remove-lp-love') { activeChar.lifepath.general.loveAffairs.splice(Number(btn.getAttribute('data-idx')), 1); persist(); renderAll(); return; }
    if (act === 'roll-lp-enemies') {
      var dE = rand(10) + 1; var nE = Math.max(0, dE - 7);
      var EN = D.LIFEPATH_GENERAL.enemies;
      activeChar.lifepath.general.enemies = [];
      for (var i = 0; i < nE; i++) activeChar.lifepath.general.enemies.push({ who: EN.who[rand(10)], cause: EN.cause[rand(10)], throwAtYou: EN.throwAtYou[rand(10)], sweetRevenge: EN.sweetRevenge[rand(10)] });
      activeChar.wizard.lastRollMsg = 'Inimigos: rolou ' + dE + ' − 7 = ' + nE + '!';
      persist(); renderAll(); return;
    }
    if (act === 'add-lp-enemy') { var EN2 = D.LIFEPATH_GENERAL.enemies; activeChar.lifepath.general.enemies.push({ who: EN2.who[0], cause: EN2.cause[0], throwAtYou: EN2.throwAtYou[0], sweetRevenge: EN2.sweetRevenge[0] }); persist(); renderAll(); return; }
    if (act === 'remove-lp-enemy') { activeChar.lifepath.general.enemies.splice(Number(btn.getAttribute('data-idx')), 1); persist(); renderAll(); return; }

    // STATs
    if (act === 'stat-wheel-step') {
      setStatWheelIndex((uiState.statWheelIndex || 0) + Number(btn.getAttribute('data-delta')));
      return;
    }
    if (act === 'stat-wheel-goto') {
      setStatWheelIndex(Number(btn.getAttribute('data-idx')));
      return;
    }
    if (act === 'pick-stat-row') { activeChar.statTemplateRow = Number(btn.getAttribute('data-row')); E.applyRoleAndMethod(activeChar, activeChar.role, 'streetrat'); persist(); renderAll(); return; }
    if (act === 'roll-streetrat-stats') { activeChar.statTemplateRow = rand(10) + 1; E.applyRoleAndMethod(activeChar, activeChar.role, 'streetrat'); persist(); renderAll(); showToast('Rolado ' + activeChar.statTemplateRow + '!'); return; }
    if (act === 'roll-edgerunner-one') { activeChar.stats[btn.getAttribute('data-stat')] = D.STAT_TEMPLATES[activeChar.role][rand(10)][Number(btn.getAttribute('data-col'))]; persist(); renderAll(); return; }
    if (act === 'roll-edgerunner-all') { var tpl = D.STAT_TEMPLATES[activeChar.role]; E.STAT_ORDER.forEach(function (s, idx) { activeChar.stats[s] = tpl[rand(10)][idx]; }); persist(); renderAll(); return; }
    if (act === 'adj-stat') {
      var sKey = btn.getAttribute('data-stat');
      var nextVal = Math.max(2, Math.min(8, Number(activeChar.stats[sKey]) + Number(btn.getAttribute('data-delta'))));
      activeChar.stats[sKey] = nextVal;
      persist();
      var wheelStage = document.getElementById('stat-wheel-stage');
      if (wheelStage && activeChar.wizard.currentKey === 'stats') {
        E.normalizeCharacter(activeChar);
        var valS = E.validateCharacter(activeChar);
        renderHeader(valS);
        renderStepMap(valS);
        var valEl = wheelStage.querySelector('.stat-wheel-val[data-stat-val="' + sKey + '"]');
        if (valEl) {
          valEl.textContent = String(nextVal);
          valEl.setAttribute('data-text', String(nextVal));
          valEl.classList.remove('is-val-glitching');
          void valEl.offsetWidth;
          valEl.classList.add('is-val-glitching');
          clearTimeout(valEl._valGlitchTimer);
          valEl._valGlitchTimer = setTimeout(function () { valEl.classList.remove('is-val-glitching'); }, 190);
        }
        var cardEl = wheelStage.querySelector('.stat-wheel-card[data-stat-id="' + sKey + '"]');
        if (cardEl) {
          var decBtn = cardEl.querySelector('.stat-wheel-adj[data-delta="-1"]');
          var incBtn = cardEl.querySelector('.stat-wheel-adj[data-delta="1"]');
          if (decBtn) decBtn.disabled = nextVal <= 2;
          if (incBtn) incBtn.disabled = nextVal >= 8;
        }
        var budgetEl = document.getElementById('stat-wheel-budget');
        if (budgetEl) {
          var rem = valS.statBudget - valS.statSum;
          budgetEl.className = 'badge stat-wheel-budget ' + (rem === 0 ? 'badge-ok' : (rem < 0 ? 'badge-red' : 'badge-amber'));
          budgetEl.innerHTML = 'Pontos de Atributo: <strong class="mono">' + rem + '</strong>';
        }
        return;
      }
      renderAll();
      return;
    }
    if (act === 'reset-complete-stats') { E.STAT_ORDER.forEach(function (s) { activeChar.stats[s] = 6; }); activeChar.stats.REF = 8; persist(); renderAll(); return; }

    // Skills
    if (act === 'set-skill-cat') {
      var catIds = D.SKILL_CATEGORIES.map(function (c) { return c.id; });
      var newCat = btn.getAttribute('data-cat');
      switchSubtab(btn, catIds.indexOf(newCat) < catIds.indexOf(uiState.skillCategory) ? -1 : 1, function () { uiState.skillCategory = newCat; });
      return;
    }
    if (act === 'adj-skill') {
      var skId = btn.getAttribute('data-skill');
      var skDef = D.SKILLS.find(function (s) { return s.id === skId; });
      var min = skDef && skDef.basic ? 2 : 0;
      activeChar.skills[skId] = Math.max(min, Math.min(6, Number(activeChar.skills[skId] || 0) + Number(btn.getAttribute('data-delta'))));
      persist();
      var skCard = btn.closest('.skill-wheel-card');
      if (skCard) refreshSkillCard(skCard);
      else renderAll();
      return;
    }
    if (act === 'skill-wheel-step') {
      var stepGroup = btn.closest('.skill-deck-group');
      setSkillWheelIndex(stepGroup, getSkillWheelIndex(stepGroup) + Number(btn.getAttribute('data-delta')));
      return;
    }
    // arrastar a roda não conta como clique
    if ((act === 'skill-wheel-goto' || act === 'open-weapon') && Date.now() - skillDragAt < 80) return;
    if (act === 'open-weapon') { U.openShopDialog(btn.getAttribute('data-kind'), btn.getAttribute('data-skill-id')); return; }
    if (act === 'skill-wheel-goto') {
      setSkillWheelIndex(btn.closest('.skill-deck-group'), Number(btn.getAttribute('data-idx')));
      return;
    }
    if (act === 'edgerunner-auto-skills') {
      var allowed = D.EDGERUNNER_SKILLS[activeChar.role];
      var extra = 6;
      allowed.forEach(function (sk) { activeChar.skills[sk] = 4; });
      for (var i = 0; i < allowed.length && extra > 0; i++) {
        var def = D.SKILLS.find(function (x) { return x.id === allowed[i]; });
        if (def && !def.x2) { activeChar.skills[allowed[i]] += 2; extra -= 2; }
      }
      persist(); renderAll(); showToast('86 pontos aplicados!'); return;
    }

    // Radio & Market
    if (act === 'pick-radio-choice') { activeChar.packageChoices[btn.getAttribute('data-choice-id')] = Number(btn.getAttribute('data-idx')); persist(); renderAll(); return; }
    if (act === 'set-market-tab') {
      var newTab = btn.getAttribute('data-tab');
      var tabIds = ['ranged', 'melee', 'exotic', 'ammo', 'armor', 'gear', 'fashion', 'net'];
      switchSubtab(btn, tabIds.indexOf(newTab) < tabIds.indexOf(uiState.marketTab) ? -1 : 1, function () { uiState.marketTab = newTab; });
      return;
    }
    if (act === 'buy-weapon') {
      var kind = btn.getAttribute('data-kind'); var wid = btn.getAttribute('data-id'); var q = btn.getAttribute('data-q');
      var wList = kind === 'melee' ? D.MELEE_WEAPONS : (kind === 'exotic' ? D.EXOTIC_WEAPONS : D.RANGED_WEAPONS);
      var wDef = wList.find(function (x) { return x.id === wid; });
      if (wDef) {
        var cost = q === 'poor' ? wDef.poorCost : (q === 'excellent' ? wDef.excellentCost : wDef.cost);
        activeChar.weapons.push({ name: wDef.name, skill: wDef.skill, damage: wDef.damage, mag: wDef.mag || '-', rof: wDef.rof, quality: q, cost: cost, features: wDef.features || wDef.desc || '' });
        persist(); renderAll(); showToast(wDef.name + ' adicionado!');
      }
      return;
    }
    if (act === 'buy-armor') {
      var aDef = D.ARMOR.find(function (a) { return a.id === btn.getAttribute('data-id'); });
      if (aDef) { activeChar.armor.push({ name: aDef.name, location: btn.getAttribute('data-loc'), cost: aDef.cost, equipped: true }); persist(); renderAll(); showToast(aDef.name + ' equipado!'); }
      return;
    }
    if (act === 'buy-gear') {
      var gName = btn.getAttribute('data-name'); var gCost = Number(btn.getAttribute('data-cost'));
      var ex = activeChar.gear.find(function (g) { return g.name === gName; });
      if (ex) ex.qty = (ex.qty || 1) + 1;
      else activeChar.gear.push({ name: gName, cost: gCost, qty: 1 });
      persist(); renderAll(); showToast(gName + ' adicionado!'); return;
    }
    if (act === 'buy-ammo') { var amDef = D.AMMUNITION.find(function (a) { return a.id === btn.getAttribute('data-id'); }); if (amDef) { activeChar.ammo.push({ name: amDef.name, cost: amDef.cost }); persist(); renderAll(); showToast(amDef.name + ' adicionado!'); } return; }
    if (act === 'buy-fashion') { var fName = btn.getAttribute('data-style') + ': ' + btn.getAttribute('data-item'); activeChar.fashion.push({ name: fName, cost: Number(btn.getAttribute('data-cost')) }); persist(); renderAll(); showToast(fName + ' adicionado!'); return; }
    if (act === 'buy-program') { activeChar.cyberdeckLoadout.push({ id: btn.getAttribute('data-id'), name: btn.getAttribute('data-name'), cost: Number(btn.getAttribute('data-cost')), slots: Number(btn.getAttribute('data-slots')), category: btn.getAttribute('data-cat') }); persist(); renderAll(); showToast(btn.getAttribute('data-name') + ' instalado!'); return; }
    if (act === 'rem-item') { activeChar[btn.getAttribute('data-list')].splice(Number(btn.getAttribute('data-idx')), 1); persist(); renderAll(); return; }

    // Cyberware
    if (act === 'set-cw-cat') {
      var newCwCat = btn.getAttribute('data-cat');
      var cwCats = ['Neuralware', 'Cyberoptics', 'Cyberaudio', 'Internal', 'External', 'Cyberlimbs', 'Borgware'];
      switchSubtab(btn, cwCats.indexOf(newCwCat) < cwCats.indexOf(uiState.cwCategory) ? -1 : 1, function () { uiState.cwCategory = newCwCat; });
      return;
    }
    if (act === 'install-cw') {
      var cwDef = D.CYBERWARE.find(function (x) { return x.id === btn.getAttribute('data-id'); });
      activeChar.cyberware.push({ uid: E.uid(), id: btn.getAttribute('data-id'), slot: btn.getAttribute('data-slot'), source: 'purchased' });
      persist(); renderAll(); if (cwDef) showToast(cwDef.name + ' instalado!'); return;
    }
    if (act === 'set-housing' || act === 'set-lifestyle') {
      var isHouse = act === 'set-housing';
      var pick = (isHouse ? D.HOUSING : D.LIFESTYLES).find(function (x) { return x.id === btn.getAttribute('data-id'); });
      if (pick) { activeChar[isHouse ? 'housing' : 'lifestyle'] = pick.id; persist(); renderAll(); showToast(pick.name + ' escolhido!'); }
      return;
    }
    if (act === 'remove-cw') { activeChar.cyberware = activeChar.cyberware.filter(function (c) { return c.uid !== btn.getAttribute('data-uid'); }); persist(); renderAll(); return; }

    // Sheet & Dice
    if (act === 'reset-runtime') { activeChar.sheetRuntime.currentHP = null; activeChar.sheetRuntime.currentLUCK = null; persist(); renderAll(); return; }
    if (act === 'print-sheet') { transitionToStepKey('sheet'); setTimeout(function () { window.print(); }, 260); return; }
    if (act === 'export-json') {
      var blob = new Blob([JSON.stringify(activeChar, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url;
      a.download = (activeChar.handle || 'cyberpunk-red').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.json';
      a.click(); URL.revokeObjectURL(url); return;
    }
    if (act === 'roll-check') {
      var mod = Number(btn.getAttribute('data-mod') || 0);
      var res = E.rollD10Exploding(mod);
      var det = '1d10(' + res.first + ')' + (res.extra ? (res.extra > 0 ? ' + Explodiu(' + res.extra + ')' : ' - Implodiu(' + Math.abs(res.extra) + ')') : '') + ' + Mod(' + mod + ')';
      pushDiceLog(btn.getAttribute('data-label'), res.total, det, res.critType); return;
    }
    if (act === 'roll-dmg') {
      var diceN = Number(btn.getAttribute('data-dice') || 1);
      var dmg = E.rollDamage(diceN);
      var det = diceN + 'd6 [' + dmg.rolls.join(', ') + ']' + (dmg.criticalInjury ? ' — LESÃO CRÍTICA (+5 bônus)!' : '');
      pushDiceLog(btn.getAttribute('data-label'), dmg.sum, det, dmg.criticalInjury ? 'crit_fail' : ''); return;
    }

    // Roster
    if (act === 'load-char') { var found = roster.find(function (c) { return c.id === btn.getAttribute('data-id'); }); if (found) { activeChar = E.normalizeCharacter(found); E.setActiveId(found.id); renderAll(); closeDrawers(); } return; }
    if (act === 'dup-char') {
      var orig = roster.find(function (c) { return c.id === btn.getAttribute('data-id'); });
      if (orig) { var copy = E.normalizeCharacter(JSON.parse(JSON.stringify(orig))); copy.id = E.uid(); copy.handle = (copy.handle || 'Runner') + ' (Cópia)'; roster.unshift(copy); activeChar = copy; persist(); renderAll(); }
      return;
    }
    if (act === 'del-char') {
      var delId = btn.getAttribute('data-id');
      roster = roster.filter(function (c) { return c.id !== delId; });
      if (activeChar.id === delId) activeChar = E.normalizeCharacter(roster[0]);
      E.saveRoster(roster); renderAll(); return;
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'chk-free-mode') { activeChar.wizard.freeMode = el.checked; persist(); renderAll(); return; }
    if (el.id === 'inp-portrait-file' && el.files && el.files[0]) {
      var targetChar = activeChar;
      U.openPhotoCrop(el.files[0],
        function (dataUrl) { targetChar.portraitDataUrl = dataUrl; persist(); renderAll(); },
        function () { showToast('Não foi possível abrir essa imagem.'); });
      el.value = ''; return;
    }
    if (el.id === 'chk-sellout') { activeChar.sellOut.enabled = el.checked; persist(); renderAll(); return; }

    var field = el.getAttribute('data-field');
    if (field) { setNestedField(activeChar, field, el.type === 'number' ? Number(el.value) : el.value); persist(); renderAll(); return; }

    var act = el.getAttribute('data-action');
    if (!act) return;
    if (act === 'set-power-tier') { activeChar.powerTier = el.value; persist(); renderAll(); }
    else if (act === 'solo-aw-bool') { activeChar.roleConfig.soloAwareness[el.getAttribute('data-key')] = el.checked; persist(); renderAll(); }
    else if (act === 'med-drug') {
      var drugs = activeChar.roleConfig.medtechMedicine.pharmaDrugs || [];
      if (el.checked && drugs.indexOf(el.value) === -1) drugs.push(el.value);
      else if (!el.checked) drugs = drugs.filter(function (d) { return d !== el.value; });
      activeChar.roleConfig.medtechMedicine.pharmaDrugs = drugs; persist(); renderAll();
    } else if (act === 'exec-team-type') { activeChar.roleConfig.execTeam.type = el.value; persist(); renderAll(); }
    else if (act === 'nomad-vehicle') {
      var vs = activeChar.roleConfig.nomadMoto.vehicles || [];
      if (el.checked && vs.indexOf(el.value) === -1) vs.push(el.value);
      else if (!el.checked) vs = vs.filter(function (v) { return v !== el.value; });
      activeChar.roleConfig.nomadMoto.vehicles = vs; persist(); renderAll();
    } else if (act === 'nomad-upgrade') {
      var ups = activeChar.roleConfig.nomadMoto.upgrades || [];
      if (el.checked && ups.indexOf(el.value) === -1) ups.push(el.value);
      else if (!el.checked) ups = ups.filter(function (u) { return u !== el.value; });
      activeChar.roleConfig.nomadMoto.upgrades = ups; persist(); renderAll();
    } else if (act === 'set-lp-culture') {
      var cObj = D.LIFEPATH_GENERAL.culturalOrigins.find(function (c) { return c.region === el.value; });
      activeChar.lifepath.general.culturalRegion = el.value;
      if (cObj) activeChar.lifepath.general.nativeLanguage = cObj.languages[0];
      persist(); renderAll();
    } else if (act === 'set-lp-gen') { activeChar.lifepath.general[el.getAttribute('data-key')] = el.value; persist(); renderAll(); }
    else if (act === 'set-lp-role') { activeChar.lifepath.roleSpecific[el.getAttribute('data-key')] = el.value; persist(); renderAll(); }
    else if (act === 'set-lp-friend') { activeChar.lifepath.general.friends[Number(el.getAttribute('data-idx'))] = el.value; persist(); }
    else if (act === 'set-lp-love') { activeChar.lifepath.general.loveAffairs[Number(el.getAttribute('data-idx'))] = el.value; persist(); }
    else if (act === 'set-lp-enemy') { activeChar.lifepath.general.enemies[Number(el.getAttribute('data-idx'))][el.getAttribute('data-sub')] = el.value; persist(); }
    else if (act === 'set-skill-spec') { activeChar.skillSpecializations[el.getAttribute('data-skill')] = el.value; persist(); }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'inp-market-search') {
      uiState.marketSearch = el.value; renderAll();
      var reM = document.getElementById('inp-market-search');
      if (reM) { reM.focus(); reM.setSelectionRange(reM.value.length, reM.value.length); }
      return;
    }
    var field = el.getAttribute('data-field');
    if (field && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.type !== 'number') {
      setNestedField(activeChar, field, el.value);
      persist();
      var sumEl = document.getElementById('hud-char-summary');
      if (sumEl) sumEl.textContent = (activeChar.handle || 'Sem Codinome') + ' • ' + activeChar.role + ' (' + activeChar.method.toUpperCase() + ')';
    }
  });

  document.addEventListener('keydown', function (e) {
    if (U.isHoloSelectOpen && U.isHoloSelectOpen()) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && (e.target.classList.contains('method-card') || e.target.classList.contains('role-list-item') || e.target.classList.contains('weapon-card'))) {
      e.preventDefault();
      e.target.click();
      return;
    }
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowLeft') {
      var prevBtn = document.getElementById('btn-top-prev');
      if (prevBtn && !prevBtn.disabled) prevBtn.click();
    } else if (e.key === 'ArrowRight') {
      var nextBtn = document.getElementById('btn-top-next');
      if (nextBtn && !nextBtn.disabled) nextBtn.click();
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    roster = E.loadRoster();
    var actId = E.getActiveId();
    activeChar = roster.find(function (c) { return c.id === actId; }) || roster[0];
    if (!activeChar) {
      activeChar = E.createDefaultCharacter({ handle: 'Vesper', role: 'Solo', method: 'streetrat' });
      roster.push(activeChar);
      persist();
    } else {
      activeChar = E.normalizeCharacter(activeChar);
    }

    document.getElementById('btn-open-steps').addEventListener('click', function (e) {
      e.stopPropagation();
      var deck = document.getElementById('drawer-steps');
      if (deck && deck.classList.contains('open')) closeDrawers();
      else openDrawer('drawer-steps');
    });
    var openDiceBtn = document.getElementById('btn-open-dice');
    if (openDiceBtn) openDiceBtn.addEventListener('click', function () { openDrawer('drawer-dice'); });
    var openRosterBtn = document.getElementById('btn-open-roster');
    if (openRosterBtn) openRosterBtn.addEventListener('click', function () { openDrawer('drawer-roster'); });
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawers);
    document.querySelectorAll('.btn-close-drawer').forEach(function (b) { b.addEventListener('click', closeDrawers); });
    var toggleCrtBtn = document.getElementById('btn-toggle-crt');
    if (toggleCrtBtn) toggleCrtBtn.addEventListener('click', function () { document.body.classList.toggle('crt-enabled'); });

    document.getElementById('btn-new-char').addEventListener('click', function () {
      var nc = E.createDefaultCharacter({ handle: 'Novo Edgerunner', role: 'Solo', method: 'streetrat' });
      roster.unshift(nc); activeChar = nc; persist(); renderAll(); closeDrawers();
      showToast('Novo personagem criado!');
    });

    document.getElementById('inp-import-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = E.normalizeCharacter(JSON.parse(ev.target.result));
          if (!parsed.role || !parsed.stats) throw new Error('JSON inválido');
          parsed.id = E.uid();
          roster.unshift(parsed); activeChar = parsed; persist(); renderAll(); closeDrawers();
          showToast('Personagem importado com sucesso!');
        } catch (err) {
          showToast('Erro ao importar JSON: arquivo incompatível.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-roll-custom-d10').addEventListener('click', function () {
      var mod = Number(document.getElementById('inp-dice-mod').value || 0);
      var res = E.rollD10Exploding(mod);
      var det = '1d10(' + res.first + ')' + (res.extra ? (res.extra > 0 ? ' + Explodiu(' + res.extra + ')' : ' - Implodiu(' + Math.abs(res.extra) + ')') : '') + ' + Mod(' + mod + ')';
      pushDiceLog('Teste Manual 1d10', res.total, det, res.critType);
    });

    document.getElementById('btn-roll-custom-dmg').addEventListener('click', function () {
      var n = Number(document.getElementById('inp-dice-count').value || 2);
      var dmg = E.rollDamage(n);
      var det = n + 'd6 [' + dmg.rolls.join(', ') + ']' + (dmg.criticalInjury ? ' — LESÃO CRÍTICA (+5 bônus)!' : '');
      pushDiceLog('Dano ' + n + 'd6', dmg.sum, det, dmg.criticalInjury ? 'crit_fail' : '');
    });

    var hudPrintBtn = document.getElementById('btn-hud-print');
    if (hudPrintBtn) hudPrintBtn.addEventListener('click', function () {
      transitionToStepKey('sheet');
      setTimeout(function () { window.print(); }, 260);
    });

    // Bottom-left theme gear & upward color tray
    var themeDock = document.getElementById('theme-dock');
    var themeToggleBtn = document.getElementById('btn-theme-toggle');
    var themeTray = document.getElementById('theme-tray');
    var themeSwatches = themeDock ? themeDock.querySelectorAll('.theme-swatch') : [];

    function setThemeTrayOpen(open) {
      if (!themeDock || !themeToggleBtn) return;
      themeDock.classList.toggle('is-open', !!open);
      themeToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function applyTheme(themeKey) {
      var valid = /^(red|yellow|blue|green|purple)$/.test(themeKey) ? themeKey : 'red';
      document.documentElement.setAttribute('data-theme', valid);
      try { localStorage.setItem('cpr_theme', valid); } catch (e) {}
      themeSwatches.forEach(function (sw) {
        sw.classList.toggle('is-active', sw.getAttribute('data-theme-choice') === valid);
      });
    }

    applyTheme(document.documentElement.getAttribute('data-theme') || 'red');

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setThemeTrayOpen(!themeDock.classList.contains('is-open'));
      });
    }

    if (themeTray) {
      themeTray.addEventListener('click', function (e) {
        var sw = e.target.closest('.theme-swatch');
        if (!sw) return;
        e.stopPropagation();
        applyTheme(sw.getAttribute('data-theme-choice'));
        setThemeTrayOpen(false);
      });
    }

    document.addEventListener('click', function (e) {
      if (themeDock && themeDock.classList.contains('is-open') && !themeDock.contains(e.target)) {
        setThemeTrayOpen(false);
      }
      var deck = document.getElementById('drawer-steps');
      var stepsBtnEl = document.getElementById('btn-open-steps');
      if (deck && deck.classList.contains('open') && !deck.contains(e.target) && (!stepsBtnEl || !stepsBtnEl.contains(e.target))) {
        closeDrawers();
      }
    });

    var statWheelLockUntil = 0;
    document.addEventListener('wheel', function (e) {
      var vp = e.target && e.target.closest ? e.target.closest('#stat-wheel-viewport') : null;
      if (!vp) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 6) return;
      e.preventDefault();
      var now = Date.now();
      if (now < statWheelLockUntil) return;
      statWheelLockUntil = now + 130;
      setStatWheelIndex((uiState.statWheelIndex || 0) + (delta > 0 ? 1 : -1));
    }, { passive: false });

    var statDragX = null;
    document.addEventListener('pointerdown', function (e) {
      var vp = e.target && e.target.closest ? e.target.closest('#stat-wheel-viewport') : null;
      if (!vp || (e.target.closest && e.target.closest('button'))) return;
      statDragX = e.clientX;
    });
    document.addEventListener('pointerup', function (e) {
      if (statDragX === null) return;
      var dx = e.clientX - statDragX;
      statDragX = null;
      if (Math.abs(dx) >= 36) {
        setStatWheelIndex((uiState.statWheelIndex || 0) + (dx < 0 ? 1 : -1));
      }
    });
    document.addEventListener('pointercancel', function () { statDragX = null; });

    // Rodas de perícias: legenda no hover/foco
    function onSkillCardEnter(e) {
      var card = e.target.closest && e.target.closest('.skill-wheel-card');
      if (card) showSkillLegend(card.closest('.skill-deck-group'), card.getAttribute('data-skill-id'));
    }
    document.addEventListener('pointerover', onSkillCardEnter);
    document.addEventListener('focusin', onSkillCardEnter);
    document.addEventListener('pointerout', function (e) {
      var group = e.target.closest && e.target.closest('.skill-deck-group');
      if (group && !group.contains(e.relatedTarget)) showSkillLegend(group, null);
    });

    // Só rolagem horizontal (ou Shift) gira a roda, para não prender a rolagem da página
    var skillWheelLockUntil = 0;
    document.addEventListener('wheel', function (e) {
      var vp = e.target && e.target.closest ? e.target.closest('.skill-wheel-viewport') : null;
      if (!vp || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY))) return;
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 6) return;
      e.preventDefault();
      var now = Date.now();
      if (now < skillWheelLockUntil) return;
      skillWheelLockUntil = now + 130;
      var group = vp.closest('.skill-deck-group');
      setSkillWheelIndex(group, getSkillWheelIndex(group) + (delta > 0 ? 1 : -1));
    }, { passive: false });

    var skillDrag = null;
    document.addEventListener('pointerdown', function (e) {
      var vp = e.target && e.target.closest ? e.target.closest('.skill-wheel-viewport') : null;
      if (!vp || e.target.closest('button, input')) return;
      skillDrag = { x: e.clientX, group: vp.closest('.skill-deck-group') };
    });
    document.addEventListener('pointerup', function (e) {
      if (!skillDrag) return;
      var dx = e.clientX - skillDrag.x;
      var group = skillDrag.group;
      skillDrag = null;
      if (Math.abs(dx) < 36) return;
      skillDragAt = Date.now();
      setSkillWheelIndex(group, getSkillWheelIndex(group) + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('pointercancel', function () { skillDrag = null; });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (themeDock && themeDock.classList.contains('is-open')) {
          setThemeTrayOpen(false);
        }
        var deck = document.getElementById('drawer-steps');
        if (deck && deck.classList.contains('open')) {
          closeDrawers();
        }
      } else if (activeChar && activeChar.wizard && activeChar.wizard.currentKey === 'stats' && activeChar.method === 'complete') {
        var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setStatWheelIndex((uiState.statWheelIndex || 0) - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setStatWheelIndex((uiState.statWheelIndex || 0) + 1);
        }
      }
    });

    // a largura do palco muda depois do render (transição do .zen-stage.wide, janela, barra de rolagem)
    new ResizeObserver(function () {
      var tab = document.querySelector('.skill-subtab.active');
      var ink = document.querySelector('.skill-subtab-ink');
      // só reposiciona se a aba saiu do lugar, para não cortar o deslize em andamento
      if (tab && ink && ink._box && (ink._box.x !== tab.offsetLeft || ink._box.w !== tab.offsetWidth)) placeSkillInk();
    }).observe(document.getElementById('zen-stage'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeSkillInk(); });

    renderAll();
    var initStage = document.getElementById('main-stage-content');
    if (initStage && U.glitchRevealStage) {
      initStage.classList.add('stage-enter');
      U.glitchRevealStage(initStage);
      setTimeout(function () { initStage.classList.remove('stage-enter'); }, 310);
    }
  });
})();
