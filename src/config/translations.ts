import { SITE_CONFIG } from './siteConfig';
import { Language } from '../context/LanguageContext';
import {
  ALLOWED_DAY_TIMES,
  ALLOWED_SESSION_FORMATS,
  AppointmentStatus,
  ClinicProfile,
  PreferredDayTime,
  SessionFormat,
} from '../types/profile';
import { DEFAULT_CLINIC_PROFILE } from '../data/defaultProfile';

export interface SiteTranslation {
  demoCredit: string;
  meta: {
    title: string;
    description: string;
  };
  introSkip: string;
  navAria: string;
  mobileNavAria: string;
  openMenu: string;
  closeMenu: string;
  langToggleAria: string;
  adminBtn: string;
  adminBtnActive: string;
  editPhoto: string;
  homeLabel: string;
  nav: ReadonlyArray<{ href: string; label: string }>;
  clinicianDefaults: Pick<
    ClinicProfile,
    | 'siteTitle'
    | 'name'
    | 'title'
    | 'licenseNumber'
    | 'cityState'
    | 'officeAddress'
    | 'hours'
    | 'sessionLength'
    | 'education'
    | 'specialtiesSummary'
    | 'bio'
    | 'clinicalApproach'
    | 'heroEyebrow'
    | 'heroHeadlineStart'
    | 'heroHeadlineHighlight'
    | 'heroHeadlineEnd'
    | 'heroSubtitle'
    | 'heroPrimaryCta'
  >;
  hero: {
    benefits: ReadonlyArray<string>;
    secondaryCta: string;
    curveTitleStart: string;
    curveTitleHighlight: string;
    curveSubtitle: string;
    features: ReadonlyArray<{
      key: 'clock' | 'video' | 'shield' | 'lock';
      label: string;
      sub: string;
    }>;
    portraitAlt: (name: string, title: string) => string;
    clientPhotoLabel: string;
    clientPhotoSub: string;
  };
  brainSection: {
    eyebrow: string;
    headline: string;
    highlightPhrase: string;
    subtitle: string;
    signals: ReadonlyArray<string>;
    mechanisms: ReadonlyArray<{ title: string; text: string }>;
    footerNote: string;
    footerHighlight: string;
    bandQuote: string;
    bandCta: string;
  };
  brainCanvas: {
    webglTitle: string;
    webglBody: string;
    ariaLabel: string;
    uploadAria: string;
    uploadLabel: string;
    replaceLabel: string;
    dragHint: string;
    invalidFile: string;
    loadFailed: string;
    readFailed: string;
  };
  specialties: {
    eyebrow: string;
    headline: string;
    flipHint: string;
    flipAria: (title: string) => string;
    cta: string;
    items: ReadonlyArray<{
      id: string;
      title: string;
      icon: 'brain' | 'circuit' | 'heart' | 'book' | 'laptop';
      tagline: string;
      summary: string;
      highlights: ReadonlyArray<string>;
    }>;
  };
  approach: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    differentials: ReadonlyArray<{ title: string; detail: string }>;
    cardHeaderLeft: string;
    cardHeaderRight: string;
    cardHeadline: string;
    modalities: ReadonlyArray<{
      id: string;
      icon: string;
      title: string;
      badge: string;
      description: string;
    }>;
    methodsEyebrow: string;
    methodsHeadline: string;
    methodsSubtitle: string;
    methodsFooterLeft: string;
    methodsFooterRight: string;
    methods: ReadonlyArray<{
      number: string;
      icon: string;
      tag: string;
      title: string;
      description: string;
    }>;
  };
  people: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    stories: ReadonlyArray<{
      image: string;
      alt: string;
      title: string;
      description: string;
    }>;
    pillarsEyebrow: string;
    pillarsHeadline: string;
    pillars: ReadonlyArray<{
      icon: string;
      title: string;
      text: string;
    }>;
  };
  about: {
    eyebrow: string;
    educationLabel: string;
    focusLabel: string;
    approachLabel: string;
    portraitAlt: (name: string) => string;
  };
  rates: {
    eyebrow: string;
    headline: string;
    officeAlt: string;
    officeBadge: (name: string) => string;
    howItWorksLabel: string;
    summary: string;
    cta: string;
    disclaimer: string;
    locations: ReadonlyArray<{
      icon: string;
      title: string;
      description: string;
      detail: string;
    }>;
    items: ReadonlyArray<{
      label: string;
      price: string;
      note: string;
    }>;
  };
  booking: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    directContact: string;
    serviceDetails: string;
    formTitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    confirmEmailLabel: string;
    confirmEmailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    timeLabel: string;
    timePlaceholder: string;
    formatLabel: string;
    formatAria: string;
    submitLabel: string;
    submittingLabel: string;
    confirmationTitle: string;
    confirmationMessage: string;
    backToForm: string;
    privacyNote: string;
    sessionFormatLabels: Record<SessionFormat, string>;
    dayTimeLabels: Record<PreferredDayTime, string>;
    errors: {
      fullName: string;
      email: string;
      confirmEmail: string;
      disposable: string;
      phone: string;
      time: string;
      cooldown: (minutes: number) => string;
      generic: string;
    };
  };
  footer: {
    description: string;
    navTitle: string;
    contactTitle: string;
    rights: string;
    privacyBtn: string;
  };
  privacyPolicy: {
    title: string;
    updated: string;
    closeAria: string;
    closeBtn: string;
    paragraphs: ReadonlyArray<string>;
  };
  admin: {
    dialogAria: string;
    title: string;
    connectedAs: (email: string) => string;
    restrictedHint: string;
    closeOverlayAria: string;
    closeAria: string;
    checkingSession: string;
    signInTitle: string;
    signInBody: string;
    signInBtn: string;
    unauthorizedTitle: string;
    unauthorizedPrefix: string;
    unauthorizedMiddle: string;
    signOutBtn: string;
    signOutShort: string;
    tabs: {
      profile: string;
      appointments: string;
      security: string;
    };
    siteTitleLabel: string;
    siteTitlePlaceholder: string;
    siteTitleHint: string;
    labels: {
      name: string;
      title: string;
      licenseNumber: string;
      cityState: string;
      phone: string;
      displayEmail: string;
      hours: string;
      instagram: string;
      officeAddress: string;
      photoTitle: string;
      resetPhoto: string;
      uploadPhoto: string;
      uploadingPhoto: string;
      uploadHint: string;
      storageRuleHintLead: string;
      storageRuleHintTail: string;
      photoUrlFallback: string;
      heroEyebrow: string;
      heroSubtitle: string;
      bio: string;
      education: string;
      specialtiesSummary: string;
      clinicalApproach: string;
    };
    saveBtn: string;
    savingBtn: string;
    saveSuccess: string;
    saveError: string;
    photoSavedLive: string;
    photoSaveError: string;
    invalidPortraitUrl: string;
    appointmentsNote: string;
    refreshBtn: string;
    loadingAppts: string;
    noAppts: string;
    apptsLoadError: string;
    statusUpdateError: string;
    deleteError: string;
    statusAria: string;
    deleteAria: string;
    deleteBtn: string;
    statusLabels: Record<AppointmentStatus, string>;
    securityTitle: string;
    securityBody: string;
    serverActiveLabel: string;
    emailKeyLabel: string;
    captchaKeyLabel: string;
    active: string;
    checking: string;
    configured: string;
    pending: string;
    optional: string;
    brainTitle: string;
    brainBody: string;
    uploadGlb: string;
    replaceGlb: string;
  };
}

