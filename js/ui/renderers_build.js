(function () {
  window.CPR = window.CPR || {};
  window.CPR.UI = window.CPR.UI || {};

  function esc(str) { return window.CPR.UI.esc(str); }
  function stepHead(meta, idx, total, title, teach, right) { return window.CPR.UI.stepHead(meta, idx, total, title, teach, right); }

  function getStatForSkill(char, derived, statName) {
    if (statName === 'EMP') return derived.currentEMP;
    if (statName === 'REF') return derived.effectiveREF;
    if (statName === 'DEX') return derived.effectiveDEX;
    if (statName === 'MOVE') return derived.effectiveMOVE;
    if (statName === 'BODY') return derived.effectiveBODY;
    return Number((char.stats && char.stats[statName]) || 0);
  }

  function renderRadioChoices(char, entries) {
    var html = '';
    (entries || []).forEach(function (entry) {
      if (entry.type !== 'choice') return;
      var selIdx = (char.packageChoices && char.packageChoices[entry.id]) || 0;
      html += '<div class="card-inset" style="margin-bottom:10px;">' +
        '<div class="field-label" style="margin-bottom:8px;color:var(--red-core);">Escolha Obrigatória: ' + esc(entry.label) + '</div>' +
        '<div class="grid-2">' +
          entry.options.map(function (o, idx) {
            var active = selIdx === idx;
            return '<div class="card selectable-card' + (active ? ' selected' : '') + '" style="padding:10px;" data-action="pick-radio-choice" data-choice-id="' + entry.id + '" data-idx="' + idx + '">' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
                '<input type="radio" name="choice_' + entry.id + '"' + (active ? ' checked' : '') + ' style="width:auto;pointer-events:none;">' +
                '<strong>' + esc(o.label) + '</strong>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    });
    return html;
  }

  function getSkillValues(char, derived, sk) {
    var E = window.CPR.ENGINE;
    var bonuses = E.getGearSkillBonuses(char, derived.cyberware);
    var lvl = Number((char.skills && char.skills[sk.id]) || 0);
    var statVal = getStatForSkill(char, derived, sk.stat);
    var bonus = bonuses[sk.id] || 0;
    var nomadBonus = (char.role === 'Nomad' && ['Drive Land Vehicle', 'Pilot Air Vehicle', 'Pilot Sea Vehicle', 'Air Vehicle Tech', 'Land Vehicle Tech', 'Sea Vehicle Tech'].indexOf(sk.id) !== -1) ? 4 : 0;
    var techBonus = (char.role === 'Tech' && ['Basic Tech', 'Cybertech', 'Electronics/Security Tech', 'Weaponstech', 'Land Vehicle Tech', 'Sea Vehicle Tech', 'Air Vehicle Tech'].indexOf(sk.id) !== -1) ? ((char.roleConfig && char.roleConfig.techMaker && char.roleConfig.techMaker.field) || 0) : 0;
    var soloBonus = (char.role === 'Solo' && sk.id === 'Perception' && char.roleConfig && char.roleConfig.soloAwareness) ? (char.roleConfig.soloAwareness.threatDetection || 0) : 0;
    var totalBonus = bonus + nomadBonus + techBonus + soloBonus;
    return { lvl: lvl, statVal: statVal, bonus: totalBonus, base: statVal + lvl + totalBonus, min: sk.basic ? 2 : 0 };
  }

  function renderSkillBase(v) {
    return v.base + (v.bonus ? ' <span class="badge badge-red">+' + v.bonus + '</span>' : '');
  }

  function renderSkillWheelLegend(sk) {
    if (!sk) return '<div class="skill-wheel-hint">// passe o mouse sobre uma perícia para ver a legenda</div>';
    var D = window.CPR.DATA;
    var stat = D.STATS.find(function (s) { return s.id === sk.stat; });
    return '<div class="card stat-wheel-legend skill-wheel-legend">' +
      '<div class="stat-wheel-legend-head">' +
        '<h3 class="stat-wheel-legend-title" data-text="' + esc(sk.name) + '">' + esc(sk.name) + '</h3>' +
        '<div class="stat-wheel-legend-badges">' +
          '<span class="badge">' + esc(sk.stat) + (stat ? ' // ' + esc(stat.name) : '') + '</span>' +
          '<span class="badge">' + (sk.basic ? '2' : '0') + ' a 6</span>' +
          (sk.x2 ? '<span class="badge badge-amber">Custo x2</span>' : '') +
          (sk.basic ? '<span class="badge badge-red">Básica</span>' : '') +
        '</div>' +
      '</div>' +
      '<p class="stat-wheel-legend-desc">' + esc(sk.desc) + '</p>' +
    '</div>';
  }

  function renderSkillCard(char, derived, sk, i, off, locked) {
    var v = getSkillValues(char, derived, sk);
    var isCenter = off === 0;
    var posCls = isCenter ? 'is-center' : (off === -1 ? 'is-prev' : (off === 1 ? 'is-next' : (off < 0 ? 'is-far-left' : 'is-far-right')));
    var tab = isCenter ? '' : ' tabindex="-1"';
    var adj = function (delta, disabled) {
      if (locked) return '';
      return '<button type="button" class="stat-wheel-adj" data-action="adj-skill" data-skill="' + esc(sk.id) + '" data-delta="' + delta + '" aria-label="' + (delta < 0 ? 'Diminuir ' : 'Aumentar ') + esc(sk.name) + '"' +
        tab + (disabled ? ' disabled' : '') + '>' + (delta < 0 ? '-' : '+') + '</button>';
    };
    var spec = '';
    if (sk.specializable) {
      var specVal = (char.skillSpecializations && char.skillSpecializations[sk.id]) || '';
      spec = '<input type="text" class="spec-input skill-wheel-spec' + (v.lvl > 0 ? '' : ' is-hidden') + '" placeholder="Especialização" value="' + esc(specVal) + '" data-action="set-skill-spec" data-skill="' + esc(sk.id) + '"' + tab + '>';
    }

    return '<div class="card stat-wheel-card skill-wheel-card ' + posCls + '" data-skill-idx="' + i + '" data-skill-id="' + esc(sk.id) + '"' +
      (!isCenter ? ' data-action="skill-wheel-goto" data-idx="' + i + '"' : '') +
      ' role="option" tabindex="' + (isCenter ? '0' : '-1') + '" aria-selected="' + (isCenter ? 'true' : 'false') + '">' +
      '<div class="skill-wheel-card-head">' +
        '<span class="stat-wheel-abbr skill-wheel-name" data-text="' + esc(sk.name) + '">' + esc(sk.name) + '</span>' +
        '<div class="skill-wheel-tags">' +
          '<span class="badge">' + esc(sk.stat) + ' ' + v.statVal + '</span>' +
          (sk.x2 ? '<span class="badge badge-amber">x2</span>' : '') +
          (sk.basic ? '<span class="badge">Básica</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="stat-wheel-stepper">' +
        adj(-1, v.lvl <= v.min) +
        '<span class="stat-wheel-val mono">' + v.lvl + '</span>' +
        adj(1, v.lvl >= 6) +
      '</div>' +
      spec +
      '<div class="skill-wheel-base">Base <strong class="mono">' + renderSkillBase(v) + '</strong></div>' +
    '</div>';
  }

  function renderSkillDeck(char, derived, cat, skills, uiState, locked) {
    var len = skills.length;
    var activeIdx = (uiState.skillWheel && uiState.skillWheel[cat.id]) || 0;
    activeIdx = ((activeIdx % len) + len) % len;
    var cards = skills.map(function (sk, i) {
      return renderSkillCard(char, derived, sk, i, window.CPR.UI.statWheelOffset(i, activeIdx, len), locked);
    }).join('');
    var arrow = function (delta) {
      return '<button type="button" class="stat-wheel-arrow" data-action="skill-wheel-step" data-cat="' + esc(cat.id) + '" data-delta="' + delta + '" aria-label="' + (delta < 0 ? 'Perícia anterior' : 'Próxima perícia') + '"' +
        (len < 2 ? ' disabled' : '') + '>' + (delta < 0 ? '&lsaquo;' : '&rsaquo;') + '</button>';
    };

    return '<section class="skill-deck-group" data-cat="' + esc(cat.id) + '">' +
      '<div class="stat-wheel-shell skill-deck">' +
        '<div class="skill-deck-head">' +
          '<h3 class="skill-deck-title" data-text="' + esc(cat.name) + '">' + esc(cat.name) + '</h3>' +
          '<span class="badge skill-deck-counter mono">' + (activeIdx + 1) + ' / ' + len + '</span>' +
        '</div>' +
        '<div class="stat-wheel-stage">' +
          arrow(-1) +
          '<div class="stat-wheel-viewport skill-wheel-viewport" role="listbox" aria-label="Perícias de ' + esc(cat.name) + '">' + cards + '</div>' +
          arrow(1) +
        '</div>' +
      '</div>' +
      '<div class="skill-wheel-legend-slot" aria-live="polite">' + renderSkillWheelLegend(null) + '</div>' +
    '</section>';
  }

  function renderStepSkills(char, validation, uiState, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var derived = validation.derived;
    var skillStats = validation.skillStats;
    var catFilter = uiState.skillCategory || D.SKILL_CATEGORIES[0].id;

    var allowedSet = null;
    if (char.method === 'edgerunner') {
      allowedSet = {};
      (D.EDGERUNNER_SKILLS[char.role] || []).forEach(function (id) { allowedSet[id] = true; });
    }

    var filtered = D.SKILLS.filter(function (sk) {
      if (sk.category !== catFilter) return false;
      if (allowedSet && !allowedSet[sk.id]) return false;
      return true;
    });

    var locked = char.method === 'streetrat';
    var decks = D.SKILL_CATEGORIES.map(function (cat) {
      var list = filtered.filter(function (sk) { return sk.category === cat.id; });
      return list.length ? renderSkillDeck(char, derived, cat, list, uiState, locked) : '';
    }).join('');

    var intVal = Number((char.stats && char.stats.INT) || 6);
    var techVal = Number((char.stats && char.stats.TECH) || 6);
    var freeRows = '';
    if (char.role === 'Fixer' && char.roleConfig && char.roleConfig.fixerLanguage) {
      freeRows += '<span class="badge badge-ok">Operador: Idioma (' + esc(char.roleConfig.fixerLanguage) + ') Nível 4 (Base ' + (intVal + 4) + ')</span>';
    }
    if (char.role === 'Medtech' && char.roleConfig && char.roleConfig.medtechMedicine) {
      var mm = char.roleConfig.medtechMedicine;
      freeRows += '<span class="badge badge-red">Cirurgia Nível ' + ((mm.surgery || 0) * 2) + ' (Base ' + (techVal + (mm.surgery || 0) * 2) + ')</span>';
      freeRows += '<span class="badge badge-red">Tecnologia Médica Nível ' + ((mm.pharma || 0) + (mm.cryo || 0)) + ' (Base ' + (techVal + (mm.pharma || 0) + (mm.cryo || 0)) + ')</span>';
    }
    if (freeRows) freeRows = '<div class="card-inset" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' + freeRows + '</div>';

    var teach = char.method === 'streetrat'
      ? 'No método <strong>Streetrat</strong>, suas 20 perícias já vêm definidas pela Classe. A <strong>Base</strong> (Atributo + Nível) é o número que você soma ao rolar 1d10.'
      : (char.method === 'edgerunner'
        ? 'Distribua <strong>86 pontos</strong> entre as 20 perícias da sua Classe (mín. 2, máx. 6). Perícias <strong>(x2)</strong> custam 2 pontos por nível.'
        : 'Suas 13 Perícias Básicas começam no Nível 2 (26 pts). Distribua os <strong>60 pontos restantes</strong> em qualquer perícia (máx. 6; <strong>(x2)</strong> custam 2 pts/nível).');

    var rightHtml = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      (char.method === 'edgerunner' ? '<button class="btn btn-sm btn-amber" data-action="edgerunner-auto-skills">Dica do Livro (86 pts)</button>' : '') +
      (!locked ? '<span id="skill-remaining" class="badge ' + (skillStats.remaining === 0 ? 'badge-ok' : (skillStats.remaining < 0 ? 'badge-red' : 'badge-amber')) + '">Restantes: ' + skillStats.remaining + ' / 86 pts</span>' : '') +
    '</div>';

    return stepHead(stepMeta, idx, total, 'Perícias', teach, rightHtml) +
      freeRows +
      window.CPR.UI.pickCarousel('<nav class="skill-subtabs" aria-label="Tipos de perícia">' +
        D.SKILL_CATEGORIES.map(function (c) {
          var active = catFilter === c.id;
          return '<button type="button" class="skill-subtab' + (active ? ' active' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '" data-action="set-skill-cat" data-cat="' + c.id + '">' + esc(c.name) + '</button>';
        }).join('') +
        '<span class="skill-subtab-ink" aria-hidden="true"></span>' +
      '</nav>', 'tipo de perícia') +
      '<div class="skill-decks">' +
        (decks || '<div class="card" style="color:var(--ink-muted);">Nenhuma perícia encontrada.</div>') +
      '</div>';
  }

  function renderStepWeaponsArmor(char, validation, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var pkg = D.ROLE_PACKAGES[char.role];
    var fixedRows = [];
    var locLabels = { body: 'Corpo', head: 'Cabeça', shield: 'Escudo' };

    (pkg.weaponsArmor || []).forEach(function (entry) {
      if (entry.type === 'choice') return;
      if (entry.type === 'weapon') {
        var w = D.RANGED_WEAPONS.find(function (x) { return x.name === entry.name; }) || D.MELEE_WEAPONS.find(function (x) { return x.name === entry.name; });
        fixedRows.push('<tr><td><strong>' + esc(entry.name) + '</strong></td><td>Arma</td><td class="mono">' + (w ? w.damage : '-') + '</td><td class="mono">' + (w ? ('ROF ' + w.rof + (w.mag ? ' | Car. ' + w.mag : '')) : '-') + '</td></tr>');
      } else if (entry.type === 'ammo') {
        fixedRows.push('<tr><td><strong>' + esc(entry.name) + '</strong></td><td>Munição</td><td class="mono">×' + entry.qty + '</td><td>Pronta para uso</td></tr>');
      } else if (entry.type === 'armor') {
        fixedRows.push('<tr><td><strong>' + esc(entry.name) + '</strong></td><td>Armadura (' + esc(locLabels[entry.location] || entry.location) + ')</td><td class="mono">' + (entry.location === 'shield' ? '10 PV' : 'SP 11') + '</td><td>Penalidade 0</td></tr>');
      }
    });

    var choicesHtml = renderRadioChoices(char, pkg.weaponsArmor);
    var d = validation.derived;

    return stepHead(
      stepMeta, idx, total,
      'Armas & Armaduras',
      'Armaduras protegem cabeça e corpo pelo seu <strong>SP (Poder de Parada)</strong> e não acumulam entre si. Escolha suas opções de arsenal abaixo.',
      '<span class="badge badge-red">SP Cabeça ' + d.armor.headSP + ' • SP Corpo ' + d.armor.bodySP + '</span>'
    ) +
    (choicesHtml ? '<div class="card cut-panel-red" style="margin-bottom:16px;"><h3 style="margin-bottom:10px;">Escolhas do Pacote (' + esc(char.role) + ')</h3>' + choicesHtml + '</div>' : '') +
    '<div class="card"><h3 style="margin-bottom:10px;">Itens Fixos Inclusos</h3><table class="cpr-table"><thead><tr><th>Item</th><th>Tipo</th><th>Dano / SP / Qtd</th><th>Detalhes</th></tr></thead><tbody>' + fixedRows.join('') + '</tbody></table></div>';
  }

  function renderStepOutfitHousing(char, validation, uiState, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var pkg = D.ROLE_PACKAGES[char.role];
    var econ = validation.econ;
    var fixedGear = (pkg.gear || []).filter(function (g) { return g.type !== 'choice'; }).map(function (g) {
      return '<span class="badge">' + esc(g.name) + (g.qty > 1 ? ' ×' + g.qty : '') + '</span>';
    }).join('');
    var fashionBadges = (pkg.fashion || []).map(function (f) { return '<span class="badge badge-amber">' + esc(f) + '</span>'; }).join('');
    var gearChoices = renderRadioChoices(char, pkg.gear);

    return stepHead(
      stepMeta, idx, total,
      'Equipamento & 500eb',
      'Você começa com os equipamentos e roupas da Classe, além de <strong>500eb</strong> livres para gastar no Night Market ou guardar.',
      '<span class="badge badge-amber">Caixa: ' + econ.mainRemaining + ' / 500eb</span>'
    ) +
    (gearChoices ? '<div class="card cut-panel-red" style="margin-bottom:16px;"><h3 style="margin-bottom:10px;">Escolhas de Equipamento</h3>' + gearChoices + '</div>' : '') +
    '<div class="card" style="margin-bottom:16px;"><h3 style="margin-bottom:8px;">Equipamentos &amp; Moda Inclusos</h3><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' + fixedGear + '</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + fashionBadges + '</div></div>' +
    renderNightMarketStore(char, validation, uiState, 'Night Market — Gastar seus 500eb Extras (Opcional)');
  }

  function renderStepCyberware(char, validation, uiState, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var pkg = D.ROLE_PACKAGES[char.role];
    var d = validation.derived;
    var cwChoices = renderRadioChoices(char, pkg.cyberware);
    var fixedCw = (pkg.cyberware || []).filter(function (c) { return c.type === 'fixed'; }).map(function (c) {
      var def = D.CYBERWARE.find(function (x) { return x.id === c.id; });
      var slDef = D.CYBERWARE_SLOTS.find(function (s) { return s.id === c.slot; });
      return def ? '<div class="card-inset" style="display:flex;justify-content:space-between;"><span><strong>' + esc(def.name) + '</strong> (' + esc(slDef ? slDef.name : c.slot) + ')</span><span class="mono">' + def.hl + ' HL</span></div>' : '';
    }).join('');

    return stepHead(
      stepMeta, idx, total,
      'Cyberware & Humanidade',
      'Implantes substituem carne por metal e custam <strong>Humanidade (HL)</strong>. Cada dezena perdida reduz seu <strong>EMP em 1</strong>; abaixo de 0, você entra em Ciberpsicose.'
    ) +
    '<div class="card cut-panel-red" style="margin-bottom:16px;"><div class="grid-5">' +
      '<div class="card-inset"><div class="field-label">Base</div><div class="mono" style="font-size:20px;font-weight:700;">' + d.baseHumanity + ' (EMP ' + char.stats.EMP + ')</div></div>' +
      '<div class="card-inset"><div class="field-label">Perda (HL)</div><div class="mono" style="font-size:20px;font-weight:700;color:var(--red-core);">−' + d.cyberware.totalHL + '</div></div>' +
      '<div class="card-inset"><div class="field-label">HUM Atual</div><div class="mono" style="font-size:20px;font-weight:700;">' + d.currentHumanity + ' / ' + d.maxHumanity + '</div></div>' +
      '<div class="card-inset"><div class="field-label">EMP Atual</div><div class="mono" style="font-size:20px;font-weight:700;color:var(--amber-signal);">' + d.currentEMP + '</div></div>' +
    '</div></div>' +
    (cwChoices ? '<div class="card" style="margin-bottom:16px;"><h3 style="margin-bottom:10px;">Escolha da Classe</h3>' + cwChoices + '</div>' : '') +
    '<div class="card" style="margin-bottom:16px;"><h3 style="margin-bottom:10px;">Implantes Fixos da Classe</h3><div style="display:grid;gap:6px;">' + (fixedCw || '<div class="card-inset">Apenas opção escolhida acima.</div>') + '</div></div>' +
    renderRipperdocPanel(char, validation, uiState, 'Clínica Ripperdoc — Instalar Extras (Opcional)') +
    renderSellOutCard(char);
  }

  function renderStepHousing(char, validation, uiState, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var life = D.LIFESTYLES.find(function (l) { return l.id === char.lifestyle; }) || D.LIFESTYLES[0];
    var house = D.HOUSING.find(function (h) { return h.id === char.housing; }) || D.HOUSING[3];

    return stepHead(
      stepMeta, idx, total,
      'Moradia & Estilo de Vida',
      'Escolha onde dormir e como viver. O <strong>1º mês é grátis</strong>; depois, aluguel e estilo de vida são pagos todo mês.',
      '<span class="badge badge-amber">Depois: ' + (house.rent + life.cost) + 'eb/mês</span>'
    ) +
    '<div class="skill-decks">' + stackDecks([
      renderShopDeck('housing', uiState, '', { current: house.id }),
      renderShopDeck('lifestyle', uiState, '', { current: life.id })
    ]) + '</div>' +
    CREDIT_HTML;
  }

  // Complete Package 5 Separate Focused Shopping Steps
  function renderStepBuyWeapons(char, validation, uiState, stepMeta, idx, total) {
    var econ = validation.econ;
    uiState.marketTab = ['ranged', 'melee', 'exotic', 'ammo'].indexOf(uiState.marketTab) !== -1 ? uiState.marketTab : 'ranged';
    return stepHead(
      stepMeta, idx, total,
      'Comprar Armas & Munição',
      'Armas de fogo usam <strong>REF</strong> (Armas Curtas, Armas Longas, Arquearia, Armas Pesadas); armas brancas usam <strong>DEX</strong> (Armas Brancas). Armas <em>Excelentes</em> dão +1 no ataque.',
      '<span class="badge badge-amber">Caixa: ' + econ.mainRemaining + ' / 2.550eb</span>'
    ) +
    renderNightMarketStore(char, validation, uiState, 'Arsenal (Armas & Munições)', ['ranged', 'melee', 'exotic', 'ammo']) +
    '<div style="margin-top:14px;">' + renderInventoryBox(char) + '</div>';
  }

  function renderStepBuyArmor(char, validation, uiState, stepMeta, idx, total) {
    var econ = validation.econ;
    var d = validation.derived;
    uiState.marketTab = 'armor';
    return stepHead(
      stepMeta, idx, total,
      'Comprar Armaduras',
      'Compre proteção para <strong>Corpo</strong> e <strong>Cabeça</strong> separadamente. O SP não acumula, e armaduras pesadas aplicam penalidade em REF, DEX e MOVE.',
      '<span class="badge badge-amber">Caixa: ' + econ.mainRemaining + ' / 2.550eb • Cabeça ' + d.armor.headSP + ' / Corpo ' + d.armor.bodySP + '</span>'
    ) +
    renderNightMarketStore(char, validation, uiState, 'Armaduras', ['armor']) +
    '<div style="margin-top:14px;">' + renderInventoryBox(char) + '</div>';
  }

  function renderStepBuyGear(char, validation, uiState, stepMeta, idx, total) {
    var econ = validation.econ;
    uiState.marketTab = ['gear', 'net'].indexOf(uiState.marketTab) !== -1 ? uiState.marketTab : 'gear';
    return stepHead(
      stepMeta, idx, total,
      'Comprar Equipamentos & Cyberdeck',
      'Equipamentos de sobrevivência, ferramentas (Techscanner, Medscanner, Agent) e, se for Netrunner, seu <strong>Cyberdeck e Programas</strong>.',
      '<span class="badge badge-amber">Caixa: ' + econ.mainRemaining + ' / 2.550eb</span>'
    ) +
    renderNightMarketStore(char, validation, uiState, 'Equipamentos, Drogas & Netrunning', ['gear', 'net']) +
    '<div style="margin-top:14px;">' + renderInventoryBox(char) + '</div>';
  }

  function renderStepBuyFashion(char, validation, uiState, stepMeta, idx, total) {
    var econ = validation.econ;
    uiState.marketTab = 'fashion';
    uiState.cwCategory = 'Fashionware';
    return stepHead(
      stepMeta, idx, total,
      'Moda & Fashionware (800eb)',
      'No Pacote Completo você ganha <strong>800eb exclusivos</strong> para Moda e Fashionware (0 HL). O saldo não gasto aqui é perdido ao finalizar!',
      '<span class="badge badge-red">Moda: ' + econ.fashionRemaining + ' / 800eb</span>'
    ) +
    renderNightMarketStore(char, validation, uiState, 'Roupas & Estilo', ['fashion']) +
    '<div style="margin-top:14px;">' + renderRipperdocPanel(char, validation, uiState, 'Fashionware (0 HL)', ['Fashionware']) + '</div>';
  }

  function renderStepBuyCyberware(char, validation, uiState, stepMeta, idx, total) {
    var D = window.CPR.DATA;
    var econ = validation.econ;
    var d = validation.derived;
    if (uiState.cwCategory === 'Fashionware') uiState.cwCategory = 'Neuralware';
    return stepHead(
      stepMeta, idx, total,
      'Cyberware',
      'Gaste o restante dos seus <strong>2.550eb</strong> em implantes cibernéticos, cuidando da Humanidade/EMP.',
      '<span class="badge badge-amber">Caixa: ' + econ.mainRemaining + 'eb • HUM: ' + d.currentHumanity + '/' + d.maxHumanity + '</span>'
    ) +
    renderRipperdocPanel(char, validation, uiState, 'Clínica Ripperdoc (Pág. 110–116)') +
    renderSellOutCard(char);
  }

  var SHOP = {
    ranged: { title: 'Armas de Fogo', list: 'RANGED_WEAPONS' },
    melee: { title: 'Armas Brancas', list: 'MELEE_WEAPONS' },
    exotic: { title: 'Armas Exóticas', list: 'EXOTIC_WEAPONS' },
    ammo: { title: 'Munição', list: 'AMMUNITION' },
    attach: { title: 'Acessórios', list: 'WEAPON_ATTACHMENTS' },
    armor: { title: 'Armaduras', list: 'ARMOR' },
    gear: { title: 'Equipamentos', list: 'GEAR' },
    drug: { title: 'Drogas', list: 'DRUGS' },
    hardware: { title: 'Hardware', list: 'CYBERDECK_HARDWARE' },
    program: { title: 'Programas', list: 'PROGRAMS' },
    ice: { title: 'Black ICE', list: 'BLACK_ICE' },
    fashion: { title: 'Moda', list: 'FASHION_STYLES' },
    cw: { title: 'Cyberware', list: 'CYBERWARE' },
    housing: { title: 'Moradia', list: 'HOUSING' },
    lifestyle: { title: 'Estilo de Vida', list: 'LIFESTYLES' }
  };

  function findShopItem(kind, id) {
    return window.CPR.DATA[SHOP[kind].list].find(function (x) { return x.id === id; });
  }

  function badge(text, tone) {
    return '<span class="badge' + (tone ? ' badge-' + tone : '') + '">' + esc(text) + '</span>';
  }

  // o que cada tipo de item mostra no card, na ficha e no popup
  function describeShopItem(kind, it) {
    var sk = it.skill && window.CPR.DATA.SKILLS.find(function (s) { return s.id === it.skill; });
    var skillName = sk ? sk.name : it.skill;
    var hands = it.hands ? String(it.hands) + (String(it.hands) === '1' ? ' mão' : ' mãos') : '';

    if (kind === 'ranged' || kind === 'melee') {
      var base = ' data-action="buy-weapon" data-kind="' + kind + '" data-id="' + it.id + '" data-q="';
      var isGun = kind === 'ranged';
      return {
        tags: badge(it.damage, 'red') + (isGun ? badge('Car. ' + it.mag) + badge(it.ammoType) : badge('ROF ' + it.rof) + badge(hands)),
        meta: badge(skillName) + badge('ROF ' + it.rof) + badge(hands) + (it.concealable ? badge('Ocultável', 'amber') : ''),
        sub: it.examples,
        desc: it.examples + (isGun && it.features !== 'Nenhum' ? ' • ' + it.features : ''),
        options: [
          { q: 'poor', label: 'Pobre', cost: it.poorCost, note: (isGun ? 'Emperra' : 'Falha') + ' com um 1 natural no ataque.', attrs: base + 'poor"' },
          { q: 'standard', label: 'Padrão', cost: it.cost, note: 'Sem bônus nem penalidade.', attrs: base + 'standard"' },
          { q: 'excellent', label: 'Excelente', cost: it.excellentCost, note: '+1 nos testes de Ataque.', attrs: base + 'excellent"' }
        ]
      };
    }

    var single = function (attrs) {
      return [{ q: 'standard', label: 'Comprar', cost: it.cost, note: 'Adiciona ao seu inventário.', attrs: attrs }];
    };

    if (kind === 'exotic') {
      return {
        tags: badge(it.damage, 'red') + badge('ROF ' + it.rof) + badge(it.priceCat, 'amber'),
        meta: badge(skillName) + badge('ROF ' + it.rof),
        sub: it.desc,
        desc: it.desc,
        options: single(' data-action="buy-weapon" data-kind="exotic" data-id="' + it.id + '" data-q="standard"')
      };
    }

    var attr = function (action, data) {
      return ' data-action="' + action + '"' + Object.keys(data).map(function (k) { return ' data-' + k + '="' + esc(data[k]) + '"'; }).join('');
    };

    if (kind === 'armor') {
      var locNames = { body: 'Corpo', head: 'Cabeça', shield: 'Escudo' };
      return {
        tags: badge(it.hp ? it.hp + ' PV' : 'SP ' + it.sp, 'red') + badge('Penal. ' + (it.penalty || 0)),
        meta: badge(it.priceCat, 'amber'),
        sub: it.desc,
        desc: it.desc,
        options: it.locations.map(function (loc) {
          return { q: 'standard', label: locNames[loc], cost: it.cost, note: loc === 'shield' ? 'Ocupa 1 mão.' : 'Equipar nesta parte.', attrs: attr('buy-armor', { id: it.id, loc: loc }) };
        })
      };
    }

    if (kind === 'gear') {
      return {
        tags: badge(it.slots ? it.slots + ' slots' : 'Equipamento', 'red'),
        meta: badge('Equipamento'),
        sub: it.desc,
        desc: it.desc,
        options: single(attr('buy-gear', { id: it.id, name: it.name, cost: it.cost }))
      };
    }

    if (kind === 'drug') {
      return {
        tags: badge('Droga', 'red') + badge(it.duration) + badge('DV' + it.dv, 'amber'),
        meta: badge('Duração ' + it.duration) + badge('DV' + it.dv, 'amber'),
        sub: it.desc,
        desc: it.desc,
        options: single(attr('buy-gear', { id: 'drug_' + it.id, name: it.name + ' (Dose)', cost: it.cost }))
      };
    }

    if (kind === 'hardware' || kind === 'program' || kind === 'ice') {
      var cat = kind === 'hardware' ? 'Hardware' : (kind === 'ice' ? 'Black ICE' : it.category);
      var nums = '';
      if (kind === 'ice') nums += badge('PER ' + it.per) + badge('SPD ' + it.spd);
      if (kind !== 'hardware') nums += badge('ATK ' + it.atk) + badge('DEF ' + it.def) + badge('REZ ' + it.rez);
      return {
        tags: badge(it.slots + (it.slots > 1 ? ' slots' : ' slot'), 'red') + badge(kind === 'ice' ? it.category.replace('Black ICE ', '') : cat),
        meta: nums || badge(cat),
        sub: kind === 'hardware' ? 'Hardware de Cyberdeck' : it.category,
        desc: it.desc,
        options: single(attr('buy-program', { id: it.id, name: it.name, cost: it.cost, slots: it.slots, cat: cat }))
      };
    }

    if (kind === 'fashion') {
      var pieces = window.CPR.DATA.FASHION_ITEMS;
      return {
        tags: badge(pieces.length + ' peças', 'red'),
        meta: badge('Moda'),
        sub: it.desc,
        desc: it.desc,
        options: pieces.map(function (piece) {
          return { q: 'standard', label: piece, cost: it.prices[piece], attrs: attr('buy-fashion', { style: it.name, item: piece, cost: it.prices[piece] }) };
        })
      };
    }

    if (kind === 'cw') {
      return {
        tags: badge(it.hl + ' HL', 'red') + badge(it.slots + ' slot(s)') + badge(it.install, 'amber'),
        meta: (it.isFoundational ? badge('Base', 'amber') : '') + (it.paired ? badge('Pareado', 'red') : '') + badge(it.hl + ' HL (' + it.hlDice + ')') + badge(it.install),
        sub: it.desc,
        desc: it.desc,
        options: it.targetSlots.map(function (slot) {
          var def = window.CPR.DATA.CYBERWARE_SLOTS.find(function (x) { return x.id === slot; });
          return { q: 'standard', label: it.targetSlots.length > 1 && def ? def.name : 'Instalar', cost: it.cost, note: it.hl + ' HL de Humanidade.', attrs: attr('install-cw', { id: it.id, slot: slot }) };
        })
      };
    }

    if (kind === 'housing' || kind === 'lifestyle') {
      var monthly = kind === 'housing' ? it.rent : it.cost;
      return {
        tags: kind === 'housing' && it.buy ? badge('Compra ' + it.buy + 'eb') : badge('Mensal'),
        meta: badge(monthly + 'eb/mês', 'amber'),
        sub: it.desc,
        desc: it.desc,
        options: [{ q: 'excellent', label: 'Escolher', cost: monthly, costText: monthly + 'eb/mês', note: '1º mês grátis.', attrs: attr(kind === 'housing' ? 'set-housing' : 'set-lifestyle', { id: it.id }) }]
      };
    }

    if (kind === 'ammo') {
      return {
        tags: badge('×' + it.unit, 'red'),
        meta: badge(it.types),
        sub: it.types,
        desc: it.desc,
        options: single(' data-action="buy-ammo" data-id="' + it.id + '"')
      };
    }

    return {
      tags: badge(it.slots + (it.slots > 1 ? ' slots' : ' slot'), 'red'),
      meta: badge(it.eligible),
      sub: it.eligible,
      desc: it.desc,
      options: single(' data-action="buy-gear" data-id="att_' + it.id + '" data-name="' + esc(it.name) + ' (Mod)" data-cost="' + it.cost + '"')
    };
  }

  function renderItemArt(it) {
    if (it.glyph) {
      return '<div class="weapon-glyph" aria-hidden="true"><span data-glyph="' + esc(it.glyph) + '">' + esc(it.glyph) + '</span></div>';
    }
    var body = (window.CPR.DATA.ICONS || {})[it.icon];
    return '<div class="weapon-glyph item-art" aria-hidden="true">' +
      (body ? '<svg viewBox="0 0 512 512" fill="currentColor">' + body + '</svg>' : '<span class="item-art-empty">sem imagem</span>') +
    '</div>';
  }

  function renderShopLegend(kind, id) {
    var it = id && findShopItem(kind, id);
    if (!it) return '<div class="skill-wheel-hint">// passe o mouse para ver a ficha • clique no item do centro para ver as opções</div>';
    var info = describeShopItem(kind, it);
    return '<div class="card stat-wheel-legend skill-wheel-legend">' +
      '<div class="stat-wheel-legend-head">' +
        '<h3 class="stat-wheel-legend-title" data-text="' + esc(it.name) + '">' + esc(it.name) + '</h3>' +
        '<div class="stat-wheel-legend-badges">' + info.meta + '</div>' +
      '</div>' +
      '<p class="stat-wheel-legend-desc">' + esc(info.desc) + '</p>' +
    '</div>';
  }

  function priceLine(options) {
    var costs = options.map(function (o) { return o.cost; });
    var min = Math.min.apply(null, costs);
    var same = costs.every(function (v) { return v === min; });
    return (same ? 'Preço' : 'A partir de') + ' <strong class="mono">' + (options[0].costText || min + 'eb') + '</strong>';
  }

  function renderShopDeck(kind, uiState, search, opts) {
    opts = opts || {};
    var title = opts.title || SHOP[kind].title;
    var cat = opts.key || 'shop-' + kind;
    var list = (opts.list || window.CPR.DATA[SHOP[kind].list]).filter(function (x) { return !search || x.name.toLowerCase().indexOf(search) !== -1; });
    var len = list.length;
    if (!len) return '<section class="skill-deck-group"><div class="skill-deck card" style="color:var(--ink-muted);">' + esc(title) + ': nada encontrado.</div></section>';
    uiState.skillWheel = uiState.skillWheel || {};
    if (uiState.skillWheel[cat] === undefined && opts.current) {
      uiState.skillWheel[cat] = Math.max(0, list.findIndex(function (x) { return x.id === opts.current; }));
    }
    var activeIdx = (uiState.skillWheel[cat] || 0) % len;
    uiState.skillWheel[cat] = activeIdx;

    var cards = list.map(function (it, i) {
      var info = describeShopItem(kind, it);
      var off = window.CPR.UI.statWheelOffset(i, activeIdx, len);
      var isCenter = off === 0;
      var posCls = isCenter ? 'is-center' : (off === -1 ? 'is-prev' : (off === 1 ? 'is-next' : (off < 0 ? 'is-far-left' : 'is-far-right')));
      var isCurrent = !!opts.current && it.id === opts.current;
      return '<div class="card stat-wheel-card skill-wheel-card weapon-card ' + (isCurrent ? 'is-current ' : '') + posCls + '" data-kind="' + kind + '" data-skill-idx="' + i + '" data-skill-id="' + it.id + '"' +
        (isCenter ? ' data-action="open-weapon"' : ' data-action="skill-wheel-goto" data-idx="' + i + '"') +
        ' role="option" tabindex="' + (isCenter ? '0' : '-1') + '" aria-selected="' + (isCenter ? 'true' : 'false') + '">' +
        renderItemArt(it) +
        '<span class="stat-wheel-abbr skill-wheel-name" data-text="' + esc(it.name) + '">' + esc(it.name) + '</span>' +
        '<div class="skill-wheel-tags">' + (isCurrent ? badge('Atual', 'ok') : '') + info.tags + '</div>' +
        '<div class="skill-wheel-base">' + priceLine(info.options) + '</div>' +
      '</div>';
    }).join('');

    var arrow = function (delta) {
      return '<button type="button" class="stat-wheel-arrow" data-action="skill-wheel-step" data-delta="' + delta + '" aria-label="' + (delta < 0 ? 'Item anterior' : 'Próximo item') + '"' +
        (len < 2 ? ' disabled' : '') + '>' + (delta < 0 ? '&lsaquo;' : '&rsaquo;') + '</button>';
    };

    return '<section class="skill-deck-group" data-cat="' + cat + '" data-shop="' + kind + '">' +
      '<div class="stat-wheel-shell skill-deck">' +
        '<div class="skill-deck-head">' +
          '<h3 class="skill-deck-title" data-text="' + esc(title) + '">' + esc(title) + '</h3>' +
          '<span class="badge skill-deck-counter mono">' + (activeIdx + 1) + ' / ' + len + '</span>' +
        '</div>' +
        '<div class="stat-wheel-stage">' +
          arrow(-1) +
          '<div class="stat-wheel-viewport skill-wheel-viewport weapon-wheel-viewport" role="listbox" aria-label="' + esc(title) + '">' + cards + '</div>' +
          arrow(1) +
        '</div>' +
      '</div>' +
      '<div class="skill-wheel-legend-slot" aria-live="polite">' + renderShopLegend(kind, null) + '</div>' +
    '</section>';
  }

  function openShopDialog(kind, id) {
    var it = findShopItem(kind, id);
    if (!it) return;
    var info = describeShopItem(kind, it);

    var dlg = document.createElement('dialog');
    dlg.className = 'weapon-dialog';
    dlg.setAttribute('aria-label', 'Comprar ' + it.name);
    dlg.innerHTML =
      '<div class="weapon-dialog-box">' +
        '<button type="button" class="weapon-dialog-close" aria-label="Fechar">&times;</button>' +
        '<div class="weapon-dialog-tag">NIGHT MARKET // ' + esc(SHOP[kind].title.toUpperCase()) + '</div>' +
        renderItemArt(it) +
        '<h3 class="weapon-dialog-title">' + esc(it.name) + '</h3>' +
        '<p class="weapon-dialog-sub">' + esc(info.sub) + '</p>' +
        '<div class="skill-wheel-tags">' + info.tags + '</div>' +
        (kind !== 'ranged' && kind !== 'melee' && info.desc !== info.sub ? '<p class="weapon-dialog-sub">' + esc(info.desc) + '</p>' : '') +
        '<div class="weapon-quality-row' + (info.options.length === 1 ? ' is-single' : (info.options.length % 3 ? ' is-pair' : '')) + '">' +
          info.options.map(function (o) {
            return '<button type="button" class="weapon-quality is-' + o.q + '"' + o.attrs + '>' +
              '<span class="weapon-quality-name">' + o.label + '</span>' +
              '<span class="weapon-quality-cost mono">' + (o.costText || o.cost + 'eb') + '</span>' +
              (o.note ? '<span class="weapon-quality-note">' + o.note + '</span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    // clique no fundo, no X ou numa opção fecha (a compra é tratada pelo data-action)
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('button')) dlg.close();
    });
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  var CREDIT_HTML = '<p class="arsenal-credit">Silhuetas de itens: Lorc, Delapouite e colaboradores • <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> • <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a></p>';

  function renderSubtabs(label, action, attrName, tabs, activeId) {
    return window.CPR.UI.pickCarousel('<nav class="skill-subtabs" aria-label="' + esc(label) + '">' +
      tabs.map(function (t) {
        var active = activeId === t.id;
        return '<button type="button" class="skill-subtab' + (active ? ' active' : '') + '" aria-pressed="' + (active ? 'true' : 'false') + '" data-action="' + action + '" data-' + attrName + '="' + t.id + '">' + esc(t.label) + '</button>';
      }).join('') +
      '<span class="skill-subtab-ink" aria-hidden="true"></span>' +
    '</nav>', 'categoria');
  }

  function stackDecks(decks) {
    return '<div class="skill-deck-group deck-stack">' + decks.join('') + '</div>';
  }

  function renderNightMarketStore(char, validation, uiState, title, allowedTabs) {
    var allTabs = [
      { id: 'ranged', label: 'Armas de Fogo' },
      { id: 'melee', label: 'Armas Brancas' },
      { id: 'exotic', label: 'Exóticas' },
      { id: 'ammo', label: 'Munição & Acessórios' },
      { id: 'armor', label: 'Armaduras' },
      { id: 'gear', label: 'Equipamentos & Drogas' },
      { id: 'fashion', label: 'Moda' },
      { id: 'net', label: 'Cyberdeck & Programas' }
    ];
    var tabs = allowedTabs ? allTabs.filter(function (t) { return allowedTabs.indexOf(t.id) !== -1; }) : allTabs;
    var tab = uiState.marketTab || tabs[0].id;
    if (tabs.every(function (t) { return t.id !== tab; })) tab = tabs[0].id;
    var search = (uiState.marketSearch || '').toLowerCase();
    var deck = function (kind) { return renderShopDeck(kind, uiState, search); };
    var groups = { ammo: ['ammo', 'attach'], gear: ['gear', 'drug'], net: ['hardware', 'program', 'ice'] };

    return (allowedTabs ? '' : '<h3 class="shop-title">' + esc(title) + '</h3>') +
      (tabs.length > 1 ? renderSubtabs(title, 'set-market-tab', 'tab', tabs, tab) : '') +
      '<div class="arsenal-search"><input type="text" id="inp-market-search" placeholder="Filtrar..." value="' + esc(uiState.marketSearch || '') + '" style="max-width:220px;"></div>' +
      '<div class="skill-decks">' + (groups[tab] ? stackDecks(groups[tab].map(deck)) : deck(tab)) + '</div>' +
      CREDIT_HTML;
  }

  function renderInventoryBox(char) {
    var invList = [];
    var qLabels = { poor: 'Pobre', standard: 'Padrão', excellent: 'Excelente' };
    var locLabels = { body: 'Corpo', head: 'Cabeça', shield: 'Escudo' };
    (char.weapons || []).forEach(function (w, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(w.name) + '</strong> (' + esc(qLabels[w.quality] || w.quality) + ') — ' + w.cost + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="weapons" data-idx="' + i + '">Vender</button></div>'); });
    (char.armor || []).forEach(function (a, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(a.name) + '</strong> [' + esc(locLabels[a.location] || a.location) + '] — ' + a.cost + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="armor" data-idx="' + i + '">Vender</button></div>'); });
    (char.gear || []).forEach(function (g, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(g.name) + '</strong> ×' + (g.qty || 1) + ' — ' + (g.cost * (g.qty || 1)) + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="gear" data-idx="' + i + '">Vender</button></div>'); });
    (char.ammo || []).forEach(function (am, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(am.name) + '</strong> — ' + am.cost + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="ammo" data-idx="' + i + '">Vender</button></div>'); });
    (char.fashion || []).forEach(function (f, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(f.name) + '</strong> (Moda) — ' + f.cost + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="fashion" data-idx="' + i + '">Vender</button></div>'); });
    (char.cyberdeckLoadout || []).forEach(function (p, i) { invList.push('<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(p.name) + '</strong> (' + p.slots + ' slots) — ' + p.cost + 'eb</span><button class="btn btn-sm" data-action="rem-item" data-list="cyberdeckLoadout" data-idx="' + i + '">Remover</button></div>'); });
    return '<div class="card"><h3 style="margin-bottom:10px;">Itens Comprados (' + invList.length + ')</h3><div style="display:grid;gap:6px;max-height:220px;overflow-y:auto;">' + (invList.length ? invList.join('') : '<div style="color:var(--ink-muted);font-size:13px;">Nenhum item comprado ainda.</div>') + '</div></div>';
  }

  function renderRipperdocPanel(char, validation, uiState, title, allowedCats) {
    var D = window.CPR.DATA;
    var cwSum = validation.derived.cyberware;
    var cats = allowedCats || ['Neuralware', 'Cyberoptics', 'Cyberaudio', 'Internal', 'External', 'Cyberlimbs', 'Borgware'];
    var catLabels = {
      Fashionware: 'Fashionware',
      Neuralware: 'Neuralware',
      Cyberoptics: 'Ciberóptica',
      Cyberaudio: 'Ciberáudio',
      Internal: 'Interno',
      External: 'Externo',
      Cyberlimbs: 'Cibermembros',
      Borgware: 'Borgware'
    };
    var cat = uiState.cwCategory || cats[0];
    if (cats.indexOf(cat) === -1) cat = cats[0];

    var warnHtml = cwSum.warnings.length
      ? '<div class="card-inset" style="border-color:var(--red-core);background:var(--red-dim);margin-bottom:12px;font-size:13px;">' + cwSum.warnings.map(function (w) { return '<div>⚠ ' + esc(w) + '</div>'; }).join('') + '</div>'
      : '';

    var installedHtml = cwSum.installed.filter(function (inst) { return inst.source === 'purchased'; }).map(function (inst) {
      var slDef = D.CYBERWARE_SLOTS.find(function (x) { return x.id === inst.slot; });
      return '<div class="card-inset" style="display:flex;justify-content:space-between;align-items:center;"><span><strong>' + esc(inst.def.name) + '</strong> <span class="badge">' + esc(slDef ? slDef.name : inst.slot) + '</span> (' + inst.def.hl + ' HL | ' + inst.def.cost + 'eb)</span><button class="btn btn-sm" data-action="remove-cw" data-uid="' + esc(inst.uid) + '">Remover</button></div>';
    }).join('');

    var tabbed = cats.length > 1;
    var items = D.CYBERWARE.filter(function (c) { return c.category === cat; });

    return '<div style="margin-bottom:16px;"><h3 class="shop-title">' + esc(title) + '</h3>' + warnHtml +
      (tabbed ? renderSubtabs(title, 'set-cw-cat', 'cat', cats.map(function (c) { return { id: c, label: catLabels[c] || c }; }), cat) : '') +
      '<div class="skill-decks">' +
        renderShopDeck('cw', uiState, '', { title: catLabels[cat] || cat, key: 'shop-cw-' + cat, list: items }) +
      '</div>' +
      (installedHtml ? '<div class="card"><h4 style="margin-bottom:6px;font-size:13px;">Instalados Extras</h4><div style="display:grid;gap:6px;">' + installedHtml + '</div></div>' : '') +
      (tabbed ? CREDIT_HTML : '') +
    '</div>';
  }

  function renderSellOutCard(char) {
    var D = window.CPR.DATA;
    var so = char.sellOut || {};
    return '<div class="card" style="border-color:rgba(255,184,0,0.4);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<h3 style="color:var(--amber-signal);">Ficou sem Edinhos? — Vender a Alma (Pág. 118)</h3>' +
        '<label class="sellout-switch"><input type="checkbox" id="chk-sellout"' + (so.enabled ? ' checked' : '') + '> <span>Ativar (+1.500eb em Cyberware + Neural Link)</span></label>' +
      '</div>' +
      (so.enabled ? '<div class="grid-2" style="margin-top:10px;"><div><label class="field-label">Empregador</label><select data-field="sellOut.employer">' + D.SELL_OUT.employers.map(function (em) { return '<option value="' + em.id + '"' + (so.employer === em.id ? ' selected' : '') + '>' + esc(em.name) + '</option>'; }).join('') + '</select></div><div><label class="field-label">Armadilha</label><select data-field="sellOut.catchText">' + D.SELL_OUT.catches.map(function (ct) { return '<option value="' + esc(ct) + '"' + (so.catchText === ct ? ' selected' : '') + '>' + esc(ct) + '</option>'; }).join('') + '</select></div></div>' : '') +
    '</div>';
  }

  window.CPR.UI.renderStepSkills = renderStepSkills;
  window.CPR.UI.renderShopLegend = renderShopLegend;
  window.CPR.UI.openShopDialog = openShopDialog;
  window.CPR.UI.renderSkillWheelLegend = renderSkillWheelLegend;
  window.CPR.UI.getSkillValues = getSkillValues;
  window.CPR.UI.renderSkillBase = renderSkillBase;
  window.CPR.UI.renderStepWeaponsArmor = renderStepWeaponsArmor;
  window.CPR.UI.renderStepOutfitHousing = renderStepOutfitHousing;
  window.CPR.UI.renderStepCyberware = renderStepCyberware;
  window.CPR.UI.renderStepBuyWeapons = renderStepBuyWeapons;
  window.CPR.UI.renderStepBuyArmor = renderStepBuyArmor;
  window.CPR.UI.renderStepBuyGear = renderStepBuyGear;
  window.CPR.UI.renderStepBuyFashion = renderStepBuyFashion;
  window.CPR.UI.renderStepBuyCyberware = renderStepBuyCyberware;
  window.CPR.UI.renderStepHousing = renderStepHousing;
})();
