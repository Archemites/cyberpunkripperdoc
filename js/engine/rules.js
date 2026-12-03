(function () {
  window.CPR = window.CPR || {};
  window.CPR.ENGINE = window.CPR.ENGINE || {};

  function getData() {
    return window.CPR.DATA;
  }

  function findById(list, id) {
    return (list || []).find(function (item) { return item.id === id; }) || null;
  }

  function getAllCyberwareMap() {
    var map = {};
    getData().CYBERWARE.forEach(function (cw) { map[cw.id] = cw; });
    return map;
  }

  function getInstalledCyberwareList(char) {
    var list = [];
    var cwMap = getAllCyberwareMap();
    if (!char || !char.cyberware) return list;

    if (char.method !== 'complete') {
      var pkg = getData().ROLE_PACKAGES[char.role];
      if (pkg && pkg.cyberware) {
        pkg.cyberware.forEach(function (entry) {
          if (entry.type === 'fixed') {
            var def = cwMap[entry.id];
            if (def) list.push({ id: def.id, slot: entry.slot, def: def, source: 'package' });
          } else if (entry.type === 'choice') {
            var idx = (char.packageChoices && char.packageChoices[entry.id]) || 0;
            var opt = entry.options[idx] || entry.options[0];
            if (opt && opt.items) {
              opt.items.forEach(function (it) {
                var def = cwMap[it.id];
                if (def) list.push({ id: def.id, slot: it.slot, def: def, source: 'package' });
              });
            }
          }
        });
      }
    }

    (char.cyberware || []).forEach(function (inst) {
      var def = cwMap[inst.id];
      if (def) {
        list.push({
          uid: inst.uid,
          id: def.id,
          slot: inst.slot,
          def: def,
          source: inst.source || 'purchased',
          notes: inst.notes || ''
        });
      }
    });

    if (char.sellOut && char.sellOut.enabled) {
      var nl = cwMap['neural_link'];
      if (nl && !list.some(function (x) { return x.id === 'neural_link'; })) {
        list.push({ id: 'neural_link', slot: 'neural', def: nl, source: 'sellout' });
      }
    }

    return list;
  }

  function getCyberwareSummary(char) {
    var installed = getInstalledCyberwareList(char);
    var totalHL = 0;
    var normalCount = 0;
    var borgwareCount = 0;
    var slotUsage = {};
    var hasIds = {};
    var speedwareCount = 0;
    var warnings = [];

    installed.forEach(function (item) {
      var d = item.def;
      hasIds[d.id] = (hasIds[d.id] || 0) + 1;
      totalHL += d.hl || 0;
      if (d.hl > 0) {
        if (d.isBorgware) borgwareCount += 1;
        else normalCount += 1;
      }
      if (d.speedware) speedwareCount += 1;

      var s = item.slot || d.targetSlots[0];
      slotUsage[s] = (slotUsage[s] || 0) + (d.slots || 0);
    });

    if (speedwareCount > 1) {
      warnings.push('Apenas 1 peça de Speedware (Kerenzikov ou Sandevistan) pode ser instalada.');
    }

    getData().CYBERWARE_SLOTS.forEach(function (slotDef) {
      var used = slotUsage[slotDef.id] || 0;
      var maxS = slotDef.maxSlots;
      if (slotDef.id === 'neural' && hasIds['chipware_socket']) {
        // Chipware itself uses 0 neural slots
      }
      if (slotDef.id === 'cyberaudio' && hasIds['sensor_array']) {
        maxS += 5;
      }
      if (used > maxS) {
        warnings.push('Slots excedidos em ' + slotDef.name + ' (' + used + '/' + maxS + ').');
      }
    });

    // Check prerequisites
    installed.forEach(function (item) {
      var d = item.def;
      if (d.requires === 'neural_link' && !hasIds['neural_link']) {
        warnings.push(d.name + ' requer Neural Link instalado.');
      }
      if (d.requires === 'chipware_socket' && !hasIds['chipware_socket']) {
        warnings.push(d.name + ' requer Soquete de Chipware instalado.');
      }
      if (d.requires === 'cyberaudio_suite' && !hasIds['cyberaudio_suite']) {
        warnings.push(d.name + ' requer Suíte de Ciberáudio instalada.');
      }
      if (d.requiresGlobal && !hasIds[d.requiresGlobal]) {
        var reqDef = getAllCyberwareMap()[d.requiresGlobal];
        warnings.push(d.name + ' requer ' + (reqDef ? reqDef.name : d.requiresGlobal.replace('_', ' ')) + '.');
      }
    });

    // Linear frame prerequisites
    var baseBody = (char.stats && char.stats.BODY) || 6;
    var gmblCount = hasIds['grafted_muscle'] || 0;
    if (hasIds['linear_frame_sigma'] && (baseBody < 6 || gmblCount < 1)) {
      warnings.push('Linear Frame Sigma requer BODY 6+ e 1x Enxerto Muscular e Reforço Ósseo.');
    }
    if (hasIds['linear_frame_beta'] && (baseBody < 8 || gmblCount < 2)) {
      warnings.push('Linear Frame Beta requer BODY 8+ e 2x Enxerto Muscular e Reforço Ósseo.');
    }

    var initBonus = 0;
    if (hasIds['kerenzikov']) initBonus = 2;

    var passiveArmorSP = 0;
    if (hasIds['subdermal_armor']) passiveArmorSP = 11;
    else if (hasIds['skin_weave']) passiveArmorSP = 7;

    var skillBonuses = {};
    if (hasIds['image_enhance'] >= 2) {
      skillBonuses['Perception'] = (skillBonuses['Perception'] || 0) + 2;
      skillBonuses['Lip Reading'] = (skillBonuses['Lip Reading'] || 0) + 2;
      skillBonuses['Conceal/Reveal Object'] = (skillBonuses['Conceal/Reveal Object'] || 0) + 2;
    }
    if (hasIds['amplified_hearing']) {
      skillBonuses['Perception'] = (skillBonuses['Perception'] || 0) + 2;
    }
    if (hasIds['voice_stress_analyzer']) {
      skillBonuses['Human Perception'] = (skillBonuses['Human Perception'] || 0) + 2;
      skillBonuses['Interrogation'] = (skillBonuses['Interrogation'] || 0) + 2;
    }
    if (hasIds['toxin_binders']) {
      skillBonuses['Resist Torture/Drugs'] = (skillBonuses['Resist Torture/Drugs'] || 0) + 2;
    }
    if (hasIds['audiovox']) {
      skillBonuses['Acting'] = (skillBonuses['Acting'] || 0) + 2;
      skillBonuses['Play Instrument'] = (skillBonuses['Play Instrument'] || 0) + 2;
    }
    if (hasIds['chemskin'] && hasIds['techhair']) {
      skillBonuses['Personal Grooming'] = (skillBonuses['Personal Grooming'] || 0) + 2;
    }
    if ((hasIds['light_tattoo'] || 0) >= 3 || hasIds['superchrome_covering']) {
      skillBonuses['Wardrobe & Style'] = (skillBonuses['Wardrobe & Style'] || 0) + 2;
    }

    return {
      installed: installed,
      totalHL: totalHL,
      normalCount: normalCount,
      borgwareCount: borgwareCount,
      slotUsage: slotUsage,
      hasIds: hasIds,
      initBonus: initBonus,
      passiveArmorSP: passiveArmorSP,
      skillBonuses: skillBonuses,
      warnings: warnings
    };
  }

  function getEffectiveBody(char, cwSummary) {
    var sum = cwSummary || getCyberwareSummary(char);
    var body = Number((char.stats && char.stats.BODY) || 6);
    var gmbl = sum.hasIds['grafted_muscle'] || 0;
    if (gmbl > 0) {
      body = Math.min(10, body + gmbl * 2);
    }
    if (sum.hasIds['linear_frame_beta']) {
      body = Math.max(body, 14);
    } else if (sum.hasIds['linear_frame_sigma']) {
      body = Math.max(body, 12);
    }
    return body;
  }

  function getEquippedGearList(char) {
    var items = [];
    if (!char) return items;
    if (char.method !== 'complete') {
      var pkg = getData().ROLE_PACKAGES[char.role];
      if (pkg && pkg.gear) {
        pkg.gear.forEach(function (g) {
          if (g.type === 'choice') {
            var idx = (char.packageChoices && char.packageChoices[g.id]) || 0;
            var opt = g.options[idx] || g.options[0];
            if (opt && opt.items) opt.items.forEach(function (it) { items.push(it); });
          } else {
            items.push(g);
          }
        });
      }
    }
    (char.gear || []).forEach(function (g) { items.push(g); });
    return items;
  }

  function getEquippedArmorSummary(char, cwSummary) {
    var cw = cwSummary || getCyberwareSummary(char);
    var headSP = cw.passiveArmorSP;
    var bodySP = cw.passiveArmorSP;
    var shieldHP = 0;
    var maxPenalty = 0; // negative number: 0, -2, -4

    var armorList = getData().ARMOR;
    function applyArmor(name, loc) {
      var def = armorList.find(function (a) { return name.indexOf(a.name.replace('®', '')) !== -1 || a.name === name; });
      if (!def) return;
      if (loc === 'shield' || def.locations.indexOf('shield') !== -1) {
        shieldHP = Math.max(shieldHP, def.hp || 10);
      } else if (loc === 'head') {
        headSP = Math.max(headSP, def.sp);
        if (def.penalty < maxPenalty) maxPenalty = def.penalty;
      } else {
        bodySP = Math.max(bodySP, def.sp);
        if (def.penalty < maxPenalty) maxPenalty = def.penalty;
      }
    }

    if (char.method !== 'complete') {
      var pkg = getData().ROLE_PACKAGES[char.role];
      if (pkg && pkg.weaponsArmor) {
        pkg.weaponsArmor.forEach(function (w) {
          if (w.type === 'armor') applyArmor(w.name, w.location);
          else if (w.type === 'choice') {
            var idx = (char.packageChoices && char.packageChoices[w.id]) || 0;
            var opt = w.options[idx] || w.options[0];
            if (opt && opt.items) {
              opt.items.forEach(function (it) {
                if (it.type === 'armor') applyArmor(it.name, it.location);
              });
            }
          }
        });
      }
    }

    (char.armor || []).forEach(function (a) {
      if (a.equipped !== false) {
        applyArmor(a.name, a.location || 'body');
      }
    });

    return {
      headSP: headSP,
      bodySP: bodySP,
      shieldHP: shieldHP,
      penalty: maxPenalty
    };
  }

  function getDerivedStats(char) {
    var cw = getCyberwareSummary(char);
    var armor = getEquippedArmorSummary(char, cw);
    var stats = char.stats || {};
    var will = Number(stats.WILL || 6);
    var baseEMP = Number(stats.EMP || 6);
    var effectiveBODY = getEffectiveBody(char, cw);
    var effectiveREF = Math.max(0, Number(stats.REF || 6) + armor.penalty);
    var effectiveDEX = Math.max(0, Number(stats.DEX || 6) + armor.penalty);
    var effectiveMOVE = Math.max(0, Number(stats.MOVE || 6) + armor.penalty);

    // Core Rulebook p. 79: 10 + 5 * ceil((BODY + WILL)/2)
    var maxHP = 10 + 5 * Math.ceil((effectiveBODY + will) / 2);
    var seriouslyWounded = Math.ceil(maxHP / 2);
    var deathSave = effectiveBODY;

    var baseHumanity = baseEMP * 10;
    var maxHumanity = Math.max(0, baseHumanity - (cw.normalCount * 2) - (cw.borgwareCount * 4));
    var currentHumanity = baseHumanity - cw.totalHL;
    var currentEMP = Math.max(0, Math.floor(currentHumanity / 10));

    return {
      effectiveBODY: effectiveBODY,
      effectiveREF: effectiveREF,
      effectiveDEX: effectiveDEX,
      effectiveMOVE: effectiveMOVE,
      maxHP: maxHP,
      seriouslyWounded: seriouslyWounded,
      deathSave: deathSave,
      baseHumanity: baseHumanity,
      maxHumanity: maxHumanity,
      currentHumanity: currentHumanity,
      currentEMP: currentEMP,
      canDodgeBullets: effectiveREF >= 8,
      armor: armor,
      cyberware: cw
    };
  }

  function getGearSkillBonuses(char, cwSummary) {
    var bonuses = Object.assign({}, (cwSummary && cwSummary.skillBonuses) || {});
    var gear = getEquippedGearList(char);
    var hasAgent = gear.some(function (g) { return g.name === 'Agent'; });
    var hasTechscanner = gear.some(function (g) { return g.name === 'Techscanner'; }) || (cwSummary && cwSummary.hasIds['techscanner_arm']);
    var hasMedscanner = gear.some(function (g) { return g.name === 'Medscanner'; }) || (cwSummary && cwSummary.hasIds['medscanner_arm']);

    if (hasAgent) {
      bonuses['Library Search'] = (bonuses['Library Search'] || 0) + 2;
    }
    if (hasTechscanner) {
      ['Basic Tech', 'Cybertech', 'Land Vehicle Tech', 'Sea Vehicle Tech', 'Air Vehicle Tech', 'Electronics/Security Tech', 'Weaponstech'].forEach(function (s) {
        bonuses[s] = (bonuses[s] || 0) + 2;
      });
    }
    if (hasMedscanner) {
      bonuses['First Aid'] = (bonuses['First Aid'] || 0) + 2;
      bonuses['Paramedic'] = (bonuses['Paramedic'] || 0) + 2;
    }
    return bonuses;
  }

  function getSkillStats(char) {
    var skillsMap = {};
    getData().SKILLS.forEach(function (s) { skillsMap[s.id] = s; });

    var spentPoints = 0;
    var errors = [];
    var charSkills = char.skills || {};

    Object.keys(charSkills).forEach(function (skillId) {
      var lvl = Number(charSkills[skillId] || 0);
      var def = skillsMap[skillId];
      if (!def) return;
      if (lvl > 6) errors.push(def.name + ' excede o máximo inicial de Nível 6.');
      spentPoints += def.x2 ? lvl * 2 : lvl;
    });

    (char.customSkills || []).forEach(function (cs) {
      var lvl = Number(cs.level || 0);
      var def = skillsMap[cs.baseId];
      if (!def) return;
      if (lvl > 6) errors.push(cs.label + ' excede o máximo inicial de Nível 6.');
      spentPoints += def.x2 ? lvl * 2 : lvl;
    });

    if (char.method !== 'streetrat') {
      getData().BASIC_SKILLS.forEach(function (bId) {
        if (Number(charSkills[bId] || 0) < 2) {
          var bName = (skillsMap[bId] && skillsMap[bId].name) || bId;
          errors.push('Perícia Básica ' + bName + ' deve ser pelo menos Nível 2.');
        }
      });
    }

    var budget = 86;
    if (char.method !== 'streetrat' && spentPoints !== budget) {
      if (spentPoints > budget) {
        errors.push('Pontos de Perícia excedidos (' + spentPoints + ' / ' + budget + ').');
      }
    }

    return {
      spent: spentPoints,
      budget: budget,
      remaining: budget - spentPoints,
      errors: errors
    };
  }

  function getEconomySummary(char) {
    var method = char.method || 'streetrat';
    var cwMap = getAllCyberwareMap();
    var gearCost = 0;
    var cyberCost = 0;
    var fashionCost = 0;

    (char.weapons || []).forEach(function (w) { gearCost += Number(w.cost || 0) * (w.qty || 1); });
    (char.armor || []).forEach(function (a) { gearCost += Number(a.cost || 0) * (a.qty || 1); });
    (char.gear || []).forEach(function (g) { gearCost += Number(g.cost || 0) * (g.qty || 1); });
    (char.ammo || []).forEach(function (am) { gearCost += Number(am.cost || 0) * (am.packs || 1); });
    (char.cyberdeckLoadout || []).forEach(function (p) { gearCost += Number(p.cost || 0); });

    (char.fashion || []).forEach(function (f) { fashionCost += Number(f.cost || 0) * (f.qty || 1); });

    (char.cyberware || []).forEach(function (cw) {
      var def = cwMap[cw.id];
      if (!def) return;
      if (def.category === 'Fashionware') {
        fashionCost += def.cost;
      } else {
        cyberCost += def.cost;
      }
    });

    var sellOutBonus = (char.sellOut && char.sellOut.enabled) ? 1500 : 0;
    var sellOutUsed = Math.min(sellOutBonus, cyberCost);
    var cyberRemainingAfterSellOut = cyberCost - sellOutUsed;

    if (method === 'complete') {
      var fashionBudget = 800;
      var fashionUsed = Math.min(fashionBudget, fashionCost);
      var fashionOverflow = Math.max(0, fashionCost - fashionBudget);
      var mainBudget = 2550;
      var mainSpent = gearCost + cyberRemainingAfterSellOut + fashionOverflow;
      var mainRemaining = mainBudget - mainSpent;

      return {
        mode: 'complete',
        mainBudget: mainBudget,
        mainSpent: mainSpent,
        mainRemaining: mainRemaining,
        fashionBudget: fashionBudget,
        fashionSpent: fashionCost,
        fashionRemaining: Math.max(0, fashionBudget - fashionCost),
        fashionOverflow: fashionOverflow,
        sellOutBonus: sellOutBonus,
        sellOutRemaining: sellOutBonus - sellOutUsed,
        cashOnHand: Math.max(0, mainRemaining)
      };
    } else {
      var starterBudget = 500;
      var spent = gearCost + cyberRemainingAfterSellOut + fashionCost;
      var remaining = starterBudget - spent;
      return {
        mode: method,
        mainBudget: starterBudget,
        mainSpent: spent,
        mainRemaining: remaining,
        fashionBudget: 0,
        fashionSpent: fashionCost,
        fashionRemaining: 0,
        fashionOverflow: 0,
        sellOutBonus: sellOutBonus,
        sellOutRemaining: sellOutBonus - sellOutUsed,
        cashOnHand: Math.max(0, remaining)
      };
    }
  }

  function rollD10Exploding(modifier) {
    var mod = Number(modifier || 0);
    var first = Math.floor(Math.random() * 10) + 1;
    var extra = 0;
    var critType = null;
    if (first === 10) {
      extra = Math.floor(Math.random() * 10) + 1;
      critType = 'crit_success';
    } else if (first === 1) {
      extra = -(Math.floor(Math.random() * 10) + 1);
      critType = 'crit_fail';
    }
    return {
      first: first,
      extra: extra,
      modifier: mod,
      total: first + extra + mod,
      critType: critType
    };
  }

  function rollDamage(diceCount) {
    var n = Math.max(1, Number(diceCount || 1));
    var rolls = [];
    var sixes = 0;
    var sum = 0;
    for (var i = 0; i < n; i++) {
      var r = Math.floor(Math.random() * 6) + 1;
      rolls.push(r);
      sum += r;
      if (r === 6) sixes += 1;
    }
    return {
      rolls: rolls,
      sum: sum,
      sixes: sixes,
      criticalInjury: sixes >= 2
    };
  }

  function getStepStatus(char, stepKey, valObj) {
    var v = valObj || validateCharacter(char);
    var derived = v.derived;
    var skillStats = v.skillStats;
    var econ = v.econ;
    var blockers = [];
    var hints = [];
    var status = 'ok';

    if (stepKey === 'intro' || stepKey === 'welcome') {
      if (!char.handle || !char.handle.trim()) {
        status = 'warn';
        hints.push('Defina um codinome para seu personagem.');
      }
    } else if (stepKey === 'role' || stepKey === 'role_ability') {
      if (!char.role) {
        status = 'error';
        blockers.push('Escolha uma Classe.');
      } else if (stepKey === 'role_ability') {
        var cfg = char.roleConfig || {};
        if (char.role === 'Tech' && cfg.techMaker) {
          var tmSum = (cfg.techMaker.field || 0) + (cfg.techMaker.upgrade || 0) + (cfg.techMaker.fabrication || 0) + (cfg.techMaker.invention || 0);
          if (tmSum !== 8) { status = 'warn'; hints.push('Distribua todos os 8 pontos de Criador (' + tmSum + '/8).'); }
        }
        if (char.role === 'Medtech' && cfg.medtechMedicine) {
          var mmSum = (cfg.medtechMedicine.surgery || 0) + (cfg.medtechMedicine.pharma || 0) + (cfg.medtechMedicine.cryo || 0);
          if (mmSum !== 4) { status = 'warn'; hints.push('Distribua os 4 pontos de Medicina (' + mmSum + '/4).'); }
        }
        if (char.role === 'Solo' && cfg.soloAwareness) {
          var sa = cfg.soloAwareness;
          var saUsed = (sa.damageDeflection * 2) + (sa.fumbleRecovery ? 4 : 0) + (sa.initiativeReaction || 0) + (sa.precisionAttack ? 3 : 0) + (sa.spotWeakness || 0) + (sa.threatDetection || 0);
          if (saUsed > 4) { status = 'error'; blockers.push('Consciência de Combate excedeu 4 pontos (' + saUsed + '/4).'); }
          else if (saUsed < 4) { status = 'warn'; hints.push('Você ainda tem pontos livres em Consciência de Combate (' + saUsed + '/4).'); }
        }
        if (char.role === 'Nomad' && cfg.nomadMoto) {
          var nmUsed = (cfg.nomadMoto.vehicles || []).length + (cfg.nomadMoto.upgrades || []).length;
          if (nmUsed > 4) { status = 'error'; blockers.push('Frota da Família excedeu 4 pontos (' + nmUsed + '/4).'); }
        }
      }
    } else if (stepKey === 'lifepath' || stepKey === 'lp_culture') {
      if (!char.lifepath || !char.lifepath.general || !char.lifepath.general.culturalRegion) {
        status = 'warn';
        hints.push('Selecione sua Região Cultural e Idioma Nativo.');
      }
    } else if (stepKey === 'stats') {
      if (char.method === 'complete') {
        if (v.statSum > v.statBudget) {
          status = 'error';
          blockers.push('Pontos de Atributo excedidos (' + v.statSum + '/' + v.statBudget + ').');
        } else if (v.statSum < v.statBudget) {
          status = 'warn';
          hints.push('Restam ' + (v.statBudget - v.statSum) + ' pontos de Atributo para gastar.');
        }
      }
    } else if (stepKey === 'derived' || stepKey === 'method' || stepKey.indexOf('lp_') === 0) {
      status = 'ok';
    } else if (stepKey === 'skills') {
      if (char.method !== 'streetrat') {
        if (skillStats.errors.length > 0 || skillStats.remaining < 0) {
          status = 'error';
          blockers = skillStats.errors.slice();
        } else if (skillStats.remaining > 0) {
          status = 'warn';
          hints.push('Restam ' + skillStats.remaining + ' pontos de Perícia para distribuir.');
        }
      }
    } else if (stepKey === 'weapons_armor' || stepKey === 'outfit_housing' || stepKey === 'buy_all' || stepKey === 'buy_weapons' || stepKey === 'buy_armor' || stepKey === 'buy_gear' || stepKey === 'buy_fashion') {
      if (econ.mainRemaining < 0) {
        status = 'error';
        blockers.push('Saldo de Edinhos negativo (' + econ.mainRemaining + 'eb). Remova itens ou ative Vender a Alma.');
      }
      if ((stepKey === 'buy_all' || stepKey === 'buy_cyberware') && derived.cyberware.warnings.length > 0) {
        status = 'error';
        blockers = blockers.concat(derived.cyberware.warnings);
      }
    } else if (stepKey === 'cyberware' || stepKey === 'buy_cyberware') {
      if (derived.cyberware.warnings.length > 0) {
        status = 'error';
        blockers = derived.cyberware.warnings.slice();
      } else if (econ.mainRemaining < 0) {
        status = 'error';
        blockers.push('Saldo de Edinhos negativo (' + econ.mainRemaining + 'eb).');
      } else if (derived.currentHumanity < 0) {
        status = 'warn';
        hints.push('Atenção: Humanidade abaixo de 0 (Ciberpsicose)!');
      }
    }

    return { status: status, blockers: blockers, hints: hints };
  }

  function validateCharacter(char) {
    var derived = getDerivedStats(char);
    var skillStats = getSkillStats(char);
    var econ = getEconomySummary(char);
    var tier = getData().POWER_TIERS.find(function (t) { return t.id === char.powerTier; }) || getData().POWER_TIERS[1];
    var statSum = Object.values(char.stats || {}).reduce(function (a, b) { return a + Number(b || 0); }, 0);

    var steps = {
      1: (char.handle && char.handle.trim().length > 0) ? 'ok' : 'warn',
      2: char.role ? 'ok' : 'error',
      3: (char.lifepath && char.lifepath.general && char.lifepath.general.culturalRegion) ? 'ok' : 'warn',
      4: 'ok',
      5: 'ok',
      6: econ.mainRemaining < 0 ? 'error' : 'ok',
      7: derived.cyberware.warnings.length > 0 ? 'error' : (derived.currentHumanity < 0 ? 'warn' : 'ok'),
      8: 'ok'
    };

    if (char.method === 'complete') {
      if (statSum !== tier.points) steps[4] = statSum > tier.points ? 'error' : 'warn';
      if (skillStats.errors.length > 0 || skillStats.remaining !== 0) {
        steps[5] = (skillStats.errors.length > 0 || skillStats.remaining < 0) ? 'error' : 'warn';
      }
    } else if (char.method === 'edgerunner') {
      if (skillStats.errors.length > 0 || skillStats.remaining !== 0) {
        steps[5] = (skillStats.errors.length > 0 || skillStats.remaining < 0) ? 'error' : 'warn';
      }
    }

    var result = {
      steps: steps,
      derived: derived,
      skillStats: skillStats,
      econ: econ,
      statSum: statSum,
      statBudget: tier.points,
      stepStatuses: {}
    };

    var keys = ['welcome', 'method', 'role', 'role_ability', 'lp_culture', 'lp_style', 'lp_values', 'lp_family', 'lp_ties', 'lp_role', 'stats', 'derived', 'skills', 'weapons_armor', 'outfit_housing', 'cyberware', 'buy_weapons', 'buy_armor', 'buy_gear', 'buy_fashion', 'buy_cyberware', 'housing', 'sheet'];
    keys.forEach(function (k) {
      result.stepStatuses[k] = getStepStatus(char, k, result);
    });

    return result;
  }

  window.CPR.ENGINE.getInstalledCyberwareList = getInstalledCyberwareList;
  window.CPR.ENGINE.getCyberwareSummary = getCyberwareSummary;
  window.CPR.ENGINE.getEffectiveBody = getEffectiveBody;
  window.CPR.ENGINE.getEquippedGearList = getEquippedGearList;
  window.CPR.ENGINE.getEquippedArmorSummary = getEquippedArmorSummary;
  window.CPR.ENGINE.getDerivedStats = getDerivedStats;
  window.CPR.ENGINE.getGearSkillBonuses = getGearSkillBonuses;
  window.CPR.ENGINE.getSkillStats = getSkillStats;
  window.CPR.ENGINE.getEconomySummary = getEconomySummary;
  window.CPR.ENGINE.rollD10Exploding = rollD10Exploding;
  window.CPR.ENGINE.rollDamage = rollDamage;
  window.CPR.ENGINE.getStepStatus = getStepStatus;
  window.CPR.ENGINE.validateCharacter = validateCharacter;
})();
