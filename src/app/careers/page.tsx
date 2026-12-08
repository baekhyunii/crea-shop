'use client';

import { motion } from 'framer-motion';
import { Briefcase, TrendingUp, GraduationCap, Tag, Heart } from 'lucide-react';
import { useLocale } from '@/i18n';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function CareersPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.careers as Record<string, string> | undefined;

  const benefits = [
    { icon: TrendingUp, title: p?.growth || 'Career Growth', desc: p?.growth_desc || 'Clear advancement paths and mentorship from experienced professionals.', color: 'text-blue-500 bg-blue-500/10' },
    { icon: GraduationCap, title: p?.training || 'Continuous Learning', desc: p?.training_desc || 'Regular training on the latest hardware, software, and industry certifications.', color: 'text-emerald-500 bg-emerald-500/10' },
    { icon: Tag, title: p?.discount || 'Employee Discount', desc: p?.discount_desc || 'Generous discounts on all products for you and your family.', color: 'text-amber-500 bg-amber-500/10' },
    { icon: Heart, title: p?.environment || 'Great Environment', desc: p?.environment_desc || 'Modern workspace, team events, and a culture that values work-life balance.', color: 'text-rose-500 bg-rose-500/10' },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="container relative z-10 mx-auto px-4 py-24 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } }}>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6">{p?.title || 'Careers at CREA SHOP'}</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div {...fadeIn} className="text-center mb-12">
            <h2 className="text-4xl font-black tracking-tight">{p?.why_title || 'Why Work With Us?'}</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">{p?.why_desc || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div {...fadeIn} className="text-center mb-16">
            <h2 className="text-4xl font-black tracking-tight">{p?.benefits_title || 'Benefits & Perks'}</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {benefits.map((item, i) => (
              <motion.div key={item.title} {...fadeIn} transition={{ delay: i * 0.1 }} className="p-8 rounded-2xl border border-border bg-card">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${item.color}`}>
                  <item.icon className="h-7 w-7" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <motion.div {...fadeIn}>
            <h2 className="text-4xl font-black tracking-tight mb-6">{p?.open_positions || 'Open Positions'}</h2>
            <div className="p-12 rounded-2xl border border-border bg-card">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{p?.no_positions || 'No positions available right now. Check back soon!'}</p>
              <p className="text-muted-foreground mt-4">
                {p?.send_resume || 'Send your CV to'}{' '}
                <a href="mailto:careers@creashop.com" className="text-accent font-semibold hover:underline">careers@creashop.com</a>
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
