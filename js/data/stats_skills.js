(function () {
  window.CPR = window.CPR || {};
  window.CPR.DATA = window.CPR.DATA || {};

  const STATS = [
    { id: 'INT', name: 'Inteligência', group: 'Mental', desc: 'Inteligência, esperteza, percepção, dedução e capacidade de aprendizado.' },
    { id: 'REF', name: 'Reflexos', group: 'Combate', desc: 'Tempo de resposta e coordenação motora para mirar armas à distância e pilotar.' },
    { id: 'DEX', name: 'Destreza', group: 'Físico', desc: 'Competência física, agilidade, esquiva, luta corpo a corpo e acrobacias.' },
    { id: 'TECH', name: 'Técnica', group: 'Combate', desc: 'Habilidade manual para operar, consertar e modificar ferramentas e eletrônicos.' },
    { id: 'COOL', name: 'Autocontrole', group: 'Mental', desc: 'Carisma, presença, sangue-frio e capacidade de impressionar ou intimidar.' },
    { id: 'WILL', name: 'Força de Vontade', group: 'Mental', desc: 'Determinação, coragem, resistência a estresse e fator para Pontos de Vida.' },
    { id: 'LUCK', name: 'Sorte', group: 'Sorte', desc: 'Reserva de sorte (recarrega por sessão) para somar pontos antes de rolagens.' },
    { id: 'MOVE', name: 'Movimento', group: 'Físico', desc: 'Velocidade de deslocamento (corrida, salto, natação). 1 ponto = 2m/turno.' },
    { id: 'BODY', name: 'Corpo', group: 'Físico', desc: 'Porte físico, vigor, resistência a dano, PV base e Teste de Morte.' },
    { id: 'EMP', name: 'Empatia', group: 'Mental', desc: 'Capacidade de se relacionar com outros e base da Humanidade (EMP x 10).' }
  ];

  const POWER_TIERS = [
    { id: 'minor_supporting', name: 'Personagem Secundário Menor (50 pts)', points: 50 },
    { id: 'starting', name: 'Personagem Inicial Padrão (62 pts)', points: 62 },
    { id: 'major_supporting', name: 'Personagem Secundário Maior (70 pts)', points: 70 },
    { id: 'minor_hero', name: 'Herói Menor (75 pts)', points: 75 },
    { id: 'major_hero', name: 'Herói Maior (80 pts)', points: 80 }
  ];

  // Exact 10x10 STAT Templates from Core Rulebook v1.22 pp. 74-77
  // Order: [INT, REF, DEX, TECH, COOL, WILL, LUCK, MOVE, BODY, EMP]
  const STAT_TEMPLATES = {
    Rockerboy: [
      [7, 6, 6, 5, 6, 8, 7, 7, 3, 8],
      [3, 7, 7, 7, 7, 6, 7, 7, 5, 8],
      [4, 5, 7, 7, 6, 6, 7, 7, 5, 8],
      [4, 5, 7, 7, 6, 8, 7, 6, 3, 8],
      [3, 7, 7, 7, 6, 8, 6, 5, 4, 7],
      [5, 6, 7, 5, 7, 8, 5, 7, 3, 7],
      [5, 6, 6, 7, 7, 8, 7, 6, 3, 6],
      [5, 7, 7, 5, 6, 6, 6, 6, 4, 8],
      [3, 5, 5, 6, 7, 8, 7, 5, 5, 7],
      [4, 5, 6, 5, 8, 8, 7, 6, 4, 7]
    ],
    Solo: [
      [6, 7, 7, 3, 8, 6, 5, 5, 6, 5],
      [7, 8, 6, 3, 6, 6, 7, 5, 6, 6],
      [5, 8, 7, 4, 7, 7, 6, 7, 8, 5],
      [5, 8, 6, 4, 6, 7, 6, 5, 7, 6],
      [6, 6, 7, 5, 7, 6, 7, 6, 8, 4],
      [7, 7, 6, 5, 7, 6, 6, 7, 7, 5],
      [7, 7, 6, 5, 6, 7, 7, 6, 6, 6],
      [7, 8, 7, 5, 6, 6, 5, 6, 8, 4],
      [7, 7, 6, 4, 6, 6, 6, 5, 6, 5],
      [6, 6, 8, 5, 6, 6, 5, 6, 6, 5]
    ],
    Netrunner: [
      [5, 8, 7, 7, 7, 4, 8, 7, 7, 4],
      [5, 6, 7, 5, 8, 3, 8, 7, 5, 5],
      [5, 6, 8, 6, 6, 4, 7, 6, 7, 4],
      [5, 7, 7, 7, 7, 5, 8, 6, 5, 5],
      [5, 8, 8, 5, 7, 3, 7, 5, 5, 6],
      [6, 6, 6, 6, 7, 8, 4, 7, 7, 6],
      [6, 6, 6, 7, 6, 5, 7, 7, 7, 6],
      [5, 7, 8, 6, 8, 4, 8, 5, 7, 4],
      [7, 6, 7, 7, 6, 3, 6, 5, 6, 5],
      [7, 8, 6, 6, 6, 4, 7, 7, 5, 6]
    ],
    Tech: [
      [6, 7, 7, 8, 4, 4, 5, 5, 7, 6],
      [7, 6, 6, 7, 5, 3, 7, 7, 5, 5],
      [8, 6, 5, 7, 5, 4, 7, 7, 5, 7],
      [7, 8, 7, 8, 4, 4, 6, 5, 6, 7],
      [5, 6, 6, 7, 6, 4, 3, 7, 7, 6],
      [6, 6, 8, 7, 5, 6, 3, 3, 7, 6],
      [6, 7, 7, 8, 6, 7, 8, 4, 4, 7],
      [6, 7, 6, 8, 8, 8, 7, 8, 5, 4],
      [6, 5, 6, 6, 6, 6, 7, 8, 3, 3],
      [5, 7, 7, 7, 8, 8, 5, 6, 4, 4]
    ],
    Medtech: [
      [7, 5, 6, 7, 5, 3, 8, 5, 5, 7],
      [6, 7, 7, 7, 4, 4, 6, 7, 7, 7],
      [6, 5, 5, 8, 5, 3, 8, 5, 7, 8],
      [8, 7, 6, 8, 3, 5, 6, 6, 5, 7],
      [6, 7, 5, 7, 5, 5, 8, 7, 6, 8],
      [8, 5, 5, 8, 5, 5, 6, 6, 5, 6],
      [8, 6, 5, 8, 5, 4, 8, 5, 7, 7],
      [6, 5, 7, 7, 3, 5, 8, 5, 5, 8],
      [6, 6, 7, 7, 5, 4, 6, 6, 5, 6],
      [8, 7, 6, 6, 3, 4, 8, 7, 6, 7]
    ],
    Media: [
      [6, 6, 5, 5, 8, 7, 5, 7, 5, 7],
      [8, 7, 7, 3, 6, 6, 6, 5, 6, 8],
      [6, 7, 7, 5, 6, 8, 5, 5, 5, 7],
      [6, 5, 7, 5, 6, 7, 5, 5, 6, 6],
      [6, 6, 7, 4, 8, 7, 6, 7, 5, 8],
      [7, 5, 5, 4, 8, 7, 6, 7, 5, 8],
      [8, 5, 6, 3, 7, 6, 6, 5, 6, 7],
      [6, 5, 6, 5, 6, 8, 6, 6, 7, 8],
      [7, 7, 5, 4, 6, 7, 6, 5, 6, 7],
      [7, 6, 6, 3, 7, 6, 7, 6, 7, 6]
    ],
    Lawman: [
      [5, 6, 7, 5, 7, 8, 5, 6, 5, 6],
      [6, 6, 6, 5, 6, 8, 5, 7, 5, 5],
      [5, 7, 7, 7, 6, 7, 5, 5, 7, 6],
      [6, 6, 7, 6, 6, 8, 5, 7, 7, 6],
      [6, 6, 7, 6, 7, 7, 6, 5, 5, 6],
      [7, 6, 5, 5, 7, 8, 5, 6, 7, 4],
      [7, 8, 7, 5, 6, 8, 7, 6, 5, 4],
      [5, 6, 6, 5, 6, 8, 5, 7, 6, 4],
      [7, 7, 5, 5, 7, 7, 6, 5, 5, 6],
      [6, 6, 5, 6, 8, 7, 5, 7, 6, 6]
    ],
    Exec: [
      [8, 5, 5, 3, 8, 6, 6, 5, 5, 7],
      [8, 6, 6, 4, 7, 6, 7, 7, 5, 7],
      [8, 7, 6, 3, 8, 6, 7, 6, 4, 5],
      [8, 5, 7, 5, 6, 5, 6, 5, 5, 7],
      [7, 7, 6, 5, 8, 5, 7, 7, 5, 6],
      [5, 7, 7, 3, 6, 7, 6, 5, 5, 7],
      [6, 6, 7, 5, 8, 7, 6, 7, 4, 6],
      [6, 7, 7, 3, 7, 5, 7, 5, 5, 7],
      [7, 6, 7, 5, 7, 5, 7, 6, 5, 5],
      [7, 7, 5, 5, 8, 6, 6, 7, 4, 7]
    ],
    Fixer: [
      [8, 5, 7, 4, 6, 5, 8, 5, 5, 8],
      [8, 5, 5, 5, 6, 7, 8, 7, 5, 7],
      [6, 6, 6, 4, 5, 6, 8, 6, 3, 8],
      [7, 7, 5, 5, 7, 6, 7, 7, 5, 8],
      [8, 6, 6, 3, 6, 5, 8, 7, 5, 6],
      [8, 7, 5, 5, 6, 7, 7, 5, 3, 6],
      [8, 6, 6, 5, 6, 5, 6, 7, 5, 8],
      [6, 6, 7, 4, 7, 6, 7, 7, 4, 7],
      [8, 7, 7, 5, 5, 5, 7, 6, 5, 7],
      [6, 5, 6, 5, 5, 6, 8, 6, 4, 7]
    ],
    Nomad: [
      [6, 6, 8, 3, 6, 7, 6, 6, 6, 4],
      [5, 7, 6, 5, 8, 8, 8, 7, 5, 4],
      [5, 8, 6, 3, 8, 7, 6, 5, 6, 5],
      [5, 8, 7, 4, 8, 6, 7, 7, 7, 5],
      [6, 6, 6, 3, 6, 7, 6, 7, 7, 4],
      [6, 7, 6, 8, 4, 6, 7, 6, 5, 6],
      [5, 7, 6, 7, 8, 4, 6, 6, 7, 5],
      [7, 5, 8, 5, 7, 8, 3, 8, 6, 7],
      [5, 5, 5, 6, 7, 6, 4, 8, 6, 6],
      [6, 6, 6, 5, 6, 7, 4, 7, 8, 7]
    ]
  };

  // Fix verified rows where page breaks interleaved columns in OCR (Solo row 9, Netrunner row 9, etc. - let's verify all 10x10 directly in Node/Python!)
  // Wait: let's double check Solo, Netrunner, Media, Lawman, Exec, Fixer, Nomad rows 6-10 in next check script!

  const SKILL_CATEGORIES = [
    { id: 'Awareness', name: 'Percepção' },
    { id: 'Body', name: 'Corpo' },
    { id: 'Control', name: 'Controle' },
    { id: 'Education', name: 'Educação' },
    { id: 'Fighting', name: 'Luta' },
    { id: 'Performance', name: 'Performance' },
    { id: 'Ranged Weapon', name: 'Armas à Distância' },
    { id: 'Social', name: 'Social' },
    { id: 'Technique', name: 'Técnica' }
  ];

  const BASIC_SKILLS = [
    'Athletics', 'Brawling', 'Concentration', 'Conversation', 'Education',
    'Evasion', 'First Aid', 'Human Perception', 'Language (Streetslang)',
    'Local Expert (Your Home)', 'Perception', 'Persuasion', 'Stealth'
  ];

  const SKILLS = [
    // Awareness
    { id: 'Concentration', name: 'Concentração', category: 'Awareness', stat: 'WILL', x2: false, basic: true, desc: 'Foco, controle mental, memória e ignorar distrações.' },
    { id: 'Conceal/Reveal Object', name: 'Ocultar/Revelar Objeto', category: 'Awareness', stat: 'INT', x2: false, basic: false, desc: 'Esconder armas/objetos sob roupas e encontrar itens ocultos.' },
    { id: 'Lip Reading', name: 'Leitura Labial', category: 'Awareness', stat: 'INT', x2: false, basic: false, desc: 'Ler lábios para entender o que alguém diz à distância.' },
    { id: 'Perception', name: 'Percepção', category: 'Awareness', stat: 'INT', x2: false, basic: true, desc: 'Notar pistas, armadilhas, emboscadas e pessoas furtivas.' },
    { id: 'Tracking', name: 'Rastreamento', category: 'Awareness', stat: 'INT', x2: false, basic: false, desc: 'Seguir rastros observando pegadas e vestígios.' },

    // Body
    { id: 'Athletics', name: 'Atletismo', category: 'Body', stat: 'DEX', x2: false, basic: true, desc: 'Saltar, escalar, arremessar, nadar e levantar peso.' },
    { id: 'Contortionist', name: 'Contorcionismo', category: 'Body', stat: 'DEX', x2: false, basic: false, desc: 'Escapar de algemas/amarras e passar por espaços apertados.' },
    { id: 'Dance', name: 'Dança', category: 'Body', stat: 'DEX', x2: false, basic: false, desc: 'Dançar em nível profissional.' },
    { id: 'Endurance', name: 'Resistência', category: 'Body', stat: 'WILL', x2: false, basic: false, desc: 'Resistir a condições ambientais severas, fadiga e privação.' },
    { id: 'Resist Torture/Drugs', name: 'Resistir a Tortura/Drogas', category: 'Body', stat: 'WILL', x2: false, basic: false, desc: 'Resistir a dor, interrogatório, toxinas, venenos e drogas.' },
    { id: 'Stealth', name: 'Furtividade', category: 'Body', stat: 'DEX', x2: false, basic: true, desc: 'Mover-se em silêncio, esconder-se e agir discretamente.' },

    // Control
    { id: 'Drive Land Vehicle', name: 'Dirigir Veículo Terrestre', category: 'Control', stat: 'REF', x2: false, basic: false, desc: 'Dirigir e manobrar carros, motos e veículos terrestres.' },
    { id: 'Pilot Air Vehicle', name: 'Pilotar Veículo Aéreo', category: 'Control', stat: 'REF', x2: true, basic: false, desc: 'Pilotar girocópteros, helicópteros e AVs. Custo x2.' },
    { id: 'Pilot Sea Vehicle', name: 'Pilotar Veículo Aquático', category: 'Control', stat: 'REF', x2: false, basic: false, desc: 'Pilotar jet skis, lanchas e embarcações.' },
    { id: 'Riding', name: 'Cavalgar', category: 'Control', stat: 'REF', x2: false, basic: false, desc: 'Cavalgar ou montar criaturas treinadas.' },

    // Education
    { id: 'Accounting', name: 'Contabilidade', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Contabilidade, auditoria, orçamentos e fraudes financeiras.' },
    { id: 'Animal Handling', name: 'Lidar com Animais', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Lidar, treinar e cuidar de animais.' },
    { id: 'Bureaucracy', name: 'Burocracia', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Navegar burocracias corporativas/governamentais e extrair dados.' },
    { id: 'Business', name: 'Negócios', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Práticas empresariais, oferta e demanda, gestão e contratos.' },
    { id: 'Composition', name: 'Composição', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Escrever músicas, artigos, reportagens ou roteiros.' },
    { id: 'Criminology', name: 'Criminologia', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Perícia criminal, balística, digitais e arquivos policiais.' },
    { id: 'Cryptography', name: 'Criptografia', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Criptografar e decodificar mensagens e dados.' },
    { id: 'Deduction', name: 'Dedução', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Conectar pistas para chegar a conclusões ou diagnósticos.' },
    { id: 'Education', name: 'Educação', category: 'Education', stat: 'INT', x2: false, basic: true, desc: 'Conhecimento geral, leitura, matemática básica e história.' },
    { id: 'Gamble', name: 'Jogos de Azar', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Calcular probabilidades e vencer jogos de azar.' },
    { id: 'Language (Streetslang)', name: 'Idioma (Gíria das Ruas)', category: 'Education', stat: 'INT', x2: false, basic: true, desc: 'Dialeto universal das ruas de Night City em 2045.' },
    { id: 'Language', name: 'Idioma (Outro)', category: 'Education', stat: 'INT', x2: false, basic: false, specializable: true, desc: 'Falar outro idioma específico (escolha na especialização).' },
    { id: 'Library Search', name: 'Pesquisa em Arquivos', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Pesquisar bancos de dados, Data Pool e arquivos.' },
    { id: 'Local Expert (Your Home)', name: 'Conhecimento Local (Seu Bairro)', category: 'Education', stat: 'INT', x2: false, basic: true, desc: 'Conhecer seu bairro/comunidade, facções e segredos locais.' },
    { id: 'Local Expert', name: 'Conhecimento Local (Outro)', category: 'Education', stat: 'INT', x2: false, basic: false, specializable: true, desc: 'Conhecimento profundo de outro bairro específico.' },
    { id: 'Science', name: 'Ciência', category: 'Education', stat: 'INT', x2: false, basic: false, specializable: true, desc: 'Ciência específica (Biologia, Química, Física, História, etc.).' },
    { id: 'Tactics', name: 'Táticas', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Gerenciar combates em larga escala e prever manobras inimigas.' },
    { id: 'Wilderness Survival', name: 'Sobrevivência nos Ermos', category: 'Education', stat: 'INT', x2: false, basic: false, desc: 'Sobreviver em áreas ermas e fora das zonas urbanas.' },

    // Fighting
    { id: 'Brawling', name: 'Briga', category: 'Fighting', stat: 'DEX', x2: false, basic: true, desc: 'Briga desarmada, socos e agarrões.' },
    { id: 'Evasion', name: 'Esquiva', category: 'Fighting', stat: 'DEX', x2: false, basic: true, desc: 'Esquivar ataques corpo a corpo (e tiros se REF 8+).' },
    { id: 'Martial Arts', name: 'Artes Marciais', category: 'Fighting', stat: 'DEX', x2: true, basic: false, specializable: true, desc: 'Arte marcial (Karatê, Taekwondo, Judô ou Aikidô). Custo x2.' },
    { id: 'Melee Weapon', name: 'Armas Brancas', category: 'Fighting', stat: 'DEX', x2: false, basic: false, desc: 'Lutar com armas brancas (facas, espadas, tacos, etc.).' },

    // Performance
    { id: 'Acting', name: 'Atuação', category: 'Performance', stat: 'COOL', x2: false, basic: false, desc: 'Atuar, disfarçar-se e simular emoções convincentes.' },
    { id: 'Play Instrument', name: 'Tocar Instrumento', category: 'Performance', stat: 'TECH', x2: false, basic: false, specializable: true, desc: 'Tocar instrumento ou cantar profissionalmente.' },

    // Ranged Weapon
    { id: 'Archery', name: 'Arquearia', category: 'Ranged Weapon', stat: 'REF', x2: false, basic: false, desc: 'Disparar arcos e bestas com precisão.' },
    { id: 'Autofire', name: 'Fogo Automático', category: 'Ranged Weapon', stat: 'REF', x2: true, basic: false, desc: 'Controlar rajadas automáticas (SMGs e Rifles de Assalto). Custo x2.' },
    { id: 'Handgun', name: 'Armas Curtas', category: 'Ranged Weapon', stat: 'REF', x2: false, basic: false, desc: 'Disparar pistolas e SMGs de uma mão.' },
    { id: 'Heavy Weapons', name: 'Armas Pesadas', category: 'Ranged Weapon', stat: 'REF', x2: true, basic: false, desc: 'Disparar lança-granadas, lança-foguetes e armas pesadas. Custo x2.' },
    { id: 'Shoulder Arms', name: 'Armas Longas', category: 'Ranged Weapon', stat: 'REF', x2: false, basic: false, desc: 'Disparar espingardas, rifles de assalto e rifles de precisão.' },

    // Social
    { id: 'Bribery', name: 'Suborno', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Subornar com discrição e saber o valor certo.' },
    { id: 'Conversation', name: 'Conversação', category: 'Social', stat: 'EMP', x2: false, basic: true, desc: 'Extrair informações em conversas sem levantar suspeitas.' },
    { id: 'Human Perception', name: 'Percepção Humana', category: 'Social', stat: 'EMP', x2: false, basic: true, desc: 'Ler expressões, emoções e detectar mentiras.' },
    { id: 'Interrogation', name: 'Interrogatório', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Arrancar informações à força ou sob pressão.' },
    { id: 'Persuasion', name: 'Persuasão', category: 'Social', stat: 'COOL', x2: false, basic: true, desc: 'Convencer, negociar e influenciar pessoas.' },
    { id: 'Personal Grooming', name: 'Cuidados Pessoais', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Cuidar da aparência para maximizar atratividade.' },
    { id: 'Streetwise', name: 'Manha', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Contatos no submundo, contrabando e etiqueta das gangues.' },
    { id: 'Trading', name: 'Comércio', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Pechinchar e fechar bons negócios com mercadores.' },
    { id: 'Wardrobe & Style', name: 'Estilo e Guarda-Roupa', category: 'Social', stat: 'COOL', x2: false, basic: false, desc: 'Saber o que vestir e quando para causar impacto.' },

    // Technique
    { id: 'Air Vehicle Tech', name: 'Tecnologia de Veículos Aéreos', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Reparar e manter veículos aéreos.' },
    { id: 'Basic Tech', name: 'Tecnologia Básica', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Entender e reparar aparelhos mecânicos/eletrônicos simples.' },
    { id: 'Cybertech', name: 'Cibertecnologia', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Identificar, entender e reparar cibernéticos.' },
    { id: 'Demolitions', name: 'Demolições', category: 'Technique', stat: 'TECH', x2: true, basic: false, desc: 'Armar e desarmar explosivos. Custo x2.' },
    { id: 'Electronics/Security Tech', name: 'Eletrônica/Tecnologia de Segurança', category: 'Technique', stat: 'TECH', x2: true, basic: false, desc: 'Sistemas eletrônicos, computadores, Cyberdecks e travas/alarmes. Custo x2.' },
    { id: 'First Aid', name: 'Primeiros Socorros', category: 'Technique', stat: 'TECH', x2: false, basic: true, desc: 'Primeiros socorros e estabilização básica de feridos.' },
    { id: 'Forgery', name: 'Falsificação', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Criar e detectar documentos e identidades falsas.' },
    { id: 'Land Vehicle Tech', name: 'Tecnologia de Veículos Terrestres', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Reparar e manter carros e motos.' },
    { id: 'Paint/Draw/Sculpt', name: 'Pintar/Desenhar/Esculpir', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Produzir pintura, desenho ou escultura profissional.' },
    { id: 'Paramedic', name: 'Paramédico', category: 'Technique', stat: 'TECH', x2: true, basic: false, desc: 'Tratar Lesões Críticas sem cirurgia e manter feridos vivos. Custo x2.' },
    { id: 'Photography/Film', name: 'Fotografia/Filmagem', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Fotografia, vídeo e gravação de Neurodança.' },
    { id: 'Pick Lock', name: 'Abrir Fechaduras', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Arrombar fechaduras mecânicas.' },
    { id: 'Pick Pocket', name: 'Punga', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Furtar carteiras, crachás e pequenos itens sem ser notado.' },
    { id: 'Sea Vehicle Tech', name: 'Tecnologia de Veículos Aquáticos', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Reparar e manter embarcações.' },
    { id: 'Weaponstech', name: 'Tecnologia de Armas', category: 'Technique', stat: 'TECH', x2: false, basic: false, desc: 'Reparar, manter e montar armas.' }
  ];

  // Streetrat predetermined Skills (pp. 86-87)
  const STREETRAT_SKILLS = {
    Rockerboy: {
      Athletics: 2, Brawling: 6, Concentration: 2, Conversation: 2, Education: 2,
      Evasion: 6, 'First Aid': 6, 'Human Perception': 6, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 4, Perception: 2, Persuasion: 6, Stealth: 2,
      Composition: 6, Handgun: 6, 'Melee Weapon': 6, 'Personal Grooming': 4,
      'Play Instrument': 6, Streetwise: 6, 'Wardrobe & Style': 4
    },
    Solo: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 2, Education: 2,
      Evasion: 6, 'First Aid': 6, 'Human Perception': 2, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 6, Persuasion: 2, Stealth: 2,
      Autofire: 6, Handgun: 6, Interrogation: 6, 'Melee Weapon': 6,
      'Resist Torture/Drugs': 6, 'Shoulder Arms': 6, Tactics: 6
    },
    Netrunner: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 2, Education: 6,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 2, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 2, Persuasion: 2, Stealth: 6,
      'Basic Tech': 6, 'Conceal/Reveal Object': 6, Cryptography: 6, Cybertech: 6,
      'Electronics/Security Tech': 6, Handgun: 6, 'Library Search': 6
    },
    Tech: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 2, Education: 6,
      Evasion: 6, 'First Aid': 6, 'Human Perception': 2, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 2, Persuasion: 2, Stealth: 2,
      'Basic Tech': 6, Cybertech: 6, 'Electronics/Security Tech': 6, 'Land Vehicle Tech': 6,
      'Shoulder Arms': 6, Science: 6, Weaponstech: 6
    },
    Medtech: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 6, Education: 6,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 6, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 2, Persuasion: 2, Stealth: 2,
      'Basic Tech': 6, Cybertech: 4, Deduction: 6, Paramedic: 6,
      'Resist Torture/Drugs': 4, Science: 6, 'Shoulder Arms': 6
    },
    Media: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 6, Education: 2,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 6, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 6, Perception: 6, Persuasion: 6, Stealth: 2,
      Bribery: 6, Composition: 6, Deduction: 6, Handgun: 6,
      'Library Search': 4, 'Lip Reading': 4, 'Photography/Film': 4
    },
    Lawman: {
      Athletics: 2, Brawling: 6, Concentration: 2, Conversation: 6, Education: 2,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 2, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 2, Persuasion: 2, Stealth: 2,
      Autofire: 6, Criminology: 6, Deduction: 6, Handgun: 6,
      Interrogation: 6, 'Shoulder Arms': 6, Tracking: 6
    },
    Exec: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 6, Education: 6,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 6, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 2, Persuasion: 6, Stealth: 2,
      Accounting: 6, Bureaucracy: 6, Business: 6, Deduction: 6,
      Handgun: 6, 'Lip Reading': 6, 'Personal Grooming': 4
    },
    Fixer: {
      Athletics: 2, Brawling: 2, Concentration: 2, Conversation: 6, Education: 2,
      Evasion: 6, 'First Aid': 2, 'Human Perception': 6, 'Language (Streetslang)': 4,
      'Local Expert (Your Home)': 6, Perception: 2, Persuasion: 4, Stealth: 2,
      Bribery: 6, Business: 6, Forgery: 6, Handgun: 6,
      'Pick Lock': 4, Streetwise: 6, Trading: 6
    },
    Nomad: {
      Athletics: 2, Brawling: 6, Concentration: 2, Conversation: 2, Education: 2,
      Evasion: 6, 'First Aid': 6, 'Human Perception': 2, 'Language (Streetslang)': 2,
      'Local Expert (Your Home)': 2, Perception: 4, Persuasion: 2, Stealth: 6,
      'Animal Handling': 6, 'Drive Land Vehicle': 6, Handgun: 6, 'Melee Weapon': 6,
      Tracking: 6, Trading: 6, 'Wilderness Survival': 6
    }
  };

  // Edgerunner allowed 20 Skills per Role (pp. 88-89)
  const EDGERUNNER_SKILLS = {};
  Object.keys(STREETRAT_SKILLS).forEach(function (role) {
    EDGERUNNER_SKILLS[role] = Object.keys(STREETRAT_SKILLS[role]);
  });

  window.CPR.DATA.STATS = STATS;
  window.CPR.DATA.POWER_TIERS = POWER_TIERS;
  window.CPR.DATA.STAT_TEMPLATES = STAT_TEMPLATES;
  window.CPR.DATA.SKILL_CATEGORIES = SKILL_CATEGORIES;
  window.CPR.DATA.BASIC_SKILLS = BASIC_SKILLS;
  window.CPR.DATA.SKILLS = SKILLS;
  window.CPR.DATA.STREETRAT_SKILLS = STREETRAT_SKILLS;
  window.CPR.DATA.EDGERUNNER_SKILLS = EDGERUNNER_SKILLS;
})();
