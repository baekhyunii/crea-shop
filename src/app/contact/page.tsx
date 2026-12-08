'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, MessageSquare, Send } from 'lucide-react';
import { useLocale } from '@/i18n';
import { useState } from 'react';

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

export default function ContactPage() {
  const { t } = useLocale();
  const p = (t as Record<string, Record<string, unknown>>).pages?.contact as Record<string, string> | undefined;
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => setStatus('sent'), 1500);
  };

  const contactInfo = [
    { icon: MapPin, label: p?.address_label || 'Address', value: p?.address || '123 Rue Didouche Mourad, Alger, Algérie', color: 'text-blue-500 bg-blue-500/10' },
    { icon: Phone, label: p?.phone_label || 'Phone', value: p?.phone || '+213 XXX XXX XXX', color: 'text-green-500 bg-green-500/10' },
    { icon: Mail, label: p?.email_label || 'Email', value: p?.email || 'contact@creashop.com', color: 'text-amber-500 bg-amber-500/10' },
    { icon: Clock, label: p?.hours_label || 'Business Hours', value: p?.hours || 'Sun - Thu: 9:00 AM - 7:00 PM', color: 'text-purple-500 bg-purple-500/10' },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent" />
        <div className="container relative z-10 mx-auto px-4 py-24 text-center">
          <motion.div {...{ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } }}>
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6">{p?.title || 'Contact Us'}</h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">{p?.subtitle || ''}</p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 max-w-6xl mx-auto">
            {/* Contact Info */}
            <div>
              <motion.div {...fadeIn}>
                <h2 className="text-3xl font-black tracking-tight mb-8">{p?.info_title || 'Contact Information'}</h2>
                <div className="space-y-6">
                  {contactInfo.map((info) => (
                    <div key={info.label} className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${info.color}`}>
                        <info.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{info.label}</h3>
                        <p className="text-muted-foreground text-sm mt-0.5">{info.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div {...fadeIn} className="mt-10 p-6 rounded-2xl border border-accent/20 bg-accent/5">
                <div className="flex items-center gap-3 mb-3">
                  <MessageSquare className="h-5 w-5 text-accent" />
                  <h3 className="font-bold">{p?.whatsapp_title || 'WhatsApp'}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{p?.whatsapp_desc || 'Chat with us directly on WhatsApp for quick support and orders.'}</p>
              </motion.div>
            </div>

            {/* Contact Form */}
            <motion.div {...fadeIn}>
              <h2 className="text-3xl font-black tracking-tight mb-8">{p?.form_title || 'Send Us a Message'}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{p?.name || 'Full Name'}</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={p?.name_placeholder || 'Your name'}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{t.checkout.email}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={p?.email_placeholder || 'your@email.com'}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{p?.subject || 'Subject'}</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder={p?.subject_placeholder || 'How can we help?'}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">{p?.message || 'Message'}</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={p?.message_placeholder || 'Tell us more...'}
                    rows={5}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-sm outline-none focus:ring-2 focus:ring-accent/50 resize-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full px-6 py-3 bg-accent text-white rounded-xl font-semibold hover:bg-accent/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {status === 'sent' ? (
                    `✓ ${p?.sent || 'Message sent!'}`
                  ) : status === 'sending' ? (
                    p?.sending || 'Sending...'
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {p?.send || 'Send Message'}
                    </>
                  )}
                </button>
                {status === 'error' && (
                  <p className="text-red-500 text-sm text-center">{p?.failed || 'Failed to send message.'}</p>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
