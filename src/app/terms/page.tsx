'use client';

import { motion } from 'framer-motion';
import { FileText, ShoppingCart, Truck, RotateCcw, Shield, Scale, Bell } from 'lucide-react';
import { useLocale } from '@/i18n';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function TermsPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.terms as Record<string, string> | undefined;

  const orderItems = (p?.orders_items as string[] | undefined) || [];

  const sections = [
    { icon: FileText, title: p?.acceptance_title || 'Acceptance of Terms', content: p?.acceptance || '' },
    { icon: FileText, title: p?.accounts_title || 'User Accounts', content: p?.accounts || '' },
    { icon: ShoppingCart, title: p?.orders_title || 'Orders & Pricing', content: null, items: orderItems },
    { icon: Truck, title: p?.shipping_title || 'Shipping & Delivery', content: p?.shipping || '' },
    { icon: RotateCcw, title: p?.returns_title || 'Returns & Refunds', content: p?.returns || '' },
    { icon: Scale, title: p?.liability_title || 'Limitation of Liability', content: p?.liability || '' },
    { icon: FileText, title: p?.governing_title || 'Governing Law', content: p?.governing || '' },
    { icon: Bell, title: p?.changes_title || 'Changes to Terms', content: p?.changes || '' },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="container relative z-10 mx-auto px-4 py-24 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } }}>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6">{p?.title || 'Terms of Service'}</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
            <p className="text-sm text-muted-foreground mt-4">{p?.last_updated || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="space-y-12">
            {sections.map((section, i) => (
              <motion.div key={section.title} {...fadeIn} transition={{ delay: i * 0.05 }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                    <section.icon className="h-5 w-5 text-accent" />
                  </div>
                  <h2 className="text-xl font-black tracking-tight">{section.title}</h2>
                </div>
                {section.content && (
                  <p className="text-muted-foreground leading-relaxed text-sm">{section.content}</p>
                )}
                {section.items && section.items.length > 0 && (
                  <ul className="space-y-2 mt-3">
                    {section.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
