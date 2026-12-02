import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ExternalLink, MessageCircle } from 'lucide-react';
import { WHATSAPP_BASE_URL, WHATSAPP_DISPLAY } from '../data/defaultProfile';
import { Reveal, ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

type Modality = 'Online' | 'Presencial';

interface FormValues {
  nome: string;
  whatsapp: string;
  modalidade: Modality;
  melhorDia: string;
  melhorHorario: string;
  mensagem: string;
}

interface FormErrors {
  nome?: string;
  whatsapp?: string;
  melhorDia?: string;
  melhorHorario?: string;
}

const DAY_OPTIONS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Horário flexível na semana',
];

const TIME_OPTIONS = [
  'Manhã (08h às 12h)',
  'Tarde (12h às 18h)',
  'Noite (18h às 21h)',
  'A combinar',
];

function formatBrazilPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function BookingSection() {
  const [values, setValues] = useState<FormValues>({
    nome: '',
    whatsapp: '',
    modalidade: 'Online',
    melhorDia: '',
    melhorHorario: '',
    mensagem: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [generatedUrl, setGeneratedUrl] = useState<string>('');

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (values.nome.trim().length < 3) {
      nextErrors.nome = 'Informe seu nome completo para o agendamento.';
    }

    const phoneDigits = values.whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      nextErrors.whatsapp = 'Informe um número de WhatsApp válido com DDD.';
    }

    if (!values.melhorDia) {
      nextErrors.melhorDia = 'Selecione o melhor dia para o seu atendimento.';
    }

    if (!values.melhorHorario) {
      nextErrors.melhorHorario = 'Selecione o melhor período ou horário.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildWhatsAppUrl = (): string => {
    const mensagemTexto = values.mensagem.trim() || 'Não informada.';
    const text = [
      'Olá! Gostaria de solicitar um agendamento de atendimento psicológico.',
      '',
      `Nome: ${values.nome.trim()}`,
      `WhatsApp: ${values.whatsapp.trim()}`,
      `Modalidade: ${values.modalidade}`,
      `Melhor dia: ${values.melhorDia}`,
      `Melhor horário: ${values.melhorHorario}`,
      `Mensagem: ${mensagemTexto}`,
      '',
      'Aguardo o retorno. Obrigado!',
    ].join('\n');

    return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(text)}`;
  };

  const triggerWhatsAppRedirect = (url: string) => {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    const url = buildWhatsAppUrl();
    setGeneratedUrl(url);
    triggerWhatsAppRedirect(url);
  };

  const inputBaseClass =
    'w-full rounded-xl bg-[#0B0908] border px-4 py-3.5 text-sm text-[#F5EFE8] placeholder:text-[#786D62] transition-colors focus:outline-none focus:ring-1 focus:ring-[#D4B07A]';

  return (
    <section id="agendamento" className="relative bg-[#0B0908] py-24 md:py-32 overflow-x-clip">
      <div className="editorial-divider mb-24 md:mb-28 -mt-24 md:-mt-32" />

      {/* Dual Continuous Rotating Ambient Halos behind Booking */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-1/4 w-[460px] h-[460px] rounded-full border border-dashed border-[#D4B07A]/18 gpu-spin-slow"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E8D2B0]/70" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 w-[320px] h-[320px] rounded-full border border-[#D4B07A]/14 gpu-spin-rev-slow"
      />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Staggered Calm Invitation & Direct Info */}
          <div className="lg:col-span-5">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-4">
                  Agendamento
                </p>
              </StaggerItem>
            </StaggerGroup>

            <ScrollFormText
              as="h2"
              text="Dê o primeiro passo com tranquilidade."
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.1] mb-6"
              style={{
                fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)',
                textWrap: 'balance',
              }}
            />

            <ScrollFormText
              as="p"
              text="Preencha seus dados ao lado para organizar a solicitação da sua primeira consulta. Ao finalizar, você será direcionado automaticamente ao WhatsApp com todas as informações preenchidas para confirmarmos o melhor horário."
              className="text-[15px] md:text-base leading-relaxed text-[#C2B6A8] mb-8"
            />

            <StaggerGroup
              stagger={0.1}
              delayChildren={0.14}
              className="border-t border-[#D4B07A]/16 pt-6 space-y-5"
            >
              <StaggerItem y={16}>
                <div>
                  <p className="text-xs tracking-[0.1em] text-[#D4B07A]">
                    Canal direto de agendamento
                  </p>
                  <a
                    href={WHATSAPP_BASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-2 text-base text-[#F5EFE8] hover:text-[#E8D2B0] transition-colors tabular-nums"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D4B07A]" />
                    <span>WhatsApp · {WHATSAPP_DISPLAY}</span>
                  </a>
                </div>
              </StaggerItem>

              <StaggerItem y={16}>
                <div>
                  <p className="text-xs tracking-[0.1em] text-[#D4B07A]">
                    Formato das sessões
                  </p>
                  <p className="mt-1 text-sm text-[#B5A89B] leading-relaxed">
                    Atendimento individual de 50 minutos, disponível na modalidade online
                    (videochamada) ou presencial.
                  </p>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </div>

          {/* Right Column: Functional WhatsApp Scheduling Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.12}>
              <form
                onSubmit={handleSubmit}
                noValidate
                data-cursor="card"
                className="relative rounded-[22px] bg-[#140F0D] border border-[#D4B07A]/22 hover:border-[#D4B07A]/40 transition-colors duration-300 p-6 sm:p-9 md:p-10 shadow-2xl overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/2 bg-gradient-to-r from-transparent via-[#F3E2C7]/75 to-transparent gpu-sheen"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Nome completo */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-nome"
                      className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                    >
                      Nome completo <span className="text-[#D4B07A]">*</span>
                    </label>
                    <input
                      id="booking-nome"
                      type="text"
                      required
                      value={values.nome}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, nome: e.target.value }));
                        if (errors.nome) setErrors((prev) => ({ ...prev, nome: undefined }));
                      }}
                      placeholder="Digite seu nome completo"
                      aria-invalid={Boolean(errors.nome)}
                      className={`${inputBaseClass} ${
                        errors.nome ? 'border-amber-400/80' : 'border-[#D4B07A]/20'
                      }`}
                    />
                    {errors.nome && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.nome}
                      </p>
                    )}
                  </div>

                  {/* Número de WhatsApp */}
                  <div>
                    <label
                      htmlFor="booking-whatsapp"
                      className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                    >
                      Número de WhatsApp <span className="text-[#D4B07A]">*</span>
                    </label>
                    <input
                      id="booking-whatsapp"
                      type="tel"
                      required
                      inputMode="tel"
                      value={values.whatsapp}
                      onChange={(e) => {
                        const formatted = formatBrazilPhone(e.target.value);
                        setValues((prev) => ({ ...prev, whatsapp: formatted }));
                        if (errors.whatsapp) {
                          setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                        }
                      }}
                      placeholder="(11) 99999-9999"
                      aria-invalid={Boolean(errors.whatsapp)}
                      className={`${inputBaseClass} tabular-nums ${
                        errors.whatsapp ? 'border-amber-400/80' : 'border-[#D4B07A]/20'
                      }`}
                    />
                    {errors.whatsapp && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  {/* Tipo de atendimento (Online ou Presencial) */}
                  <div>
                    <span className="block text-xs tracking-wide text-[#E6DDD3] mb-2">
                      Tipo de atendimento <span className="text-[#D4B07A]">*</span>
                    </span>
                    <div
                      role="group"
                      aria-label="Tipo de atendimento"
                      className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0B0908] border border-[#D4B07A]/20"
                    >
                      {(['Online', 'Presencial'] as Modality[]).map((option) => {
                        const active = values.modalidade === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              setValues((prev) => ({ ...prev, modalidade: option }))
                            }
                            aria-pressed={active}
                            className={`relative py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'text-[#140F0D]'
                                : 'text-[#C2B6A8] hover:text-[#F5EFE8]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="booking-modality-pill"
                                transition={{
                                  type: 'spring',
                                  stiffness: 360,
                                  damping: 28,
                                }}
                                className="absolute inset-0 rounded-lg bg-[#D4B07A]"
                              />
                            )}
                            <span className="relative z-10">{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Melhor dia para atendimento */}
                  <div>
                    <label
                      htmlFor="booking-dia"
                      className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                    >
                      Melhor dia para atendimento <span className="text-[#D4B07A]">*</span>
                    </label>
                    <select
                      id="booking-dia"
                      required
                      value={values.melhorDia}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, melhorDia: e.target.value }));
                        if (errors.melhorDia) {
                          setErrors((prev) => ({ ...prev, melhorDia: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.melhorDia)}
                      className={`${inputBaseClass} ${
                        !values.melhorDia ? 'text-[#786D62]' : 'text-[#F5EFE8]'
                      } ${errors.melhorDia ? 'border-amber-400/80' : 'border-[#D4B07A]/20'}`}
                    >
                      <option value="">Selecione um dia</option>
                      {DAY_OPTIONS.map((day) => (
                        <option key={day} value={day} className="bg-[#140F0D] text-[#F5EFE8]">
                          {day}
                        </option>
                      ))}
                    </select>
                    {errors.melhorDia && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.melhorDia}
                      </p>
                    )}
                  </div>

                  {/* Melhor horário */}
                  <div>
                    <label
                      htmlFor="booking-horario"
                      className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                    >
                      Melhor horário <span className="text-[#D4B07A]">*</span>
                    </label>
                    <select
                      id="booking-horario"
                      required
                      value={values.melhorHorario}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, melhorHorario: e.target.value }));
                        if (errors.melhorHorario) {
                          setErrors((prev) => ({ ...prev, melhorHorario: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.melhorHorario)}
                      className={`${inputBaseClass} ${
                        !values.melhorHorario ? 'text-[#786D62]' : 'text-[#F5EFE8]'
                      } ${
                        errors.melhorHorario ? 'border-amber-400/80' : 'border-[#D4B07A]/20'
                      }`}
                    >
                      <option value="">Selecione um horário</option>
                      {TIME_OPTIONS.map((time) => (
                        <option key={time} value={time} className="bg-[#140F0D] text-[#F5EFE8]">
                          {time}
                        </option>
                      ))}
                    </select>
                    {errors.melhorHorario && (
                      <p role="alert" className="mt-1.5 text-xs text-amber-300">
                        {errors.melhorHorario}
                      </p>
                    )}
                  </div>

                  {/* Mensagem opcional */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-mensagem"
                      className="block text-xs tracking-wide text-[#E6DDD3] mb-2"
                    >
                      Mensagem opcional
                    </label>
                    <textarea
                      id="booking-mensagem"
                      rows={3}
                      value={values.mensagem}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, mensagem: e.target.value }))
                      }
                      placeholder="Se desejar, compartilhe brevemente o que motivou a busca pelo atendimento..."
                      className={`${inputBaseClass} border-[#D4B07A]/20 resize-y`}
                    />
                  </div>
                </div>

                <div className="mt-7">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="w-full inline-flex items-center justify-center gap-3 px-7 py-4 rounded-full text-sm md:text-[15px] font-medium champagne-btn cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D2B0]"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Solicitar agendamento pelo WhatsApp</span>
                  </motion.button>
                  <p className="mt-3 text-center text-xs text-[#8B7F73]">
                    Suas informações serão organizadas em uma mensagem segura diretamente no
                    WhatsApp.
                  </p>
                </div>

                {generatedUrl && (
                  <div
                    role="status"
                    className="mt-6 rounded-xl bg-[#0B0908] border border-[#D4B07A]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#D4B07A] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-[#F5EFE8] font-medium">
                          Solicitação pronta para envio
                        </p>
                        <p className="text-xs text-[#9E8F82] mt-0.5">
                          Caso a janela do WhatsApp não tenha aberto automaticamente, clique no
                          botão ao lado.
                        </p>
                      </div>
                    </div>
                    <a
                      href={generatedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#D4B07A]/45 text-xs font-medium text-[#E8D2B0] hover:bg-[#D4B07A]/10 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Abrir WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
