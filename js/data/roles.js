(function () {
  window.CPR = window.CPR || {};
  window.CPR.DATA = window.CPR.DATA || {};

  const ROLES = [
    {
      id: 'Rockerboy',
      name: 'Rockerboy',
      tagline: 'Rebelde do rock, poeta das ruas e agitador carismático',
      summary: 'Usa música, arte, poesia ou retórica para enfrentar corporações e autoridades e inspirar multidões.',
      description: 'Em uma Night City dominada por megacorporações e apatia, o Rockerboy é a faísca que incendeia as ruas. Seja com uma guitarra distorcida, grafite incendiário, discursos no submundo ou performances clandestinas, você transforma revolta em movimento e conquista devotos dispostos a dobrar regras — ou quebrar vitrines — por você.',
      whatTheyDo: [
        'Conquista fãs e transforma desconhecidos em aliados dispostos a fazer favores.',
        'Abre portas em clubes, festas exclusivas e territórios de gangues usando fama e carisma.',
        'Lidera protestos, distrai seguranças e movimenta multidões para virar o jogo fora do combate.',
        'Funciona como o rosto social do grupo em negociações, provocações e infiltração social.'
      ],
      quote: '“Minha música é o dedo do meio para todo engravatado faminto por poder que acha que pode controlar o mundo.” — Forty',
      roleAbilityName: 'Impacto Carismático',
      roleAbilityLabelPT: 'Impacto Carismático',
      roleAbilitySummary: 'No Rank 4, pode tocar em clubes bem conhecidos; convencer 1 fã (DV8) a fazer um favor importante; convencer até 6 fãs (DV10) a andar juntos e fornecer bebidas/drogas; e possui forte público local (DV12) que compra gravações e produtos. Para transformar não-fãs em fãs fora de combate: role Rank + 1d10 vs DV8 (1 pessoa), DV10 (até 6) ou DV12 (multidão).'
    },
    {
      id: 'Solo',
      name: 'Solo',
      tagline: 'Assassino, guarda-costas e máquina de combate urbana',
      summary: 'Combatente de elite contratado para segurança privada, operações clandestinas e tiroteios mortais.',
      description: 'O Solo nasceu para sobreviver onde a maioria vira estatística do NCPD. Treinado em táticas urbanas e reforçado com cromo de combate, você lê o campo de batalha em frações de segundo, percebe emboscadas antes do primeiro disparo e garante que o grupo volte vivo quando o plano inevitavelmente dá errado.',
      whatTheyDo: [
        'Lidera a linha de frente em tiroteios, invasões e combates corpo a corpo.',
        'Adapta sua postura tática a qualquer momento: mais iniciativa, precisão, dano extra ou redução de dano.',
        'Detecta ameaças ocultas, franco-atiradores e armadilhas antes da emboscada acontecer.',
        'Protege aliados mais frágeis como Netrunners, Medtechs e Medias durante missões críticas.'
      ],
      quote: '“Quando uma cidade é explodida e está sendo reconstruída, tem muita gente disposta a pagar por um certo conjunto de habilidades.” — Abril "Mover" Montella',
      roleAbilityName: 'Consciência de Combate',
      roleAbilityLabelPT: 'Consciência de Combate',
      roleAbilitySummary: 'No Rank 4, distribua 4 pontos entre habilidades táticas antes da Iniciativa, fora de combate ou usando uma Ação em combate: Deflexão de Dano (2 pts = -1 dano/rodada), Recuperação de Falha (4 pts = ignora falhas críticas 1 em ataques), Reação de Iniciativa (1 pt = +1 Iniciativa por ponto), Ataque Preciso (3 pts = +1 em Ataques), Identificar Fraqueza (1 pt = +1 dano antes da armadura no 1º ataque/rodada por ponto), Detecção de Ameaças (1 pt = +1 em Percepção por ponto).'
    },
    {
      id: 'Netrunner',
      name: 'Netrunner',
      tagline: 'Hacker cibernético mestre da Pós-NET e invasor de sistemas',
      summary: 'Infiltra Arquiteturas NET locais com Cyberdeck e Óculos de Virtualidade para roubar dados e controlar sistemas.',
      description: 'Depois do colapso da antiga NET, invadir sistemas exige coragem física: você precisa entrar no prédio com a equipe, plugar o Cyberdeck no ponto de acesso e mergulhar em Realidade Aumentada enquanto balas voam ao redor. Entre firewalls, senhas e Black ICE letais, você domina o cérebro digital de qualquer instalação.',
      whatTheyDo: [
        'Invade Arquiteturas NET locais em tempo real durante invasões e combates.',
        'Assume o controle de câmeras, torres automáticas, drones, portas trancadas e alarmes.',
        'Quebra senhas, rouba arquivos secretos e planta vírus para sabotar sistemas inimigos.',
        'Combate programas de defesa (Black ICE) e Netrunners rivais usando seu Cyberdeck.'
      ],
      quote: '“Para invadir um sistema, preciso mover minha carne e conectar no local. Os Solos cuidam dos cães reais; eu cuido dos Hellhounds.” — Redeye',
      roleAbilityName: 'Interface',
      roleAbilityLabelPT: 'Interface',
      roleAbilitySummary: 'No Rank 4, concede 3 Ações NET por Turno (Ranks 4–6) e acesso completo às 9 habilidades de Interface: Backdoor, Ocultar (Cloak), Controle, Identificar (Eye-Dee), Explorador (Pathfinder), Scanner, Deslizar (Slide), Vírus e Zap.'
    },
    {
      id: 'Tech',
      name: 'Tech',
      tagline: 'Mecânico renegado, modificador e inventor de tecnologia',
      summary: 'Conserta, melhora, fabrica e inventa armas, armaduras, veículos e cibernéticos na economia escassa de 2045.',
      description: 'Na era do Tempo do Vermelho, peças novas são luxo e quase tudo em Night City funciona na base da gambiarra genial. O Tech é o cérebro prático que mantém o arsenal da equipe operante, extrai desempenho impossível de armas e armaduras comuns e cria protótipos exclusivos que dinheiro nenhum compra nas lojas.',
      whatTheyDo: [
        'Repara armas, armaduras, veículos, eletrônicos e implantes danificados em campo ou na oficina.',
        'Melhora equipamentos existentes: aumenta qualidade de armas, reforça SP de armaduras ou adiciona slots.',
        'Fabrica itens caros e raros usando materiais mais baratos e tempo de bancada.',
        'Inventa dispositivos, munições e modificações inéditas sob medida para o grupo.'
      ],
      quote: '“A tecnologia é a força vital desta cidade, e eu? Sou o coração mantendo tudo funcionando.” — João "Torch" Barbosa',
      roleAbilityName: 'Criador (Maker)',
      roleAbilityLabelPT: 'Criador',
      roleAbilitySummary: 'No Rank 4, possui 8 pontos de Especialidade distribuídos entre Especialidade de Campo, Especialidade em Melhoria, Especialidade em Fabricação e Especialidade em Invenção (máx. 4 por especialidade; cada Rank em Criador dá +1 em duas especialidades diferentes).'
    },
    {
      id: 'Medtech',
      name: 'Medtech',
      tagline: 'Médico das ruas, Ripperdoc e especialista em trauma',
      summary: 'Mantém vivos os feridos e cibernéticos onde hospitais são raros, realizando cirurgias, fármacos e criogenia.',
      description: 'Em Night City, uma bala no lugar errado encerra carreiras — a menos que haja um Medtech por perto. Mistura de cirurgião de guerra, químico clandestino e Ripperdoc, você opera sob fogo cruzado, trata lesões críticas, instala cromo sem clínicas caras e prepara coquetéis farmacêuticos que mantêm o time de pé.',
      whatTheyDo: [
        'Trata lesões críticas e realiza cirurgias de emergência que Primeiros Socorros não conseguem resolver.',
        'Sintetiza e aplica fármacos exclusivos como Speedheal (cura rápida), Stim, Rapidetox e Antibióticos.',
        'Usa tanques e bombas criogênicas para estabilizar aliados à beira da morte.',
        'Instala e faz manutenção de cyberware e acompanha a recuperação de Humanidade da equipe.'
      ],
      quote: '“Não tenho diploma na parede, mas ainda posso consertar esse seu braço mutilado. Ou você pode perdê-lo. Sua escolha.” — Virgil "Redtail" Martinez',
      roleAbilityName: 'Medicina',
      roleAbilityLabelPT: 'Medicina',
      roleAbilitySummary: 'No Rank 4, aloca 4 pontos entre Cirurgia (+2 na perícia Cirurgia por ponto), Tecnologia Médica: Fármacos (+1 em Tecnologia Médica e acesso a 1 fármaco por ponto: Antibiótico, Rapidetox, Speedheal, Stim, Surge) e Tecnologia Médica: Operação de Sistemas Criogênicos (+1 em Tecnologia Médica e acesso a Cryopump/Cryotanks).'
    },
    {
      id: 'Media',
      name: 'Media',
      tagline: 'Repórter investigativo, influenciador e caçador da verdade',
      summary: 'Usa câmera, contatos e o Data Pool para expor corrupção corporativa e moldar a opinião de Night City.',
      description: 'Numa cidade onde mentiras valem milhões e segredos matam, o Media é a arma mais perigosa que uma corporação pode enfrentar. Armado com fontes no submundo, faro investigativo e acesso ao Data Pool, você fareja conspirações, reúne provas irrefutáveis e publica matérias capazes de derrubar executivos ou incendiar bairros inteiros.',
      whatTheyDo: [
        'Capta rumores valiosos e pistas ocultas diretamente das ruas e da rede de informantes.',
        'Investiga crimes, conspirações corporativas e podres de figuras poderosas.',
        'Publica reportagens no Data Pool e Screamsheets para mudar a opinião pública ou pressionar alvos.',
        'Usa sua credibilidade e contatos para conseguir entrevistas, acessos restritos e favores.'
      ],
      quote: '“Eu saí para a linha de frente. Caço as pistas e trago para as pessoas as notícias que realmente importam!” — 24/7',
      roleAbilityName: 'Credibilidade',
      roleAbilityLabelPT: 'Credibilidade',
      roleAbilitySummary: 'No Rank 4 (faixa 3–4): capta rumores passivamente (DV 7 Vago, 9 Típico, 11 Substancial, 13 Detalhado); tem acesso a chefões de gangue, políticos menores e executivos; alcança público em Screamsheets e Data Pool locais; e tem 3 em 10 de chance de convencer o público (+1 com 1 evidência, +2 com >4 evidências).'
    },
    {
      id: 'Exec',
      name: 'Exec',
      tagline: 'Corretor de poder corporativo e estrategista de negócios',
      summary: 'Sobe na escada corporativa com recursos da Corp, moradia grátis e uma equipe leal (ou quase).',
      description: 'Enquanto o resto de Night City briga por migalhas no asfalto, o Exec joga o tabuleiro de cima. Você trabalha dentro da engrenagem corporativa — manipulando contratos, orçamentos e subalternos — aproveitando conforto, moradia paga e uma equipe dedicada para resolver problemas sem sujar o terno.',
      whatTheyDo: [
        'Começa com moradia corporativa gratuita (Conapt) e padrão de vida superior sem pagar aluguel.',
        'Comanda um Membro de Equipe Corporativo exclusivo (Guarda-Costas, Agente, Motorista, Netrunner ou Técnico).',
        'Usa influência, etiqueta corporativa e recursos financeiros para abrir portas de alto nível.',
        'Coordena estratégias, negociações de alto risco e operações com respaldo institucional.'
      ],
      quote: '“Tenha sempre um plano para arruinar todos que encontrar. Esse é o jeito corporativo.” — Chanda Mishra',
      roleAbilityName: 'Trabalho em Equipe',
      roleAbilityLabelPT: 'Trabalho em Equipe',
      roleAbilitySummary: 'No Rank 4: recebe traje Executivo gratuito (Rank 1), Conapt Corporativo sem aluguel com estilo de vida Bom Pré-embalado (Rank 2) e 1 Membro de Equipe Corporativo leal (Rank 3: Guarda-Costas, Agente Clandestino, Motorista, Netrunner ou Técnico).'
    },
    {
      id: 'Lawman',
      name: 'Lawman',
      tagline: 'Agente da lei patrulhando ruas caóticas e rodovias',
      summary: 'Enfrenta Boostergangs e ciberpsicopatas usando o distintivo e reforços táticos quando o tiroteio aperta.',
      description: 'Seja um oficial do NCPD tentando manter a ordem em zonas de combate, um xerife das Badlands ou um agente de segurança privada, o Lawman carrega autoridade e poder de fogo. Quando a situação foge do controle e o inimigo está em maior número, basta um chamado no rádio para trazer viaturas e apoio armado.',
      whatTheyDo: [
        'Chama reforços armados em campo quando o combate aperta ou o grupo fica encurralado.',
        'Impõe autoridade legal, conduz abordagens, interrogatórios e investigações criminais.',
        'Atua com eficiência em combate urbano, patrulha tática e proteção de civis ou alvos.',
        'Acessa canais policiais, jurisdições e informações sobre gangues e procurados.'
      ],
      quote: '“Alguém tem que manter as ruas seguras para os civis andarem até o mercado sem levar uma bala perdida.” — Oficial Suri Navarro, NCPD',
      roleAbilityName: 'Reforços',
      roleAbilityLabelPT: 'Reforços',
      roleAbilitySummary: 'No Rank 4 (faixa 3–4): usa uma Ação e rola 1d10 <= Rank para chamar reforços (chegam em 1d6 rodadas; em 6, chega um nível acima): 4 Policiais de Ronda Locais em 2 Carros Compactos (Número de Combate 10, SP 7 Kevlar, PV 25, MOVE/BODY 5, Pistolas Pesadas).'
    },
    {
      id: 'Fixer',
      name: 'Fixer',
      tagline: 'Intermediário, contrabandista e mestre dos Night Markets',
      summary: 'Conecta clientes a armas, informações, serviços ilegais e negocia acordos lucrativos no mercado negro.',
      description: 'Em 2045, com cadeias de suprimento quebradas, ninguém consegue equipamento pesado sem conhecer um Fixer. Você é o elo indispensável do submundo: conhece todo mundo que importa, sabe onde achar qualquer item raro, fecha contratos para a equipe e sempre sai do negócio com lucro no bolso.',
      whatTheyDo: [
        'Encontra e compra itens caros ou ilegais sob encomenda que outros personagens não conseguem achar.',
        'Pechincha preços, negocia pagamentos maiores em contratos e ganha itens extras em compras em lote.',
        'Usa sua rede de contatos entre gangues, políticos e executivos para conseguir informações e favores.',
        'Domina idiomas extras e etiqueta das ruas para transitar sem atrito por qualquer território.'
      ],
      quote: '“É tudo uma grande teia, e eu estou no centro dela. Só sou o intermediário.” — Grease',
      roleAbilityName: 'Operador',
      roleAbilityLabelPT: 'Operador',
      roleAbilitySummary: 'No Rank 4 (faixa 3–4): Contatos incluem chefes de gangue da cidade, políticos menores e executivos; Alcance permite obter itens até Dispendioso (500eb) sob demanda; Pechincha ao comprar 5+ do mesmo item dá 1 extra grátis; Jogo de Cintura concede fluência em 1 idioma adicional da região no Nível 4.'
    },
    {
      id: 'Nomad',
      name: 'Nomad',
      tagline: 'Guerreiro da estrada, piloto de clã e mestre de comboios',
      summary: 'Pertence a uma Família Nomad que controla rotas terrestres, aéreas ou marítimas com veículos modificados.',
      description: 'Quando as cidades ruíram, os clãs Nomads mantiveram o mundo conectado — transportando carga, gente e contrabando por estradas, mares e céus. Você carrega a lealdade da sua Família e o acesso a veículos modificados que ninguém mais tem, transformando perseguições, fugas e logística em vantagem decisiva para o grupo.',
      whatTheyDo: [
        'Começa com veículo próprio da Frota da Família (carro, moto, girocóptero ou jet ski) sem pagar fortunas.',
        'Instala melhorias exclusivas como vidros blindados, NOS, armas montadas e compartimentos secretos.',
        'Soma bônus direto de Moto em todas as perícias de pilotagem e mecânica de veículos.',
        'Garante mobilidade, extração rápida, transporte de carga e suporte fora de Night City.'
      ],
      quote: '“Tenho minha moto, tenho minha arma e tenho minha Família. É tudo o que vou precisar.” — Racer Rajavi, Aldecaldo',
      roleAbilityName: 'Moto',
      roleAbilityLabelPT: 'Moto',
      roleAbilitySummary: 'No Rank 4: soma +4 em Dirigir Veículo Terrestre, Pilotar Veículo Aéreo, Pilotar Veículo Aquático e Tecnologias de Veículos (Aéreos/Terrestres/Aquáticos). Possui 4 pontos na Frota da Família para adquirir veículos (Ranks 1–4: Carro Compacto, Moto de Estrada, Girocóptero, Jet Ski) ou instalar melhorias de Rank 1.'
    }
  ];

  // Pacotes iniciais oficiais para Streetrat e Edgerunner (pp. 98-99, 103, 117)
  const ROLE_PACKAGES = {
    Rockerboy: {
      weaponsArmor: [
        { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
        { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 50 },
        {
          type: 'choice',
          id: 'rocker_w1',
          label: 'Arma Corpo a Corpo ou Granada',
          options: [
            { label: 'Arma Branca Pesada', items: [{ type: 'weapon', name: 'Arma Branca Pesada', qty: 1 }] },
            { label: 'Granada de Luz (Flashbang)', items: [{ type: 'ammo', name: 'Granada de Luz (Flashbang)', qty: 1 }] }
          ]
        },
        { type: 'ammo', name: 'Granada de Gás Lacrimogêneo', qty: 2 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Computador', qty: 1 },
        {
          type: 'choice',
          id: 'rocker_g1',
          label: 'Instrumento ou Detector',
          options: [
            { label: 'Guitarra Elétrica', items: [{ name: 'Guitarra Elétrica / Outro Instrumento', qty: 1 }] },
            { label: 'Detector de Escutas', items: [{ name: 'Detector de Escutas', qty: 1 }] }
          ]
        },
        { name: 'Tinta Fluorescente (Spray)', qty: 5 },
        { name: 'Amplificador de Bolso', qty: 1 },
        { name: 'Scanner de Rádio / Player Musical', qty: 1 },
        { name: 'Câmera de Vídeo', qty: 1 }
      ],
      fashion: [
        'Chique Genérico: Jaqueta', 'Chique Genérico: Joias x3', 'Chique Genérico: Blusas x4',
        'Esportivo / Casual: Joia', 'Esportivo / Casual: Óculos Espelhados', 'Esportivo / Casual: Calçado',
        'Urban Flash: Calça/Saia', 'Urban Flash: Blusa'
      ],
      cyberware: [
        { type: 'fixed', id: 'cyberaudio_suite', slot: 'cyberaudio' },
        { type: 'fixed', id: 'audio_recorder_cw', slot: 'cyberaudio' },
        { type: 'fixed', id: 'chemskin', slot: 'fashionware' },
        { type: 'fixed', id: 'techhair', slot: 'fashionware' }
      ],
      hlTotal: 9
    },
    Solo: {
      weaponsArmor: [
        { type: 'weapon', name: 'Rifle de Assalto', qty: 1 },
        { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
        {
          type: 'choice',
          id: 'solo_w1',
          label: 'Combate Próximo ou Escudo',
          options: [
            { label: 'Arma Branca Pesada', items: [{ type: 'weapon', name: 'Arma Branca Pesada', qty: 1 }] },
            { label: 'Escudo Balístico', items: [{ type: 'armor', name: 'Escudo Balístico', location: 'shield' }] }
          ]
        },
        { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 30 },
        { type: 'ammo', name: 'Munição Básica de Rifle', qty: 70 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 }
      ],
      fashion: [
        'Esportivo / Casual: Calçados x2', 'Esportivo / Casual: Jaquetas x3', 'Esportivo / Casual: Óculos Espelhados',
        'Esportivo / Casual: Calças/Saias x2', 'Esportivo / Casual: Blusas x2'
      ],
      cyberware: [
        { type: 'fixed', id: 'neural_link', slot: 'neural' },
        { type: 'fixed', id: 'biomonitor', slot: 'fashionware' },
        {
          type: 'choice',
          id: 'solo_c1',
          label: 'Speedware ou Garras',
          options: [
            { label: 'Sandevistan (Speedware)', items: [{ id: 'sandevistan', slot: 'neural' }] },
            { label: 'Wolvers (Braço)', items: [{ id: 'wolvers', slot: 'rightArm' }] }
          ]
        }
      ],
      hlTotal: 14
    },
    Netrunner: {
      weaponsArmor: [
        { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
        { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 30 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Cyberdeck (Qualidade Padrão)', qty: 1 },
        { name: 'Óculos de Virtualidade', qty: 1 },
        { name: 'Programa: Armor', qty: 1 },
        { name: 'Programa: Sword', qty: 1 },
        {
          type: 'choice',
          id: 'net_p1',
          label: 'Programa Impulsionador',
          options: [
            { label: 'Programa: See Ya', items: [{ name: 'Programa: See Ya', qty: 1 }] },
            { label: 'Programa: Eraser', items: [{ name: 'Programa: Eraser', qty: 1 }] }
          ]
        },
        {
          type: 'choice',
          id: 'net_p2',
          label: 'Programa Atacante 1',
          options: [
            { label: 'Programa: Sword', items: [{ name: 'Programa: Sword', qty: 1 }] },
            { label: 'Programa: Vrizzbolt', items: [{ name: 'Programa: Vrizzbolt', qty: 1 }] }
          ]
        },
        {
          type: 'choice',
          id: 'net_p3',
          label: 'Programa Impulsionador/Atacante',
          options: [
            { label: 'Programa: Worm', items: [{ name: 'Programa: Worm', qty: 1 }] },
            { label: 'Programa: Sword', items: [{ name: 'Programa: Sword', qty: 1 }] }
          ]
        }
      ],
      fashion: [
        'Chique Genérico: Blusas x10', 'Esportivo / Casual: Calçados x2', 'Esportivo / Casual: Joia',
        'Esportivo / Casual: Calças/Saias x2', 'Urban Flash: Jaqueta'
      ],
      cyberware: [
        { type: 'fixed', id: 'neural_link', slot: 'neural' },
        { type: 'fixed', id: 'interface_plugs', slot: 'neural' },
        { type: 'fixed', id: 'shift_tacts', slot: 'fashionware' }
      ],
      hlTotal: 14
    },
    Tech: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'tech_w1',
          label: 'Arma Longa e Munição',
          options: [
            {
              label: 'Espingarda + 100 Cartuchos',
              items: [
                { type: 'weapon', name: 'Espingarda', qty: 1 },
                { type: 'ammo', name: 'Cartuchos Básicos de Espingarda', qty: 100 }
              ]
            },
            {
              label: 'Rifle de Assalto + 100 Munições de Rifle',
              items: [
                { type: 'weapon', name: 'Rifle de Assalto', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Rifle', qty: 100 }
              ]
            }
          ]
        },
        { type: 'ammo', name: 'Granada de Luz (Flashbang)', qty: 1 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Máscara Respiratória Antipoluição', qty: 1 },
        { name: 'Celular Descartável', qty: 1 },
        { name: 'Fita Adesiva (Silver Tape)', qty: 5 },
        { name: 'Lanterna', qty: 1 },
        { name: 'Sinalizador de Estrada', qty: 6 },
        { name: 'Mala de Ferramentas (Tech Bag)', qty: 1 }
      ],
      fashion: [
        'Chique Genérico: Calças/Saias x8', 'Chique Genérico: Blusas x10', 'Esportivo / Casual: Calçados x2'
      ],
      cyberware: [
        { type: 'fixed', id: 'cybereye', slot: 'rightEye' },
        { type: 'fixed', id: 'microoptics', slot: 'rightEye' },
        { type: 'fixed', id: 'skinwatch', slot: 'fashionware' },
        { type: 'fixed', id: 'tool_hand', slot: 'rightArm' }
      ],
      hlTotal: 12
    },
    Medtech: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'med_w1',
          label: 'Arma Longa e Munição Básica/Incendiária',
          options: [
            {
              label: 'Espingarda + 100 Cartuchos Básicos + 10 Incendiários',
              items: [
                { type: 'weapon', name: 'Espingarda', qty: 1 },
                { type: 'ammo', name: 'Cartuchos Básicos de Espingarda', qty: 100 },
                { type: 'ammo', name: 'Cartuchos Incendiários de Espingarda', qty: 10 }
              ]
            },
            {
              label: 'Rifle de Assalto + 100 Básicas + 10 Incendiárias',
              items: [
                { type: 'weapon', name: 'Rifle de Assalto', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Rifle', qty: 100 },
                { type: 'ammo', name: 'Munição Incendiária de Rifle', qty: 10 }
              ]
            }
          ]
        },
        { type: 'ammo', name: 'Granada de Fumaça', qty: 2 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' },
        { type: 'armor', name: 'Escudo Balístico', location: 'shield' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Airhypo', qty: 1 },
        { name: 'Algemas', qty: 1 },
        { name: 'Lanterna', qty: 1 },
        { name: 'Tinta Fluorescente (Spray)', qty: 1 },
        { name: 'Maleta de Medtech', qty: 1 }
      ],
      fashion: [
        'Chique Genérico: Jaquetas x3', 'Esportivo / Casual: Calçado', 'Esportivo / Casual: Calças/Saias x3', 'Esportivo / Casual: Blusas x5'
      ],
      cyberware: [
        { type: 'fixed', id: 'biomonitor', slot: 'fashionware' },
        { type: 'fixed', id: 'cybereye', slot: 'rightEye' },
        { type: 'fixed', id: 'teleoptics', slot: 'rightEye' },
        {
          type: 'choice',
          id: 'med_c1',
          label: 'Proteção Interna',
          options: [
            { label: 'Filtros Nasais', items: [{ id: 'nasal_filters', slot: 'internal' }] },
            { label: 'Neutralizadores de Toxinas', items: [{ id: 'toxin_binders', slot: 'internal' }] }
          ]
        }
      ],
      hlTotal: 12
    },
    Media: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'media_w1',
          label: 'Pistola e Munição',
          options: [
            {
              label: 'Pistola Pesada + 50 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola P', qty: 50 }
              ]
            },
            {
              label: 'Pistola Muito Pesada + 50 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 50 }
              ]
            }
          ]
        },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Gravador de Áudio', qty: 1 },
        { name: 'Binóculos', qty: 1 },
        {
          type: 'choice',
          id: 'media_g1',
          label: 'Comunicação ou Mobilidade',
          options: [
            { label: 'Celular Descartável x2', items: [{ name: 'Celular Descartável', qty: 2 }] },
            { label: 'Arpéu de Gancho', items: [{ name: 'Arpéu de Gancho', qty: 1 }] }
          ]
        },
        { name: 'Lanterna', qty: 1 },
        { name: 'Computador', qty: 1 },
        { name: 'Scanner de Rádio / Player Musical', qty: 1 },
        { name: 'Codificador / Decodificador', qty: 1 },
        { name: 'Câmera de Vídeo', qty: 1 }
      ],
      fashion: [
        'Chique Genérico: Calçado', 'Chique Genérico: Calça/Saia', 'Chique Genérico: Blusa',
        'Esportivo / Casual: Jaqueta', 'Urban Flash: Óculos Espelhados'
      ],
      cyberware: [
        { type: 'fixed', id: 'cyberaudio_suite', slot: 'cyberaudio' },
        {
          type: 'choice',
          id: 'media_c1',
          label: 'Opção de Ciberáudio',
          options: [
            { label: 'Audição Amplificada', items: [{ id: 'amplified_hearing', slot: 'cyberaudio' }] },
            { label: 'Analisador de Estresse Vocal', items: [{ id: 'voice_stress_analyzer', slot: 'cyberaudio' }] }
          ]
        },
        { type: 'fixed', id: 'light_tattoo', slot: 'fashionware' }
      ],
      hlTotal: 10
    },
    Lawman: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'law_w1',
          label: 'Arma Primária e Munição',
          options: [
            {
              label: 'Rifle de Assalto + 100 Munições Básicas de Rifle',
              items: [
                { type: 'weapon', name: 'Rifle de Assalto', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Rifle', qty: 100 }
              ]
            },
            {
              label: 'Espingarda + 100 Cartuchos Básicos',
              items: [
                { type: 'weapon', name: 'Espingarda', qty: 1 },
                { type: 'ammo', name: 'Cartuchos Básicos de Espingarda', qty: 100 }
              ]
            },
            {
              label: 'Espingarda + 100 Balotes Básicos',
              items: [
                { type: 'weapon', name: 'Espingarda', qty: 1 },
                { type: 'ammo', name: 'Balotes Básicos', qty: 100 }
              ]
            }
          ]
        },
        { type: 'weapon', name: 'Pistola Pesada', qty: 1 },
        { type: 'ammo', name: 'Munição Básica de Pistola P', qty: 30 },
        {
          type: 'choice',
          id: 'law_w2',
          label: 'Escudo ou Granadas',
          options: [
            { label: 'Escudo Balístico', items: [{ type: 'armor', name: 'Escudo Balístico', location: 'shield' }] },
            { label: 'Granada de Fumaça x2', items: [{ type: 'ammo', name: 'Granada de Fumaça', qty: 2 }] }
          ]
        },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Lanterna', qty: 1 },
        { name: 'Algemas', qty: 2 },
        { name: 'Radiocomunicador', qty: 1 },
        { name: 'Sinalizador de Estrada', qty: 10 }
      ],
      fashion: [
        'Chique Genérico: Jaqueta', 'Chique Genérico: Calças/Saias x2', 'Chique Genérico: Blusas x3',
        'Esportivo / Casual: Calçados x2', 'Esportivo / Casual: Jaquetas x2', 'Esportivo / Casual: Calças/Saias x2',
        'Esportivo / Casual: Óculos Espelhados', 'Esportivo / Casual: Blusas x2'
      ],
      cyberware: [
        { type: 'fixed', id: 'hidden_holster', slot: 'external' },
        { type: 'fixed', id: 'subdermal_pocket', slot: 'external' }
      ],
      hlTotal: 10
    },
    Exec: {
      weaponsArmor: [
        { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
        { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 50 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Radiocomunicador', qty: 4 },
        { name: 'Codificador / Decodificador', qty: 1 }
      ],
      fashion: [
        'Executivo: Calçado', 'Executivo: Jaqueta', 'Executivo: Calça/Saia',
        'Executivo: Óculos Espelhados', 'Executivo: Blusa', 'Executivo: Joias x2'
      ],
      cyberware: [
        { type: 'fixed', id: 'cyberaudio_suite', slot: 'cyberaudio' },
        { type: 'fixed', id: 'internal_agent', slot: 'cyberaudio' },
        {
          type: 'choice',
          id: 'exec_c1',
          label: 'Fashionware',
          options: [
            { label: 'Biomonitor', items: [{ id: 'biomonitor', slot: 'fashionware' }] },
            { label: 'Techhair', items: [{ id: 'techhair', slot: 'fashionware' }] }
          ]
        },
        {
          type: 'choice',
          id: 'exec_c2',
          label: 'Proteção Interna',
          options: [
            { label: 'Neutralizadores de Toxinas', items: [{ id: 'toxin_binders', slot: 'internal' }] },
            { label: 'Filtros Nasais', items: [{ id: 'nasal_filters', slot: 'internal' }] }
          ]
        }
      ],
      hlTotal: 12
    },
    Fixer: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'fix_w1',
          label: 'Pistola 1 e Munição',
          options: [
            {
              label: 'Pistola Pesada + 100 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola P', qty: 100 }
              ]
            },
            {
              label: 'Pistola Muito Pesada + 100 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 100 }
              ]
            }
          ]
        },
        {
          type: 'choice',
          id: 'fix_w2',
          label: 'Pistola Secundária',
          options: [
            { label: 'Pistola Pesada', items: [{ type: 'weapon', name: 'Pistola Pesada', qty: 1 }] },
            { label: 'Pistola Muito Pesada', items: [{ type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 }] }
          ]
        },
        { type: 'weapon', name: 'Arma Branca Leve', qty: 1 },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Detector de Escutas', qty: 1 },
        { name: 'Computador', qty: 1 },
        { name: 'Celular Descartável', qty: 2 }
      ],
      fashion: [
        'Chique Genérico: Lentes de Contato', 'Chique Genérico: Joia', 'Esportivo / Casual: Óculos Espelhados',
        'Urban Flash: Calçado', 'Urban Flash: Jaqueta', 'Urban Flash: Calça/Saia', 'Urban Flash: Blusa'
      ],
      cyberware: [
        { type: 'fixed', id: 'cyberaudio_suite', slot: 'cyberaudio' },
        { type: 'fixed', id: 'internal_agent', slot: 'cyberaudio' },
        {
          type: 'choice',
          id: 'fix_c1',
          label: 'Opção de Ciberáudio',
          options: [
            { label: 'Analisador de Estresse Vocal', items: [{ id: 'voice_stress_analyzer', slot: 'cyberaudio' }] },
            { label: 'Audição Amplificada', items: [{ id: 'amplified_hearing', slot: 'cyberaudio' }] }
          ]
        },
        { type: 'fixed', id: 'subdermal_pocket', slot: 'external' }
      ],
      hlTotal: 16
    },
    Nomad: {
      weaponsArmor: [
        {
          type: 'choice',
          id: 'nom_w1',
          label: 'Pistola Primária e Munição',
          options: [
            {
              label: 'Pistola Pesada + 100 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola P', qty: 100 }
              ]
            },
            {
              label: 'Pistola Muito Pesada + 100 Munições Básicas',
              items: [
                { type: 'weapon', name: 'Pistola Muito Pesada', qty: 1 },
                { type: 'ammo', name: 'Munição Básica de Pistola MP', qty: 100 }
              ]
            }
          ]
        },
        {
          type: 'choice',
          id: 'nom_w2',
          label: 'Arma Secundária',
          options: [
            { label: 'Arma Branca Pesada', items: [{ type: 'weapon', name: 'Arma Branca Pesada', qty: 1 }] },
            { label: 'Pistola Pesada', items: [{ type: 'weapon', name: 'Pistola Pesada', qty: 1 }] }
          ]
        },
        { type: 'armor', name: 'Armorjack Leve (Corpo)', location: 'body' },
        { type: 'armor', name: 'Armorjack Leve (Cabeça)', location: 'head' }
      ],
      gear: [
        { name: 'Agent', qty: 1 },
        { name: 'Máscara Respiratória Antipoluição', qty: 1 },
        { name: 'Fita Adesiva (Silver Tape)', qty: 1 },
        { name: 'Lanterna', qty: 1 },
        { name: 'Arpéu de Gancho', qty: 1 },
        { name: 'Colchão Inflável e Saco de Dormir', qty: 1 },
        { name: 'Maleta de Medtech', qty: 1 },
        { name: 'Radiocomunicador', qty: 2 },
        { name: 'Corda (60m)', qty: 1 },
        { name: 'Techtool', qty: 1 },
        { name: 'Barraca e Kit de Acampamento', qty: 1 }
      ],
      fashion: [
        'Boêmio: Joia', 'Couro Nomad: Blusas x4', 'Couro Nomad: Calças/Saias x2',
        'Couro Nomad: Calçados x2', 'Couro Nomad: Jaqueta', 'Couro Nomad: Chapéu'
      ],
      cyberware: [
        { type: 'fixed', id: 'neural_link', slot: 'neural' },
        {
          type: 'choice',
          id: 'nom_c1',
          label: 'Interface Plugs ou Wolvers',
          options: [
            { label: 'Interface Plugs (Neural)', items: [{ id: 'interface_plugs', slot: 'neural' }] },
            { label: 'Wolvers (Braço)', items: [{ id: 'wolvers', slot: 'rightArm' }] }
          ]
        }
      ],
      hlTotal: 14
    }
  };

  // Membros de Equipe do Exec (pp. 155-157)
  const EXEC_TEAM_MEMBERS = {
    bodyguard: {
      id: 'bodyguard',
      name: 'Guarda-Costas Corporativo',
      coverJobs: 'Acompanhante, Personal Trainer',
      trueJob: 'Proteger o Exec em situações perigosas.',
      statRows: [
        { INT: 3, REF: 7, DEX: 7, TECH: 4, COOL: 7, WILL: 6, MOVE: 4, BODY: 8, EMP: 4 },
        { INT: 5, REF: 8, DEX: 6, TECH: 2, COOL: 7, WILL: 8, MOVE: 4, BODY: 8, EMP: 2 },
        { INT: 4, REF: 8, DEX: 5, TECH: 3, COOL: 7, WILL: 8, MOVE: 6, BODY: 6, EMP: 3 },
        { INT: 4, REF: 7, DEX: 8, TECH: 4, COOL: 7, WILL: 7, MOVE: 4, BODY: 7, EMP: 2 },
        { INT: 5, REF: 8, DEX: 5, TECH: 2, COOL: 8, WILL: 7, MOVE: 4, BODY: 6, EMP: 7 },
        { INT: 6, REF: 7, DEX: 7, TECH: 2, COOL: 7, WILL: 6, MOVE: 5, BODY: 7, EMP: 4 }
      ],
      skills2: ['Concentração', 'Conversação', 'Educação', 'Primeiros Socorros', 'Percepção Humana', 'Idioma (Gíria das Ruas)', 'Conhecimento Local (Seu Bairro)', 'Persuasão', 'Furtividade'],
      skills4: ['Atletismo', 'Esquiva', 'Interrogatório', 'Percepção', 'Resistir a Tortura/Drogas', 'Táticas'],
      skills6: ['Armas Curtas', 'Briga'],
      cyberware: ['Anticorpos Aprimorados', 'Armadura Subdérmica (SP 11)', 'Suíte de Ciberáudio', 'Agent Interno', 'Rastreador de Sinal'],
      gear: ['Agent', 'Armorjack Leve (SP 11)', 'Pistola Muito Pesada', 'Munição Básica de Pistola MP x50']
    },
    covert: {
      id: 'covert',
      name: 'Agente Clandestino Corporativo',
      coverJobs: 'Assistente Pessoal, Estilista',
      trueJob: 'Evitar que o Exec suje as próprias mãos.',
      statRows: [
        { INT: 4, REF: 8, DEX: 5, TECH: 4, COOL: 6, WILL: 8, MOVE: 5, BODY: 7, EMP: 3 },
        { INT: 3, REF: 8, DEX: 6, TECH: 2, COOL: 8, WILL: 6, MOVE: 6, BODY: 6, EMP: 5 },
        { INT: 6, REF: 7, DEX: 5, TECH: 5, COOL: 7, WILL: 6, MOVE: 3, BODY: 7, EMP: 4 },
        { INT: 5, REF: 6, DEX: 5, TECH: 3, COOL: 6, WILL: 8, MOVE: 7, BODY: 6, EMP: 4 },
        { INT: 5, REF: 8, DEX: 4, TECH: 4, COOL: 8, WILL: 7, MOVE: 4, BODY: 8, EMP: 4 },
        { INT: 6, REF: 8, DEX: 3, TECH: 7, COOL: 7, WILL: 8, MOVE: 3, BODY: 6, EMP: 3 }
      ],
      skills2: ['Atletismo', 'Briga', 'Concentração', 'Conversação', 'Educação', 'Primeiros Socorros', 'Idioma (Gíria das Ruas)', 'Conhecimento Local (Seu Bairro)', 'Percepção', 'Persuasão'],
      skills4: ['Suborno', 'Burocracia', 'Negócios', 'Esquiva', 'Percepção Humana', 'Abrir Fechaduras', 'Manha', 'Comércio', 'Estilo e Guarda-Roupa'],
      skills6: ['Armas Curtas', 'Furtividade'],
      cyberware: ['Olhos Cibernéticos (2x) c/ Visão Noturna/IR/UV', 'Mudança de Cor Ocular', 'Braço Cibernético c/ Mão-Gancho', 'Arma de Fogo Retrátil (PMP)', 'Revestimento RealSkinn™'],
      gear: ['Agent', 'Armorjack Leve (SP 11)', 'Pistola Muito Pesada', 'Munição Básica de Pistola MP x50']
    },
    driver: {
      id: 'driver',
      name: 'Motorista Corporativo',
      coverJobs: 'Manobrista, Motorista Particular',
      trueJob: 'Dirigir, pilotar e manter os veículos da equipe.',
      statRows: [
        { INT: 5, REF: 8, DEX: 6, TECH: 4, COOL: 6, WILL: 5, MOVE: 6, BODY: 5, EMP: 5 },
        { INT: 5, REF: 7, DEX: 7, TECH: 5, COOL: 5, WILL: 7, MOVE: 4, BODY: 7, EMP: 3 },
        { INT: 6, REF: 8, DEX: 8, TECH: 4, COOL: 7, WILL: 4, MOVE: 5, BODY: 6, EMP: 2 },
        { INT: 4, REF: 8, DEX: 7, TECH: 4, COOL: 5, WILL: 7, MOVE: 5, BODY: 6, EMP: 4 },
        { INT: 5, REF: 7, DEX: 8, TECH: 3, COOL: 5, WILL: 7, MOVE: 6, BODY: 4, EMP: 6 },
        { INT: 4, REF: 6, DEX: 8, TECH: 6, COOL: 6, WILL: 8, MOVE: 5, BODY: 3, EMP: 5 }
      ],
      skills2: ['Atletismo', 'Concentração', 'Conversação', 'Educação', 'Primeiros Socorros', 'Percepção Humana', 'Idioma (Gíria das Ruas)', 'Conhecimento Local (Seu Bairro)', 'Percepção', 'Persuasão'],
      skills4: ['Briga', 'Resistência', 'Esquiva', 'Tecnologia de Veículos Terrestres', 'Pilotar Veículo Aéreo', 'Pilotar Veículo Aquático', 'Tecnologia de Veículos Aquáticos', 'Furtividade', 'Rastreamento'],
      skills6: ['Dirigir Veículo Terrestre', 'Armas Curtas'],
      cyberware: ['Implante de Radar/Sonar', 'Suíte de Ciberáudio', 'Agent Interno', 'Rastreador de Sinal', 'Detector de Radar'],
      gear: ['Armorjack Leve (SP 11)', 'Pistola Muito Pesada', 'Carro Compacto c/ Melhoria de Assentos', 'Munição Básica de Pistola MP x50']
    },
    netrunner: {
      id: 'netrunner',
      name: 'Netrunner Corporativo',
      coverJobs: 'Engenheiro de TI, Especialista em Pesquisa',
      trueJob: 'Netrunning e coleta de informações.',
      statRows: [
        { INT: 6, REF: 7, DEX: 8, TECH: 7, COOL: 5, WILL: 4, MOVE: 5, BODY: 5, EMP: 3 },
        { INT: 7, REF: 8, DEX: 4, TECH: 6, COOL: 8, WILL: 3, MOVE: 4, BODY: 6, EMP: 4 },
        { INT: 5, REF: 6, DEX: 8, TECH: 8, COOL: 6, WILL: 6, MOVE: 4, BODY: 4, EMP: 3 },
        { INT: 4, REF: 7, DEX: 8, TECH: 5, COOL: 6, WILL: 4, MOVE: 4, BODY: 6, EMP: 5 },
        { INT: 5, REF: 5, DEX: 8, TECH: 8, COOL: 5, WILL: 5, MOVE: 3, BODY: 6, EMP: 4 },
        { INT: 6, REF: 6, DEX: 8, TECH: 7, COOL: 6, WILL: 6, MOVE: 4, BODY: 7, EMP: 4 }
      ],
      skills2: ['Interface (Rank 2)', 'Atletismo', 'Briga', 'Concentração', 'Conversação', 'Esquiva', 'Primeiros Socorros', 'Percepção Humana', 'Idioma (Gíria das Ruas)', 'Conhecimento Local (Seu Bairro)', 'Percepção', 'Persuasão'],
      skills4: ['Tecnologia Básica', 'Criptografia', 'Cibertecnologia', 'Educação', 'Eletrônica/Tecnologia de Segurança (x2)', 'Falsificação', 'Pesquisa em Arquivos', 'Armas Curtas', 'Furtividade'],
      skills6: [],
      cyberware: ['Neural Link', 'Soquete de Chipware', 'Editor de Dor', 'Interface Plugs', 'Olhos Cibernéticos c/ Virtualidade'],
      gear: ['Agent', 'Armorjack Leve (SP 11)', 'Cyberdeck (7 slots: Sword x2, Killer, Worm x2, Armor)', 'Pistola Muito Pesada', 'Munição Básica de Pistola MP x50']
    },
    technician: {
      id: 'technician',
      name: 'Técnico Corporativo',
      coverJobs: 'Engenheiro de TI, Estagiário',
      trueJob: 'Repara equipamentos e armas da equipe.',
      statRows: [
        { INT: 8, REF: 8, DEX: 5, TECH: 7, COOL: 3, WILL: 4, MOVE: 4, BODY: 5, EMP: 6 },
        { INT: 8, REF: 7, DEX: 6, TECH: 8, COOL: 3, WILL: 5, MOVE: 5, BODY: 4, EMP: 4 },
        { INT: 8, REF: 6, DEX: 5, TECH: 8, COOL: 4, WILL: 3, MOVE: 3, BODY: 7, EMP: 6 },
        { INT: 8, REF: 8, DEX: 5, TECH: 7, COOL: 4, WILL: 4, MOVE: 4, BODY: 5, EMP: 5 },
        { INT: 7, REF: 7, DEX: 3, TECH: 7, COOL: 5, WILL: 3, MOVE: 6, BODY: 6, EMP: 3 },
        { INT: 6, REF: 7, DEX: 8, TECH: 5, COOL: 8, WILL: 6, MOVE: 3, BODY: 3, EMP: 5 }
      ],
      skills2: ['Atletismo', 'Briga', 'Concentração', 'Conversação', 'Esquiva', 'Primeiros Socorros', 'Percepção Humana', 'Idioma (Gíria das Ruas)', 'Conhecimento Local (Seu Bairro)', 'Percepção', 'Persuasão', 'Furtividade'],
      skills4: ['Educação', 'Armas Curtas', 'Tecnologia de Armas'],
      skills6: ['Tecnologia Básica', 'Cibertecnologia', 'Eletrônica/Tecnologia de Segurança (x2)'],
      cyberware: ['Mão-Ferramenta', 'Suíte de Ciberáudio', 'Agent Interno', 'Detector de Escutas', 'Gravador de Áudio'],
      gear: ['Armorjack Leve (SP 11)', 'Pistola Muito Pesada', 'Munição Básica de Pistola MP x50']
    }
  };

  // Veículos da Frota da Família Nomad (Ranks 1-4 disponíveis no início, pp. 162, 190-191)
  const NOMAD_VEHICLES = [
    { id: 'compact_groundcar', name: 'Carro Compacto', type: 'Terra', sdp: 50, seats: 4, move: 20, speed: '161 km/h', rankReq: 1 },
    { id: 'roadbike', name: 'Moto de Estrada', type: 'Terra', sdp: 35, seats: 2, move: 20, speed: '161 km/h', rankReq: 1 },
    { id: 'gyrocopter', name: 'Girocóptero', type: 'Ar', sdp: 35, seats: 2, move: 20, speed: '161 km/h', rankReq: 1 },
    { id: 'jetski', name: 'Jet Ski', type: 'Mar', sdp: 35, seats: 2, move: 20, speed: '97 km/h', rankReq: 1 }
  ];

  // Melhorias disponíveis no Rank 1 (Moto Rank 4) pp. 163-165
  const NOMAD_UPGRADES = [
    { id: 'bulletproof_glass', name: 'Vidro à Prova de Balas', scope: 'Todos os veículos', effect: 'Vidros viram cobertura de Vidro Blindado Fino (15 PV); 2x vira Grosso (30 PV).' },
    { id: 'comms_center', name: 'Central de Comunicações', scope: 'Todos os veículos', effect: 'Console com Agent, 6 Radiocomunicadores, 6 Codificadores, Scanner de Rádio, Rastreador de Sinal + 6 transmissores e Gravador de Áudio.' },
    { id: 'nos', name: 'Óxido Nitroso (NOS)', scope: 'Todos os veículos', effect: 'Usa Ação para ganhar 1 Ação de Movimento extra ao dirigir (1x/dia por tanque; acumulável).' },
    { id: 'onboard_flamethrower', name: 'Lança-Chamas Embutido', scope: 'Todos os veículos', effect: 'Lança-chamas montado no exterior; o motorista dispara como Ação.' },
    { id: 'onboard_mg', name: 'Metralhadora Embutida', scope: 'Todos os veículos', effect: 'Rifle de Assalto (30 balas, apenas Fogo Automático) montado na frente; o motorista dispara como Ação.' },
    { id: 'seating_upgrade', name: 'Melhoria de Assentos', scope: 'Exceto Motos/Jet Skis/Girocópteros', effect: 'Adiciona +2 assentos (ou sidecar) e assentos ejetáveis com paraquedas.' },
    { id: 'smuggling_upgrade', name: 'Compartimento de Contrabando', scope: 'Exceto Motos/Jet Skis/Girocópteros', effect: '2 Coldres Ocultos + 1 compartimento oculto grande (DV17 Ocultar/Revelar Objeto).' },
    { id: 'heavy_chassis', name: 'Chassi Pesado', scope: 'Exceto Motos/Jet Skis/Girocópteros', effect: '+20 SDP e reboca até 10 toneladas. Pré-requisito para melhorias pesadas.' },
    { id: 'onboard_melee', name: 'Arma Branca Embutida', scope: 'Terra e Mar', effect: 'Arma Branca Muito Pesada montada no exterior.' },
    { id: 'combat_plow', name: 'Aríete de Combate', scope: 'Terra e Mar (exceto Motos/Jet Skis)', effect: 'Abalroar pela frente não causa dano ao veículo nem chicote cervical; +2d6 dano com NOS.' },
    { id: 'spike_strip', name: 'Faixa de Pregos Ejetável', scope: 'Carros', effect: 'Solta faixa de pregos como Ação (DV17 Dirigir ou 4d6 dano em ponto fraco).' },
    { id: 'housing_capacity', name: 'Capacidade de Moradia', scope: 'Carros (req. Chassi Pesado no Compacto)', effect: 'Adiciona cama, banheiro, chuveiro e cozinha (vira motorhome).' }
  ];

  window.CPR.DATA.ROLES = ROLES;
  window.CPR.DATA.ROLE_PACKAGES = ROLE_PACKAGES;
  window.CPR.DATA.EXEC_TEAM_MEMBERS = EXEC_TEAM_MEMBERS;
  window.CPR.DATA.NOMAD_VEHICLES = NOMAD_VEHICLES;
  window.CPR.DATA.NOMAD_UPGRADES = NOMAD_UPGRADES;
})();
