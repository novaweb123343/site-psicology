import { motion } from 'motion/react';
import { MessageSquareHeart } from 'lucide-react';
import { ScrollFormText, StaggerGroup, StaggerItem } from './Reveal';

interface PeopleSectionProps {
  onOpenFeedback: () => void;
}

const HUMAN_STORIES = [
  {
    image: '/src/assets/images/people_calm_reflection_1796041029174.jpg',
    alt: 'Mulher em momento de serenidade e clareza junto à janela iluminada',
    title: 'Alívio da sobrecarga e reencontro com a calma',
    description:
      'Para quem sente a mente acelerada o tempo todo e deseja recuperar fôlego, descanso emocional e presença no dia a dia.',
  },
  {
    image: '/src/assets/images/people_man_serene_portrait_1796041029997.jpg',
    alt: 'Homem em expressão tranquila e reflexiva com iluminação suave',
    title: 'Limites claros e decisões com segurança',
    description:
      'Para quem busca compreender padrões emocionais, fortalecer a autoestima e construir relacionamentos mais equilibrados.',
  },
  {
    image: '/src/assets/images/people_therapy_conversation_1796041030213.jpg',
    alt: 'Conversa acolhedora de psicoterapia em consultório reservado e confortável',
    title: 'Escuta clínica ética, humana e contínua',
    description:
      'Um vínculo terapêutico sólido para atravessar fases difíceis, lutos, transições profissionais ou angústias silenciosas.',
  },
];

export function PeopleSection({ onOpenFeedback }: PeopleSectionProps) {

  return (
    <section className="relative bg-[#0E0B09] py-20 md:py-28">
      <div className="editorial-divider mb-20 md:mb-24 -mt-20 md:-mt-28" />

      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div className="max-w-2xl">
            <StaggerGroup stagger={0.09} delayChildren={0.04}>
              <StaggerItem>
                <p className="text-xs tracking-[0.14em] text-[#D4B07A] mb-3">
                  Vivências e Cuidado Humano
                </p>
              </StaggerItem>
            </StaggerGroup>
            <ScrollFormText
              as="h2"
              text="Para cada fase da sua história, um acolhimento à altura do que você sente."
              className="font-editorial text-[#F7F1EA] font-medium leading-[1.12]"
              style={{
                fontSize: 'clamp(1.95rem, 3.4vw, 2.95rem)',
                textWrap: 'balance',
              }}
            />
          </div>
          <ScrollFormText
            as="p"
            text="O processo terapêutico respeita o ritmo individual de cada pessoa, sem pressa e sem julgamentos."
            className="text-sm text-[#9E8F82] max-w-sm leading-relaxed"
          />
        </div>

        <StaggerGroup
          stagger={0.13}
          delayChildren={0.1}
          className="grid grid-cols-1 md:grid-cols-3 gap-7"
        >
          {HUMAN_STORIES.map((story, idx) => (
            <StaggerItem key={story.title} y={28} className="h-full">
              <motion.article
                data-cursor="card"
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                className="group h-full flex flex-col rounded-[20px] overflow-hidden bg-[#140F0D] border border-[#D4B07A]/18 hover:border-[#E8D2B0]/55 hover:shadow-[0_24px_50px_-18px_rgba(212,176,122,0.22)] transition-all duration-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1B1411]">
                  <img
                    src={story.image}
                    alt={story.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[150%] transition-transform duration-1000 ease-out w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFF0D8]/18 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0D] via-transparent to-transparent opacity-80"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-editorial text-lg text-[#D4B07A] group-hover:text-[#F3E2C7] transition-colors tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span className="h-px w-8 bg-[#D4B07A]/30 group-hover:w-14 group-hover:bg-[#D4B07A]/70 transition-all duration-300" />
                    </div>
                    <h3 className="mt-2 font-editorial text-[22px] text-[#F5EFE8] font-medium leading-snug">
                      {story.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#B5A89B] leading-relaxed">
                      {story.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Discreet & Interactive Client Feedback Area */}
        <div className="mt-12 flex justify-center">
          <motion.button
            type="button"
            onClick={onOpenFeedback}
            whileHover={{ scale: 1.04, y: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#140F0D] border border-[#D4B07A]/30 hover:border-[#E8D2B0]/70 shadow-[0_10px_28px_-10px_rgba(212,176,122,0.22)] hover:shadow-[0_14px_34px_-10px_rgba(232,210,176,0.38)] text-xs sm:text-sm text-[#E6DDD3] hover:text-[#FFF1DC] transition-all cursor-pointer"
          >
            <span className="inline-flex gpu-breath">
              <MessageSquareHeart className="w-4 h-4 text-[#D4B07A]" />
            </span>
            <span>Deixar um feedback sobre o atendimento</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