export const SITE_TRANSLATIONS: Record<Language, SiteTranslation> = {
  pt: {
    demoCredit: SITE_CONFIG.demoCredit,
    meta: {
      title: 'Psicóloga Clínica | Sobrecarga emocional e autocuidado',
      description:
        'Atendimento psicológico acolhedor com foco em sobrecarga emocional e autocuidado. Terapia presencial e online para Brasil e exterior. Agende sua sessão.',
    },
    introSkip: 'Pular intro',
    navAria: 'Navegação principal',
    mobileNavAria: 'Navegação móvel',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    langToggleAria: 'Selecionar idioma',
    adminBtn: 'Painel Admin',
    adminBtnActive: 'Painel Admin · Ativo',
    editPhoto: 'Trocar Foto',
    homeLabel: 'Início',
    nav: SITE_CONFIG.nav,
    clinicianDefaults: {
      siteTitle: 'Psicóloga Clínica | Sobrecarga emocional e autocuidado',
      name: 'Nome do Cliente',
      title: 'Psicóloga Clínica',
      licenseNumber: 'Sobrecarga emocional e autocuidado',
      cityState: 'Presencial e online',
      officeAddress: 'Terapia presencial e online para Brasil e exterior',
      hours: 'Seg – Sex · Horários flexíveis',
      sessionLength: 'Sessões de 50 minutos',
      education: 'Psicologia Clínica · Acompanhamento focado em saúde emocional feminina',
      specialtiesSummary:
        'Sobrecarga emocional, autocuidado, esgotamento emocional, ansiedade, culpa materna e profissional, limites saudáveis e autoestima',
      bio: 'Psicóloga dedicada a acolher mulheres emocionalmente exaustas que acumulam papéis, responsabilidades e expectativas em silêncio. Em um espaço seguro, ético e sem julgamentos, oferece terapia presencial e online para mulheres no Brasil e no exterior.',
      clinicalApproach:
        'Escuta acolhedora e estruturada com foco em sobrecarga emocional, regulação do estresse, construção de limites saudáveis e retomada do autocuidado na vida real.',
      heroEyebrow: 'Sobrecarga emocional e autocuidado',
      heroHeadlineStart: 'Ajudo mulheres',
      heroHeadlineHighlight: 'emocionalmente exaustas',
      heroHeadlineEnd: 'a respirar de novo.',
      heroSubtitle:
        'Terapia presencial e online para Brasil e exterior. Um espaço seguro e acolhedor para aliviar a sobrecarga emocional, estabelecer limites e resgatar o seu autocuidado.',
      heroPrimaryCta: 'Agende sua sessão',
    },
    hero: {
      benefits: SITE_CONFIG.hero.benefits,
      secondaryCta: SITE_CONFIG.hero.secondaryCta,
      curveTitleStart: SITE_CONFIG.hero.curveTitleStart,
      curveTitleHighlight: SITE_CONFIG.hero.curveTitleHighlight,
      curveSubtitle: SITE_CONFIG.hero.curveSubtitle,
      features: SITE_CONFIG.hero.features,
      portraitAlt: (name, title) => `Retrato de ${name}, ${title}`,
      clientPhotoLabel: 'Foto do cliente',
      clientPhotoSub: 'Espaço reservado para retrato',
    },
    brainSection: {
      eyebrow: SITE_CONFIG.brainSection.eyebrow,
      headline: SITE_CONFIG.brainSection.headline,
      highlightPhrase: SITE_CONFIG.brainSection.highlightPhrase,
      subtitle: SITE_CONFIG.brainSection.subtitle,
      signals: SITE_CONFIG.brainSection.signals,
      mechanisms: SITE_CONFIG.brainSection.mechanisms,
      footerNote: SITE_CONFIG.brainSection.footerNote,
      footerHighlight: SITE_CONFIG.brainSection.footerHighlight,
      bandQuote: SITE_CONFIG.brainSection.bandQuote,
      bandCta: SITE_CONFIG.brainSection.bandCta,
    },
    brainCanvas: {
      webglTitle: 'Visualização 3D indisponível neste navegador',
      webglBody:
        'Ative a aceleração de hardware (WebGL) para interagir com o modelo 3D do cérebro.',
      ariaLabel: 'Ilustração 3D interativa de um cérebro humano com filamentos neurais',
      uploadAria: 'Carregar modelo 3D .glb',
      uploadLabel: 'Carregar .glb',
      replaceLabel: 'Trocar .glb',
      dragHint: 'Arraste para girar',
      invalidFile: 'Arquivo .glb inválido.',
      loadFailed: 'Não foi possível carregar o modelo 3D.',
      readFailed: 'Não foi possível ler o arquivo .glb selecionado.',
    },
    specialties: {
      eyebrow: SITE_CONFIG.specialties.eyebrow,
      headline: SITE_CONFIG.specialties.headline,
      flipHint: SITE_CONFIG.specialties.flipHint,
      flipAria: (title) => `${title} — passe o mouse ou clique para virar`,
      cta: SITE_CONFIG.specialties.cta,
      items: SITE_CONFIG.specialties.items,
    },
    approach: {
      eyebrow: SITE_CONFIG.approach.eyebrow,
      headline: SITE_CONFIG.approach.headline,
      subtitle: SITE_CONFIG.approach.subtitle,
      differentials: SITE_CONFIG.approach.differentials,
      cardHeaderLeft: SITE_CONFIG.approach.cardHeaderLeft,
      cardHeaderRight: SITE_CONFIG.approach.cardHeaderRight,
      cardHeadline: SITE_CONFIG.approach.cardHeadline,
      modalities: SITE_CONFIG.approach.modalities,
      methodsEyebrow: SITE_CONFIG.approach.methodsEyebrow,
      methodsHeadline: SITE_CONFIG.approach.methodsHeadline,
      methodsSubtitle: SITE_CONFIG.approach.methodsSubtitle,
      methodsFooterLeft: 'Presencial e Online',
      methodsFooterRight: '50 min',
      methods: SITE_CONFIG.approach.methods,
    },
    people: {
      eyebrow: SITE_CONFIG.people.eyebrow,
      headline: SITE_CONFIG.people.headline,
      subtitle: SITE_CONFIG.people.subtitle,
      stories: SITE_CONFIG.images.stories,
      pillarsEyebrow: SITE_CONFIG.people.pillarsEyebrow,
      pillarsHeadline: SITE_CONFIG.people.pillarsHeadline,
      pillars: SITE_CONFIG.people.pillars,
    },
    about: {
      eyebrow: 'Sobre a Psicóloga',
      educationLabel: 'Formação',
      focusLabel: 'Áreas de Foco',
      approachLabel: 'Abordagem Clínica',
      portraitAlt: (name) => `Retrato profissional de ${name}`,
    },
    rates: {
      eyebrow: SITE_CONFIG.rates.eyebrow,
      headline: SITE_CONFIG.rates.headline,
      officeAlt: 'Consultório reservado e acolhedor para sessões individuais de psicoterapia',
      officeBadge: (name) => `${name} · Atendimento sigiloso`,
      howItWorksLabel: 'Como Funciona o Atendimento',
      summary: SITE_CONFIG.rates.summary,
      cta: SITE_CONFIG.rates.cta,
      disclaimer: SITE_CONFIG.rates.disclaimer,
      locations: SITE_CONFIG.rates.locations,
      items: SITE_CONFIG.rates.items,
    },
    booking: {
      eyebrow: SITE_CONFIG.booking.eyebrow,
      headline: SITE_CONFIG.booking.headline,
      subtitle: SITE_CONFIG.booking.subtitle,
      directContact: 'Contato Direto',
      serviceDetails: 'Detalhes do Atendimento',
      formTitle: SITE_CONFIG.booking.formTitle,
      fullNameLabel: 'Nome completo',
      fullNamePlaceholder: 'Seu nome completo',
      emailLabel: 'E-mail',
      emailPlaceholder: 'voce@exemplo.com',
      confirmEmailLabel: 'Confirmar e-mail',
      confirmEmailPlaceholder: 'Repita seu e-mail',
      phoneLabel: 'Telefone / Contato',
      phonePlaceholder: '(11) 99999-0000',
      timeLabel: 'Melhor horário',
      timePlaceholder: 'Selecione um período',
      formatLabel: 'Formato da sessão',
      formatAria: 'Formato da sessão',
      submitLabel: SITE_CONFIG.booking.submitLabel,
      submittingLabel: SITE_CONFIG.booking.submittingLabel,
      confirmationTitle: SITE_CONFIG.booking.confirmationTitle,
      confirmationMessage: SITE_CONFIG.booking.confirmationMessage,
      backToForm: 'Voltar ao formulário',
      privacyNote: SITE_CONFIG.booking.privacyNote,
      sessionFormatLabels: {
        [ALLOWED_SESSION_FORMATS[0]]: 'Online (Brasil e exterior)',
        [ALLOWED_SESSION_FORMATS[1]]: 'Presencial',
      },
      dayTimeLabels: {
        [ALLOWED_DAY_TIMES[0]]: 'Manhã',
        [ALLOWED_DAY_TIMES[1]]: 'Tarde',
        [ALLOWED_DAY_TIMES[2]]: 'Noite',
        [ALLOWED_DAY_TIMES[3]]: 'Horário flexível',
      },
      errors: {
        fullName: 'Por favor, informe seu nome completo.',
        email: 'Por favor, informe um e-mail válido.',
        confirmEmail: 'Os dois e-mails informados precisam ser iguais.',
        disposable: 'Não aceitamos e-mails temporários. Use um e-mail pessoal válido.',
        phone: 'Por favor, informe um telefone de contato válido.',
        time: 'Selecione o melhor período para o seu atendimento.',
        cooldown: (min) =>
          `Você já enviou uma solicitação recentemente. Aguarde cerca de ${min} min antes de enviar outra.`,
        generic:
          'Não foi possível registrar sua solicitação agora. Tente novamente em instantes.',
      },
    },
    footer: {
      description:
        'Psicoterapia acolhedora com foco em sobrecarga emocional e autocuidado para mulheres emocionalmente exaustas. Atendimento presencial e online para Brasil e exterior.',
      navTitle: 'Navegação',
      contactTitle: 'Contato',
      rights: 'Todos os direitos reservados.',
      privacyBtn: 'Política de Privacidade',
    },
    privacyPolicy: {
      title: SITE_CONFIG.privacyPolicy.title,
      updated: SITE_CONFIG.privacyPolicy.updated,
      closeAria: 'Fechar Política de Privacidade',
      closeBtn: 'Fechar',
      paragraphs: SITE_CONFIG.privacyPolicy.paragraphs,
    },
    admin: {
      dialogAria: 'Painel Administrativo',
      title: 'Painel Admin',
      connectedAs: (email) => `Conectado como ${email}`,
      restrictedHint: 'Acesso restrito ao administrador verificado',
      closeOverlayAria: 'Fechar painel',
      closeAria: 'Fechar painel admin',
      checkingSession: 'Verificando sessão...',
      signInTitle: 'Entrar como Administrador',
      signInBody:
        'Faça login com sua conta Google verificada para editar o perfil da página e gerenciar solicitações de agendamento com segurança.',
      signInBtn: 'Entrar com Google',
      unauthorizedTitle: 'Acesso não autorizado',
      unauthorizedPrefix: 'A conta',
      unauthorizedMiddle: 'não possui autorização para acessar esta área.',
      signOutBtn: 'Sair da conta',
      signOutShort: 'Sair',
      tabs: {
        profile: 'Perfil',
        appointments: 'Solicitações',
        security: 'Segurança & 3D',
      },
      siteTitleLabel: 'Nome do Site (aba do navegador)',
      siteTitlePlaceholder: 'Ex.: Nome do Cliente - Psicóloga Clínica',
      siteTitleHint:
        'Ao salvar, o título da aba e os dados abaixo atualizam em tempo real em todos os computadores.',
      labels: {
        name: 'Nome',
        title: 'Título',
        licenseNumber: 'Subtítulo / Registro',
        cityState: 'Região / Atendimento',
        phone: 'Telefone',
        displayEmail: 'E-mail de Exibição',
        hours: 'Horários',
        instagram: 'Instagram',
        officeAddress: 'Endereço / Formato de Atendimento',
        photoTitle: 'Foto de Retrato (sincronizada globalmente)',
        resetPhoto: 'Restaurar padrão',
        uploadPhoto: 'Enviar Foto do Computador',
        uploadingPhoto: 'Enviando foto...',
        uploadHint:
          'JPG, PNG ou WebP até 10 MB. A imagem é otimizada automaticamente antes de ir para a nuvem.',
        storageRuleHintLead: 'No Firebase Console →',
        storageRuleHintTail:
          ', permita escrita em clinic-media/ apenas para a conta administradora autorizada.',
        photoUrlFallback: 'Ou cole um link direto da imagem (https:// ou /assets/...)',
        heroEyebrow: 'Chamada do Topo (Eyebrow)',
        heroSubtitle: 'Subtítulo Principal (Hero)',
        bio: 'Biografia',
        education: 'Formação',
        specialtiesSummary: 'Áreas de Foco',
        clinicalApproach: 'Abordagem Clínica',
      },
      saveBtn: 'Salvar Alterações',
      savingBtn: 'Salvando...',
      saveSuccess: 'Alterações salvas com sucesso no Firestore.',
      saveError: 'Não foi possível salvar. Verifique sua conta de administrador.',
      photoSavedLive: 'Foto enviada e atualizada ao vivo em todos os computadores!',
      photoSaveError: 'Não foi possível salvar a nova foto no Firestore.',
      invalidPortraitUrl: 'A URL da foto deve começar com https:// ou /',
      appointmentsNote: 'Últimas 50 solicitações recebidas pelo formulário.',
      refreshBtn: 'Atualizar',
      loadingAppts: 'Carregando solicitações...',
      noAppts: 'Nenhuma solicitação recebida ainda.',
      apptsLoadError: 'Não foi possível carregar as solicitações agora.',
      statusUpdateError: 'Falha ao atualizar o status.',
      deleteError: 'Falha ao remover a solicitação.',
      statusAria: 'Atualizar status',
      deleteAria: 'Excluir solicitação',
      deleteBtn: 'Excluir',
      statusLabels: {
        new: 'Novo',
        contacted: 'Contatado',
        scheduled: 'Agendado',
        archived: 'Arquivado',
      },
      securityTitle: 'Chaves Privadas no Servidor',
      securityBody:
        'As chaves de API privadas (como Web3Forms e hCaptcha) ficam exclusivamente nas variáveis de ambiente do servidor backend — nenhuma chave secreta é enviada ao navegador.',
      serverActiveLabel: 'Servidor backend ativo',
      emailKeyLabel: 'Chave de e-mail (WEB3FORMS_ACCESS_KEY)',
      captchaKeyLabel: 'Segredo hCaptcha (HCAPTCHA_SECRET_KEY)',
      active: 'Ativo',
      checking: 'Verificando...',
      configured: 'Configurada',
      pending: 'Pendente',
      optional: 'Opcional',
      brainTitle: 'Modelo 3D do Cérebro (.glb)',
      brainBody:
        'Como o Firestore limita documentos a 1 MB, o arquivo .glb fica salvo localmente no navegador (IndexedDB) ou dentro de src/assets/models/ no deploy.',
      uploadGlb: 'Carregar arquivo .glb',
      replaceGlb: 'Trocar arquivo .glb',
    },
  },
  en: {
    demoCredit: 'Demo website — Created by NovaWeb',
    meta: {
      title: 'Clinical Psychologist | Emotional Overload & Self-Care',
      description:
        'Clinical psychology practice supporting emotionally exhausted women through emotional overload, anxiety, healthy boundaries, and sustainable self-care. In-person and online therapy worldwide.',
    },
    introSkip: 'Skip intro',
    navAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    langToggleAria: 'Select language',
    adminBtn: 'Admin Panel',
    adminBtnActive: 'Admin Panel · Active',
    editPhoto: 'Change Photo',
    homeLabel: 'Home',
    nav: [
      { href: '#signals', label: 'Signs' },
      { href: '#approach', label: 'Approach' },
      { href: '#about', label: 'About' },
      { href: '#rates', label: 'Sessions' },
      { href: '#consultation', label: 'Book' },
    ],
    clinicianDefaults: {
      siteTitle: 'Clinical Psychologist | Emotional Overload & Self-Care',
      name: 'Client Name',
      title: 'Clinical Psychologist',
      licenseNumber: 'Emotional overload & self-care',
      cityState: 'In-person & online',
      officeAddress: 'In-person and online therapy worldwide',
      hours: 'Mon – Fri · Flexible hours',
      sessionLength: '50-minute sessions',
      education: 'Clinical Psychology · Focused on women’s emotional health',
      specialtiesSummary:
        'Emotional overload, self-care, burnout, anxiety, maternal and professional guilt, healthy boundaries, and self-esteem',
      bio: 'A clinical psychologist dedicated to supporting emotionally exhausted women who silently carry multiple roles, responsibilities, and expectations. In a safe, ethical, and judgment-free space, offering in-person and online therapy worldwide.',
      clinicalApproach:
        'Warm, structured listening centered on emotional overload, stress regulation, healthy boundary setting, and realistic self-care in everyday life.',
      heroEyebrow: 'Emotional overload and self-care',
      heroHeadlineStart: 'Helping',
      heroHeadlineHighlight: 'emotionally exhausted women',
      heroHeadlineEnd: 'breathe again.',
      heroSubtitle:
        'In-person and online therapy worldwide. A safe, warm space to relieve emotional overload, set healthy boundaries, and reclaim your self-care.',
      heroPrimaryCta: 'Book your session',
    },
    hero: {
      benefits: [
        'Genuine support for women feeling drained from holding everything together',
        'Practical tools to reduce guilt, anxiety, and harsh self-criticism',
        'In-person and online therapy with confidentiality across time zones',
      ],
      secondaryCta: 'How it works',
      curveTitleStart: 'Book your',
      curveTitleHighlight: 'session.',
      curveSubtitle:
        'You do not have to wait until you hit your breaking point to care for yourself. Take the first step with a compassionate conversation.',
      features: [
        { key: 'clock', label: '50 minutes', sub: 'Individual session' },
        { key: 'video', label: 'In-Person & Online', sub: 'Worldwide' },
        { key: 'shield', label: 'Full Confidentiality', sub: 'Safe space' },
        { key: 'lock', label: 'Real Self-Care', sub: 'At your own pace' },
      ],
      portraitAlt: (name, title) => `Portrait of ${name}, ${title}`,
      clientPhotoLabel: 'Client photo',
      clientPhotoSub: 'Reserved portrait space',
    },
    brainSection: {
      eyebrow: 'Emotional Overload & Neuroscience',
      headline: 'Living on constant alert does not have to be your normal.',
      highlightPhrase: 'constant alert',
      subtitle:
        'When the mind stays overloaded for too long, fatigue stops being just physical and starts affecting your sleep, your mood, and how you relate to others.',
      signals: [
        'Waking up exhausted even after sleeping',
        'Feeling like you carry the weight of everything alone',
        'Frequent irritability or wanting to cry with no clear reason',
        'Struggling to say no without feeling guilty',
        'Racing thoughts that will not shut off at night',
        'Always putting everyone else’s needs ahead of your own',
        'Constant self-pressure and feeling like it is never enough',
        'Having no energy left for your own self-care',
      ],
      mechanisms: [
        {
          title: 'Amygdala on Alert',
          text: 'Keeps the body in ongoing tension when you feel you cannot pause or fail.',
        },
        {
          title: 'Prefrontal Cortex',
          text: 'Too many demands reduce focus, decision clarity, and emotional balance.',
        },
        {
          title: 'Neuroplasticity',
          text: 'Psychotherapy helps the brain build new patterns of calm, boundaries, and rest.',
        },
      ],
      footerNote:
        'These signs are not weakness — they show an exhausted mind asking for pause, listening, and genuine care.',
      footerHighlight:
        'You do not have to handle everything alone. There is space to care for you.',
      bandQuote:
        'With compassionate therapeutic support, you turn exhaustion into clarity, healthy boundaries, and sustainable self-care.',
      bandCta: 'Book your session',
    },
    brainCanvas: {
      webglTitle: '3D view unavailable in this browser',
      webglBody: 'Enable hardware acceleration (WebGL) to interact with the 3D brain model.',
      ariaLabel: 'Interactive 3D illustration of a human brain with neural filaments',
      uploadAria: 'Upload 3D .glb model',
      uploadLabel: 'Upload .glb',
      replaceLabel: 'Replace .glb',
      dragHint: 'Drag to rotate',
      invalidFile: 'Invalid .glb file.',
      loadFailed: 'Could not load the 3D model.',
      readFailed: 'Could not read the selected .glb file.',
    },
    specialties: {
      eyebrow: 'Areas of Focus',
      headline: 'Support designed for the reality of emotionally drained women',
      flipHint: 'Hover · 180°',
      flipAria: (title) => `${title} — hover or click to flip`,
      cta: 'Book your session',
      items: [
        {
          id: 'sobrecarga',
          title: 'Emotional Overload',
          icon: 'brain',
          tagline: 'Lighter Mental Load',
          summary:
            'Compassionate support for women carrying emotional, family, and work responsibilities to the point of exhaustion.',
          highlights: ['Mental relief', 'Safe listening'],
        },
        {
          id: 'autocuidado',
          title: 'Real Self-Care',
          icon: 'heart',
          tagline: 'Presence & Pause',
          summary:
            'Build simple, sustainable emotional care habits that fit your routine without becoming another chore.',
          highlights: ['Gentle routine', 'Guilt-free'],
        },
        {
          id: 'exaustao',
          title: 'Burnout & Anxiety',
          icon: 'circuit',
          tagline: 'Emotional Regulation',
          summary:
            'Practical strategies to slow repetitive thoughts, release body tension, and recover restorative rest.',
          highlights: ['Deeper calm', 'Present focus'],
        },
        {
          id: 'limites',
          title: 'Boundaries & Guilt',
          icon: 'book',
          tagline: 'Healthy Relationships',
          summary:
            'Learn to recognize your limits, say no firmly, and stand up for yourself without feeling selfish.',
          highlights: ['Clear boundaries', 'Self-esteem'],
        },
        {
          id: 'online',
          title: 'Brazil & Abroad',
          icon: 'laptop',
          tagline: 'Online & In-Person',
          summary:
            'Secure video sessions for women in any time zone, or private in-person appointments.',
          highlights: ['Flexible hours', 'Total privacy'],
        },
      ],
    },
    approach: {
      eyebrow: 'Therapeutic Approach',
      headline: 'A safe space to come back to yourself.',
      subtitle:
        'Beyond easing immediate exhaustion, therapy is a place to be genuinely heard, sort through what you feel, and rebuild your relationship with yourself — in person or online worldwide.',
      differentials: [
        {
          title: 'Warm, judgment-free listening.',
          detail:
            'A private space where you can take off the “strong woman” armor and speak openly about what weighs on you.',
        },
        {
          title: 'Respect for your timing and pace.',
          detail:
            'No cookie-cutter formulas — every session is shaped around your story, routine, and priorities.',
        },
        {
          title: 'Focused on emotional overload and self-care.',
          detail:
            'Attentive care for emotional burnout, over-responsibility, and struggling to prioritize yourself.',
        },
        {
          title: 'Confidentiality, ethics, and privacy.',
          detail:
            'Rigorous protection of your privacy in both in-person and online appointments.',
        },
        {
          title: 'Autonomy for life outside the room.',
          detail:
            'Practical tools to sustain healthy boundaries, reduce guilt, and live with greater lightness.',
        },
      ],
      cardHeaderLeft: 'Session Formats',
      cardHeaderRight: 'In-Person · Online · 50 min',
      cardHeadline: 'Wherever you are, in Brazil or abroad, with the same warmth.',
      modalities: [
        {
          id: 'online',
          icon: 'video',
          title: 'Online Therapy',
          badge: 'Brazil & abroad',
          description:
            'Secure video sessions tailored to your time zone and daily schedule.',
        },
        {
          id: 'presencial',
          icon: 'pin',
          title: 'In-Person Sessions',
          badge: 'Private office',
          description:
            'A calm, comfortable setting to unplug from external demands and check in with yourself.',
        },
        {
          id: 'individual',
          icon: 'hands',
          title: 'Individual Therapy',
          badge: '50-min sessions',
          description:
            'Weekly or biweekly meetings centered on emotional balance, boundaries, and self-care.',
        },
        {
          id: 'primeira-conversa',
          icon: 'sparkles',
          title: 'First Session',
          badge: 'Initial intake',
          description:
            'An opening conversation to understand what feels heaviest and map your next steps calmly.',
        },
      ],
      methodsEyebrow: 'Pillars of Care',
      methodsHeadline: 'Structured emotional care for women tired of coming last.',
      methodsSubtitle:
        'Human warmth paired with clear direction to ease overload and strengthen everyday self-care.',
      methodsFooterLeft: 'In-Person & Online',
      methodsFooterRight: '50 min',
      methods: [
        {
          number: '01',
          icon: 'circuit',
          tag: 'Relief',
          title: 'Reducing Mental Overload',
          description:
            'Identify what drains your energy and organize emotional demands with clarity and lightness.',
        },
        {
          number: '02',
          icon: 'layers',
          tag: 'Pause',
          title: 'Guilt-Free Self-Care',
          description:
            'Step away from feeling responsible for everything and make real room for rest and wellbeing.',
        },
        {
          number: '03',
          icon: 'waves',
          tag: 'Balance',
          title: 'Anxiety & Stress Regulation',
          description:
            'Practical resources to slow down the body, lower constant tension, and navigate tough days.',
        },
        {
          number: '04',
          icon: 'compass',
          tag: 'Clarity',
          title: 'Guilt & Self-Criticism',
          description:
            'Unpack exhausting perfectionism and honor your human limits with greater kindness.',
        },
        {
          number: '05',
          icon: 'users',
          tag: 'Connections',
          title: 'Healthy Relationship Boundaries',
          description:
            'Learn to voice your needs and say no calmly with family, at work, and in close relationships.',
        },
        {
          number: '06',
          icon: 'shield',
          tag: 'Identity',
          title: 'Self-Worth & Confidence',
          description:
            'Reconnect with who you are beyond the roles you play and trust your own choices again.',
        },
      ],
    },
    people: {
      eyebrow: 'Who It Is For',
      headline: 'Support for women who feel emotionally exhausted.',
      subtitle:
        'Therapy moves at your pace — compassionate, ethical, and connected to what truly matters in your life.',
      stories: [
        {
          image: SITE_CONFIG.images.stories[0].image,
          alt: 'Woman taking a calm pause and reflecting near a bright window',
          title: 'Relief from overload and emotional exhaustion',
          description:
            'For women who handle everything around the clock yet feel mentally drained, tense, and out of space for themselves.',
        },
        {
          image: SITE_CONFIG.images.stories[1].image,
          alt: 'Serene portrait in soft light symbolizing emotional balance',
          title: 'Clearer boundaries and lighter relationships',
          description:
            'For anyone ready to step out of people-pleasing, soften the guilt of saying no, and build more respectful bonds.',
        },
        {
          image: SITE_CONFIG.images.stories[2].image,
          alt: 'Warm psychotherapy conversation in a private consultation room',
          title: 'Realistic self-care in everyday life',
          description:
            'Gentle, structured therapeutic care to help you restore energy, clarity, and presence in your own story.',
        },
      ],
      pillarsEyebrow: 'What to Expect',
      pillarsHeadline: 'Close, ethical, unhurried care',
      pillars: [
        {
          icon: 'shield',
          title: 'Privacy & Safety',
          text: 'Every session happens in an ethical, confidential setting, both in the office and online.',
        },
        {
          icon: 'sparkles',
          title: 'Focused on Women',
          text: 'Sensitive understanding of mental load, competing roles, and the quiet fatigue many women carry.',
        },
        {
          icon: 'video',
          title: 'Brazil & Worldwide',
          text: 'In-person care and flexible online sessions for clients across different time zones.',
        },
      ],
    },
    about: {
      eyebrow: 'About the Psychologist',
      educationLabel: 'Background',
      focusLabel: 'Areas of Focus',
      approachLabel: 'Clinical Approach',
      portraitAlt: (name) => `Professional portrait of ${name}`,
    },
    rates: {
      eyebrow: 'Sessions · In-Person & Online',
      headline: 'In-person and online therapy for Brazil and abroad',
      officeAlt: 'Private, warm consultation room for individual psychotherapy sessions',
      officeBadge: (name) => `${name} · Confidential care`,
      howItWorksLabel: 'How Sessions Work',
      summary: 'Individual sessions focused on emotional overload and self-care',
      cta: 'Book your session',
      disclaimer:
        'Check session availability and fees directly when requesting an appointment. Online sessions are available in any time zone.',
      locations: [
        {
          icon: 'building',
          title: 'In-Person Office',
          description:
            'A private, comforting room designed to offer quiet, ease, and a genuine pause from daily demands.',
          detail: '50-minute individual sessions · Scheduled times',
        },
        {
          icon: 'globe',
          title: 'Online Therapy — Worldwide',
          description:
            'Secure video sessions from the comfort of home — ideal for busy schedules or living abroad.',
          detail: 'Private platform · Flexible time zones',
        },
      ],
      items: [
        {
          label: 'Session Length',
          price: '50 min',
          note: 'Time dedicated entirely to you, with attentive, unhurried listening.',
        },
        {
          label: 'Formats',
          price: '2 options',
          note: 'In-person visits or online therapy for Brazil and abroad.',
        },
        {
          label: 'Cadence',
          price: 'Tailored',
          note: 'Weekly sessions or adjusted to match where you are right now.',
        },
      ],
    },
    booking: {
      eyebrow: 'Booking',
      headline: 'Take the first step at your own pace.',
      subtitle:
        'Share a few basic details to request an in-person or online session from Brazil or anywhere in the world.',
      directContact: 'Direct Contact',
      serviceDetails: 'Session Details',
      formTitle: 'Book your session',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      confirmEmailLabel: 'Confirm email',
      confirmEmailPlaceholder: 'Re-enter your email',
      phoneLabel: 'Phone / Contact',
      phonePlaceholder: '+1 (555) 000-0000',
      timeLabel: 'Preferred time',
      timePlaceholder: 'Select a time window',
      formatLabel: 'Session format',
      formatAria: 'Session format',
      submitLabel: 'Book your session',
      submittingLabel: 'Sending request...',
      confirmationTitle: 'Request Received',
      confirmationMessage:
        'Thank you! Your booking request has been received. We will follow up soon using the contact info provided.',
      backToForm: 'Back to form',
      privacyNote: 'Please do not include sensitive clinical or medical details in this form.',
      sessionFormatLabels: {
        [ALLOWED_SESSION_FORMATS[0]]: 'Online (Worldwide)',
        [ALLOWED_SESSION_FORMATS[1]]: 'In-Person',
      },
      dayTimeLabels: {
        [ALLOWED_DAY_TIMES[0]]: 'Morning',
        [ALLOWED_DAY_TIMES[1]]: 'Afternoon',
        [ALLOWED_DAY_TIMES[2]]: 'Evening',
        [ALLOWED_DAY_TIMES[3]]: 'Flexible schedule',
      },
      errors: {
        fullName: 'Please enter your full name.',
        email: 'Please enter a valid email address.',
        confirmEmail: 'Both email addresses must match.',
        disposable: 'Temporary emails are not accepted. Please use a valid personal email.',
        phone: 'Please enter a valid phone number.',
        time: 'Please select your preferred time window.',
        cooldown: (min) =>
          `You recently submitted a request. Please wait about ${min} min before sending another.`,
        generic: 'Could not submit your request right now. Please try again in a moment.',
      },
    },
    footer: {
      description:
        'Compassionate psychotherapy centered on emotional overload and self-care for emotionally exhausted women. In-person and online sessions worldwide.',
      navTitle: 'Navigation',
      contactTitle: 'Contact',
      rights: 'All rights reserved.',
      privacyBtn: 'Privacy Policy',
    },
    privacyPolicy: {
      title: 'Privacy Policy',
      updated: 'Demo version',
      closeAria: 'Close Privacy Policy',
      closeBtn: 'Close',
      paragraphs: [
        'This website is designed to request only the basic contact details needed for scheduling: full name, email, phone, session format, and preferred time window.',
        'No submitted information is sold, shared with third parties, or used for commercial purposes.',
        'To protect your privacy, please do not send clinical details, diagnoses, or sensitive health information through public forms.',
        'Submitted entries are stored in the database with access restricted strictly to the verified administrator and used solely to follow up on scheduling.',
      ],
    },
    admin: {
      dialogAria: 'Admin Panel',
      title: 'Admin Panel',
      connectedAs: (email) => `Signed in as ${email}`,
      restrictedHint: 'Restricted to verified administrator',
      closeOverlayAria: 'Close panel',
      closeAria: 'Close admin panel',
      checkingSession: 'Checking session...',
      signInTitle: 'Sign in as Administrator',
      signInBody:
        'Sign in with your verified Google account to edit the page profile and securely manage booking requests.',
      signInBtn: 'Sign in with Google',
      unauthorizedTitle: 'Unauthorized access',
      unauthorizedPrefix: 'The account',
      unauthorizedMiddle: 'does not have authorization to access this area.',
      signOutBtn: 'Sign out',
      signOutShort: 'Sign out',
      tabs: {
        profile: 'Profile',
        appointments: 'Requests',
        security: 'Security & 3D',
      },
      siteTitleLabel: 'Site Name (browser tab)',
      siteTitlePlaceholder: 'e.g., Client Name - Clinical Psychologist',
      siteTitleHint:
        'Once saved, the browser tab title and fields below update live across every visitor’s computer.',
      labels: {
        name: 'Name',
        title: 'Title',
        licenseNumber: 'Subtitle / Credential',
        cityState: 'Region / Service Area',
        phone: 'Phone',
        displayEmail: 'Display Email',
        hours: 'Hours',
        instagram: 'Instagram',
        officeAddress: 'Address / Service Format',
        photoTitle: 'Portrait Photo (synced globally)',
        resetPhoto: 'Reset default',
        uploadPhoto: 'Upload Photo from Computer',
        uploadingPhoto: 'Uploading photo...',
        uploadHint:
          'JPG, PNG, or WebP up to 10 MB. Automatically optimized before uploading to the cloud.',
        storageRuleHintLead: 'In Firebase Console →',
        storageRuleHintTail:
          ', allow writes under clinic-media/ only for the authorized administrator account.',
        photoUrlFallback: 'Or paste a direct image URL (https:// or /assets/...)',
        heroEyebrow: 'Hero Eyebrow',
        heroSubtitle: 'Hero Subtitle',
        bio: 'Biography',
        education: 'Education',
        specialtiesSummary: 'Areas of Focus',
        clinicalApproach: 'Clinical Approach',
      },
      saveBtn: 'Save Changes',
      savingBtn: 'Saving...',
      saveSuccess: 'Changes saved to Firestore.',
      saveError: 'Could not save. Verify your administrator account.',
      photoSavedLive: 'Photo uploaded and updated live on every computer!',
      photoSaveError: 'Could not save the new photo to Firestore.',
      invalidPortraitUrl: 'Photo URL must start with https:// or /',
      appointmentsNote: 'Latest 50 requests received from the booking form.',
      refreshBtn: 'Refresh',
      loadingAppts: 'Loading requests...',
      noAppts: 'No requests received yet.',
      apptsLoadError: 'Could not load requests right now.',
      statusUpdateError: 'Failed to update status.',
      deleteError: 'Failed to remove request.',
      statusAria: 'Update status',
      deleteAria: 'Delete request',
      deleteBtn: 'Delete',
      statusLabels: {
        new: 'New',
        contacted: 'Contacted',
        scheduled: 'Scheduled',
        archived: 'Archived',
      },
      securityTitle: 'Server-Side Private Keys',
      securityBody:
        'Private API keys (such as Web3Forms and hCaptcha) live strictly in backend environment variables — no secret key is ever sent to the browser.',
      serverActiveLabel: 'Backend server status',
      emailKeyLabel: 'Email key (WEB3FORMS_ACCESS_KEY)',
      captchaKeyLabel: 'hCaptcha secret (HCAPTCHA_SECRET_KEY)',
      active: 'Active',
      checking: 'Checking...',
      configured: 'Configured',
      pending: 'Pending',
      optional: 'Optional',
      brainTitle: '3D Brain Model (.glb)',
      brainBody:
        'Because Firestore caps documents at 1 MB, the .glb file is stored locally in the browser (IndexedDB) or inside src/assets/models/ on deploy.',
      uploadGlb: 'Upload .glb file',
      replaceGlb: 'Replace .glb file',
    },
  },
};

