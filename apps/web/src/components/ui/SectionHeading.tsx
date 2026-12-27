import { motion } from 'framer-motion';

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = true,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`${center ? 'text-center mx-auto' : ''} max-w-2xl mb-12`}
    >
      {eyebrow && (
        <span className="inline-block px-3.5 py-1.5 rounded-full glass text-xs font-semibold tracking-wide text-secondary mb-4">
          {eyebrow}
        </span>
      )}
      <h2 className="section-title text-3xl sm:text-4xl leading-tight">{title}</h2>
      {subtitle && <p className="mt-4 text-slate-400 leading-relaxed">{subtitle}</p>}
    </motion.div>
  );
}
