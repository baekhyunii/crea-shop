'use client';

import { motion } from 'framer-motion';
import { Shield, Eye, Share2, Lock, Cookie, UserCheck, Mail } from 'lucide-react';
import { useLocale } from '@/i18n';
import Link from 'next/link';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function PrivacyPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.privacy as Record<string, string> | undefined;

  const collectItems = (p?.collect_items as string[] | undefined) || [];
  const useItems = (p?.use_items as string[] | undefined) || [];
  const rightsItems = (p?.rights_items as string[] | undefined) || [];

  const sections = [
    { icon: Eye, title: p?.collect_title || 'Information We Collect', content: null, items: collectItems },
    { icon: Share2, title: p?.use_title || 'How We Use Your Information', content: null, items: useItems },
    { icon: Share2, title: p?.share_title || 'Information Sharing', content: p?.share || '', items: [] },
    { icon: Lock, title: p?.security_title || 'Data Security', content: p?.security || '', items: [] },
    { icon: Cookie, title: p?.cookies_title || 'Cookies', content: p?.cookies || '', items: [] },
    { icon: UserCheck, title: p?.rights_title || 'Your Rights', content: null, items: rightsItems },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="container relative z-10 mx-auto px-4 py-24 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } }}>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6">{p?.title || 'Privacy Policy'}</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
            <p className="text-sm text-muted-foreground mt-4">{p?.last_updated || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div {...fadeIn} className="mb-12">
            <h2 className="text-2xl font-black tracking-tight mb-4">{p?.intro_title || 'Introduction'}</h2>
            <p className="text-muted-foreground leading-relaxed">{p?.intro || ''}</p>
          </motion.div>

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
                {section.items.length > 0 && (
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

          <motion.div {...fadeIn} className="mt-12 p-6 rounded-2xl border border-accent/20 bg-accent/5 text-center">
            <Mail className="h-6 w-6 text-accent mx-auto mb-3" />
            <h3 className="font-bold mb-2">{p?.contact_title || 'Contact Us'}</h3>
            <p className="text-sm text-muted-foreground">{p?.contact || ''}</p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
