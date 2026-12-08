'use client';

import { motion } from 'framer-motion';
import { ChevronRight, Package, Sparkles, UserPlus } from 'lucide-react';
import { useLocale } from '@/i18n';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function FAQPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.faq as Record<string, string> | undefined;

  const sections = [
    {
      title: p?.shopping_title || 'Shopping & Orders',
      icon: Package,
      items: [
        { q: p?.shipping_title || 'How long does shipping take?', a: p?.shipping_answer || '' },
        { q: p?.payment_title || 'What payment methods do you accept?', a: p?.payment_answer || '' },
      ],
    },
    {
      title: p?.deco_title || 'Products & Care',
      icon: Sparkles,
      items: [
        { q: p?.deco_materials_title || 'What materials do you offer?', a: p?.deco_materials_answer || '' },
        { q: p?.deco_returns_title || 'Can I return an item if it doesn’t fit my interior?', a: p?.deco_returns_answer || '' },
      ],
    },
    {
      title: p?.account_title || 'Account & Support',
      icon: UserPlus,
      items: [
        { q: p?.account_title_h || 'How do I create an account?', a: p?.account_answer || '' },
        { q: p?.track_title || 'How do I track my order?', a: p?.track_answer || '' },
      ],
    },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative py-20 bg-secondary/40 border-b border-border">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } }}>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">{p?.title || 'Frequently Asked Questions'}</h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="space-y-14">
            {sections.map((section, si) => (
              <motion.div key={section.title} {...fadeIn} transition={{ delay: si * 0.1 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                    <section.icon className="h-5 w-5 text-accent" />
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
                </div>
                <div className="space-y-3">
                  {section.items.map((faq, i) => (
                    <motion.details key={i} {...fadeIn} transition={{ delay: i * 0.05 }} className="group rounded-2xl border border-border bg-card overflow-hidden">
                      <summary className="flex items-center justify-between p-5 cursor-pointer font-semibold text-sm list-none hover:bg-secondary/40 transition-colors">
                        {faq.q}
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-open:rotate-90 transition-transform flex-shrink-0 ms-4" />
                      </summary>
                      <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
                    </motion.details>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
