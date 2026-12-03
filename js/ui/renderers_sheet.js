(function () {
  window.CPR = window.CPR || {};
  window.CPR.UI = window.CPR.UI || {};

  function esc(str) {
    return window.CPR.UI.esc(str);
  }

  function getCompiledWeapons(char) {
    var D = window.CPR.DATA;
    var list = [];
    function pushByName(name) {
      var r = D.RANGED_WEAPONS.find(function (w) { return w.name === name; });
      if (r) { list.push({ name: r.name, skill: r.skill, dmg: r.damage, mag: r.mag, rof: r.rof, notes: r.features }); return; }
      var m = D.MELEE_WEAPONS.find(function (w) { return w.name === name; });
      if (m) { list.push({ name: m.name, skill: m.skill, dmg: m.damage, mag: '-', rof: m.rof, notes: m.examples }); return; }
      var e = D.EXOTIC_WEAPONS.find(function (w) { return w.name === name; });
      if (e) { list.push({ name: e.name, skill: e.skill, dmg: e.damage, mag: '-', rof: e.rof, notes: e.desc }); }
    }

    if (char.method !== 'complete') {
      var pkg = D.ROLE_PACKAGES[char.role];
      (pkg.weaponsArmor || []).forEach(function (w) {
        if (w.type === 'weapon') pushByName(w.name);
        else if (w.type === 'choice') {
          var idx = (char.packageChoices && char.packageChoices[w.id]) || 0;
          var opt = w.options[idx] || w.options[0];
          if (opt && opt.items) opt.items.forEach(function (it) { if (it.type === 'weapon') pushByName(it.name); });
        }
      });
    }
    (char.weapons || []).forEach(function (w) {
      var qLabel = w.quality === 'excellent' ? 'Excelente' : (w.quality === 'poor' ? 'Pobre' : '');
      list.push({ name: w.name + (qLabel ? ' (' + qLabel + ')' : ''), skill: w.skill, dmg: w.damage, mag: w.mag || '-', rof: w.rof, notes: w.quality === 'excellent' ? '+1 Ataque' : (w.quality === 'poor' ? 'Trava em 1' : (w.features || '')) });
    });
    return list;
  }

  function getCompiledGearAndAmmo(char) {
    var D = window.CPR.DATA;
    var gear = [];
    var ammo = [];
    var fashion = [];

    if (char.method !== 'complete') {
      var pkg = D.ROLE_PACKAGES[char.role];
      (pkg.weaponsArmor || []).forEach(function (w) {
        if (w.type === 'ammo') ammo.push(w.name + ' x' + w.qty);
        else if (w.type === 'choice') {
          var idx = (char.packageChoices && char.packageChoices[w.id]) || 0;
          var opt = w.options[idx] || w.options[0];
          if (opt && opt.items) opt.items.forEach(function (it) { if (it.type === 'ammo') ammo.push(it.name + ' x' + it.qty); });
        }
      });
      (pkg.gear || []).forEach(function (g) {
        if (g.type === 'choice') {
          var idx = (char.packageChoices && char.packageChoices[g.id]) || 0;
          var opt = g.options[idx] || g.options[0];
          if (opt && opt.items) opt.items.forEach(function (it) { gear.push(it.name + (it.qty > 1 ? ' x' + it.qty : '')); });
        } else {
          gear.push(g.name + (g.qty > 1 ? ' x' + g.qty : ''));
        }
      });
      (pkg.fashion || []).forEach(function (f) { fashion.push(f); });
    }
    (char.gear || []).forEach(function (g) { gear.push(g.name + (g.qty > 1 ? ' x' + g.qty : '')); });
    (char.ammo || []).forEach(function (a) { ammo.push(a.name); });
    (char.fashion || []).forEach(function (f) { fashion.push(f.name); });
    return { gear: gear, ammo: ammo, fashion: fashion };
  }

  function renderStep8(char, validation) {
    var D = window.CPR.DATA;
    var E = window.CPR.ENGINE;
    var derived = validation.derived;
    var econ = validation.econ;
    var rt = char.sheetRuntime || {};
    var curHP = rt.currentHP != null ? rt.currentHP : derived.maxHP;
    var curLUCK = rt.currentLUCK != null ? rt.currentLUCK : char.stats.LUCK;
    var roleObj = D.ROLES.find(function (r) { return r.id === char.role; }) || D.ROLES[0];
    var bonuses = E.getGearSkillBonuses(char, derived.cyberware);

    var portraitHtml = char.portraitDataUrl
      ? '<img src="' + esc(char.portraitDataUrl) + '" alt="Retrato" style="width:100%;height:100%;object-fit:cover;">'
      : '<div style="font-size:11px;color:var(--ink-muted);text-align:center;">SEM RETRATO</div>';

    // Page 1: STATs
    var statOrder = E.STAT_ORDER;
    var statBoxes = statOrder.map(function (s) {
      var base = char.stats[s];
      var eff = base;
      if (s === 'REF') eff = derived.effectiveREF;
      else if (s === 'DEX') eff = derived.effectiveDEX;
      else if (s === 'MOVE') eff = derived.effectiveMOVE;
      else if (s === 'BODY') eff = derived.effectiveBODY;
      else if (s === 'EMP') eff = derived.currentEMP;
      var display = eff !== base ? (eff + ' / ' + base) : String(base);
      return '<div class="sheet-box" style="text-align:center;padding:6px;">' +
        '<div style="font-size:10px;font-weight:700;color:var(--red-core);">' + s + '</div>' +
        '<div class="mono" style="font-size:17px;font-weight:700;">' + display + '</div>' +
      '</div>';
    }).join('');

    // Weapons
    var weapons = getCompiledWeapons(char);
    var weaponRows = weapons.map(function (w) {
      var skDef = D.SKILLS.find(function (s) { return s.id === w.skill; }) || { stat: 'REF' };
      var statVal = skDef.stat === 'DEX' ? derived.effectiveDEX : derived.effectiveREF;
      var skLvl = Number((char.skills && char.skills[w.skill]) || 0);
      var atkBase = statVal + skLvl + (w.notes.indexOf('+1 Ataque') !== -1 ? 1 : 0);
      var diceMatch = String(w.dmg).match(/^(\d+)d6/);
      var diceN = diceMatch ? Number(diceMatch[1]) : 0;
      return '<tr>' +
        '<td><strong>' + esc(w.name) + '</strong></td>' +
        '<td class="mono">' + esc(w.dmg) + '</td>' +
        '<td class="mono">' + esc(w.mag) + '</td>' +
        '<td class="mono">' + w.rof + '</td>' +
        '<td style="font-size:11px;">' + esc(w.notes) + '</td>' +
        '<td class="no-print">' +
          '<button class="btn btn-sm btn-cyan" data-action="roll-check" data-label="Ataque: ' + esc(w.name) + '" data-mod="' + atkBase + '">Atq +' + atkBase + '</button> ' +
          (diceN ? '<button class="btn btn-sm btn-primary" data-action="roll-dmg" data-label="Dano: ' + esc(w.name) + '" data-dice="' + diceN + '">' + diceN + 'd6</button>' : '') +
        '</td>' +
      '</tr>';
    }).join('');

    // Skills grouped by category
    var skillGroupsHtml = D.SKILL_CATEGORIES.map(function (cat) {
      var catSkills = D.SKILLS.filter(function (s) { return s.category === cat.id; });
      var rows = catSkills.map(function (sk) {
        var lvl = Number((char.skills && char.skills[sk.id]) || 0);
        if (sk.id === 'Language (Streetslang)') lvl = Math.max(2, lvl);
        var st = sk.stat === 'EMP' ? derived.currentEMP
          : (sk.stat === 'REF' ? derived.effectiveREF
          : (sk.stat === 'DEX' ? derived.effectiveDEX
          : (sk.stat === 'MOVE' ? derived.effectiveMOVE
          : (sk.stat === 'BODY' ? derived.effectiveBODY : Number(char.stats[sk.stat] || 0)))));
        var bonus = bonuses[sk.id] || 0;
        var base = st + lvl + bonus;
        var spec = (sk.specializable && char.skillSpecializations && char.skillSpecializations[sk.id]) ? ' (' + char.skillSpecializations[sk.id] + ')' : '';
        return '<tr>' +
          '<td style="padding:3px 6px;">' + esc(sk.name + spec) + (sk.x2 ? ' (x2)' : '') + '</td>' +
          '<td class="mono" style="padding:3px 6px;text-align:center;">' + lvl + '</td>' +
          '<td class="mono" style="padding:3px 6px;text-align:center;">' + st + '</td>' +
          '<td class="mono" style="padding:3px 6px;text-align:center;font-weight:700;">' + base + '</td>' +
          '<td class="no-print" style="padding:2px 4px;"><button class="btn btn-sm" style="padding:2px 6px;font-size:10px;" data-action="roll-check" data-label="' + esc(sk.name) + '" data-mod="' + base + '">1d10</button></td>' +
        '</tr>';
      }).join('');
      return '<div class="sheet-box" style="margin-bottom:10px;">' +
        '<div class="sheet-box-title">' + esc(cat.name) + '</div>' +
        '<table class="cpr-table" style="font-size:11px;"><thead><tr><th>Perícia</th><th>NV</th><th>ATR</th><th>BASE</th><th class="no-print"></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '</div>';
    }).join('');

    // Page 2: Lifepath + Gear + Housing + Role Extras
    var gen = char.lifepath.general;
    var compiled = getCompiledGearAndAmmo(char);
    var lifeObj = D.LIFESTYLES.find(function (l) { return l.id === char.lifestyle; }) || D.LIFESTYLES[0];
    var houseObj = D.HOUSING.find(function (h) { return h.id === char.housing; }) || D.HOUSING[3];
    var roleLP = (D.LIFEPATH_ROLES[char.role] || []).map(function (f) {
      if (f.condition && char.lifepath.roleSpecific[f.condition.key] !== f.condition.value) return '';
      var v = char.lifepath.roleSpecific[f.key] || f.options[0];
      return '<div><strong>' + esc(f.label) + ':</strong> ' + esc(v) + '</div>';
    }).join('');

    // Page 3: Cyberware Slots
    var cwSum = derived.cyberware;
    var slotPanels = D.CYBERWARE_SLOTS.map(function (sl) {
      var items = cwSum.installed.filter(function (i) { return i.slot === sl.id; });
      return '<div class="sheet-box">' +
        '<div class="sheet-box-title">' + esc(sl.name) + ' (' + items.length + ')</div>' +
        (items.length
          ? items.map(function (it) {
              return '<div style="font-size:12px;border-bottom:1px solid var(--border-subtle);padding:3px 0;"><strong>' + esc(it.def.name) + '</strong> <span style="color:var(--ink-secondary);">— ' + esc(it.def.desc) + '</span></div>';
            }).join('')
          : '<div style="font-size:11px;color:var(--ink-muted);">Vazio</div>') +
      '</div>';
    }).join('');

    var empObj = char.sellOut && char.sellOut.enabled ? (D.SELL_OUT.employers.find(function (em) { return em.id === char.sellOut.employer; }) || null) : null;

    return '' +
      '<div class="stage-header sheet-toolbar">' +
        '<div>' +
          '<h2>08 // Ficha Oficial Cyberpunk RED (3 Páginas)</h2>' +
          '<p>Clique em qualquer Perícia ou Arma para rolar 1d10 explosivo / dano diretamente no Rolador de Dados.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button class="btn btn-sm" data-action="reset-runtime">Restaurar PV &amp; Sorte</button>' +
          '<button class="btn btn-cyan" data-action="export-json">Exportar JSON</button>' +
          '<button class="btn btn-primary" data-action="print-sheet">Imprimir / Salvar PDF</button>' +
        '</div>' +
      '</div>' +
      '<div id="official-sheet-container">' +
        // PAGE 1
        '<div class="sheet-page">' +
          '<div class="sheet-page-banner">CYBERPUNK RED // PÁGINA 1 — COMBATE &amp; PERÍCIAS</div>' +
          '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:12px;">' +
            '<div class="sheet-box" style="width:110px;height:132px;display:flex;align-items:center;justify-content:center;padding:0;overflow:hidden;">' + portraitHtml + '</div>' +
            '<div style="flex:1;min-width:220px;display:grid;gap:8px;">' +
              '<div class="grid-3">' +
                '<div class="sheet-box"><div class="sheet-box-title">Codinome</div><strong style="font-size:16px;">' + esc(char.handle || 'Sem Codinome') + '</strong></div>' +
                '<div class="sheet-box"><div class="sheet-box-title">Classe</div><strong>' + esc(char.role) + '</strong></div>' +
                '<div class="sheet-box"><div class="sheet-box-title">Habilidade de Classe</div><strong>' + esc(roleObj.roleAbilityName) + ' (Rank 4)</strong></div>' +
              '</div>' +
              '<div class="grid-5" style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;">' + statBoxes + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="grid-3" style="margin-bottom:12px;">' +
            '<div class="sheet-box">' +
              '<div class="sheet-box-title">Pontos de Vida &amp; Estado</div>' +
              '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">' +
                '<label style="font-size:12px;">PV Atual:</label>' +
                '<input type="number" style="width:70px;padding:4px;" data-field="sheetRuntime.currentHP" value="' + curHP + '">' +
                '<span class="mono">/ ' + derived.maxHP + '</span>' +
              '</div>' +
              '<div style="font-size:12px;"><strong>Gravemente Ferido (&lt;' + derived.seriouslyWounded + '):</strong> -2 em todas as ações</div>' +
              '<div style="font-size:12px;"><strong>Teste de Morte:</strong> ' + derived.deathSave + '</div>' +
            '</div>' +
            '<div class="sheet-box">' +
              '<div class="sheet-box-title">Humanidade &amp; Sorte</div>' +
              '<div style="font-size:13px;"><strong>Humanidade:</strong> <span class="mono">' + derived.currentHumanity + ' / ' + derived.maxHumanity + '</span></div>' +
              '<div style="display:flex;gap:8px;align-items:center;margin-top:6px;">' +
                '<label style="font-size:12px;">Sorte Atual:</label>' +
                '<input type="number" style="width:64px;padding:4px;" data-field="sheetRuntime.currentLUCK" value="' + curLUCK + '">' +
                '<span class="mono">/ ' + char.stats.LUCK + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="sheet-box">' +
              '<div class="sheet-box-title">Armadura</div>' +
              '<div style="font-size:13px;"><strong>SP Cabeça:</strong> ' + derived.armor.headSP + ' • <strong>SP Corpo:</strong> ' + derived.armor.bodySP + '</div>' +
              '<div style="font-size:13px;"><strong>PV Escudo:</strong> ' + derived.armor.shieldHP + ' • <strong>Penalidade:</strong> ' + derived.armor.penalty + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="grid-2" style="margin-bottom:12px;">' +
            '<div class="sheet-box"><div class="sheet-box-title">Lesões Críticas</div><input type="text" data-field="sheetRuntime.criticalInjuries" value="' + esc(rt.criticalInjuries || '') + '" placeholder="Nenhuma"></div>' +
            '<div class="sheet-box"><div class="sheet-box-title">Vícios</div><input type="text" data-field="sheetRuntime.addictions" value="' + esc(rt.addictions || '') + '" placeholder="Nenhum"></div>' +
          '</div>' +
          '<div class="sheet-box" style="margin-bottom:12px;">' +
            '<div class="sheet-box-title">Armas</div>' +
            '<table class="cpr-table" style="font-size:12px;"><thead><tr><th>Arma</th><th>DANO</th><th>CAR</th><th>ROF</th><th>Notas</th><th class="no-print">Rolar</th></tr></thead><tbody>' +
              (weaponRows || '<tr><td colspan="6">Nenhuma arma registrada.</td></tr>') +
            '</tbody></table>' +
          '</div>' +
          '<div class="grid-3" style="align-items:start;">' + skillGroupsHtml + '</div>' +
        '</div>' +

        // PAGE 2
        '<div class="sheet-page">' +
          '<div class="sheet-page-banner">CYBERPUNK RED // PÁGINA 2 — TRAJETÓRIA DE VIDA &amp; EQUIPAMENTOS</div>' +
          '<div class="grid-3" style="margin-bottom:12px;">' +
            '<div class="sheet-box"><div class="sheet-box-title">Apelidos</div><div>' + esc(char.aliases || '-') + '</div></div>' +
            '<div class="sheet-box"><div class="sheet-box-title">Pontos de Melhoria</div><input type="number" data-field="sheetRuntime.improvementPoints" value="' + (rt.improvementPoints || 0) + '"></div>' +
            '<div class="sheet-box"><div class="sheet-box-title">Reputação</div><input type="number" data-field="sheetRuntime.reputation" value="' + (rt.reputation || 0) + '"></div>' +
          '</div>' +
          '<div class="grid-2" style="margin-bottom:12px;">' +
            '<div class="sheet-box">' +
              '<div class="sheet-box-title">Equipamentos &amp; Munição</div>' +
              '<div style="font-size:12px;margin-bottom:6px;"><strong>Dinheiro (Edinhos):</strong> <span class="mono">' + econ.cashOnHand + 'eb</span></div>' +
              '<div style="font-size:12px;margin-bottom:6px;"><strong>Equipamentos:</strong> ' + esc(compiled.gear.join(', ') || 'Nenhum') + '</div>' +
              '<div style="font-size:12px;"><strong>Munição:</strong> ' + esc(compiled.ammo.join(', ') || 'Nenhuma') + '</div>' +
            '</div>' +
            '<div class="sheet-box">' +
              '<div class="sheet-box-title">Moda, Estilo de Vida &amp; Moradia</div>' +
              '<div style="font-size:12px;margin-bottom:4px;"><strong>Estilo de Vida:</strong> ' + esc(lifeObj.name) + ' (' + lifeObj.cost + 'eb/mês)</div>' +
              '<div style="font-size:12px;margin-bottom:4px;"><strong>Moradia:</strong> ' + esc(houseObj.name) + ' (Aluguel: ' + houseObj.rent + 'eb/mês)</div>' +
              '<div style="font-size:12px;"><strong>Moda:</strong> ' + esc(compiled.fashion.join(', ') || '-') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="sheet-box" style="font-size:12px;display:grid;gap:4px;">' +
              '<div class="sheet-box-title">Trajetória de Vida Geral</div>' +
              '<div><strong>Origem Cultural:</strong> ' + esc(gen.culturalRegion) + ' (' + esc(gen.nativeLanguage) + ' Nível 4)</div>' +
              '<div><strong>Personalidade:</strong> ' + esc(gen.personality) + '</div>' +
              '<div><strong>Estilo / Cabelo / Marca:</strong> ' + esc(gen.clothingStyle) + ' | ' + esc(gen.hairstyle) + ' | ' + esc(gen.affectation) + '</div>' +
              '<div><strong>Valoriza Mais:</strong> ' + esc(gen.valueMost) + ' • <strong>Pessoas:</strong> ' + esc(gen.feelingsAboutPeople) + '</div>' +
              '<div><strong>Pessoa / Posse Valiosa:</strong> ' + esc(gen.mostValuedPerson) + ' / ' + esc(gen.mostValuedPossession) + '</div>' +
              '<div><strong>Família:</strong> ' + esc(gen.familyBackground) + ' — ' + esc(gen.childhoodEnvironment) + '</div>' +
              '<div><strong>Crise Familiar:</strong> ' + esc(gen.familyCrisis) + '</div>' +
              '<div><strong>Objetivo de Vida:</strong> ' + esc(gen.lifeGoals) + '</div>' +
              '<div><strong>Amigos (' + (gen.friends || []).length + '):</strong> ' + esc((gen.friends || []).join('; ') || 'Nenhum') + '</div>' +
              '<div><strong>Inimigos (' + (gen.enemies || []).length + '):</strong> ' + esc((gen.enemies || []).map(function (e) { return e.who + ' (' + e.cause + ')'; }).join('; ') || 'Nenhum') + '</div>' +
              '<div><strong>Amores Trágicos (' + (gen.loveAffairs || []).length + '):</strong> ' + esc((gen.loveAffairs || []).join('; ') || 'Nenhum') + '</div>' +
            '</div>' +
            '<div class="sheet-box" style="font-size:12px;display:grid;gap:4px;align-content:start;">' +
              '<div class="sheet-box-title">Trajetória da Classe (' + esc(char.role) + ')</div>' +
              (roleLP || '<div>Padrão</div>') +
              (char.sellOut && char.sellOut.enabled ? '<div style="margin-top:8px;color:var(--amber-signal);"><strong>Alma Vendida:</strong> ' + esc(empObj ? empObj.name : char.sellOut.employer) + ' — ' + esc(char.sellOut.catchText) + '</div>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +

        // PAGE 3
        '<div class="sheet-page">' +
          '<div class="sheet-page-banner">CYBERPUNK RED // PÁGINA 3 — CYBERWARE</div>' +
          '<div class="grid-3">' + slotPanels + '</div>' +
        '</div>' +
      '</div>';
  }

  window.CPR.UI.renderStep8 = renderStep8;
})();
