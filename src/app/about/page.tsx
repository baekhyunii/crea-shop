'use client';

import { motion } from 'framer-motion';
import { Heart, Sparkles, Users, Award, Truck, Star } from 'lucide-react';
import { useLocale } from '@/i18n';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function AboutPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.about as Record<string, string> | undefined;

  const stats = [
    { icon: Users, value: '25,000+', label: p?.customers || 'Happy Customers' },
    { icon: Award, value: '4,500+', label: p?.products_sold || 'Decor Pieces' },
    { icon: Truck, value: '58', label: p?.wilayas_served || 'Wilayas Served' },
    { icon: Star, value: '4.9/5', label: p?.avg_rating || 'Customer Rating' },
  ];

  const values = [
    { icon: Award, title: p?.quality || 'Curated Quality', desc: p?.quality_desc || '', color: 'text-accent bg-accent/10' },
    { icon: Heart, title: p?.trust || 'Timeless Design', desc: p?.trust_desc || '', color: 'text-rose-500 bg-rose-500/10' },
    { icon: Sparkles, title: p?.speed || 'Careful Delivery', desc: p?.speed_desc || '', color: 'text-amber-600 bg-amber-500/10' },
    { icon: Users, title: p?.community || 'Warm Living', desc: p?.community_desc || '', color: 'text-emerald-600 bg-emerald-500/10' },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative py-20 bg-secondary/40 border-b border-border">
        <div className="container mx-auto px-4 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } }}>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight mb-5">{p?.title || 'About CREA SHOP'}</h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="mx-auto w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-3">
                  <stat.icon className="h-5 w-5 text-accent" />
                </div>
                <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div {...fadeIn} className="text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tight">{p?.mission_title || 'Our Mission'}</h2>
          </motion.div>
          <motion.p {...fadeIn} className="text-muted-foreground text-lg leading-relaxed text-center">{p?.mission || ''}</motion.p>
        </div>
      </section>

      <section className="py-20 bg-secondary/40">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div {...fadeIn} className="text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tight">{p?.story_title || 'Our Story'}</h2>
          </motion.div>
          <div className="space-y-5 text-muted-foreground leading-relaxed">
            <p>{p?.story_p1 || ''}</p>
            <p>{p?.story_p2 || ''}</p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div {...fadeIn} className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight">{p?.values_title || 'Our Values'}</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {values.map((item, i) => (
              <motion.div key={item.title} {...fadeIn} transition={{ delay: i * 0.1 }} className="p-8 rounded-2xl border border-border bg-card">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
