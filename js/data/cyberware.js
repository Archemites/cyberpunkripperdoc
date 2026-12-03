(function () {
  window.CPR = window.CPR || {};
  window.CPR.DATA = window.CPR.DATA || {};

  const CYBERWARE_SLOTS = [
    { id: 'fashionware', name: 'Fashionware', foundationalId: null, maxSlots: 7, isFashion: true },
    { id: 'neural', name: 'Neural Link', foundationalId: 'neural_link', maxSlots: 5 },
    { id: 'rightEye', name: 'Olho Cibernético Direito', foundationalId: 'cybereye', maxSlots: 3 },
    { id: 'leftEye', name: 'Olho Cibernético Esquerdo', foundationalId: 'cybereye', maxSlots: 3 },
    { id: 'cyberaudio', name: 'Suíte de Ciberáudio', foundationalId: 'cyberaudio_suite', maxSlots: 3 },
    { id: 'rightArm', name: 'Braço Cibernético Direito', foundationalId: 'cyberarm', maxSlots: 4, allowMeatSingle: true },
    { id: 'leftArm', name: 'Braço Cibernético Esquerdo', foundationalId: 'cyberarm', maxSlots: 4, allowMeatSingle: true },
    { id: 'rightLeg', name: 'Perna Cibernética Direita', foundationalId: 'cyberleg', maxSlots: 3, allowMeatSingle: true },
    { id: 'leftLeg', name: 'Perna Cibernética Esquerda', foundationalId: 'cyberleg', maxSlots: 3, allowMeatSingle: true },
    { id: 'internal', name: 'Cyberware Interno', foundationalId: null, maxSlots: 7 },
    { id: 'external', name: 'Cyberware Externo', foundationalId: null, maxSlots: 7 },
    { id: 'borgware', name: 'Borgware', foundationalId: null, maxSlots: 99, isBorgware: true }
  ];

  // Catálogo Completo de Cyberware — Livro Básico v1.22 pp. 111-116
  const CYBERWARE = [
    // Fashionware (7 slots, 0 HL, counts against Fashion budget)
    { id: 'biomonitor', icon: 'medical-pack', name: 'Biomonitor', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Leitura subcutânea dos sinais vitais; pode conectar ao Agent.' },
    { id: 'chemskin', icon: 'hair-strands', name: 'Chemskin', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Pigmentos na pele. +2 em Cuidados Pessoais se combinado com Techhair.' },
    { id: 'emp_threading', icon: 'circuitry', name: 'Fiação EMP', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 10, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Linhas prateadas em padrão de circuito pela pele.' },
    { id: 'light_tattoo', icon: 'glowing-artifact', name: 'Tatuagem Luminosa', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, stackable: true, desc: 'Tatuagem luminosa subcutânea. +2 em Estilo e Guarda-Roupa com 3 ou mais.' },
    { id: 'shift_tacts', icon: 'eyeball', name: 'Lentes Shift Tacts', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Lentes implantadas nos olhos que mudam de cor.' },
    { id: 'skinwatch', icon: 'circuitry', name: 'Relógio Subdérmico (Skinwatch)', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Relógio LED implantado sob a pele.' },
    { id: 'techhair', icon: 'hair-strands', name: 'Techhair', category: 'Fashionware', targetSlots: ['fashionware'], install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Cabelo artificial que emite cor e luz. +2 em Cuidados Pessoais com Chemskin.' },

    // Neuralware
    { id: 'neural_link', icon: 'brain', name: 'Neural Link', category: 'Neuralware', targetSlots: ['neural'], isFoundational: true, install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 0, desc: 'Sistema nervoso artificial (5 slots de opção). Pré-requisito para Neuralware.' },
    { id: 'braindance_recorder', icon: 'brain', name: 'Gravador de Neurodança', category: 'Neuralware', targetSlots: ['neural'], requires: 'neural_link', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, desc: 'Grava experiências sensoriais em Chip de Memória.' },
    { id: 'chipware_socket', icon: 'microchip', name: 'Soquete de Chipware', category: 'Neuralware', targetSlots: ['neural'], requires: 'neural_link', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, stackable: true, desc: 'Soquete na nuca; necessário para usar Chipware.' },
    { id: 'interface_plugs', icon: 'wire-coil', name: 'Interface Plugs', category: 'Neuralware', targetSlots: ['neural'], requires: 'neural_link', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, stackable: true, desc: 'Plugues no pulso/cabeça para conectar a Cyberdecks, veículos e Smartguns.' },
    { id: 'kerenzikov', icon: 'brain', name: 'Kerenzikov', category: 'Neuralware', targetSlots: ['neural'], requires: 'neural_link', speedware: true, install: 'Clínica', cost: 500, hl: 14, hlDice: '4d6', slots: 1, desc: 'Speedware (máx. 1): +2 permanente em Iniciativa.' },
    { id: 'sandevistan', icon: 'brain', name: 'Sandevistan', category: 'Neuralware', targetSlots: ['neural'], requires: 'neural_link', speedware: true, install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, desc: 'Speedware (máx. 1): Ação ativa +3 em Iniciativa por 1 min (recarga 1h).' },
    { id: 'chemical_analyzer_chip', icon: 'microchip', name: 'Analisador Químico (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 500, hl: 3, hlDice: '1d6', slots: 0, isChipware: true, desc: 'Chipware: analisa composição química de substâncias.' },
    { id: 'memory_chip_cw', icon: 'microchip', name: 'Chip de Memória (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 10, hl: 0, hlDice: 'N/A', slots: 0, isChipware: true, stackable: true, desc: 'Armazenamento de dados no Soquete de Chipware.' },
    { id: 'olfactory_boost', icon: 'microchip', name: 'Impulso Olfativo (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 100, hl: 7, hlDice: '2d6', slots: 0, isChipware: true, desc: 'Chipware: permite usar Rastreamento pelo olfato.' },
    { id: 'pain_editor', icon: 'microchip', name: 'Editor de Dor (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 1000, hl: 14, hlDice: '4d6', slots: 0, isChipware: true, desc: 'Chipware: ignora penalidades de Gravemente Ferido (-2).' },
    { id: 'skill_chip', icon: 'microchip', name: 'Chip de Perícia (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 500, hl: 7, hlDice: '2d6', slots: 0, isChipware: true, stackable: true, desc: 'Chipware: concede Nível 3 em uma Perícia específica (1.000eb para x2).' },
    { id: 'tactile_boost', icon: 'microchip', name: 'Impulso Tátil (Chipware)', category: 'Neuralware', targetSlots: ['neural'], requires: 'chipware_socket', install: 'N/A', cost: 100, hl: 7, hlDice: '2d6', slots: 0, isChipware: true, desc: 'Chipware: detecta movimento a até 20m tocando uma superfície.' },

    // Cyberoptics
    { id: 'cybereye', icon: 'cyber-eye', name: 'Olho Cibernético', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], isFoundational: true, install: 'Clínica', cost: 100, hl: 7, hlDice: '2d6', slots: 0, desc: 'Olho cibernético com 3 slots de opção.' },
    { id: 'anti_dazzle', icon: 'eyeball', name: 'Antiofuscante', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', paired: true, install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Imunidade a clarões (granada de luz). Deve ser pareado nos 2 olhos.' },
    { id: 'chyron', icon: 'eyeball', name: 'Chyron (Subtela Ocular)', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Projeta subtela de informações no campo de visão.' },
    { id: 'color_shift', icon: 'eyeball', name: 'Mudança de Cor Ocular', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Muda cor e padrão da íris à vontade.' },
    { id: 'dartgun_eye', icon: 'eyeball', name: 'Lança-Dardos Ocular', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 500, hl: 2, hlDice: '1d6/2', slots: 3, desc: 'Lança-dardos de tiro único oculto no olho (ocupa 3 slots).' },
    { id: 'image_enhance', icon: 'eyeball', name: 'Aprimoramento de Imagem', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', paired: true, install: 'Shopping', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: '+2 em Percepção, Leitura Labial e Ocultar/Revelar Objeto. Pareado.' },
    { id: 'low_light_ir_uv', icon: 'eyeball', name: 'Visão Noturna / Infravermelho / UV', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', paired: true, install: 'Shopping', cost: 500, hl: 3, hlDice: '1d6', slots: 2, desc: 'Ignora escuridão, fumaça e neblina. Ocupa 2 slots por olho, pareado.' },
    { id: 'microoptics', icon: 'eyeball', name: 'Micro-Óptica', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Ampliação microscópica de 400x.' },
    { id: 'microvideo', icon: 'eyeball', name: 'Microvídeo', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 500, hl: 2, hlDice: '1d6/2', slots: 2, desc: 'Câmera ocular que grava áudio/vídeo em Chip de Memória ou Agent (2 slots).' },
    { id: 'radiation_detector_eye', icon: 'eyeball', name: 'Detector de Radiação Ocular', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 1000, hl: 3, hlDice: '1d6', slots: 1, desc: 'Exibe radiação a até 100m como brilho azul.' },
    { id: 'targeting_scope', icon: 'eyeball', name: 'Mira de Precisão Ocular', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: '+1 em Tiros Mirados e habilita Munição Inteligente.' },
    { id: 'teleoptics', icon: 'eyeball', name: 'Tele-Óptica', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Enxerga detalhes a até 800m; +1 em Tiros Mirados a 51m+.' },
    { id: 'virtuality', icon: 'eyeball', name: 'Virtualidade Ocular', category: 'Cyberoptics', targetSlots: ['rightEye', 'leftEye'], requires: 'cybereye', paired: true, install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Projeta a Arquitetura NET sobre o mundo real. Pareado.' },

    // Cyberaudio
    { id: 'cyberaudio_suite', icon: 'human-ear', name: 'Suíte de Ciberáudio', category: 'Cyberaudio', targetSlots: ['cyberaudio'], isFoundational: true, install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 0, desc: 'Sistema auditivo cibernético com 3 slots de opção (máx. 1).' },
    { id: 'amplified_hearing', icon: 'human-ear', name: 'Audição Amplificada', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: '+2 em Percepção envolvendo audição.' },
    { id: 'audio_recorder_cw', icon: 'human-ear', name: 'Gravador de Áudio (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Grava áudio em Chip de Memória ou Agent vinculado.' },
    { id: 'bug_detector_cw', icon: 'human-ear', name: 'Detector de Escutas (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Apita a até 2m de escutas.' },
    { id: 'homing_tracer_cw', icon: 'human-ear', name: 'Rastreador de Sinal (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Rastreia transmissor vinculado a até 1,6 km.' },
    { id: 'internal_agent', icon: 'human-ear', name: 'Agent Interno', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Agent completo implantado internamente.' },
    { id: 'level_damper', icon: 'human-ear', name: 'Atenuador de Som', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Imunidade a efeitos de sons altos e ensurdecedores.' },
    { id: 'radio_communicator_cw', icon: 'human-ear', name: 'Radiocomunicador (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Rádio interno com alcance de 1,6 km.' },
    { id: 'radio_scanner_cw', icon: 'human-ear', name: 'Scanner de Rádio / Player Musical', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Clínica', cost: 50, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Escaneia rádio (1,6 km) e toca músicas.' },
    { id: 'radar_detector_cw', icon: 'human-ear', name: 'Detector de Radar (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Clínica', cost: 500, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Apita se houver radar ativo em até 100m.' },
    { id: 'scrambler_cw', icon: 'human-ear', name: 'Codificador / Decodificador (Ciberáudio)', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Criptografa e decodifica comunicações.' },
    { id: 'voice_stress_analyzer', icon: 'human-ear', name: 'Analisador de Estresse Vocal', category: 'Cyberaudio', targetSlots: ['cyberaudio'], requires: 'cyberaudio_suite', install: 'Shopping', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: '+2 em Percepção Humana e Interrogatório.' },

    // Internal Cyberware (7 slots)
    { id: 'audiovox', icon: 'heart-organ', name: 'AudioVox', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Sintetizador de voz. +2 em Atuação e Tocar Instrumento (canto).' },
    { id: 'contraceptive_implant', icon: 'heart-organ', name: 'Implante Contraceptivo', category: 'Internal', targetSlots: ['internal'], install: 'Shopping', cost: 10, hl: 0, hlDice: 'N/A', slots: 1, desc: 'Previne gravidez indesejada.' },
    { id: 'enhanced_antibodies', icon: 'heart-organ', name: 'Anticorpos Aprimorados', category: 'Internal', targetSlots: ['internal'], install: 'Shopping', cost: 500, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Após estabilizado, cura BODY x 2 PV por dia de descanso.' },
    { id: 'cybersnake', icon: 'heart-organ', name: 'Cybersnake', category: 'Internal', targetSlots: ['internal'], install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Arma Branca Muito Pesada (4d6) oculta no esôfago.' },
    { id: 'gills', icon: 'heart-organ', name: 'Brânquias Artificiais', category: 'Internal', targetSlots: ['internal'], install: 'Hospital', cost: 1000, hl: 7, hlDice: '2d6', slots: 1, desc: 'Permite respirar debaixo d\'água.' },
    { id: 'grafted_muscle', icon: 'heart-organ', name: 'Enxerto Muscular e Reforço Ósseo', category: 'Internal', targetSlots: ['internal'], install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, stackable: true, desc: '+2 em BODY (máx. 10). Altera PV, Gravemente Ferido e Teste de Morte!' },
    { id: 'independent_air_supply', icon: 'heart-organ', name: 'Suprimento de Ar Independente', category: 'Internal', targetSlots: ['internal'], install: 'Hospital', cost: 1000, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Fornece 30 minutos de oxigênio interno.' },
    { id: 'midnight_lady', icon: 'heart-organ', name: 'Implante Sexual Midnight Lady™', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 100, hl: 7, hlDice: '2d6', slots: 1, desc: 'Implante sexual.' },
    { id: 'mr_studd', icon: 'heart-organ', name: 'Implante Sexual Mr. Studd™', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 100, hl: 7, hlDice: '2d6', slots: 1, desc: 'Implante sexual.' },
    { id: 'nasal_filters', icon: 'heart-organ', name: 'Filtros Nasais', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Imunidade a gases tóxicos e fumaça inalados.' },
    { id: 'radar_sonar', icon: 'heart-organ', name: 'Implante de Radar / Sonar', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 1000, hl: 7, hlDice: '2d6', slots: 1, desc: 'Escaneia terreno em até 50m (não atravessa cobertura).' },
    { id: 'toxin_binders', icon: 'heart-organ', name: 'Neutralizadores de Toxinas', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: '+2 em Resistir a Tortura/Drogas.' },
    { id: 'vampyres', icon: 'heart-organ', name: 'Vampyres', category: 'Internal', targetSlots: ['internal'], install: 'Clínica', cost: 500, hl: 14, hlDice: '4d6', slots: 1, desc: 'Arma Branca Leve Excelente (+1) oculta na boca; aceita Veneno/Biotoxina.' },

    // External Cyberware (7 slots)
    { id: 'hidden_holster', icon: 'armor-vest', name: 'Coldre Oculto', category: 'External', targetSlots: ['external'], install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, desc: 'Armazena uma arma ocultável dentro do corpo.' },
    { id: 'skin_weave', icon: 'armor-vest', name: 'Skin Weave', category: 'External', targetSlots: ['external'], install: 'Hospital', cost: 500, hl: 7, hlDice: '2d6', slots: 1, desc: 'Armadura SP 7 no corpo e cabeça (não acumula com armadura vestida).' },
    { id: 'subdermal_armor', icon: 'armor-vest', name: 'Armadura Subdérmica', category: 'External', targetSlots: ['external'], install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Armadura SP 11 no corpo e cabeça (não acumula com armadura vestida).' },
    { id: 'subdermal_pocket', icon: 'armor-vest', name: 'Bolso Subdérmico', category: 'External', targetSlots: ['external'], install: 'Clínica', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Bolso subcutâneo de 5x10cm com zíper RealSkinn™.' },

    // Cyberlimbs - Arms
    { id: 'cyberarm', icon: 'mechanical-arm', name: 'Braço Cibernético', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], isFoundational: true, install: 'Hospital', cost: 500, hl: 7, hlDice: '2d6', slots: 0, desc: 'Braço cibernético (4 slots de opção) com Mão Padrão inclusa.' },
    { id: 'standard_hand', icon: 'metal-hand', name: 'Mão Cibernética Padrão', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Mão cibernética padrão (pode ir em braço orgânico).' },
    { id: 'big_knucks', icon: 'claws', name: 'Big Knucks (Soqueira Embutida)', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Arma Branca Média (2d6) ocultável nos nós dos dedos.' },
    { id: 'cyberdeck_arm', icon: 'mechanical-arm', name: 'Cyberdeck Embutido (Braço)', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 3, desc: 'Cyberdeck instalado no Braço Cibernético (3 slots).' },
    { id: 'grapple_hand', icon: 'metal-hand', name: 'Mão-Gancho', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Dispara a mão com cabo retrátil de 30m.' },
    { id: 'medscanner_arm', icon: 'mechanical-arm', name: 'Medscanner Embutido (Braço)', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: '+2 em Primeiros Socorros e Paramédico (2 slots).' },
    { id: 'popup_gl', icon: 'mechanical-arm', name: 'Lança-Granadas Retrátil', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: 'Lança-granadas de 1 tiro oculto no Braço Cibernético (2 slots).' },
    { id: 'popup_melee', icon: 'mechanical-arm', name: 'Arma Branca Retrátil', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: 'Arma Branca Leve/Média/Pesada oculta no Braço Cibernético (2 slots).' },
    { id: 'popup_shield', icon: 'mechanical-arm', name: 'Escudo Retrátil', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 3, desc: 'Escudo Balístico oculto no Braço Cibernético (3 slots).' },
    { id: 'popup_ranged', icon: 'mechanical-arm', name: 'Arma de Fogo Retrátil', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: 'Arma de fogo de 1 mão oculta no Braço Cibernético (2 slots).' },
    { id: 'quick_change_mount', icon: 'mechanical-arm', name: 'Encaixe de Troca Rápida', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 100, hl: 7, hlDice: '2d6', slots: 1, desc: 'Troca ou remove o Braço Cibernético com uma Ação.' },
    { id: 'rippers', icon: 'claws', name: 'Rippers', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Garras carbo-glass: Arma Branca Média (2d6), ocultável.' },
    { id: 'scratchers', icon: 'claws', name: 'Scratchers', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Shopping', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Unhas carbo-glass: Arma Branca Leve (1d6), ocultável.' },
    { id: 'shoulder_cam', icon: 'mechanical-arm', name: 'Câmera de Ombro', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: 'Câmera oculta no ombro (2 slots).' },
    { id: 'slice_n_dice', icon: 'claws', name: 'Slice ‘N Dice', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Chicote monofilamento no polegar: Arma Branca Média (2d6), ocultável.' },
    { id: 'subdermal_grip', icon: 'mechanical-arm', name: 'Empunhadura Subdérmica', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, requiresGlobal: 'neural_link', install: 'Clínica', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Usa Smartgun sem Interface Plugs (requer Neural Link).' },
    { id: 'techscanner_arm', icon: 'mechanical-arm', name: 'Techscanner Embutido (Braço)', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], requires: 'cyberarm', install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 2, desc: '+2 em várias perícias de Técnica (2 slots).' },
    { id: 'tool_hand', icon: 'metal-hand', name: 'Mão-Ferramenta', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 100, hl: 3, hlDice: '1d6', slots: 1, desc: 'Dedos contêm chaves, alicate, broca e ferramentas.' },
    { id: 'wolvers', icon: 'claws', name: 'Wolvers', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm'], meatAllowed: true, install: 'Clínica', cost: 500, hl: 7, hlDice: '2d6', slots: 1, desc: 'Garras longas retráteis: Arma Branca Pesada (3d6), ocultável.' },

    // Cyberlimbs - Legs & Coverings
    { id: 'cyberleg', icon: 'robot-leg', name: 'Perna Cibernética', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], isFoundational: true, install: 'Hospital', cost: 100, hl: 3, hlDice: '1d6', slots: 0, desc: 'Perna cibernética (3 slots de opção) com Pé Padrão incluso.' },
    { id: 'standard_foot', icon: 'robot-leg', name: 'Pé Cibernético Padrão', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], meatAllowed: true, install: 'Clínica', cost: 100, hl: 2, hlDice: '1d6/2', slots: 1, desc: 'Pé cibernético padrão (pode ir em perna orgânica).' },
    { id: 'grip_foot', icon: 'robot-leg', name: 'Pé de Aderência', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], requires: 'cyberleg', paired: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Anula penalidade de movimento ao escalar. Pareado.' },
    { id: 'jump_booster', icon: 'robot-leg', name: 'Impulsor de Salto', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], requires: 'cyberleg', paired: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 2, desc: 'Anula penalidade de movimento ao saltar. 2 slots, pareado.' },
    { id: 'skate_foot', icon: 'robot-leg', name: 'Pé-Patins', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], requires: 'cyberleg', paired: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: '+6m ao usar a Ação Correr. Pareado.' },
    { id: 'talon_foot', icon: 'robot-leg', name: 'Pé-Garra', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], meatAllowed: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Lâmina no pé: Arma Branca Leve (1d6), ocultável.' },
    { id: 'web_foot', icon: 'robot-leg', name: 'Pé-Nadadeira', category: 'Cyberlimbs', targetSlots: ['rightLeg', 'leftLeg'], requires: 'cyberleg', paired: true, install: 'Clínica', cost: 500, hl: 3, hlDice: '1d6', slots: 1, desc: 'Anula penalidade de movimento ao nadar. Pareado.' },
    { id: 'hardened_shielding', icon: 'mechanical-arm', name: 'Blindagem Reforçada (Cibermembro)', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'], requiresAnyLimb: true, install: 'Clínica', cost: 1000, hl: 3, hlDice: '1d6', slots: 1, desc: 'Imunidade do membro e opções a pulsos EMP.' },
    { id: 'plastic_covering', icon: 'mechanical-arm', name: 'Revestimento Plástico', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'], requiresAnyLimb: true, install: 'Shopping', cost: 100, hl: 0, hlDice: 'N/A', slots: 0, desc: 'Revestimento plástico colorido (0 slots).' },
    { id: 'realskinn_covering', icon: 'mechanical-arm', name: 'Revestimento RealSkinn™', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'], requiresAnyLimb: true, install: 'Shopping', cost: 500, hl: 0, hlDice: 'N/A', slots: 0, desc: 'Pele sintética realista sobre o membro (0 slots).' },
    { id: 'superchrome_covering', icon: 'mechanical-arm', name: 'Revestimento Superchrome®', category: 'Cyberlimbs', targetSlots: ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'], requiresAnyLimb: true, install: 'Shopping', cost: 1000, hl: 0, hlDice: 'N/A', slots: 0, desc: 'Cromo brilhante: +2 em Estilo e Guarda-Roupa (0 slots).' },

    // Borgware (-4 Max Humanity each!)
    { id: 'artificial_shoulder_mount', icon: 'cyborg-face', name: 'Suporte Artificial de Ombro', category: 'Borgware', targetSlots: ['borgware'], isBorgware: true, install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Permite montar +2 Braços Cibernéticos abaixo dos braços originais.' },
    { id: 'linear_frame_sigma', icon: 'cyborg-face', name: 'Linear Frame Implantado ∑ (Sigma)', category: 'Borgware', targetSlots: ['borgware'], isBorgware: true, install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Aumenta BODY para 12 (altera PV/Teste de Morte). Requer BODY 6 + 1x Enxerto Muscular.' },
    { id: 'linear_frame_beta', icon: 'cyborg-face', name: 'Linear Frame Implantado ß (Beta)', category: 'Borgware', targetSlots: ['borgware'], isBorgware: true, install: 'Hospital', cost: 5000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Aumenta BODY para 14 (altera PV/Teste de Morte). Requer BODY 8 + 2x Enxerto Muscular.' },
    { id: 'multioptic_mount', icon: 'cyborg-face', name: 'Suporte Multi-Óptico', category: 'Borgware', targetSlots: ['borgware'], isBorgware: true, install: 'Hospital', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Permite montar até 5 Olhos Cibernéticos adicionais.' },
    { id: 'sensor_array', icon: 'cyborg-face', name: 'Matriz de Sensores', category: 'Borgware', targetSlots: ['borgware'], isBorgware: true, requiresGlobal: 'cyberaudio_suite', install: 'Clínica', cost: 1000, hl: 14, hlDice: '4d6', slots: 1, desc: 'Permite até 5 opções de Ciberáudio adicionais (requer Suíte de Ciberáudio).' }
  ];

  // Ficando sem Dinheiro / Vender a Alma (pp. 118-119)
  const SELL_OUT = {
    bonusCash: 1500,
    freeCyberware: 'neural_link',
    employers: [
      { id: 'military', name: 'Forças Militares Clandestinas (Cibersoldado)', desc: 'Missões sujas e guerras por procuração pelo resto da vida.' },
      { id: 'mob', name: 'Crime Organizado (Máfia / Família)', desc: 'Cobrança, assassinatos e guerras de gangues; ninguém sai da Família.' },
      { id: 'corp', name: 'Vender a Alma para uma Corp', desc: 'Operações clandestinas corporativas, sequestros executivos e espionagem sem demissão.' }
    ],
    catches: [
      'Reféns: Alguém que você ama é mantido refém para garantir sua lealdade.',
      'Chantagem: Segredo real (ou fabricado) que destruiria sua vida se vazado.',
      'Cibernéticos Sabotados: Falhas letais no software dos seus implantes (dor ou parada cardíaca).',
      'Monitorado: Sensores ocultos no seu corpo rastreiam tudo o que você faz e diz.',
      'Comando Letal: Chip que força você a matar qualquer alvo ao ouvir a palavra-comando.',
      'Trava Corporativa: Impede que você fira membros da organização sob pena de morte.',
      'Detonador Remoto: Pequena carga explosiva oculta no seu corpo ativada por rádio.'
    ]
  };

  window.CPR.DATA.CYBERWARE_SLOTS = CYBERWARE_SLOTS;
  window.CPR.DATA.CYBERWARE = CYBERWARE;
  window.CPR.DATA.SELL_OUT = SELL_OUT;
})();
