(function () {
  window.CPR = window.CPR || {};
  window.CPR.DATA = window.CPR.DATA || {};

  const MELEE_WEAPONS = [
    { id: 'light_melee', icon: 'bowie-knife', name: 'Arma Branca Leve', examples: 'Faca de Combate, Machadinha', skill: 'Melee Weapon', hands: '1-2', damage: '1d6', rof: 2, concealable: true, cost: 50, priceCat: 'Caro', poorCost: 20, excellentCost: 100 },
    { id: 'medium_melee', icon: 'baseball-bat', name: 'Arma Branca Média', examples: 'Taco de Beisebol, Pé de Cabra, Facão', skill: 'Melee Weapon', hands: '1-2', damage: '2d6', rof: 2, concealable: false, cost: 50, priceCat: 'Caro', poorCost: 20, excellentCost: 100 },
    { id: 'heavy_melee', icon: 'broadsword', name: 'Arma Branca Pesada', examples: 'Cano de Chumbo, Espada, Taco com Pregos', skill: 'Melee Weapon', hands: '1-2', damage: '3d6', rof: 2, concealable: false, cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'very_heavy_melee', icon: 'chainsaw', name: 'Arma Branca Muito Pesada', examples: 'Motosserra, Marreta, Naginata', skill: 'Melee Weapon', hands: '1-2', damage: '4d6', rof: 1, concealable: false, cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 }
  ];

  const RANGED_WEAPONS = [
    { id: 'medium_pistol', glyph: 'L', name: 'Pistola Média', examples: 'Federated Arms X-9mm / Militech Avenger', skill: 'Handgun', damage: '2d6', mag: 12, ammoType: 'Pistola M', rof: 2, hands: 1, concealable: true, features: 'Nenhum', cost: 50, priceCat: 'Caro', poorCost: 20, excellentCost: 100 },
    { id: 'heavy_pistol', glyph: 'H', name: 'Pistola Pesada', examples: 'Mustang Arms Mark III / Nova Cityhunter', skill: 'Handgun', damage: '3d6', mag: 8, ammoType: 'Pistola P', rof: 2, hands: 1, concealable: true, features: 'Nenhum', cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'very_heavy_pistol', glyph: 'T', name: 'Pistola Muito Pesada', examples: 'Sternmeyer P-35 / Militech Boomer Buster', skill: 'Handgun', damage: '4d6', mag: 8, ammoType: 'Pistola MP', rof: 1, hands: 1, concealable: false, features: 'Nenhum', cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'smg', glyph: 'Y', name: 'SMG', examples: 'Militech Mini-Gat / Arasaka Minami 10', skill: 'Handgun', damage: '2d6', mag: 30, ammoType: 'Pistola M', rof: 1, hands: 1, concealable: true, features: 'Fogo Automático (3) • Fogo de Supressão', cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'heavy_smg', glyph: 'K', name: 'SMG Pesada', examples: 'Sternmeyer SMG-21 / Militech Viper', skill: 'Handgun', damage: '3d6', mag: 40, ammoType: 'Pistola P', rof: 1, hands: 1, concealable: false, features: 'Fogo Automático (3) • Fogo de Supressão', cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'shotgun', glyph: '/', name: 'Espingarda', examples: 'Arasaka Rapid Assault / Militech Bulldog', skill: 'Shoulder Arms', damage: '5d6', mag: 4, ammoType: 'Balote/Cartucho', rof: 1, hands: 2, concealable: false, features: 'Cartucho de Espingarda', cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 },
    { id: 'assault_rifle', glyph: 'P', name: 'Rifle de Assalto', examples: 'Militech Ronin / Militech Dragon', skill: 'Shoulder Arms', damage: '5d6', mag: 25, ammoType: 'Rifle', rof: 1, hands: 2, concealable: false, features: 'Fogo Automático (4) • Fogo de Supressão', cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 },
    { id: 'sniper_rifle', glyph: 'O', name: 'Rifle de Precisão', examples: 'Nomad Long Rifle / Arasaka WSSA', skill: 'Shoulder Arms', damage: '5d6', mag: 4, ammoType: 'Rifle', rof: 1, hands: 2, concealable: false, features: 'Nenhum', cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 },
    { id: 'bow_crossbow', glyph: ':', name: 'Arcos e Bestas', examples: 'Eagletech Tomcat / Striker', skill: 'Archery', damage: '4d6', mag: 1, ammoType: 'Flecha', rof: 1, hands: 2, concealable: false, features: 'Flechas', cost: 100, priceCat: 'Premium', poorCost: 50, excellentCost: 500 },
    { id: 'grenade_launcher', glyph: '(', name: 'Lança-Granadas', examples: 'Militech Mini-Grenade / Tsunami Type-18', skill: 'Heavy Weapons', damage: '6d6', mag: 2, ammoType: 'Granada', rof: 1, hands: 2, concealable: false, features: 'Explosivo', cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 },
    { id: 'rocket_launcher', glyph: '(', name: 'Lança-Foguetes', examples: 'Militech Urban / Militech Hotshot', skill: 'Heavy Weapons', damage: '8d6', mag: 1, ammoType: 'Foguete', rof: 1, hands: 2, concealable: false, features: 'Explosivo', cost: 500, priceCat: 'Dispendioso', poorCost: 100, excellentCost: 1000 }
  ];

  const EXOTIC_WEAPONS = [
    { id: 'air_pistol', glyph: 'S', name: 'Pistola de Ar', skill: 'Handgun', damage: 'Especial', rof: 1, cost: 100, priceCat: 'Premium', desc: 'Pistola Muito Pesada que dispara bolas de tinta (ou ácido).' },
    { id: 'battleglove', icon: 'gauntlet', name: 'Manopla de Batalha (Battleglove)', skill: 'Brawling', damage: '3d6', rof: 2, cost: 1000, priceCat: 'Muito Caro', desc: 'Manopla pesada com 3 slots de Braço Cibernético/Cibermembro.' },
    { id: 'hurricane', glyph: '#', name: 'Constitution Arms Hurricane', skill: 'Shoulder Arms', damage: '5d6', rof: 2, cost: 5000, priceCat: 'Luxo', desc: 'Espingarda com ROF 2. Requer BODY 11+ para disparar.' },
    { id: 'dartgun', glyph: 'F', name: 'Lança-Dardos (Dartgun)', skill: 'Handgun', damage: 'Especial', rof: 1, cost: 100, priceCat: 'Premium', desc: 'Pistola Muito Pesada que dispara Flechas Não-Básicas.' },
    { id: 'flamethrower', icon: 'flamethrower', name: 'Lança-Chamas', skill: 'Heavy Weapons', damage: 'Especial', rof: 1, cost: 500, priceCat: 'Dispendioso', desc: 'Espingarda que dispara cartuchos incendiários usando Armas Pesadas.' },
    { id: 'kendachi_mono_three', icon: 'katana', name: 'Kendachi Mono-Three', skill: 'Melee Weapon', damage: '4d6', rof: 1, cost: 5000, priceCat: 'Luxo', desc: 'Arma Branca Muito Pesada de 2 mãos. Ignora armadura abaixo de SP 11.' },
    { id: 'malorian_3516', glyph: 'R', name: 'Malorian Arms 3516', skill: 'Handgun', damage: '5d6', rof: 1, cost: 10000, priceCat: 'Superluxo', desc: 'Pistola Muito Pesada Excelente (+1 Ataque) famosa de Johnny Silverhand. 5d6 de dano.' },
    { id: 'microwaver', glyph: 'I', name: 'Microwaver', skill: 'Handgun', damage: 'Especial', rof: 1, cost: 500, priceCat: 'Dispendioso', desc: 'Pistola Muito Pesada capaz de desligar cibernéticos e eletrônicos.' },
    { id: 'militech_cowboy', glyph: 'G', name: 'Militech "Cowboy" U-56', skill: 'Heavy Weapons', damage: '6d6', rof: 2, cost: 5000, priceCat: 'Luxo', desc: 'Lança-Granadas com ROF 2. Requer BODY 11+ para disparar.' },
    { id: 'rhinemetall_railgun', glyph: '_', name: 'Rhinemetall EMG-86 Railgun', skill: 'Heavy Weapons', damage: '5d6', rof: 1, cost: 5000, priceCat: 'Luxo', desc: 'Rifle de Assalto que ignora armadura < SP 11 (Armas Pesadas). Requer BODY 11+.' },
    { id: 'shrieker', glyph: 'N', name: 'Shrieker', skill: 'Handgun', damage: 'Especial', rof: 1, cost: 500, priceCat: 'Dispendioso', desc: 'Pistola Muito Pesada que causa a Lesão Crítica Ouvido Danificado.' },
    { id: 'stun_baton', icon: 'telescopic-baton', name: 'Bastão de Choque', skill: 'Melee Weapon', damage: '2d6', rof: 2, cost: 100, priceCat: 'Premium', desc: 'Arma Branca Média não-letal (deixa inconsciente com 1 PV).' },
    { id: 'stun_gun', glyph: 'A', name: 'Pistola de Choque', skill: 'Handgun', damage: '3d6', rof: 2, cost: 100, priceCat: 'Premium', desc: 'Pistola Pesada não-letal (deixa inconsciente com 1 PV).' },
    { id: 'tsunami_helix', glyph: '&', name: 'Tsunami Arms Helix', skill: 'Shoulder Arms', damage: 'Fogo Automático (5)', rof: 1, cost: 5000, priceCat: 'Luxo', desc: 'Rifle de Assalto apenas em Fogo Automático (multiplicador maior). Requer BODY 11+.' }
  ];

  const WEAPON_ATTACHMENTS = [
    { id: 'bayonet', icon: 'bayonet', name: 'Baioneta', slots: 1, cost: 100, eligible: 'Armas Longas', desc: 'Também funciona como Arma Branca Leve. Impede ocultação.' },
    { id: 'drum_mag', icon: 'ammo-box', name: 'Carregador Tambor', slots: 1, cost: 500, eligible: 'Todas exceto Arcos/Bestas', desc: 'Aumenta o carregador para capacidade Tambor. Impede ocultação.' },
    { id: 'extended_mag', icon: 'machine-gun-magazine', name: 'Carregador Estendido', slots: 1, cost: 100, eligible: 'Todas exceto Arcos/Bestas', desc: 'Aumenta o carregador para capacidade Estendida. Impede ocultação.' },
    { id: 'gl_underbarrel', icon: 'grenade', name: 'Lança-Granadas Sob o Cano', slots: 2, cost: 500, eligible: 'Armas Longas', desc: 'Dispara 1 granada quando empunhada com 2 mãos. Impede ocultação.' },
    { id: 'ir_scope', icon: 'binoculars', name: 'Mira Infravermelha Noturna', slots: 1, cost: 500, eligible: 'Todas as armas de fogo', desc: 'Zera penalidades de escuridão, fumaça e neblina.' },
    { id: 'sg_underbarrel', icon: 'sawed-off-shotgun', name: 'Espingarda Sob o Cano', slots: 2, cost: 500, eligible: 'Armas Longas', desc: 'Espingarda acoplada (2 tiros) com 2 mãos. Impede ocultação.' },
    { id: 'smartgun_link', icon: 'microchip', name: 'Link de Smartgun', slots: 2, cost: 500, eligible: 'Todas as armas de fogo', desc: '+1 em Ataques à Distância se conectado via Interface Plugs ou Empunhadura Subdérmica.' },
    { id: 'sniping_scope', icon: 'arrow-scope', name: 'Mira Telescópica', slots: 1, cost: 100, eligible: 'Todas as armas de fogo', desc: '+1 em Tiro Único / Tiro Mirado a 51m+ (não acumula com Tele-Óptica).' }
  ];

  const AMMUNITION = [
    { id: 'basic_ammo', icon: 'bullets', name: 'Munição Básica (x10)', cost: 10, unit: 10, types: 'Balas, Cartuchos, Flechas', desc: 'Munição padrão sem efeitos especiais.' },
    { id: 'ap_ammo', icon: 'supersonic-bullet', name: 'Munição Perfurante (x10)', cost: 100, unit: 10, types: 'Todas exceto Cartuchos de Espingarda', desc: 'Ablata armadura em 2 em vez de 1.' },
    { id: 'biotoxin_ammo', icon: 'poison-bottle', name: 'Munição de Biotoxina (x10 / 1 Granada)', cost: 500, unit: 10, types: 'Flechas e Granadas', desc: 'Sem dano normal; DV15 Resistir a Tortura/Drogas ou 3d6 direto nos PV.' },
    { id: 'emp_grenade', icon: 'stun-grenade', name: 'Granada EMP (x1)', cost: 500, unit: 1, types: 'Granadas', desc: 'DV15 Cibertecnologia ou 2 cibernéticos/eletrônicos desativam por 1 min.' },
    { id: 'expansive_ammo', icon: 'bullet-impacts', name: 'Munição Expansiva (x10)', cost: 100, unit: 10, types: 'Flechas, Balas, Balotes', desc: 'Ao causar Corpo Estranho, rola uma 2ª Lesão Crítica.' },
    { id: 'flashbang_grenade', icon: 'flash-grenade', name: 'Granada de Luz / Flashbang (x1)', cost: 100, unit: 1, types: 'Granadas', desc: 'DV15 Resistir a Tortura/Drogas ou Olho + Ouvido Danificados por 1 min.' },
    { id: 'incendiary_ammo', icon: 'flaming-arrow', name: 'Munição Incendiária (x10)', cost: 100, unit: 10, types: 'Flechas, Balas, Granadas, Cartuchos', desc: 'Penetrar armadura incendeia o alvo (2 de dano nos PV/turno).' },
    { id: 'poison_ammo', icon: 'chemical-arrow', name: 'Munição Envenenada (x10 / 1 Granada)', cost: 100, unit: 10, types: 'Flechas e Granadas', desc: 'Sem dano normal; DV13 Resistir a Tortura/Drogas ou 2d6 direto nos PV.' },
    { id: 'rubber_ammo', icon: 'shotgun-rounds', name: 'Munição de Borracha (x10)', cost: 10, unit: 10, types: 'Flechas, Balas, Balotes', desc: 'Não causa Crítico, não ablata armadura e deixa o alvo com no mín. 1 PV.' },
    { id: 'sleep_ammo', icon: 'dart', name: 'Munição Sonífera (x10 / 1 Granada)', cost: 500, unit: 10, types: 'Flechas e Granadas', desc: 'DV13 Resistir a Tortura/Drogas ou cai Caído e Inconsciente por 1 min.' },
    { id: 'smart_ammo', icon: 'crosshair-arrow', name: 'Munição Inteligente (x10 / 1 Foguete)', cost: 500, unit: 10, types: 'Flechas, Balas, Foguetes', desc: 'Requer Mira de Precisão Ocular. Se errar tiro único por <=4, rerrola com 1d10+10.' },
    { id: 'smoke_grenade', icon: 'smoke-bomb', name: 'Granada de Fumaça (x1)', cost: 50, unit: 1, types: 'Granadas', desc: 'Cria nuvem de fumaça de 10m x 10m por 1 min (-4 penalidade).' },
    { id: 'teargas_grenade', icon: 'poison-gas', name: 'Granada de Gás Lacrimogêneo (x1)', cost: 50, unit: 1, types: 'Granadas', desc: 'DV13 Resistir a Tortura/Drogas ou Olho Danificado por 1 min.' }
  ];

  const ARMOR = [
    { id: 'leathers', icon: 'leather-vest', name: 'Couro Reforçado', sp: 4, penalty: 0, cost: 20, priceCat: 'Comum', locations: ['body', 'head'], desc: 'Couro reforçado favorito de Nomads e motoqueiros.' },
    { id: 'kevlar', icon: 'kevlar-vest', name: 'Kevlar®', sp: 7, penalty: 0, cost: 50, priceCat: 'Caro', locations: ['body', 'head'], desc: 'Tecido balístico discreto para roupas, ternos e coletes.' },
    { id: 'light_armorjack', icon: 'armor-vest', name: 'Armorjack Leve', sp: 11, penalty: 0, cost: 100, priceCat: 'Premium', locations: ['body', 'head'], desc: 'Kevlar + malhas plásticas. Padrão ouro sem penalidade.' },
    { id: 'bodyweight_suit', icon: 'shirt', name: 'Traje Bodyweight', sp: 11, penalty: 0, cost: 1000, priceCat: 'Muito Caro', locations: ['body'], desc: 'SP 11 no Corpo (e Cabeça com capuz), armazena Cyberdeck e suporta Interface Plugs.' },
    { id: 'medium_armorjack', icon: 'sleeveless-jacket', name: 'Armorjack Médio', sp: 12, penalty: -2, cost: 100, priceCat: 'Premium', locations: ['body', 'head'], desc: 'Placas plásticas sólidas sobre Kevlar. Penalidade -2 REF/DEX/MOVE.' },
    { id: 'heavy_armorjack', icon: 'breastplate', name: 'Armorjack Pesado', sp: 13, penalty: -2, cost: 500, priceCat: 'Dispendioso', locations: ['body', 'head'], desc: 'Armorjack mais espessa em camadas. Penalidade -2 REF/DEX/MOVE.' },
    { id: 'flak', icon: 'chest-armor', name: 'Flak', sp: 15, penalty: -4, cost: 500, priceCat: 'Dispendioso', locations: ['body', 'head'], desc: 'Colete e calças táticas pesadas. Penalidade -4 REF/DEX/MOVE.' },
    { id: 'metalgear', icon: 'mecha-head', name: 'Metalgear®', sp: 18, penalty: -4, cost: 5000, priceCat: 'Luxo', locations: ['body', 'head'], desc: 'Armadura militar pesada. Penalidade -4 REF/DEX/MOVE.' },
    { id: 'bulletproof_shield', icon: 'shield', name: 'Escudo Balístico', sp: 0, hp: 10, penalty: 0, cost: 100, priceCat: 'Premium', locations: ['shield'], desc: 'Escudo de policarbonato com 10 PV; ocupa 1 mão.' }
  ];

  const GEAR = [
    { id: 'agent', icon: 'smartphone', name: 'Agent', cost: 100, desc: 'Smartphone com IA adaptativa. +2 em Pesquisa em Arquivos (e +2 em Estilo e Guarda-Roupa).' },
    { id: 'airhypo', icon: 'syringe', name: 'Airhypo', cost: 50, desc: 'Aplicador de ar comprimido para drogas e fármacos.' },
    { id: 'antismog_mask', icon: 'gas-mask', name: 'Máscara Respiratória Antipoluição', cost: 20, desc: 'Filtra toxinas, fumaça e gases inalados.' },
    { id: 'audio_recorder', icon: 'microphone', name: 'Gravador de Áudio', cost: 100, desc: 'Grava até 24h de áudio em Chip de Memória.' },
    { id: 'ear_protectors', icon: 'headphones', name: 'Protetores Auriculares Atenuadores', cost: 1000, desc: 'Imunidade a sons ensurdecedores (ex: granada de luz).' },
    { id: 'binoculars', icon: 'binoculars', name: 'Binóculos', cost: 50, desc: 'Ampliação óptica x2 ou x3.' },
    { id: 'braindance_viewer', icon: 'vr-headset', name: 'Visor de Neurodança', cost: 1000, desc: 'Permite reproduzir gravações de Neurodança.' },
    { id: 'bug_detector', icon: 'radar-sweep', name: 'Detector de Escutas', cost: 500, desc: 'Apita a até 2m de escutas e grampos.' },
    { id: 'carryall', icon: 'backpack', name: 'Mochila Resistente (Carryall)', cost: 20, desc: 'Bolsa/mochila resistente de nylon.' },
    { id: 'chemical_analyzer', icon: 'test-tubes', name: 'Analisador Químico', cost: 1000, desc: 'Analisa composição química instantaneamente.' },
    { id: 'computer', icon: 'laptop', name: 'Computador', cost: 50, desc: 'Laptop ou desktop para Data Pool e trabalho.' },
    { id: 'cryopump', icon: 'snowflake-1', name: 'Cryopump', cost: 5000, desc: 'Estase portátil para feridos (apenas Medtech).' },
    { id: 'cryotank', icon: 'cryo-chamber', name: 'Cryotank', cost: 5000, desc: 'Tanque de estase e cura acelerada 2x (apenas Medtech).' },
    { id: 'cyberdeck_poor', icon: 'processor', name: 'Cyberdeck (Qualidade Pobre)', cost: 100, slots: 5, desc: 'Deck básico barato com 5 slots para Programas/Hardware.' },
    { id: 'cyberdeck_standard', icon: 'processor', name: 'Cyberdeck (Qualidade Padrão)', cost: 500, slots: 7, desc: 'Deck padrão com 7 slots para Programas/Hardware.' },
    { id: 'cyberdeck_excellent', icon: 'processor', name: 'Cyberdeck (Qualidade Excelente)', cost: 1000, slots: 9, desc: 'Deck de alto nível com 9 slots para Programas/Hardware.' },
    { id: 'disposable_phone', icon: 'smartphone', name: 'Celular Descartável', cost: 50, desc: 'Celular descartável difícil de rastrear.' },
    { id: 'drum_synth', icon: 'battery-pack', name: 'Bateria Sintetizadora', cost: 500, desc: 'Bateria eletrônica portátil (requer amplificador).' },
    { id: 'duct_tape', icon: 'rolled-cloth', name: 'Fita Adesiva (Silver Tape)', cost: 20, desc: 'Fita adesiva resistente (opção que brilha no escuro).' },
    { id: 'electric_guitar', icon: 'guitar', name: 'Guitarra Elétrica / Outro Instrumento', cost: 500, desc: 'Instrumento musical (elétricos exigem amplificador).' },
    { id: 'flashlight', icon: 'flashlight', name: 'Lanterna', cost: 20, desc: 'Feixe de 100m, dura 10h por carga.' },
    { id: 'food_stick', icon: 'chocolate-bar', name: 'Barra Alimentar', cost: 10, desc: 'Barra nutritiva de sabor terrível (1 refeição).' },
    { id: 'glow_paint', icon: 'spray', name: 'Tinta Fluorescente (Spray)', cost: 20, desc: 'Tinta spray fosforescente para pichação/sinalização.' },
    { id: 'glow_stick', icon: 'glowing-artifact', name: 'Bastão Luminoso', cost: 10, desc: 'Ilumina área de 4m por 10 horas.' },
    { id: 'grapple_gun', icon: 'grapple', name: 'Arpéu de Gancho', cost: 100, desc: 'Dispara gancho com cabo de até 30m.' },
    { id: 'handcuffs', icon: 'handcuffs', name: 'Algemas', cost: 50, desc: 'Algemas resistentes (exigem BODY > 10 para quebrar).' },
    { id: 'homing_tracer', icon: 'position-marker', name: 'Rastreador de Sinal', cost: 500, desc: 'Rastreia transmissor vinculado a até 1,6 km.' },
    { id: 'inflatable_bed', icon: 'sleeping-bag', name: 'Colchão Inflável e Saco de Dormir', cost: 20, desc: 'Colchão inflável compacto + saco de dormir.' },
    { id: 'kibble_pack', icon: 'opened-food-can', name: 'Pacote de Kibble', cost: 10, desc: '1 refeição padrão de Kibble.' },
    { id: 'linear_frame_beta_ext', icon: 'mechanical-arm', name: 'Linear Frame ß (Beta) [Externo]', cost: 5000, desc: 'Exoesqueleto: BODY 14 enquanto conectado (2x Interface Plugs). Não altera PV.' },
    { id: 'linear_frame_sigma_ext', icon: 'mechanical-arm', name: 'Linear Frame ∑ (Sigma) [Externo]', cost: 1000, desc: 'Exoesqueleto: BODY 12 enquanto conectado (1x Interface Plugs). Não altera PV.' },
    { id: 'lock_picking_set', icon: 'lockpicks', name: 'Kit de Gazua', cost: 20, desc: 'Kit para abrir fechaduras mecânicas.' },
    { id: 'medscanner', icon: 'medical-pack', name: 'Medscanner', cost: 1000, desc: 'Diagnóstico médico portátil. +2 em Primeiros Socorros e Paramédico.' },
    { id: 'medtech_bag', icon: 'first-aid-kit', name: 'Maleta de Medtech', cost: 100, desc: 'Maleta médica completa de campo.' },
    { id: 'memory_chip', icon: 'save', name: 'Chip de Memória', cost: 10, desc: 'Chip de armazenamento de dados padrão.' },
    { id: 'mre', icon: 'opened-food-can', name: 'Ração Militar (MRE)', cost: 10, desc: 'Ração militar autoaquecida.' },
    { id: 'personal_carepak', icon: 'toothbrush', name: 'Kit de Higiene Pessoal', cost: 20, desc: 'Kit de higiene pessoal completo.' },
    { id: 'pocket_amp', icon: 'speaker', name: 'Amplificador de Bolso', cost: 50, desc: 'Amplificador portátil para até 2 instrumentos (6h).' },
    { id: 'radar_detector', icon: 'radar-dish', name: 'Detector de Radar', cost: 500, desc: 'Apita se houver feixe de radar ativo em até 100m.' },
    { id: 'radiation_suit', icon: 'hazmat-suit', name: 'Traje Antirradiação', cost: 1000, desc: 'Protege contra radiação (Zona Quente).' },
    { id: 'radio_communicator', icon: 'walkie-talkie', name: 'Radiocomunicador', cost: 100, desc: 'Comunicador auricular com alcance de 1,6 km.' },
    { id: 'radio_scanner', icon: 'pocket-radio', name: 'Scanner de Rádio / Player Musical', cost: 50, desc: 'Toca música e escaneia frequências de rádio (1,6 km).' },
    { id: 'road_flare', icon: 'eclipse-flare', name: 'Sinalizador de Estrada', cost: 10, desc: 'Sinalizador que ilumina 100m por 1 hora.' },
    { id: 'rope', icon: 'rope-coil', name: 'Corda (60m)', cost: 20, desc: 'Corda de nylon resistente (suporta até 360kg).' },
    { id: 'scrambler', icon: 'padlock', name: 'Codificador / Decodificador', cost: 500, desc: 'Criptografa e decodifica comunicações.' },
    { id: 'smart_glasses', icon: 'spectacles', name: 'Óculos Inteligentes', cost: 500, desc: 'Óculos com 2 slots de opções de Olho Cibernético (contam como pareados).' },
    { id: 'tech_bag', icon: 'toolbox', name: 'Mala de Ferramentas (Tech Bag)', cost: 500, desc: 'Mala de ferramentas completa para eletrônica e mecânica.' },
    { id: 'techscanner', icon: 'radar-cross-section', name: 'Techscanner', cost: 1000, desc: '+2 em Tecnologia Básica, Cibertecnologia, Tec. Veicular, Eletrônica e Tec. de Armas.' },
    { id: 'techtool', icon: 'swiss-army-knife', name: 'Techtool', cost: 100, desc: 'Multiferramenta tudo-em-um.' },
    { id: 'tent_camping', icon: 'camping-tent', name: 'Barraca e Kit de Acampamento', cost: 50, desc: 'Barraca individual, panela térmica e talher.' },
    { id: 'vial_biotoxin', icon: 'poison-bottle', name: 'Frasco de Biotoxina', cost: 500, desc: 'Aplica em Arma Branca Leve: 3d6 direto nos PV (DV15 Resistir).' },
    { id: 'vial_poison', icon: 'poison-bottle', name: 'Frasco de Veneno', cost: 100, desc: 'Aplica em Arma Branca Leve: 2d6 direto nos PV (DV13 Resistir).' },
    { id: 'video_camera', icon: 'video-camera', name: 'Câmera de Vídeo', cost: 100, desc: 'Grava até 12h de áudio e vídeo em Chip de Memória.' },
    { id: 'virtuality_goggles', icon: 'vr-headset', name: 'Óculos de Virtualidade', cost: 100, desc: 'Projeta a Arquitetura NET sobre a visão do mundo real.' }
  ];

  const CYBERDECK_HARDWARE = [
    { id: 'backup_drive', icon: 'save', name: 'Unidade de Backup', slots: 2, cost: 100, desc: 'Salva Programas destruídos para reinstalar como Ação Física (2 slots).' },
    { id: 'dna_lock', icon: 'dna1', name: 'Trava de DNA', slots: 2, cost: 100, desc: 'Trava biométrica no deck (DV17 Eletrônica para quebrar) (2 slots).' },
    { id: 'hardened_circuitry', icon: 'processor', name: 'Circuitos Blindados', slots: 1, cost: 100, desc: 'Imune a pulsos EMP e efeitos que não sejam Black ICE.' },
    { id: 'insulated_wiring', icon: 'wire-coil', name: 'Fiação Isolada', slots: 1, cost: 100, desc: 'Impede o deck e roupas de pegarem fogo por Programas.' },
    { id: 'krash_barrier', icon: 'shield', name: 'Barreira KRASH', slots: 2, cost: 100, desc: 'Imune a efeitos que forçam Jack Out (2 slots).' },
    { id: 'range_upgrade', icon: 'wifi-router', name: 'Amplificador de Alcance', slots: 1, cost: 100, desc: 'Conecta a pontos de acesso a até 8m de distância.' }
  ];

  const PROGRAMS = [
    // Boosters
    { id: 'eraser', icon: 'rocket-thruster', name: 'Eraser', category: 'Impulsionador', atk: 0, def: 0, rez: 7, slots: 1, cost: 20, desc: '+2 em testes de Ocultar (Cloak) enquanto ativo.' },
    { id: 'see_ya', icon: 'rocket-thruster', name: 'See Ya', category: 'Impulsionador', atk: 0, def: 0, rez: 7, slots: 1, cost: 20, desc: '+2 em testes de Explorador (Pathfinder) enquanto ativo.' },
    { id: 'speedy_gonzalvez', icon: 'rocket-thruster', name: 'Speedy Gonzalvez', category: 'Impulsionador', atk: 0, def: 0, rez: 7, slots: 1, cost: 100, desc: '+2 em Velocidade enquanto ativo.' },
    { id: 'worm', icon: 'rocket-thruster', name: 'Worm', category: 'Impulsionador', atk: 0, def: 0, rez: 7, slots: 1, cost: 50, desc: '+2 em testes de Backdoor enquanto ativo.' },
    // Defenders
    { id: 'armor', icon: 'shield', name: 'Armor', category: 'Defensor', atk: 0, def: 0, rez: 7, slots: 1, cost: 50, desc: 'Reduz todo dano cerebral recebido em 4 enquanto ativo (1x/Netrun).' },
    { id: 'flak', icon: 'shield', name: 'Flak', category: 'Defensor', atk: 0, def: 0, rez: 7, slots: 1, cost: 50, desc: 'Reduz ATK de Atacantes não-Black ICE contra você para 0 (1x/Netrun).' },
    { id: 'shield', icon: 'shield', name: 'Shield', category: 'Defensor', atk: 0, def: 0, rez: 7, slots: 1, cost: 20, desc: 'Bloqueia o 1º dano cerebral de efeito não-Black ICE (1x/Netrun).' },
    // Attackers
    { id: 'banhammer', icon: 'broadsword', name: 'Banhammer', category: 'Atacante Antiprograma', atk: 1, def: 0, rez: 0, slots: 1, cost: 50, desc: '3d6 REZ em Programa comum ou 2d6 REZ em Black ICE.' },
    { id: 'sword', icon: 'broadsword', name: 'Sword', category: 'Atacante Antiprograma', atk: 1, def: 0, rez: 0, slots: 1, cost: 50, desc: '3d6 REZ em Black ICE ou 2d6 REZ em Programa comum.' },
    { id: 'deckkrash', icon: 'brain', name: 'DeckKRASH', category: 'Atacante Antipessoal', atk: 0, def: 0, rez: 0, slots: 1, cost: 100, desc: 'Força Jack Out inseguro no Netrunner inimigo.' },
    { id: 'hellbolt', icon: 'brain', name: 'Hellbolt', category: 'Atacante Antipessoal', atk: 2, def: 0, rez: 0, slots: 1, cost: 100, desc: '2d6 de dano cerebral + incendeia o deck/roupas do inimigo.' },
    { id: 'nervescrub', icon: 'brain', name: 'Nervescrub', category: 'Atacante Antipessoal', atk: 0, def: 0, rez: 0, slots: 1, cost: 100, desc: 'Reduz INT, REF e DEX do inimigo em 1d6 por 1 hora.' },
    { id: 'poison_flatline', icon: 'brain', name: 'Poison Flatline', category: 'Atacante Antipessoal', atk: 0, def: 0, rez: 0, slots: 1, cost: 100, desc: 'Destrói 1 Programa não-Black ICE aleatório do inimigo.' },
    { id: 'superglue', icon: 'brain', name: 'Superglue', category: 'Atacante Antipessoal', atk: 2, def: 0, rez: 0, slots: 1, cost: 100, desc: 'Impede avanço ou Jack Out seguro por 1d6 rodadas.' },
    { id: 'vrizzbolt', icon: 'brain', name: 'Vrizzbolt', category: 'Atacante Antipessoal', atk: 1, def: 0, rez: 0, slots: 1, cost: 50, desc: '1d6 de dano cerebral + -1 Ação NET no próximo turno.' }
  ];

  const BLACK_ICE = [
    { id: 'asp', icon: 'snake', name: 'Asp', category: 'Black ICE Antipessoal', per: 4, spd: 6, atk: 2, def: 2, rez: 15, slots: 2, cost: 100, desc: 'Destrói 1 Programa aleatório do deck inimigo.' },
    { id: 'giant', icon: 'giant', name: 'Giant', category: 'Black ICE Antipessoal', per: 2, spd: 2, atk: 8, def: 4, rez: 25, slots: 2, cost: 1000, desc: '3d6 de dano cerebral + força Jack Out inseguro.' },
    { id: 'hellhound', icon: 'wolf-head', name: 'Hellhound', category: 'Black ICE Antipessoal', per: 6, spd: 6, atk: 6, def: 2, rez: 20, slots: 2, cost: 500, desc: '2d6 de dano cerebral + incendeia deck/roupas.' },
    { id: 'kraken', icon: 'giant-squid', name: 'Kraken', category: 'Black ICE Antipessoal', per: 6, spd: 2, atk: 8, def: 4, rez: 30, slots: 2, cost: 1000, desc: '3d6 de dano cerebral + prende o Netrunner no andar.' },
    { id: 'liche', icon: 'death-skull', name: 'Liche', category: 'Black ICE Antipessoal', per: 8, spd: 2, atk: 6, def: 2, rez: 25, slots: 2, cost: 500, desc: 'Reduz INT, REF e DEX do Netrunner em 1d6 por 1h.' },
    { id: 'raven', icon: 'raven', name: 'Raven', category: 'Black ICE Antipessoal', per: 6, spd: 4, atk: 4, def: 2, rez: 15, slots: 2, cost: 50, desc: 'Desativa 1 Defensor aleatório + 1d6 de dano cerebral.' },
    { id: 'scorpion', icon: 'scorpion', name: 'Scorpion', category: 'Black ICE Antipessoal', per: 2, spd: 6, atk: 2, def: 2, rez: 15, slots: 2, cost: 100, desc: 'Reduz MOVE do Netrunner em 1d6 por 1h.' },
    { id: 'skunk', icon: 'poison-gas', name: 'Skunk', category: 'Black ICE Antipessoal', per: 2, spd: 4, atk: 4, def: 2, rez: 10, slots: 2, cost: 500, desc: '-2 em todos os testes de Deslizar (Slide) enquanto ativo.' },
    { id: 'wisp', icon: 'ghost', name: 'Wisp', category: 'Black ICE Antipessoal', per: 4, spd: 4, atk: 4, def: 2, rez: 15, slots: 2, cost: 50, desc: '1d6 de dano cerebral + -1 Ação NET no próximo turno.' },
    { id: 'dragon', icon: 'dragon-head', name: 'Dragon', category: 'Black ICE Antiprograma', per: 6, spd: 4, atk: 6, def: 6, rez: 30, slots: 2, cost: 1000, desc: '6d6 de dano em Programa (destrói se zerar REZ).' },
    { id: 'killer', icon: 'hooded-assassin', name: 'Killer', category: 'Black ICE Antiprograma', per: 4, spd: 8, atk: 6, def: 2, rez: 20, slots: 2, cost: 500, desc: '4d6 de dano em Programa (destrói se zerar REZ).' },
    { id: 'sabertooth', icon: 'saber-toothed-cat-head', name: 'Sabertooth', category: 'Black ICE Antiprograma', per: 8, spd: 6, atk: 6, def: 2, rez: 25, slots: 2, cost: 1000, desc: '6d6 de dano em Programa (destrói se zerar REZ).' }
  ];

  // Matriz de Preços de Moda (p. 102 / p. 356)
  const FASHION_ITEMS = ['Calças/Saias', 'Blusas', 'Jaquetas', 'Calçados', 'Joias', 'Óculos Espelhados', 'Óculos', 'Lentes de Contato', 'Chapéus'];
  const FASHION_STYLES = [
    { id: 'bag_lady', icon: 'trousers', name: 'Chique Mendigo', desc: 'Sem-teto, esfarrapado, errante', prices: { 'Calças/Saias': 20, Blusas: 10, Jaquetas: 20, 'Calçados': 20, Joias: 20, 'Óculos Espelhados': 20, 'Óculos': 10, 'Lentes de Contato': 10, 'Chapéus': 10 } },
    { id: 'gang_colors', icon: 'bandana', name: 'Cores de Gangue', desc: 'Perigoso, violento, rebelde', prices: { 'Calças/Saias': 50, Blusas: 20, Jaquetas: 50, 'Calçados': 20, Joias: 50, 'Óculos Espelhados': 20, 'Óculos': 20, 'Lentes de Contato': 10, 'Chapéus': 10 } },
    { id: 'generic_chic', icon: 't-shirt', name: 'Chique Genérico', desc: 'Padrão, colorido, modular', prices: { 'Calças/Saias': 50, Blusas: 20, Jaquetas: 50, 'Calçados': 20, Joias: 50, 'Óculos Espelhados': 20, 'Óculos': 20, 'Lentes de Contato': 10, 'Chapéus': 10 } },
    { id: 'bohemian', icon: 'feather', name: 'Boêmio', desc: 'Folclórico, retrô, espírito livre', prices: { 'Calças/Saias': 50, Blusas: 20, Jaquetas: 50, 'Calçados': 50, Joias: 100, 'Óculos Espelhados': 50, 'Óculos': 50, 'Lentes de Contato': 10, 'Chapéus': 10 } },
    { id: 'leisurewear', icon: 'running-shoe', name: 'Esportivo / Casual', desc: 'Conforto, agilidade, atlético', prices: { 'Calças/Saias': 100, Blusas: 20, Jaquetas: 100, 'Calçados': 50, Joias: 100, 'Óculos Espelhados': 50, 'Óculos': 50, 'Lentes de Contato': 20, 'Chapéus': 50 } },
    { id: 'nomad_leathers', icon: 'leather-vest', name: 'Couro Nomad', desc: 'Rústico, couro, tribal', prices: { 'Calças/Saias': 100, Blusas: 20, Jaquetas: 100, 'Calçados': 100, Joias: 100, 'Óculos Espelhados': 50, 'Óculos': 50, 'Lentes de Contato': 20, 'Chapéus': 100 } },
    { id: 'asia_pop', icon: 'large-dress', name: 'Asia Pop', desc: 'Brilhante, estilizado, jovem', prices: { 'Calças/Saias': 100, Blusas: 20, Jaquetas: 100, 'Calçados': 100, Joias: 100, 'Óculos Espelhados': 100, 'Óculos': 100, 'Lentes de Contato': 100, 'Chapéus': 100 } },
    { id: 'urban_flash', icon: 'converse-shoe', name: 'Urban Flash', desc: 'Chamativo, tecnológico, urbano', prices: { 'Calças/Saias': 100, Blusas: 20, Jaquetas: 100, 'Calçados': 100, Joias: 100, 'Óculos Espelhados': 100, 'Óculos': 100, 'Lentes de Contato': 100, 'Chapéus': 100 } },
    { id: 'businesswear', icon: 'tie', name: 'Executivo', desc: 'Liderança, presença, autoridade', prices: { 'Calças/Saias': 500, Blusas: 50, Jaquetas: 500, 'Calçados': 500, Joias: 5000, 'Óculos Espelhados': 500, 'Óculos': 500, 'Lentes de Contato': 100, 'Chapéus': 500 } },
    { id: 'high_fashion', icon: 'diamond-ring', name: 'Alta-Costura', desc: 'Exclusivo, grife, alta-costura', prices: { 'Calças/Saias': 1000, Blusas: 500, Jaquetas: 1000, 'Calçados': 5000, Joias: 50000, 'Óculos Espelhados': 1000, 'Óculos': 1000, 'Lentes de Contato': 1000, 'Chapéus': 5000 } }
  ];

  const DRUGS = [
    { id: 'black_lace', icon: 'pill', name: 'Black Lace', cost: 50, duration: '24h', dv: 17, desc: 'Ignora Gravemente Ferido; custa 2d6 HUM (devolvida se passar DV17, senão vicia e -2 REF).' },
    { id: 'blue_glass', icon: 'medicines', name: 'Blue Glass', cost: 20, duration: '4h', dv: 15, desc: 'Alucinações vívidas ("flashing out"); viciados usam para estabilizar.' },
    { id: 'boost', icon: 'syringe', name: 'Boost', cost: 50, duration: '24h', dv: 17, desc: '+2 INT (pode passar de 8). Vício reduz INT em 2.' },
    { id: 'smash', icon: 'pill-drop', name: 'Smash', cost: 10, duration: '4h', dv: 15, desc: '+2 em Dança, Contorcionismo, Conversação, Percepção Humana, Persuasão e Atuação.' },
    { id: 'synthcoke', icon: 'powder', name: 'Synthcoke', cost: 20, duration: '4h', dv: 15, desc: '+1 REF (pode passar de 8), paranoia leve. Vício reduz REF em 2.' }
  ];

  const LIFESTYLES = [
    { id: 'kibble', icon: 'opened-food-can', name: 'Kibble', cost: 100, desc: 'Ração sintética barata; 1 filme ou Neurodança por mês.' },
    { id: 'generic_prepak', icon: 'chocolate-bar', name: 'Pré-embalado Genérico', cost: 300, desc: 'Comida pré-embalada decente; bar ou restaurante bom nos fins de semana.' },
    { id: 'good_prepak', icon: 'meal', name: 'Bom Pré-embalado', cost: 600, desc: 'Qualidade de restaurante; bares excelentes e 1 show/evento ao mês.' },
    { id: 'fresh_food', icon: 'roast-chicken', name: 'Comida Fresca', cost: 1500, desc: 'Comida natural fresca; bares executivos e restaurante classe mundial.' }
  ];

  const HOUSING = [
    { id: 'street', icon: 'trash-can', name: 'Morando na Rua', rent: 0, buy: 0, desc: 'Sem segurança ou energia. Exige DV15 Resistência por noite ou -2 Fadiga.' },
    { id: 'vehicle', icon: 'city-car', name: 'Morando em um Veículo', rent: 0, buy: 0, desc: 'Dormir no carro (apenas Zona de Combate/arredores).' },
    { id: 'cube_hotel', icon: 'bunk-beds', name: 'Hotel Cápsula (Cube Hotel)', rent: 500, buy: 0, desc: 'Cápsula sem janela; banheiro comunitário no corredor.' },
    { id: 'cargo_container', icon: 'cargo-crate', name: 'Contêiner de Carga', rent: 1000, buy: 15000, desc: 'Contêiner convertido padrão de Night City (inicial padrão).' },
    { id: 'studio_apt', icon: 'bed', name: 'Apartamento Estúdio', rent: 1500, buy: 25000, desc: 'Estúdio compacto urbano.' },
    { id: 'two_bedroom', icon: 'house', name: 'Apartamento de Dois Quartos', rent: 2500, buy: 35000, desc: 'Apartamento de dois quartos.' },
    { id: 'corp_conapt', icon: 'office-chair', name: 'Conapt Corporativo', rent: 0, buy: 0, desc: 'Fornecido pela Corp (Exec Rank 2+). Aluguel 0eb, vigiado.' },
    { id: 'upscale_conapt', icon: 'family-house', name: 'Conapt de Alto Padrão', rent: 7500, buy: 85000, desc: 'Apartamento duplex de alto padrão.' },
    { id: 'luxury_penthouse', icon: 'castle', name: 'Cobertura de Luxo', rent: 15000, buy: 500000, desc: 'Cobertura de luxo.' }
  ];

  window.CPR.DATA.MELEE_WEAPONS = MELEE_WEAPONS;
  window.CPR.DATA.RANGED_WEAPONS = RANGED_WEAPONS;
  window.CPR.DATA.EXOTIC_WEAPONS = EXOTIC_WEAPONS;
  window.CPR.DATA.WEAPON_ATTACHMENTS = WEAPON_ATTACHMENTS;
  window.CPR.DATA.AMMUNITION = AMMUNITION;
  window.CPR.DATA.ARMOR = ARMOR;
  window.CPR.DATA.GEAR = GEAR;
  window.CPR.DATA.CYBERDECK_HARDWARE = CYBERDECK_HARDWARE;
  window.CPR.DATA.PROGRAMS = PROGRAMS;
  window.CPR.DATA.BLACK_ICE = BLACK_ICE;
  window.CPR.DATA.FASHION_ITEMS = FASHION_ITEMS;
  window.CPR.DATA.FASHION_STYLES = FASHION_STYLES;
  window.CPR.DATA.DRUGS = DRUGS;
  window.CPR.DATA.LIFESTYLES = LIFESTYLES;
  window.CPR.DATA.HOUSING = HOUSING;
})();
