(function () {
  window.CPR = window.CPR || {};
  window.CPR.ENGINE = window.CPR.ENGINE || {};

  var STORAGE_KEY = 'cpr_characters_v1';
  var ACTIVE_KEY = 'cpr_active_id_v1';

  var STAT_ORDER = ['INT', 'REF', 'DEX', 'TECH', 'COOL', 'WILL', 'LUCK', 'MOVE', 'BODY', 'EMP'];

  var ROLES_WITH_CONFIG = ['Solo', 'Tech', 'Medtech', 'Exec', 'Fixer', 'Nomad'];

  function getFlowSteps(method, role) {
    var tag = method === 'complete' ? 'COMPLETO' : (method === 'edgerunner' ? 'EDGERUNNER' : 'STREETRAT');
    var steps = [
      { key: 'welcome', title: 'Codinome', bookPage: 'p. 40', pathTag: tag, wide: false },
      { key: 'method', title: 'Método de Criação', bookPage: 'p. 40', pathTag: tag, wide: false },
      { key: 'role', title: 'Classe', bookPage: 'p. 29', pathTag: tag, wide: true }
    ];
    if (!role || ROLES_WITH_CONFIG.indexOf(role) !== -1) {
      steps.push({ key: 'role_ability', title: 'Habilidade Rank 4', bookPage: 'p. 142', pathTag: tag, wide: false });
    }
    steps.push(
      { key: 'lp_culture', title: 'Origem Cultural', bookPage: 'p. 45', pathTag: tag, wide: false },
      { key: 'lp_style', title: 'Personalidade & Estilo', bookPage: 'p. 46', pathTag: tag, wide: false },
      { key: 'lp_values', title: 'Motivações & Valores', bookPage: 'p. 48', pathTag: tag, wide: false },
      { key: 'lp_family', title: 'Família & Objetivo', bookPage: 'p. 49', pathTag: tag, wide: false },
      { key: 'lp_ties', title: 'Amigos & Inimigos', bookPage: 'p. 51', pathTag: tag, wide: false },
      { key: 'lp_role', title: 'Trajetória da Classe', bookPage: 'p. 54', pathTag: tag, wide: false },
      { key: 'stats', title: method === 'complete' ? 'Comprar Atributos' : 'Rolar Atributos', bookPage: method === 'complete' ? 'p. 78' : (method === 'edgerunner' ? 'p. 77' : 'p. 73'), pathTag: tag, wide: true },
      { key: 'derived', title: 'Vida & Humanidade', bookPage: 'p. 79', pathTag: tag, wide: true },
      { key: 'skills', title: 'Perícias', bookPage: method === 'complete' ? 'p. 90' : (method === 'edgerunner' ? 'p. 88' : 'p. 86'), pathTag: tag, wide: true }
    );
    if (method === 'complete') {
      steps.push(
        { key: 'buy_weapons', title: 'Armas & Munição', bookPage: 'p. 91', pathTag: tag, wide: true },
        { key: 'buy_armor', title: 'Armaduras', bookPage: 'p. 96', pathTag: tag, wide: true },
        { key: 'buy_gear', title: 'Equipamentos & Cyberdeck', bookPage: 'p. 99', pathTag: tag, wide: true },
        { key: 'buy_fashion', title: 'Moda (800eb)', bookPage: 'p. 102', pathTag: tag, wide: true },
        { key: 'buy_cyberware', title: 'Cyberware', bookPage: 'p. 110', pathTag: tag, wide: true }
      );
    } else {
      steps.push(
        { key: 'weapons_armor', title: 'Armas & Armaduras', bookPage: 'p. 98', pathTag: tag, wide: false },
        { key: 'outfit_housing', title: 'Equipamento & 500eb', bookPage: 'p. 103', pathTag: tag, wide: true },
        { key: 'cyberware', title: 'Cyberware & Humanidade', bookPage: 'p. 117', pathTag: tag, wide: true }
      );
    }
    steps.push({ key: 'housing', title: 'Moradia', bookPage: 'p. 105', pathTag: tag, wide: true });
    steps.push({ key: 'sheet', title: 'Ficha Oficial (3 Págs)', bookPage: 'p. 120', pathTag: tag, wide: true });
    return steps;
  }

  function createDefaultWizard() {
    return {
      currentKey: 'welcome',
      visited: { welcome: true },
      freeMode: false,
      lastRollMsg: ''
    };
  }

  function normalizeCharacter(char) {
    if (!char || typeof char !== 'object') return createDefaultCharacter();
    if (!char.wizard) char.wizard = createDefaultWizard();
    if (!char.wizard.visited) char.wizard.visited = { welcome: true };
    var legacyMap = { intro: 'welcome', lifepath: 'lp_culture', buy_all: 'buy_weapons' };
    if (legacyMap[char.wizard.currentKey]) {
      char.wizard.currentKey = legacyMap[char.wizard.currentKey];
    }
    var validKeys = getFlowSteps(char.method || 'streetrat', char.role).map(function (s) { return s.key; });
    if (validKeys.indexOf(char.wizard.currentKey) === -1) {
      char.wizard.currentKey = 'welcome';
    }
    return char;
  }

  function uid() {
    return 'cpr_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
  }

  function createDefaultRoleConfig(role) {
    return {
      soloAwareness: {
        damageDeflection: 0,
        fumbleRecovery: false,
        initiativeReaction: 0,
        precisionAttack: false,
        spotWeakness: 0,
        threatDetection: 0
      },
      techMaker: {
        field: 2,
        upgrade: 2,
        fabrication: 2,
        invention: 2
      },
      medtechMedicine: {
        surgery: 2,
        pharma: 1,
        cryo: 1,
        pharmaDrugs: ['Speedheal']
      },
      nomadMoto: {
        vehicles: ['compact_groundcar'],
        upgrades: ['bulletproof_glass', 'nos', 'comms_center']
      },
      execTeam: {
        type: 'bodyguard',
        coverJob: 'Personal Trainer',
        statRoll: 1,
        loyalty: 4,
        name: 'Vance'
      },
      fixerLanguage: 'Japonês'
    };
  }

  function createDefaultCharacter(opts) {
    opts = opts || {};
    var role = opts.role || 'Solo';
    var method = opts.method || 'streetrat';
    var D = window.CPR.DATA;

    var stats = {};
    if (method === 'complete') {
      STAT_ORDER.forEach(function (s) { stats[s] = 6; });
      stats.INT = 6; stats.REF = 8; // 62 pts default
    } else {
      var tpl = D.STAT_TEMPLATES[role][0];
      STAT_ORDER.forEach(function (s, idx) { stats[s] = tpl[idx]; });
    }

    var skills = {};
    if (method === 'streetrat') {
      skills = Object.assign({}, D.STREETRAT_SKILLS[role]);
    } else if (method === 'edgerunner') {
      D.EDGERUNNER_SKILLS[role].forEach(function (sk) {
        skills[sk] = D.BASIC_SKILLS.indexOf(sk) !== -1 ? 4 : 4;
      });
      // 20 skills * 4 = 80; add +2 to first 3 non-x2 to hit 86 cleanly
      var extra = 6;
      var skList = D.EDGERUNNER_SKILLS[role];
      for (var i = 0; i < skList.length && extra > 0; i++) {
        var def = D.SKILLS.find(function (x) { return x.id === skList[i]; });
        if (def && !def.x2 && skills[skList[i]] <= 4) {
          skills[skList[i]] += 2;
          extra -= 2;
        }
      }
    } else {
      D.BASIC_SKILLS.forEach(function (b) { skills[b] = 2; });
    }

    var isExec = role === 'Exec';
    return {
      version: 'cpr-1.22',
      id: uid(),
      handle: opts.handle || 'Vesper',
      aliases: '',
      portraitDataUrl: '',
      method: method,
      powerTier: 'starting',
      role: role,
      roleAbilityRank: 4,
      roleConfig: createDefaultRoleConfig(role),
      lifepath: {
        general: {
          culturalRegion: 'América do Norte',
          nativeLanguage: 'Inglês',
          personality: 'Estável e sério',
          clothingStyle: 'Urban Flash (Chamativo, Tecnológico, Urbano)',
          hairstyle: 'Curto e espetado',
          affectation: 'Óculos espelhados',
          valueMost: 'Sua palavra',
          feelingsAboutPeople: 'Fico neutro.',
          mostValuedPerson: 'Um amigo',
          mostValuedPossession: 'Uma arma',
          familyBackground: 'Técnicos Corporativos',
          childhoodEnvironment: 'Correndo pelas ruas, sem supervisão de adultos.',
          familyCrisis: 'Sua família perdeu tudo por causa de uma traição.',
          friends: [],
          enemies: [],
          loveAffairs: [],
          lifeGoals: 'Sair das ruas custe o que custar.'
        },
        roleSpecific: {}
      },
      stats: stats,
      statTemplateRow: 1,
      skills: skills,
      skillSpecializations: {
        'Play Instrument': 'Guitarra',
        Science: 'Química',
        'Martial Arts': 'Karatê',
        'Local Expert': 'Watson',
        Language: 'Japonês'
      },
      customSkills: [],
      packageChoices: {},
      weapons: [],
      armor: [],
      gear: [],
      ammo: [],
      fashion: [],
      cyberdeckLoadout: [],
      cyberware: [],
      sellOut: {
        enabled: false,
        employer: 'corp',
        catchText: 'Monitorado: Sensores ocultos no seu corpo rastreiam tudo o que você faz e diz.'
      },
      lifestyle: isExec ? 'good_prepak' : 'kibble',
      housing: isExec ? 'corp_conapt' : 'cargo_container',
      wizard: createDefaultWizard(),
      sheetRuntime: {
        currentHP: null,
        currentLUCK: null,
        criticalInjuries: '',
        addictions: '',
        improvementPoints: 0,
        reputation: 0,
        reputationEvents: '',
        notes: ''
      }
    };
  }

  function applyRoleAndMethod(char, newRole, newMethod) {
    var D = window.CPR.DATA;
    var roleChanged = newRole && newRole !== char.role;
    var methodChanged = newMethod && newMethod !== char.method;
    char.role = newRole || char.role;
    char.method = newMethod || char.method;

    if (char.role === 'Exec' && char.housing === 'cargo_container') {
      char.housing = 'corp_conapt';
      char.lifestyle = 'good_prepak';
    } else if (char.role !== 'Exec' && char.housing === 'corp_conapt') {
      char.housing = 'cargo_container';
      char.lifestyle = 'kibble';
    }

    if (roleChanged) {
      char.lifepath.roleSpecific = {};
      char.packageChoices = {};
    }

    if (char.method === 'streetrat') {
      var rowIdx = Math.max(0, Math.min(9, (char.statTemplateRow || 1) - 1));
      var tpl = D.STAT_TEMPLATES[char.role][rowIdx];
      STAT_ORDER.forEach(function (s, i) { char.stats[s] = tpl[i]; });
      char.skills = Object.assign({}, D.STREETRAT_SKILLS[char.role]);
      char.customSkills = [];
    } else if (char.method === 'edgerunner' && (roleChanged || methodChanged)) {
      var skills = {};
      var allowed = D.EDGERUNNER_SKILLS[char.role];
      var extra = 6;
      allowed.forEach(function (sk) {
        skills[sk] = 4;
      });
      for (var i = 0; i < allowed.length && extra > 0; i++) {
        var def = D.SKILLS.find(function (x) { return x.id === allowed[i]; });
        if (def && !def.x2) {
          skills[allowed[i]] += 2;
          extra -= 2;
        }
      }
      char.skills = skills;
      char.customSkills = [];
    } else if (char.method === 'complete' && methodChanged) {
      var cSkills = {};
      D.BASIC_SKILLS.forEach(function (b) { cSkills[b] = 2; });
      char.skills = cSkills;
      STAT_ORDER.forEach(function (s) { char.stats[s] = 6; });
      char.stats.REF = 8;
    }

    char.sheetRuntime.currentHP = null;
    char.sheetRuntime.currentLUCK = null;
    if (!char.wizard) char.wizard = createDefaultWizard();
    var validKeys = getFlowSteps(char.method, char.role).map(function (s) { return s.key; });
    if (validKeys.indexOf(char.wizard.currentKey) === -1) {
      char.wizard.currentKey = 'welcome';
    }
  }

  function loadRoster() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveRoster(roster) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
    } catch (e) {
      // ignore quota issues
    }
  }

  function getActiveId() {
    try {
      return localStorage.getItem(ACTIVE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setActiveId(id) {
    try {
      localStorage.setItem(ACTIVE_KEY, id);
    } catch (e) {
      // ignore
    }
  }

  window.CPR.ENGINE.STAT_ORDER = STAT_ORDER;
  window.CPR.ENGINE.getFlowSteps = getFlowSteps;
  window.CPR.ENGINE.normalizeCharacter = normalizeCharacter;
  window.CPR.ENGINE.uid = uid;
  window.CPR.ENGINE.createDefaultCharacter = createDefaultCharacter;
  window.CPR.ENGINE.applyRoleAndMethod = applyRoleAndMethod;
  window.CPR.ENGINE.loadRoster = loadRoster;
  window.CPR.ENGINE.saveRoster = saveRoster;
  window.CPR.ENGINE.getActiveId = getActiveId;
  window.CPR.ENGINE.setActiveId = setActiveId;
})();
