/**
 * Configuração Centralizada do Site
 * ---------------------------------
 * Edite apenas este arquivo para personalizar textos, fotos, especialidades
 * e informações de contato em poucos minutos.
 */

export const SITE_CONFIG = {
  /** Crédito discreto exibido no rodapé */
  demoCredit: 'Site demonstrativo — Criado por NovaWeb',
  formSenderName: 'NovaWeb',
  formSubject: 'Nova Solicitação de Sessão - Maria Isabel Faria',

  /** Identidade da Profissional */
  clinician: {
    name: 'Maria Isabel Faria',
    shortName: 'Maria Isabel Faria',
    title: 'Psicóloga',
    credentialsLine: 'Maria Isabel Faria - Psicóloga',
    licenseNumber: 'Sobrecarga emocional e autocuidado',
    cityState: 'Brasil e exterior',
    officeAddress: 'Terapia presencial e online para Brasil e exterior',
    phone: '(11) 99999-0000',
    displayEmail: 'contato@mariaisabelfaria.com.br',
    hours: 'Seg – Sex · Horários flexíveis',
    sessionLength: 'Sessões de 50 minutos',
    instagram: '@mariaisabelfaria.psi',
    instagramUrl: 'https://instagram.com',
    education: 'Psicologia Clínica · Acompanhamento focado em saúde emocional feminina',
    specialtiesSummary:
      'Sobrecarga emocional, autocuidado, esgotamento emocional, ansiedade, culpa materna e profissional, limites saudáveis e autoestima',
    bio:
      'Maria Isabel Faria é psicóloga dedicada a acolher mulheres emocionalmente exaustas que acumulam papéis, responsabilidades e expectativas em silêncio. Em um espaço seguro, ético e sem julgamentos, oferece terapia presencial e online para mulheres no Brasil e no exterior.',
    clinicalApproach:
      'Escuta acolhedora e estruturada com foco em sobrecarga emocional, regulação do estresse, construção de limites saudáveis e retomada do autocuidado na vida real.',
  },

  /** Fotos da profissional e da página */
  images: {
    heroPortrait: '/assets/aistudio/image_7003384d.png',
    aboutPortrait: '/assets/aistudio/image_7003384d.png',
    officePreview: '/src/assets/images/people_therapy_conversation_1796041030213.jpg',
    stories: [
      {
        image: '/src/assets/images/people_calm_reflection_1796041029174.jpg',
        alt: 'Mulher em momento de pausa e reflexão tranquila próxima à janela iluminada',
        title: 'Alívio da sobrecarga e exaustão emocional',
        description:
          'Para mulheres que dão conta de tudo o tempo todo, mas se sentem mentalmente esgotadas, tensas e sem espaço para si mesmas.',
      },
      {
        image: '/src/assets/images/people_man_serene_portrait_1796041029997.jpg',
        alt: 'Retrato sereno em iluminação suave representando equilíbrio emocional',
        title: 'Limites mais claros e relações leves',
        description:
          'Para quem deseja sair do ciclo de agradar a todos, diminuir a culpa ao dizer não e construir vínculos mais respeitosos.',
      },
      {
        image: '/src/assets/images/people_therapy_conversation_1796041030213.jpg',
        alt: 'Conversa acolhedora de psicoterapia em consultório reservado',
        title: 'Autocuidado possível na rotina real',
        description:
          'Acompanhamento terapêutico gentil e estruturado para você recuperar energia, clareza e presença na sua própria história.',
      },
    ],
  },

  /** Links de navegação */
  nav: [
    { href: '#signals', label: 'Sinais' },
    { href: '#approach', label: 'Abordagem' },
    { href: '#about', label: 'Sobre' },
    { href: '#rates', label: 'Atendimento' },
    { href: '#consultation', label: 'Agendar' },
  ],

  /** Seção Principal (Hero) */
  hero: {
    eyebrow: 'Sobrecarga emocional e autocuidado',
    headlineStart: 'Ajudo mulheres',
    headlineHighlight: 'emocionalmente exaustas',
    headlineEnd: 'a respirar de novo.',
    subtitle:
      'Terapia presencial e online para Brasil e exterior. Um espaço seguro e acolhedor para aliviar a sobrecarga emocional, estabelecer limites e resgatar o seu autocuidado.',
    benefits: [
      'Acolhimento real para quem se sente esgotada tentando dar conta de tudo',
      'Ferramentas práticas para diminuir a culpa, a ansiedade e a autocrítica',
      'Terapia presencial e online com sigilo e respeito à sua rotina no Brasil ou exterior',
    ],
    primaryCta: 'Agende sua sessão',
    secondaryCta: 'Entenda como funciona',
    curveTitleStart: 'Agende sua',
    curveTitleHighlight: 'sessão.',
    curveSubtitle:
      'Você não precisa esperar chegar no limite para cuidar de si. Dê o primeiro passo com uma conversa acolhedora.',
    features: [
      { key: 'clock', label: '50 minutos', sub: 'Por sessão individual' },
      { key: 'video', label: 'Presencial e Online', sub: 'Brasil e exterior' },
      { key: 'shield', label: 'Sigilo Profissional', sub: 'Espaço seguro' },
      { key: 'lock', label: 'Autocuidado Real', sub: 'No seu ritmo' },
    ] as const,
  },

  /** Seção de Sinais e Cérebro 3D */
  brainSection: {
    eyebrow: 'Sobrecarga Emocional e Neurociência',
    headline: 'Viver em alerta constante não precisa ser a sua rotina.',
    highlightPhrase: 'alerta constante',
    subtitle:
      'Quando a mente permanece sobrecarregada por muito tempo, o cansaço deixa de ser apenas físico e passa a afetar seu sono, seu humor e a forma como você se relaciona.',
    signals: [
      'Acordar cansada mesmo depois de dormir',
      'Sentir que carrega o peso de tudo sozinha',
      'Irritação frequente ou vontade de chorar sem motivo claro',
      'Dificuldade para dizer não sem sentir culpa',
      'Pensamentos acelerados que não desligam à noite',
      'Colocar as necessidades de todos sempre à frente das suas',
      'Sensação de cobrança excessiva e nunca fazer o bastante',
      'Falta de energia para o próprio autocuidado',
    ],
    mechanisms: [
      {
        title: 'Amígdala em Alerta',
        text: 'Mantém o corpo em tensão contínua quando você sente que não pode parar ou falhar.',
      },
      {
        title: 'Córtex Pré-Frontal',
        text: 'O excesso de demandas reduz o foco, a clareza para decidir e o equilíbrio emocional.',
      },
      {
        title: 'Neuroplasticidade',
        text: 'A psicoterapia ajuda o cérebro a criar novos padrões de calma, limites e descanso.',
      },
    ],
    footerNote:
      'Esses sinais não mostram fraqueza — mostram uma mente exausta pedindo pausa, escuta e cuidado genuíno.',
    footerHighlight:
      'Você não precisa dar conta de tudo sozinha. Existe espaço para cuidar de você.',
    bandQuote:
      'Com acompanhamento terapêutico acolhedor, você transforma exaustão em clareza, limites saudáveis e autocuidado possível.',
    bandCta: 'Agende sua sessão',
  },

  /** 5 Cartões Giratórios de Especialidades */
  specialties: {
    eyebrow: 'Foco de Atendimento',
    headline: 'Acompanhamento pensado para a realidade de mulheres exaustas',
    flipHint: 'Passe o mouse · 180°',
    cta: 'Agende sua sessão',
    items: [
      {
        id: 'sobrecarga',
        title: 'Sobrecarga Emocional',
        icon: 'brain',
        tagline: 'Menos Peso Mental',
        summary:
          'Acolhimento para quem acumula responsabilidades emocionais, familiares e profissionais até o ponto da exaustão.',
        highlights: ['Alívio mental', 'Escuta segura'],
      },
      {
        id: 'autocuidado',
        title: 'Autocuidado Real',
        icon: 'heart',
        tagline: 'Presença e Pausa',
        summary:
          'Construa práticas simples e sustentáveis de cuidado emocional que cabem na sua rotina sem virar mais uma cobrança.',
        highlights: ['Rotina leve', 'Sem culpa'],
      },
      {
        id: 'exaustao',
        title: 'Exaustão e Ansiedade',
        icon: 'circuit',
        tagline: 'Regulação Emocional',
        summary:
          'Estratégias para desacelerar pensamentos repetitivos, aliviar a tensão no corpo e recuperar o descanso.',
        highlights: ['Mais calma', 'Foco no presente'],
      },
      {
        id: 'limites',
        title: 'Limites e Culpa',
        icon: 'book',
        tagline: 'Relações Saudáveis',
        summary:
          'Aprenda a reconhecer seus próprios limites, dizer não com firmeza e se posicionar sem se sentir egoísta.',
        highlights: ['Limites claros', 'Autoestima'],
      },
      {
        id: 'online',
        title: 'Brasil e Exterior',
        icon: 'laptop',
        tagline: 'Online e Presencial',
        summary:
          'Sessões por videochamada segura para brasileiras em qualquer fuso horário ou atendimento presencial com total privacidade.',
        highlights: ['Horários flexíveis', 'Total sigilo'],
      },
    ] as const,
  },

  /** Seção de Abordagem Terapêutica */
  approach: {
    eyebrow: 'Abordagem Terapêutica',
    headline: 'Um espaço seguro para voltar para si mesma.',
    subtitle:
      'Mais do que aliviar o cansaço imediato, a terapia é um lugar para ser ouvida de verdade, organizar o que sente e reconstruir sua relação consigo mesma — presencialmente ou online para Brasil e exterior.',
    differentials: [
      {
        title: 'Escuta acolhedora e sem julgamentos.',
        detail:
          'Um espaço reservado onde você pode tirar a armadura de mulher forte e falar abertamente sobre o que pesa.',
      },
      {
        title: 'Respeito ao seu momento e ao seu ritmo.',
        detail:
          'Sem receitas prontas — cada encontro é construído de acordo com a sua história, rotina e prioridades.',
      },
      {
        title: 'Foco em sobrecarga emocional e autocuidado.',
        detail:
          'Olhar atento para o esgotamento emocional, excesso de responsabilidade e dificuldade de priorizar a si mesma.',
      },
      {
        title: 'Sigilo, ética e privacidade.',
        detail:
          'Cuidado rigoroso com a confidencialidade tanto nas sessões presenciais quanto no atendimento online.',
      },
      {
        title: 'Autonomia para a vida fora do consultório.',
        detail:
          'Ferramentas práticas para sustentar limites saudáveis, reduzir a culpa e viver com mais leveza.',
      },
    ],
    cardHeaderLeft: 'Formatos de Sessão',
    cardHeaderRight: 'Presencial · Online · 50 min',
    cardHeadline: 'Onde você estiver, no Brasil ou no exterior, com o mesmo acolhimento.',
    modalities: [
      {
        id: 'online',
        icon: 'video',
        title: 'Terapia Online',
        badge: 'Brasil e exterior',
        description:
          'Sessões por vídeo com privacidade e praticidade, adaptadas ao seu fuso horário e rotina.',
      },
      {
        id: 'presencial',
        icon: 'pin',
        title: 'Atendimento Presencial',
        badge: 'Ambiente reservado',
        description:
          'Um espaço calmo e confortável para desconectar das demandas externas e olhar para si.',
      },
      {
        id: 'individual',
        icon: 'hands',
        title: 'Terapia Individual',
        badge: 'Sessões de 50 min',
        description:
          'Encontros semanais ou quinzenais focados em equilíbrio emocional, limites e autocuidado.',
      },
      {
        id: 'primeira-conversa',
        icon: 'sparkles',
        title: 'Primeiro Encontro',
        badge: 'Acolhimento inicial',
        description:
          'Uma primeira sessão para entender o que tem pesado mais e definir seus próximos passos com calma.',
      },
    ] as const,
    methodsEyebrow: 'Pilares do Cuidado',
    methodsHeadline: 'Cuidado emocional estruturado para quem está cansada de se deixar por último.',
    methodsSubtitle:
      'Acolhimento humano aliado a direção clara para aliviar a sobrecarga e fortalecer o autocuidado no dia a dia.',
    methods: [
      {
        number: '01',
        icon: 'circuit',
        tag: 'Alívio',
        title: 'Redução da Sobrecarga Mental',
        description:
          'Identifique o que está drenando sua energia e organize demandas emocionais com mais clareza e leveza.',
      },
      {
        number: '02',
        icon: 'layers',
        tag: 'Pausa',
        title: 'Autocuidado Sem Culpa',
        description:
          'Saia da obrigação de cuidar de tudo e aprenda a reservar espaço real para o seu descanso e bem-estar.',
      },
      {
        number: '03',
        icon: 'waves',
        tag: 'Equilíbrio',
        title: 'Regulação da Ansiedade e Estresse',
        description:
          'Recursos práticos para desacelerar o corpo, diminuir a tensão constante e lidar melhor com dias difíceis.',
      },
      {
        number: '04',
        icon: 'compass',
        tag: 'Clareza',
        title: 'Culpa e Autocobrança',
        description:
          'Desconstrua o perfeccionismo exaustivo e acolha seus limites humanos com mais gentileza.',
      },
      {
        number: '05',
        icon: 'users',
        tag: 'Vínculos',
        title: 'Limites nos Relacionamentos',
        description:
          'Aprenda a comunicar necessidades e dizer não com serenidade na família, no trabalho e nas relações.',
      },
      {
        number: '06',
        icon: 'shield',
        tag: 'Identidade',
        title: 'Reconhecimento e Autoestima',
        description:
          'Resgate quem você é além das funções que exerce e fortaleça a confiança nas suas próprias escolhas.',
      },
    ] as const,
  },

  /** Seção Para Quem É / O Que Esperar */
  people: {
    eyebrow: 'Para Quem É',
    headline: 'Acolhimento para mulheres que se sentem emocionalmente exaustas.',
    subtitle:
      'A terapia caminha no seu tempo — acolhedora, ética e conectada com o que realmente importa na sua vida.',
    pillarsEyebrow: 'O Que Esperar',
    pillarsHeadline: 'Um cuidado próximo, ético e sem pressa',
    pillars: [
      {
        icon: 'shield',
        title: 'Sigilo e Segurança',
        text: 'Cada sessão acontece em ambiente ético e confidencial, tanto no consultório quanto na modalidade online.',
      },
      {
        icon: 'sparkles',
        title: 'Olhar Direcionado para Mulheres',
        text: 'Compreensão sensível da carga mental, dos múltiplos papéis e do cansaço emocional que tantas mulheres silenciam.',
      },
      {
        icon: 'video',
        title: 'Brasil e Exterior',
        text: 'Atendimento presencial e sessões online com flexibilidade de horários para brasileiras onde quer que estejam.',
      },
    ] as const,
  },

  /** Seção de Formatos de Atendimento */
  rates: {
    eyebrow: 'Atendimento · Presencial e Online',
    headline: 'Terapia presencial e online para Brasil e exterior',
    summary: 'Sessões individuais com foco em sobrecarga emocional e autocuidado',
    cta: 'Agende sua sessão',
    disclaimer:
      'Consulte disponibilidade de horários e valores diretamente ao agendar sua sessão. Atendimento online disponível para brasileiras em qualquer fuso horário.',
    locations: [
      {
        icon: 'building',
        title: 'Atendimento Presencial',
        description:
          'Um consultório reservado e acolhedor, pensado para oferecer silêncio, conforto e pausa real da rotina.',
        detail: 'Sessões individuais de 50 minutos · Horários combinados',
      },
      {
        icon: 'globe',
        title: 'Terapia Online — Brasil e Exterior',
        description:
          'Sessões por videochamada segura no conforto da sua casa, ideais para quem tem rotina intensa ou mora fora do Brasil.',
        detail: 'Plataforma reservada · Flexibilidade de fuso horário',
      },
    ] as const,
    items: [
      {
        label: 'Duração da Sessão',
        price: '50 min',
        note: 'Tempo dedicado integralmente a você, com escuta atenta e sem pressa.',
      },
      {
        label: 'Modalidades',
        price: '2 opções',
        note: 'Atendimento presencial ou terapia online para Brasil e exterior.',
      },
      {
        label: 'Frequência',
        price: 'Sob medida',
        note: 'Acompanhamento semanal ou ajustado de acordo com o seu momento atual.',
      },
    ],
  },

  /** Formulário de Agendamento (modo demonstração desativado) */
  booking: {
    eyebrow: 'Agendamento',
    headline: 'Dê o primeiro passo no seu ritmo.',
    subtitle:
      'Preencha seus dados básicos para conhecer o formato de solicitação de sessão presencial ou online para Brasil e exterior.',
    formTitle: 'Agende sua sessão',
    submitLabel: 'Agende sua sessão',
    submittingLabel: 'Enviando solicitação...',
    confirmationTitle: 'Solicitação Recebida',
    confirmationMessage:
      'Obrigada! Sua solicitação de agendamento foi recebida. Retornaremos pelo contato informado em breve.',
    privacyNote:
      'Por favor, não inclua detalhes clínicos ou médicos sensíveis neste formulário.',
    sessionFormats: ['Online (Brasil e exterior)', 'Presencial'] as const,
    preferredDayTimes: [
      'Manhã',
      'Tarde',
      'Noite',
      'Horário flexível',
    ],
    cooldownHours: 2,
  },

  /** Modal de Política de Privacidade */
  privacyPolicy: {
    title: 'Política de Privacidade',
    updated: 'Versão demonstrativa',
    paragraphs: [
      'Este site foi estruturado para solicitar apenas dados básicos de contato necessários para agendamento: nome completo, e-mail, telefone, formato da sessão e preferência de horário.',
      'Nenhuma informação inserida é vendida, compartilhada com terceiros ou usada para fins comerciais.',
      'Para proteger sua privacidade, não envie detalhes clínicos, diagnósticos ou informações sensíveis de saúde por formulários públicos.',
      'Os dados enviados ficam protegidos no banco de dados com acesso restrito ao administrador verificado e são usados exclusivamente para retorno e agendamento.',
    ],
  },

  /** Metadados HTML */
  meta: {
    title: 'Maria Isabel Faria - Psicóloga | Sobrecarga emocional e autocuidado',
    description:
      'Maria Isabel Faria - Psicóloga. Ajudo mulheres emocionalmente exaustas com foco em sobrecarga emocional e autocuidado. Terapia presencial e online para Brasil e exterior. Agende sua sessão.',
  },
} as const;
