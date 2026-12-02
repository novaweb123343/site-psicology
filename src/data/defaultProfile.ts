import { PsychologistProfile } from '../types/profile';

export const WHATSAPP_NUMBER = '5511964368582';
export const WHATSAPP_DISPLAY = '(11) 96436-8582';
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export const HERO_PORTRAIT_URL =
  '/src/assets/images/psychologist_hero_portrait_1796040235644.jpg';
export const ABOUT_PORTRAIT_URL =
  '/src/assets/images/psychologist_about_portrait_1796040235012.jpg';

export const DEFAULT_PROFILE: PsychologistProfile = {
  nome: 'Nome da Psicóloga',
  crp: 'CRP 00/00000',
  formacao: 'Graduação em Psicologia — [Instituição de Ensino]',
  especializacoes: '[Adicione aqui suas especializações, pós-graduações e áreas de atuação clínica]',
  apresentacao:
    'Espaço reservado para a apresentação pessoal da profissional, sua trajetória na psicologia clínica e o propósito que orienta cada encontro terapêutico.',
  abordagem:
    '[Descreva aqui a abordagem psicológica utilizada nos atendimentos e como ela auxilia o paciente na prática]',
  instagram: '@seu.instagram',
  heroPhotoUrl: HERO_PORTRAIT_URL,
  aboutPhotoUrl: ABOUT_PORTRAIT_URL,
  brainModelUrl: '',
};