export function resolveLocalizedProfile(profile: ClinicProfile, lang: Language): ClinicProfile {
  const defaults = SITE_TRANSLATIONS[lang].clinicianDefaults;
  const isDefaultName = !profile.name || profile.name === DEFAULT_CLINIC_PROFILE.name;
  const pick = <K extends keyof typeof defaults>(key: K): string => {
    const val = profile[key];
    return !val || val === DEFAULT_CLINIC_PROFILE[key] ? defaults[key] : val;
  };
  return {
    ...profile,
    siteTitle: pick('siteTitle'),
    name: isDefaultName ? defaults.name : profile.name,
    title: pick('title'),
    licenseNumber: pick('licenseNumber'),
    cityState: pick('cityState'),
    officeAddress: pick('officeAddress'),
    hours: pick('hours'),
    sessionLength: pick('sessionLength'),
    education: pick('education'),
    specialtiesSummary: pick('specialtiesSummary'),
    bio: pick('bio'),
    clinicalApproach: pick('clinicalApproach'),
    heroEyebrow: pick('heroEyebrow'),
    heroHeadlineStart: pick('heroHeadlineStart'),
    heroHeadlineHighlight: pick('heroHeadlineHighlight'),
    heroHeadlineEnd: pick('heroHeadlineEnd'),
    heroSubtitle: pick('heroSubtitle'),
    heroPrimaryCta: pick('heroPrimaryCta'),
  };
}
