import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Mail, Building2, CalendarCheck, X, Check } from 'lucide-react';
import type { ContactCtaSpreadData } from '../../types/booklet';
import { trackBookletEvent } from '../../lib/analytics';

interface ContactCtaSpreadProps {
  data: ContactCtaSpreadData;
  bookletId: string;
}

export function ContactCtaSpread({ data, bookletId }: ContactCtaSpreadProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(
    'I would like to arrange a private viewing and receive the architectural dossier.'
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    trackBookletEvent({
      bookletId,
      eventType: 'cta_submit',
      metadata: { agent: data.agentName, inquiryName: name },
    });
    setSubmitted(true);
  };

  return (
    <section className="rounded-2xl border border-brand-border bg-brand-surface p-6 sm:p-10 md:p-14 shadow-sm">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Left: Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="space-y-5 lg:col-span-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-accent">
            {data.sectionNumber}
          </p>
          <h2 className="font-display text-3xl font-normal leading-tight text-brand-text sm:text-4xl md:text-5xl">
            {data.heading}
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-brand-muted sm:text-base">
            {data.subheading}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setDrawerOpen(true);
              }}
              className="inline-flex items-center gap-2.5 rounded-full bg-brand-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition hover:brightness-110 active:scale-[0.98]"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>{data.ctaButtonLabel}</span>
            </button>

            <a
              href={`tel:${data.phone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-bg px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-text transition hover:border-brand-accent"
            >
              <Phone className="h-3.5 w-3.5 text-brand-accent" />
              <span>Call Direct</span>
            </a>

            <a
              href={`mailto:${data.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-bg px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-text transition hover:border-brand-accent"
            >
              <Mail className="h-3.5 w-3.5 text-brand-accent" />
              <span>Email</span>
            </a>
          </div>
        </motion.div>

        {/* Right: Agent / Brand Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="lg:col-span-6"
        >
          <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-bg p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <img
                src={data.agentPhotoUrl}
                alt={data.agentName}
                loading="lazy"
                className="h-24 w-24 shrink-0 rounded-full border-2 border-brand-accent/40 object-cover shadow-md sm:h-28 sm:w-28"
              />
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-accent">
                  {data.brokerageName}
                </span>
                <h3 className="font-display text-2xl font-medium text-brand-text sm:text-3xl">
                  {data.agentName}
                </h3>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-muted">
                  {data.agentTitle}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-brand-border pt-5 text-xs sm:text-sm text-brand-muted">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-accent" />
                <span>{data.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-accent" />
                <span>{data.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-brand-accent" />
                <span>{data.officeAddress}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive Inquiry Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between border-l border-brand-border bg-brand-surface p-6 sm:p-8 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-brand-border pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-accent">
                      Private Concierge
                    </p>
                    <h3 className="font-display text-2xl text-brand-text">
                      {data.ctaButtonLabel}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-muted hover:text-brand-text"
                    aria-label="Close inquiry drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {submitted ? (
                  <div className="mt-10 rounded-xl border border-brand-border bg-brand-bg p-6 text-center space-y-3">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-accent text-white">
                      <Check className="h-6 w-6" />
                    </div>
                    <h4 className="font-display text-2xl text-brand-text">
                      Inquiry Received
                    </h4>
                    <p className="text-sm text-brand-muted">
                      Thank you{name ? `, ${name}` : ''}. {data.agentName} will
                      respond privately with viewing availability.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-brand-muted">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text outline-none focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-brand-muted">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@privateoffice.com"
                        className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text outline-none focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-brand-muted">
                        Notes / Preferred Dates
                      </label>
                      <textarea
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text outline-none focus:border-brand-accent"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-brand-accent py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition hover:brightness-110"
                    >
                      Send Private Request
                    </button>
                  </form>
                )}
              </div>

              <p className="text-center text-[11px] text-brand-muted">
                Direct representation by {data.brokerageName}
              </p>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
