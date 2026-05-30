import { motion } from 'framer-motion';
import { Icons } from './Icons';
import { fadeUp, staggerContainer } from '../lib/motion';
import heroVisual from '../assets/hero-visual.png';

type Props = { onOpenForm: () => void };

export const Hero = ({ onOpenForm }: Props) => {
  return (
    <section className="relative overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-8 pt-10 pb-16 grid grid-cols-12 gap-8 items-center">
        {/* Left copy */}
        <motion.div
          className="col-span-12 lg:col-span-6 relative z-10"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeUp} className="text-brand font-semibold tracking-[0.18em] text-[13px] mb-5">
            SITES WEB &nbsp;•&nbsp; LOGOS &nbsp;•&nbsp; BRANDING
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-display font-extrabold text-white text-[64px] leading-[1.02] tracking-tight">
            Votre entreprise mérite<br />
            une image à la hauteur<br />
            de votre <span className="text-brand">service.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-white/70 text-[16px] leading-relaxed max-w-[440px]">
            Modernisation de sites web, logos et présence en ligne pour PME québécoises.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <motion.button
              onClick={onOpenForm}
              whileHover={{ boxShadow: '0 0 24px rgba(234,88,12,0.5)' }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-3 px-6 py-3.5 rounded-md bg-brand hover:bg-brand-600 transition-colors text-white font-semibold cursor-pointer"
            >
              Demander une évaluation gratuite
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/15">
                <Icons.ArrowRight className="w-3.5 h-3.5" />
              </span>
            </motion.button>
            <a href="#" className="inline-flex items-center px-6 py-3.5 rounded-md border border-white/25 hover:border-white/50 transition-colors text-white font-semibold">
              Voir nos réalisations
            </a>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-white/75">
            <motion.span
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <Icons.Bolt className="w-4 h-4 text-brand" />
              <strong className="text-white font-semibold">Livraison rapide</strong>
            </motion.span>
            <motion.span
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.4 }}
            >
              <Icons.Dollar className="w-4 h-4 text-brand" />
              <strong className="text-white font-semibold">Prix fixes simples</strong>
            </motion.span>
            <motion.span
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.4 }}
            >
              <Icons.Maple className="w-4 h-4 text-brand" />
              <strong className="text-white font-semibold">100% québécois</strong>
            </motion.span>
          </motion.div>
        </motion.div>

        {/* Right: hero visual */}
        <motion.div
          className="hidden lg:block col-span-12 lg:col-span-6 relative"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
        >
          {/* Orange glow blob */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-brand/15 blur-[90px] pointer-events-none" />

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: '130%',
              marginRight: '-20%',
              marginTop: '-24px',
              maskImage: 'radial-gradient(ellipse 76% 86% at 56% 50%, black 40%, transparent 76%)',
              WebkitMaskImage: 'radial-gradient(ellipse 76% 86% at 56% 50%, black 40%, transparent 76%)',
            }}
          >
            <img
              src={heroVisual}
              alt="Transformation web et branding"
              className="w-full object-contain"
              style={{ maxHeight: '600px' }}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
