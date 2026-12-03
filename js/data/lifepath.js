(function () {
  window.CPR = window.CPR || {};
  window.CPR.DATA = window.CPR.DATA || {};

  const LIFEPATH_GENERAL = {
    culturalOrigins: [
      { roll: 1, region: 'América do Norte', languages: ['Chinês', 'Cree', 'Crioulo', 'Inglês', 'Francês', 'Navajo', 'Espanhol'] },
      { roll: 2, region: 'América do Sul / Central', languages: ['Crioulo', 'Inglês', 'Alemão', 'Guarani', 'Maia', 'Português', 'Quéchua', 'Espanhol'] },
      { roll: 3, region: 'Europa Ocidental', languages: ['Holandês', 'Inglês', 'Francês', 'Alemão', 'Italiano', 'Norueguês', 'Português', 'Espanhol'] },
      { roll: 4, region: 'Europa Oriental', languages: ['Inglês', 'Finlandês', 'Polonês', 'Romeno', 'Russo', 'Ucraniano'] },
      { roll: 5, region: 'Oriente Médio / Norte da África', languages: ['Árabe', 'Berbere', 'Inglês', 'Farsi', 'Francês', 'Hebraico', 'Turco'] },
      { roll: 6, region: 'África Subsaariana', languages: ['Árabe', 'Inglês', 'Francês', 'Hauçá', 'Lingala', 'Oromo', 'Português', 'Suaíli', 'Twi', 'Iorubá'] },
      { roll: 7, region: 'Sul da Ásia', languages: ['Bengali', 'Dari', 'Inglês', 'Hindi', 'Nepalês', 'Cingalês', 'Tâmil', 'Urdu'] },
      { roll: 8, region: 'Sudeste Asiático', languages: ['Árabe', 'Birmanês', 'Inglês', 'Filipino', 'Hindi', 'Indonésio', 'Khmer', 'Malaio', 'Vietnamita'] },
      { roll: 9, region: 'Leste Asiático', languages: ['Chinês Cantonês', 'Inglês', 'Japonês', 'Coreano', 'Chinês Mandarim', 'Mongol'] },
      { roll: 10, region: 'Oceania / Ilhas do Pacífico', languages: ['Inglês', 'Francês', 'Havaiano', 'Maori', 'Pama-Nyungan', 'Taitiano'] }
    ],
    personality: [
      'Tímido e reservado',
      'Rebelde, antissocial e violento',
      'Arrogante, orgulhoso e distante',
      'Temperamental, impetuoso e teimoso',
      'Exigente, meticuloso e nervoso',
      'Estável e sério',
      'Bobo e avoado',
      'Sorrateiro e dissimulado',
      'Intelectual e frio',
      'Amigável e extrovertido'
    ],
    clothingStyle: [
      'Chique Genérico (Padrão, Colorido, Modular)',
      'Esportivo / Casual (Conforto, Agilidade, Atlético)',
      'Urban Flash (Chamativo, Tecnológico, Urbano)',
      'Executivo (Liderança, Presença, Autoridade)',
      'Alta-Costura (Exclusivo, Grife, Luxuoso)',
      'Boêmio (Folclórico, Retrô, Espírito Livre)',
      'Chique Mendigo (Sem-teto, Esfarrapado, Errante)',
      'Cores de Gangue (Perigoso, Violento, Rebelde)',
      'Couro Nomad (Rústico, Couro, Tribal)',
      'Asia Pop (Brilhante, Estilizado, Jovem)'
    ],
    hairstyle: [
      'Moicano',
      'Comprido e desgrenhado',
      'Curto e espetado',
      'Selvagem e bagunçado',
      'Careca',
      'Listrado',
      'Cores extravagantes',
      'Curto e bem aparado',
      'Curto e encaracolado',
      'Comprido e liso'
    ],
    affectation: [
      'Tatuagens',
      'Óculos espelhados',
      'Cicatrizes rituais',
      'Luvas com espinhos',
      'Piercing no nariz',
      'Piercing na língua ou outros',
      'Implantes estranhos nas unhas',
      'Botas ou saltos com espinhos',
      'Luvas sem dedos',
      'Lentes de contato estranhas'
    ],
    valueMost: [
      'Dinheiro',
      'Honra',
      'Sua palavra',
      'Honestidade',
      'Conhecimento',
      'Vingança',
      'Amor',
      'Poder',
      'Família',
      'Amizade'
    ],
    feelingsAboutPeople: [
      'Fico neutro.',
      'Fico neutro.',
      'Gosto de quase todo mundo.',
      'Odeio quase todo mundo.',
      'Pessoas são ferramentas. Use-as para seus objetivos e descarte-as.',
      'Cada pessoa é um indivíduo valioso.',
      'Pessoas são obstáculos a serem destruídos se cruzarem meu caminho.',
      'Não dá para confiar em ninguém. Não dependa de outras pessoas.',
      'Acabe com todos e deixe as baratas tomarem conta.',
      'As pessoas são maravilhosas!'
    ],
    mostValuedPerson: [
      'Pai ou mãe',
      'Um irmão ou irmã',
      'Um amor',
      'Um amigo',
      'Você mesmo',
      'Um animal de estimação',
      'Um professor ou mentor',
      'Uma figura pública',
      'Um herói pessoal',
      'Ninguém'
    ],
    mostValuedPossession: [
      'Uma arma',
      'Uma ferramenta',
      'Uma peça de roupa',
      'Uma fotografia',
      'Um livro ou diário',
      'Uma gravação',
      'Um instrumento musical',
      'Uma joia',
      'Um brinquedo',
      'Uma carta'
    ],
    familyBackground: [
      { title: 'Executivos Corporativos', desc: 'Ricos, poderosos, com empregados, mansões de luxo e o melhor de tudo. Segurança privada garantia que você estivesse sempre protegido. Com certeza estudou em uma escola particular renomada.' },
      { title: 'Gerentes Corporativos', desc: 'Bem de vida, com casas grandes, bairros seguros, bons carros e conforto. Às vezes seus pais contratavam empregados, embora fosse raro. Você teve uma mistura de educação particular e corporativa.' },
      { title: 'Técnicos Corporativos', desc: 'Classe média-média, com Conapts confortáveis ou casas suburbanas, minivans e escolas técnicas mantidas pela Corp. Quase como viver nos anos 1950 misturados com 1984.' },
      { title: 'Bando Nomad', desc: 'Sua casa era uma mistura de trailers reforçados, veículos e enormes kombis de estrada. Aprendeu a dirigir e lutar cedo, mas a família sempre esteve lá para cuidar de você. Comida fresca e farta; estudou em casa.' },
      { title: '"Família" de Gangue', desc: 'Um lar selvagem e violento em qualquer lugar que a gangue conseguisse tomar. Você quase sempre sentia fome, frio e medo, e provavelmente nem conheceu seus pais biológicos. A gangue ensinou a lutar, matar e roubar.' },
      { title: 'Moradores da Zona de Combate', desc: 'Um degrau acima de uma gangue: sua casa era um prédio em ruínas em algum canto da Zona, pesadamente fortificado. Passou fome às vezes, mas costumava conseguir cama e comida. Estudou em casa.' },
      { title: 'Sem-Teto Urbano', desc: 'Morou em carros, caçambas ou contêineres abandonados — quando tinha sorte. Quase sempre com fome, frio e medo, a menos que fosse duro o bastante para brigar pelas migalhas. Educação? A escola da vida.' },
      { title: 'Ratos de Megaestrutura', desc: 'Cresceu em uma das gigantescas megaestruturas erguidas após a Guerra. Um Conapt minúsculo, Kibble e Scop no prato e uma cama quase sempre quente. Algum morador instruído ou Corp local talvez tenha montado uma escola.' },
      { title: 'Reivindicadores (Reclaimers)', desc: 'Começou na estrada, mas depois se mudou para uma cidade-fantasma abandonada para reconstruí-la. Vida de pioneiro: perigosa, mas com comida simples em abundância e um lugar seguro para dormir.' },
      { title: 'Edgerunners', desc: 'Seu lar mudava o tempo todo conforme o "trabalho" atual dos seus pais. Podia ser um apartamento de luxo, um Conapt urbano ou uma caçamba se estivessem fugindo. Comida e abrigo iam de gourmet a Kibble.' }
    ],
    childhoodEnvironment: [
      'Correndo pelas ruas, sem supervisão de adultos.',
      'Passada em uma Zona Corporativa segura, murada do resto da cidade.',
      'Em um Bando Nomad se mudando de um lugar para outro.',
      'Em um Bando Nomad com raízes em transporte (navios, aviões, comboios).',
      'Em um bairro outrora nobre e hoje decadente, resistindo aos Boostergangs para sobreviver.',
      'No coração da Zona de Combate, vivendo em um prédio em ruínas ou ocupação.',
      'Em um enorme prédio "megaestrutura" controlado por uma Corp ou pela Cidade.',
      'Nas ruínas de uma cidade deserta tomada por Reivindicadores.',
      'Em uma Nação à Deriva (cidade flutuante em alto-mar), ponto de encontro de todo tipo de gente.',
      'Em um arranha-céu corporativo de luxo, bem acima da multidão lá embaixo.'
    ],
    familyCrisis: [
      'Sua família perdeu tudo por causa de uma traição.',
      'Sua família perdeu tudo por má administração.',
      'Sua família foi exilada ou expulsa de seu lar, nação ou Corp de origem.',
      'Sua família está presa, e apenas você escapou.',
      'Sua família desapareceu. Você é o único membro restante.',
      'Sua família foi assassinada, e você foi o único sobrevivente.',
      'Sua família está envolvida em uma conspiração, organização ou associação de longo prazo, como uma família criminosa ou grupo revolucionário.',
      'Sua família foi espalhada aos quatro ventos por causa do azar.',
      'Sua família carrega a maldição de uma rixa hereditária que dura gerações.',
      'Você herdou uma dívida de família e precisa quitá-la antes de seguir com sua vida.'
    ],
    friends: [
      'Como um irmão ou irmã mais velho para você.',
      'Como um irmão ou irmã mais novo para você.',
      'Um professor ou mentor.',
      'Um parceiro ou colega de trabalho.',
      'Um antigo amor.',
      'Um antigo inimigo.',
      'Como um pai ou mãe para você.',
      'Um velho amigo de infância.',
      'Alguém que você conhece das ruas.',
      'Alguém com um interesse ou objetivo em comum.'
    ],
    enemies: {
      who: [
        'Ex-amigo',
        'Ex-amor',
        'Parente afastado',
        'Inimigo de infância',
        'Pessoa que trabalha para você',
        'Pessoa para quem você trabalha',
        'Parceiro ou colega de trabalho',
        'Executivo de Corp',
        'Funcionário do governo',
        'Membro de Boostergang'
      ],
      cause: [
        'Fez o outro perder respeito ou status.',
        'Causou a perda de um amor, amigo ou parente.',
        'Causou uma grande humilhação pública.',
        'Acusou o outro de covardia ou de alguma falha pessoal grave.',
        'Abandonou ou traiu o outro.',
        'Recusou uma oferta de trabalho ou envolvimento romântico do outro.',
        'Vocês simplesmente não se suportam.',
        'Um de vocês era rival amoroso do outro.',
        'Um de vocês era rival de negócios do outro.',
        'Um de vocês incriminou o outro por um crime que não cometeu.'
      ],
      throwAtYou: [
        'Apenas ele mesmo — e nem vai se dar muito ao trabalho.',
        'Apenas ele mesmo.',
        'Ele mesmo e um amigo próximo.',
        'Ele mesmo e alguns amigos (1d6/2).',
        'Ele mesmo e alguns amigos (1d10/2).',
        'Uma gangue inteira (pelo menos 1d10 + 5 pessoas).',
        'A polícia local ou outros Lawmen.',
        'Um chefão de gangue poderoso ou uma pequena Corp.',
        'Uma Corp poderosa.',
        'Uma cidade inteira, governo ou agência.'
      ],
      sweetRevenge: [
        'Evitar esse verme.',
        'Evitar esse verme.',
        'Entrar em fúria assassina e tentar arrancar a cara dele na porrada.',
        'Entrar em fúria assassina e tentar arrancar a cara dele na porrada.',
        'Apunhalá-lo pelas costas de forma indireta.',
        'Apunhalá-lo pelas costas de forma indireta.',
        'Atacá-lo verbalmente.',
        'Atacá-lo verbalmente.',
        'Armar para incriminá-lo por um crime que ele não cometeu.',
        'Sair para matá-lo ou mutilá-lo.'
      ]
    },
    tragicLoveAffairs: [
      'Seu amor morreu em um acidente.',
      'Seu amor desapareceu misteriosamente.',
      'Simplesmente não deu certo.',
      'Um objetivo pessoal ou vingança se colocou entre vocês.',
      'Seu amor foi sequestrado.',
      'Seu amor enlouqueceu ou sofreu ciberpsicose.',
      'Seu amor cometeu suicídio.',
      'Seu amor foi morto em uma briga.',
      'Um rival tirou você da jogada.',
      'Seu amor está preso ou exilado.'
    ],
    lifeGoals: [
      'Livrar-se de uma má reputação.',
      'Conquistar poder e controle.',
      'Sair das ruas custe o que custar.',
      'Causar dor e sofrimento a qualquer um que cruzar seu caminho.',
      'Superar seu passado e tentar esquecê-lo.',
      'Caçar os responsáveis pela sua vida miserável e fazê-los pagar.',
      'Conseguir o que é seu por direito.',
      'Salvar, se possível, alguém ligado ao seu passado, como um amor ou familiar.',
      'Conquistar fama e reconhecimento.',
      'Tornar-se temido e respeitado.'
    ]
  };

  // Trajetórias de Vida por Classe (pp. 54-69)
  const LIFEPATH_ROLES = {
    Rockerboy: [
      { key: 'type', label: 'Que tipo de Rockerboy você é?', dice: 10, options: ['Músico', 'Poeta de Slam', 'Artista de Rua', 'Artista Performático', 'Comediante', 'Orador', 'Político', 'Rapper', 'DJ', 'Ídolo Pop (Idoru)'] },
      { key: 'actMode', label: 'Você está em um Grupo ou Carreira Solo?', dice: 0, options: ['Em um Grupo', 'Carreira Solo'] },
      { key: 'onceInGroup', label: 'Se está em Carreira Solo, já fez parte de um grupo antes?', dice: 0, condition: { key: 'actMode', value: 'Carreira Solo' }, options: ['Sempre fui solo', 'Já fiz parte de um grupo'] },
      { key: 'whyLeft', label: 'Por que você saiu do grupo?', dice: 6, condition: { key: 'onceInGroup', value: 'Já fiz parte de um grupo' }, options: [
        'Você foi um babaca e o resto do grupo votou para te expulsar.',
        'Foi pego ficando com o par romântico de outro integrante.',
        'O resto do grupo morreu em um "acidente" trágico.',
        'O resto do grupo foi assassinado ou desfeito por inimigos externos.',
        'O grupo acabou por "diferenças criativas".',
        'Você decidiu seguir carreira solo.'
      ] },
      { key: 'venue', label: 'Onde você se apresenta?', dice: 6, options: ['Cafés Alternativos', 'Clubes Privados', 'Bares Barra-Pesada', 'Apresentações de Guerrilha', 'Boates pela Cidade', 'No Data Pool'] },
      { key: 'gunning', label: 'Quem está atrás de você / do seu grupo?', dice: 6, options: [
        'Ex-integrante do grupo que acha que você sacaneou com ele.',
        'Grupo ou artista rival tentando roubar seu público.',
        'Inimigos corporativos que não gostam da sua mensagem.',
        'Crítico ou outro "influenciador" tentando te derrubar.',
        'Astro mais antigo da mídia que se sente ameaçado pela sua fama crescente.',
        'Interesse amoroso ou figura da mídia que quer vingança por motivos pessoais.'
      ] }
    ],
    Solo: [
      { key: 'type', label: 'Que tipo de Solo você é?', dice: 6, options: ['Guarda-costas', 'Capanga de rua de aluguel', 'Executor corporativo que faz bicos por fora', 'Agente de operações clandestinas (Corp ou freelancer)', 'Vigilante local de aluguel', 'Assassino de aluguel / Matador'] },
      { key: 'territory', label: 'Qual é o seu território operacional?', dice: 6, options: ['Uma Zona Corporativa', 'Zonas de Combate', 'A cidade inteira', 'O território de uma única Corp', 'O território de um Fixer ou contato específico', 'Onde quer que o dinheiro te leve'] },
      { key: 'gunning', label: 'Quem está atrás de você?', dice: 6, options: [
        'Uma Corp que você irritou.',
        'Uma Boostergang que você enfrentou no passado.',
        'Lawmen corruptos ou policiais que acham erroneamente que você é culpado de algo.',
        'Um Solo rival de outra Corp.',
        'Um Fixer que vê você como uma ameaça.',
        'Um Solo rival que vê você como seu nêmesis.'
      ] },
      { key: 'moralCompass', label: 'Qual é a sua bússola moral?', dice: 6, options: [
        'Sempre trabalha para o bem, tentando derrubar os "bandidos".',
        'Sempre poupa inocentes (idosos, mulheres, crianças, animais).',
        'Ocasionalmente escorrega e faz algo antiético, mas é raro.',
        'Implacável e focado no lucro; trabalha para qualquer um e aceita qualquer serviço por dinheiro.',
        'Disposto a dobrar as regras (e a lei) para concluir o trabalho.',
        'Totalmente maligno. Faz trabalhos ilegais e antiéticos o tempo todo — e ainda gosta.'
      ] }
    ],
    Netrunner: [
      { key: 'type', label: 'Que tipo de Netrunner você é?', dice: 6, options: [
        'Freelancer que hackeia sob contrato.',
        '"Clone runner" corporativo que hackeia para o sistema.',
        'Hacktivista interessado em invadir sistemas e expor os corruptos.',
        'Simplesmente gosta de quebrar sistemas por diversão.',
        'Parte de uma equipe regular de freelancers.',
        'Hackeia para um Media, político ou Lawman quando contratado.'
      ] },
      { key: 'partnerMode', label: 'Tem um parceiro ou trabalha sozinho?', dice: 0, options: ['Trabalha Sozinho', 'Tem um Parceiro'] },
      { key: 'partnerWho', label: 'Se tem parceiro, quem é?', dice: 6, condition: { key: 'partnerMode', value: 'Tem um Parceiro' }, options: [
        'Membro da família',
        'Velho amigo',
        'Possível parceiro romântico também',
        'Parceiro secreto que pode ser uma IA rebelde. Talvez.',
        'Parceiro secreto com conexões na máfia ou gangues',
        'Parceiro secreto com conexões em uma Corp'
      ] },
      { key: 'workspace', label: 'Como é seu espaço de trabalho?', dice: 6, options: [
        'Há telas por toda parte.',
        'Parece bem melhor em Virtualidade, você jura.',
        'É uma cama imunda coberta de fios.',
        'Corporativo, modular e utilitário.',
        'Minimalista, limpo e organizado.',
        'Tomou conta de todo o lugar onde você mora.'
      ] },
      { key: 'clients', label: 'Quem são seus outros clientes?', dice: 6, options: [
        'Fixers locais que te encaminham clientes.',
        'Membros de gangue locais que também protegem sua área enquanto você varre ameaças na NET.',
        'Execs corporativos que te usam para "projetos secretos".',
        'Solos locais e combatentes que te contratam para manter seus sistemas pessoais seguros.',
        'Nomads e Fixers locais que te usam para proteger os sistemas da família.',
        'Você trabalha para si mesmo e vende quaisquer dados que encontra na NET.'
      ] },
      { key: 'programsSource', label: 'Onde você consegue seus Programas?', dice: 6, options: [
        'Vasculhando antigas Zonas abandonadas da cidade.',
        'Roubando de outros Netrunners cujo cérebro você frita.',
        'Um Fixer local fornece programas em troca de serviços de invasão.',
        'Execs corporativos fornecem programas em troca dos seus serviços.',
        'Você tem backdoors em alguns depósitos corporativos.',
        'Você frequenta os Night Markets e garimpa programas sempre que pode.'
      ] },
      { key: 'gunning', label: 'Quem está atrás de você?', dice: 6, options: [
        'Você acha que pode ser uma IA rebelde ou um Fantasma da NET. De qualquer forma, é má notícia.',
        'Netrunners rivais que simplesmente não gostam de você.',
        'Corporativos que querem que você trabalhe exclusivamente para eles.',
        'Lawmen que te consideram um "black hat" ilegal e querem te prender.',
        'Antigos clientes que acham que você os enganou.',
        'Um Fixer ou outro cliente que quer seus serviços com exclusividade.'
      ] }
    ],
    Tech: [
      { key: 'type', label: 'Que tipo de Tech você é?', dice: 10, options: [
        'Técnico de Cyberware', 'Mecânico de Veículos', 'Faz-Tudo', 'Técnico de Pequenos Eletrônicos',
        'Armeiro', 'Inventor Maluco', 'Mecânico de Robôs e Drones', 'Mecânico de Máquinas Pesadas', 'Sucateiro', 'Mecânico Náutico'
      ] },
      { key: 'partnerMode', label: 'Tem um parceiro ou trabalha sozinho?', dice: 0, options: ['Trabalha Sozinho', 'Tem um Parceiro'] },
      { key: 'partnerWho', label: 'Se tem parceiro, quem é?', dice: 6, condition: { key: 'partnerMode', value: 'Tem um Parceiro' }, options: [
        'Membro da família', 'Velho amigo', 'Possível parceiro romântico também', 'Mentor',
        'Parceiro secreto com conexões na máfia ou gangues', 'Parceiro secreto com conexões em uma Corp'
      ] },
      { key: 'workspace', label: 'Como é sua oficina?', dice: 6, options: [
        'Uma bagunça coberta de plantas e projetos em papel.',
        'Tudo é codificado por cores, mas ainda é um pesadelo.',
        'Totalmente digital e com backup obsessivo todos os dias.',
        'Você projeta tudo no seu Agent.',
        'Você guarda tudo para o caso de precisar depois.',
        'Só você entende seu sistema de organização.'
      ] },
      { key: 'clients', label: 'Quem são seus clientes principais?', dice: 6, options: [
        'Fixers locais que te encaminham clientes.',
        'Membros de gangue locais que também protegem sua oficina ou casa.',
        'Execs corporativos que te usam para "projetos secretos".',
        'Solos locais e combatentes que te procuram para manutenção de armas.',
        'Nomads e Fixers locais que trazem tecnologia "encontrada" para consertar.',
        'Você trabalha para si mesmo e vende o que inventa ou conserta.'
      ] },
      { key: 'supplies', label: 'Onde você consegue seus suprimentos?', dice: 6, options: [
        'Vasculhando destroços em Zonas abandonadas da cidade.',
        'Retirando equipamentos de corpos após tiroteios.',
        'Um Fixer local traz suprimentos em troca de consertos.',
        'Execs corporativos fornecem peças em troca dos seus serviços.',
        'Você tem acesso clandestino a alguns depósitos corporativos.',
        'Você frequenta os Night Markets e fecha bons negócios sempre que pode.'
      ] },
      { key: 'gunning', label: 'Quem está atrás de você?', dice: 6, options: [
        'Membros de gangue da Zona de Combate que querem que você trabalhe só para eles.',
        'Um Tech rival tentando roubar seus clientes.',
        'Corporativos que querem que você trabalhe exclusivamente para eles.',
        'Uma grande fabricante tentando te derrubar porque suas modificações são uma ameaça.',
        'Um antigo cliente que acha que você o enganou.',
        'Um Tech rival disputando peças e recursos com você.'
      ] }
    ],
    Medtech: [
      { key: 'type', label: 'Que tipo de Medtech você é?', dice: 10, options: [
        'Cirurgião', 'Clínico Geral', 'Médico de Trauma', 'Psiquiatra', 'Terapeuta de Ciberpsicose',
        'Ripperdoc', 'Operador de Sistemas Criogênicos', 'Farmacêutico', 'Escultor Corporal', 'Patologista Forense'
      ] },
      { key: 'workspace', label: 'Como é sua clínica / espaço?', dice: 6, options: [
        'Esterilizada todas as manhãs com precisão cirúrgica.',
        'Não é mais de última geração, mas é confortável para você.',
        'Seu equipamento criogênico também serve para gelar bebidas.',
        'Tudo o que é possível é descartável e guardado compactado até ser usado.',
        'Não tão limpa quanto muitos pacientes gostariam.',
        'Meticulosamente organizada, afiada e esterilizada.'
      ] },
      { key: 'partnerMode', label: 'Tem um parceiro ou trabalha sozinho?', dice: 0, options: ['Trabalha Sozinho', 'Tem um Parceiro'] },
      { key: 'partnerWho', label: 'Conte sobre seu(s) parceiro(s)', dice: 6, condition: { key: 'partnerMode', value: 'Tem um Parceiro' }, options: [
        'Equipe da Trauma Team', 'Velho amigo', 'Possível parceiro romântico também', 'Membro da família',
        'Parceiro secreto com conexões na máfia ou gangues', 'Parceiro secreto com conexões em uma Corp'
      ] },
      { key: 'clients', label: 'Quem são seus clientes principais?', dice: 6, options: [
        'Fixers locais que te encaminham clientes.',
        'Membros de gangue locais que protegem sua clínica ou casa em troca de ajuda médica.',
        'Execs corporativos que te usam para trabalhos médicos secretos.',
        'Solos locais e combatentes que procuram você para atendimento médico.',
        'Nomads e Fixers locais que trazem clientes feridos.',
        'Trabalho paramédico para a Trauma Team.'
      ] },
      { key: 'supplies', label: 'Onde você consegue seus suprimentos?', dice: 6, options: [
        'Vasculhando estoques médicos em Zonas abandonadas da cidade.',
        'Retirando peças e suprimentos de corpos após tiroteios.',
        'Um Fixer local traz suprimentos em troca de atendimento médico.',
        'Execs corporativos ou a Trauma Team fornecem material em troca dos seus serviços.',
        'Você tem acesso clandestino a depósitos corporativos ou hospitalares.',
        'Você frequenta os Night Markets e garimpa suprimentos sempre que pode.'
      ] }
    ],
    Media: [
      { key: 'type', label: 'Que tipo de Media você é?', dice: 6, options: ['Blogueiro', 'Escritor (Livros)', 'Cinegrafista', 'Documentarista', 'Repórter Investigativo', 'Cronista das Ruas'] },
      { key: 'ethics', label: 'Quão ético você é?', dice: 6, options: [
        'Jornalismo justo e honesto, ética rigorosa. Você só publica a verdade verificável.',
        'Jornalismo justo e honesto, mas disposto a seguir boatos se for preciso.',
        'Ocasionalmente escorrega e faz algo antiético, mas é raro. Você tem princípios.',
        'Disposto a quebrar qualquer regra para pegar os bandidos — mas só os bandidos.',
        'Implacável e determinado a ficar famoso, mesmo quebrando a lei. Você é um caçador de escândalos.',
        'Totalmente corrupto. Aceita subornos e faz matérias ilegais e antiéticas o tempo todo. Sua caneta vai para quem pagar mais.'
      ] },
      { key: 'reach', label: 'Como seu trabalho chega ao público?', dice: 6, options: ['Revista mensal', 'Blog', 'Canal de vídeo mainstream', 'Telejornal', 'Venda de "livros"', 'Screamsheets'] },
      { key: 'stories', label: 'Que tipos de histórias você quer contar?', dice: 6, options: ['Intriga Política', 'Impacto Ecológico', 'Notícias de Celebridades', 'Derrubada de Corps', 'Editoriais', 'Propaganda'] }
    ],
    Exec: [
      { key: 'corpType', label: 'Para que tipo de Corp você trabalha?', dice: 10, options: [
        'Financeira', 'Mídia e Comunicações', 'Cibertecnologia e Tecnologias Médicas', 'Farmacêutica e Biotecnologia',
        'Alimentos, Roupas ou Bens de Consumo', 'Produção de Energia', 'Eletrônicos Pessoais e Robótica',
        'Serviços Corporativos', 'Serviços ao Consumidor', 'Imobiliária e Construção Civil'
      ] },
      { key: 'division', label: 'Em qual divisão você trabalha?', dice: 6, options: ['Compras e Suprimentos', 'Manufatura', 'Pesquisa e Desenvolvimento', 'Recursos Humanos', 'Relações Públicas / Publicidade', 'Fusões e Aquisições'] },
      { key: 'corpMorals', label: 'Quão boa ou má é a sua Corp?', dice: 6, options: [
        'Sempre trabalhando pelo bem, apoiando plenamente práticas éticas.',
        'Opera como um negócio justo e honesto o tempo todo.',
        'Ocasionalmente escorrega e faz algo antiético, mas é raro.',
        'Disposta a dobrar as regras para conseguir o que precisa.',
        'Implacável e focada no lucro, disposta a fazer coisas ruins.',
        'Totalmente maligna. Envolve-se em negócios ilegais e antiéticos o tempo todo.'
      ] },
      { key: 'bossState', label: 'Situação atual com seu Chefe', dice: 6, options: [
        'Seu chefe é seu mentor, mas cuidado com os inimigos dele.',
        'Seu chefe te dá carta branca e não quer saber o que você anda aprontando.',
        'Seu chefe é um microgerente que vive se intrometendo no seu trabalho.',
        'Seu chefe é um psicopata cujos surtos imprevisíveis se alternam com paranoia silenciosa.',
        'Seu chefe é gente boa e protege suas costas contra rivais.',
        'Seu chefe se sente ameaçado pela sua ascensão meteórica e planeja te apunhalar.'
      ] },
      { key: 'corpBase', label: 'Onde sua Corp atua?', dice: 6, options: ['Uma cidade', 'Várias cidades', 'Estadual', 'Nacional', 'Internacional, com escritórios em grandes cidades', 'Internacional, com escritórios em todo lugar'] },
      { key: 'gunning', label: 'Quem está atrás do seu grupo?', dice: 6, options: [
        'Uma Corp rival do mesmo setor.',
        'A polícia está de olho em você.',
        'A mídia local quer derrubar você.',
        'Divisões diferentes da sua própria empresa estão em guerra entre si.',
        'O governo local não gosta da sua Corp.',
        'Corps internacionais estão de olho para uma aquisição hostil.'
      ] }
    ],
    Lawman: [
      { key: 'position', label: 'Qual é a sua posição na força?', dice: 6, options: ['Guarda', 'Patrulha / Ronda Padrão', 'Investigação Criminal', 'Armas e Táticas Especiais (SWAT)', 'Patrulha Motorizada', 'Corregedoria (Assuntos Internos)'] },
      { key: 'jurisdiction', label: 'Qual é a jurisdição do seu grupo?', dice: 6, options: ['Zonas Corporativas', 'Zona de Patrulha Urbana Padrão', 'Zonas de Combate', 'Periferia da Cidade', 'Zonas de Recuperação', 'Rodovias Abertas'] },
      { key: 'corrupt', label: 'Quão corrupto é o seu grupo?', dice: 6, options: [
        'Policiamento justo e honesto, ética rigorosa.',
        'Policiamento justo e honesto, mas duro com infratores.',
        'Ocasionalmente escorrega e faz algo antiético, mas é raro.',
        'Disposto a dobrar qualquer regra para pegar os bandidos.',
        'Implacável e determinado a controlar as ruas, mesmo quebrando a lei.',
        'Totalmente corrupto. Aceita subornos e participa de esquemas ilegais o tempo todo.'
      ] },
      { key: 'gunning', label: 'Quem está atrás do seu grupo?', dice: 6, options: ['Crime Organizado', 'Boostergangs', 'Grupo de Fiscalização Policial', 'Políticos Corruptos', 'Contrabandistas', 'Criminosos de Rua'] },
      { key: 'target', label: 'Qual é o alvo principal do seu grupo?', dice: 6, options: ['Crime Organizado', 'Boostergangs', 'Traficantes', 'Políticos Corruptos', 'Contrabandistas', 'Crime de Rua'] }
    ],
    Fixer: [
      { key: 'type', label: 'Que tipo de Fixer você é?', dice: 10, options: [
        'Intermedia acordos entre gangues rivais.',
        'Consegue recursos raros ou atípicos para clientela exclusiva.',
        'Especialista em agenciar serviços de Solos ou Techs.',
        'Fornece um recurso regular para os Night Markets, como comida, remédios ou drogas.',
        'Consegue itens altamente ilegais, como drogas de rua ou armas militares.',
        'Fornece suprimentos para Techs e Medtechs, como peças e material médico.',
        'Opera vários Night Markets de sucesso, embora não seja o dono.',
        'Intermedia contratos de uso para máquinas pesadas, veículos militares e aeronaves.',
        'Atua como receptador para sucateiros que saqueiam Corps ou Zonas de Combate.',
        'Atua como agente exclusivo de um Media, Rockerboy ou Bando Nomad.'
      ] },
      { key: 'office', label: 'Como é o seu "escritório"?', dice: 6, options: [
        'Você não tem um. Gosta de se manter sempre em movimento.',
        'Uma mesa reservada em um bar local.',
        'Tudo via mensagens no Data Pool e pontos de entrega anônimos.',
        'Uma sala vazia em um galpão, loja ou clínica.',
        'Um prédio abandonado.',
        'O saguão de um Hotel Cápsula.'
      ] },
      { key: 'partnerMode', label: 'Tem um parceiro ou trabalha sozinho?', dice: 0, options: ['Trabalha Sozinho', 'Tem um Parceiro'] },
      { key: 'partnerWho', label: 'Tem parceiro? Quem é?', dice: 6, condition: { key: 'partnerMode', value: 'Tem um Parceiro' }, options: [
        'Membro da família', 'Velho amigo', 'Possível parceiro romântico também', 'Mentor',
        'Parceiro secreto com conexões na máfia ou gangues', 'Parceiro secreto com conexões em uma Corp'
      ] },
      { key: 'clients', label: 'Quem são seus clientes paralelos?', dice: 6, options: [
        'Rockerboys ou Medias locais que te usam para conseguir shows ou contatos.',
        'Membros de gangue locais que também protegem seu local de trabalho ou casa.',
        'Execs corporativos que te usam para conseguir itens de "projetos secretos".',
        'Solos locais e combatentes que te usam para arranjar trabalhos ou contatos.',
        'Nomads e Fixers locais que te usam para organizar transações e acordos.',
        'Políticos ou Execs locais que dependem de você para descobrir informações.'
      ] },
      { key: 'gunning', label: 'Quem está atrás de você?', dice: 6, options: [
        'Membros de gangue da Zona de Combate que querem que você trabalhe só para eles.',
        'Fixers rivais tentando roubar seus clientes.',
        'Execs que querem que você trabalhe exclusivamente para eles.',
        'Inimigo de um antigo cliente querendo eliminar "pontas soltas" — como você.',
        'Um antigo cliente que acha que você o enganou.',
        'Um Fixer rival disputando peças e recursos com você.'
      ] }
    ],
    Nomad: [
      { key: 'packSize', label: 'Qual é o tamanho do seu Bando?', dice: 6, options: [
        'Uma única tribo ou família estendida', 'Algumas dezenas de membros', 'Quarenta ou cinquenta membros',
        'Cem ou mais membros', 'Uma Família de Sangue (centenas de membros)', 'Uma Família Afiliada (formada por várias Famílias de Sangue)'
      ] },
      { key: 'domain', label: 'Seu Bando opera em Terra, Ar ou Mar?', dice: 0, options: ['Terra', 'Ar', 'Mar'] },
      { key: 'landSpecialty', label: 'Se em Terra, o que fazem?', dice: 10, condition: { key: 'domain', value: 'Terra' }, options: [
        'Gangue motorizada (Gogang)', 'Transporte de passageiros', 'Escola itinerante', 'Show/circo itinerante', 'Fazendeiros migrantes',
        'Transporte de carga', 'Escolta de cargas', 'Contrabando', 'Exército mercenário', 'Equipe de construção pesada'
      ] },
      { key: 'airSpecialty', label: 'Se no Ar, o que fazem?', dice: 6, condition: { key: 'domain', value: 'Ar' }, options: [
        'Pirataria aérea', 'Transporte de carga', 'Transporte de passageiros', 'Escolta de aeronaves', 'Contrabando', 'Apoio de combate'
      ] },
      { key: 'seaSpecialty', label: 'Se no Mar, o que fazem?', dice: 6, condition: { key: 'domain', value: 'Mar' }, options: [
        'Pirataria', 'Transporte de carga', 'Transporte de passageiros', 'Contrabando', 'Apoio de combate', 'Guerra submarina'
      ] },
      { key: 'packRole', label: 'O que você faz para o seu Bando?', dice: 6, options: [
        'Batedor (negociador)', 'Escolta (proteção, armas)', 'Piloto / Motorista de transporte',
        'Mestre de carga (cargas pesadas, caminhoneiro)', 'Contrabandista solo', 'Suprimentos (combustível, veículos, etc.)'
      ] },
      { key: 'gunning', label: 'Quem está atrás do seu Bando?', dice: 6, options: [
        'Crime Organizado', 'Boostergangs', 'Traficantes', 'Políticos Corruptos', 'Bandos rivais no mesmo ramo', 'Policiais Corruptos'
      ] },
      { key: 'philosophy', label: 'Qual é a filosofia geral do seu Bando?', dice: 6, options: [
        'Sempre trabalhando para o bem; seu Bando aceita os outros e só quer viver em paz.',
        'É mais como um negócio de família. Opera de forma justa e honesta.',
        'Ocasionalmente escorrega e faz algo antiético, mas é raro.',
        'Disposto a dobrar as regras sempre que atrapalham o que o Bando precisa.',
        'Implacável e egoísta, disposto a fazer coisas ruins se isso colocar o Bando na frente.',
        'Totalmente maligno. Vocês rasgam as estradas matando, saqueando e aterrorizando todo mundo.'
      ] }
    ]
  };

  window.CPR.DATA.LIFEPATH_GENERAL = LIFEPATH_GENERAL;
  window.CPR.DATA.LIFEPATH_ROLES = LIFEPATH_ROLES;
})();
