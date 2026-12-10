"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import SectionLabel from "@/components/ui/section-label";
import Field from "@/components/ui/field";
import FadeUp from "@/components/motion/fade-up";

const CONCIERGE_EMAIL = "concierge@elmoore.com";
const WHATSAPP_URL = "https://wa.me/2348000000000";
const INTERESTS = ["Buy-to-let assets", "Buy-to-sell assets", "Land banking", "Joint venture"];

type Form = { name: string; email: string; interest: string; message: string };
type Errors = Partial<Record<keyof Form, string>>;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please tell us your name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (f.message.trim().length < 10) e.message = "A sentence or two helps us route your inquiry.";
  return e;
}

export default function Helpdesk() {
  const [form, setForm] = useState<Form>({ name: "", email: "", interest: INTERESTS[0], message: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [opened, setOpened] = useState(false);

  const errors = validate(form);
  const shown = (k: keyof Form) => (touched[k] ? errors[k] : undefined);
  const bind = (k: keyof Form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
  });

  // No public inquiry endpoint exists yet, so the inquiry is composed in the
  // visitor's own mail app, addressed to the concierge desk.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errors).length) return;
    const subject = `Inquiry: ${form.interest} — ${form.name}`;
    const body = `${form.message}\n\n— ${form.name}\n${form.email}\nInterest: ${form.interest}`;
    window.location.href = `mailto:${CONCIERGE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <div className="pb-28">
      <div className="container pt-14 pb-12 md:pt-20 md:pb-20">
        <PageHeader
          label="Concierge & Support"
          title={["Personal support for", <span key="j">your <em>investment journey</em></span>]}
          intro="Talk to a senior investment consultant about a property, a title question or your portfolio. Every consultation is private."
        />
      </div>

      <div className="container grid gap-20 lg:grid-cols-12 lg:gap-8">
        {/* ── Reach us ── */}
        <div className="lg:col-span-6">
          <FadeUp trigger="mount" delay={0.2}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-6 border-y border-hairline py-7"
            >
              <span>
                <span className="ui-caps text-text-3">Immediate assistance</span>
                <span className="mt-2 block font-serif text-[min(clamp(calc(1rem_+_8px),2.4vw,2rem),var(--cap,100vw))] leading-tight font-light">
                  Message us on <em>WhatsApp</em>
                </span>
                <span className="mt-2 block text-callout text-text-2">
                  Real-time answers from our consultants during business hours.
                </span>
              </span>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-900 text-ivory transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-active:scale-95">
                <ArrowUpRight className="h-5 w-5" strokeWidth={1.5} />
              </span>
            </a>
          </FadeUp>

          <FadeUp trigger="mount" delay={0.3} className="mt-16">
            <SectionLabel className="mb-4">Email inquiry</SectionLabel>
            <h2 className="font-serif text-[min(clamp(calc(1rem_+_9.6px),2.6vw,2.2rem),var(--cap,100vw))] leading-tight font-light">
              Write to the <em>concierge desk</em>
            </h2>
            <form noValidate onSubmit={handleSubmit} className="mt-10 grid gap-7 sm:grid-cols-2">
              <Field label="Full name" error={shown("name")}>
                {(p) => <input {...p} {...bind("name")} type="text" autoComplete="name" className="field" />}
              </Field>
              <Field label="Email" error={shown("email")}>
                {(p) => <input {...p} {...bind("email")} type="email" autoComplete="email" className="field" />}
              </Field>
              <Field label="Interest" className="sm:col-span-2">
                {(p) => (
                  <select {...p} {...bind("interest")} className="field">
                    {INTERESTS.map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Message" error={shown("message")} className="sm:col-span-2">
                {(p) => <textarea {...p} {...bind("message")} rows={4} className="field resize-none" />}
              </Field>
              <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-footnote leading-relaxed text-text-3" role="status">
                  {opened
                    ? `Your email app should now be open. If not, write to ${CONCIERGE_EMAIL}.`
                    : "Opens your email app with the message ready to send."}
                </p>
                <button type="submit" className="pill pill-forest shrink-0">
                  <span>Compose email</span>
                </button>
              </div>
            </form>
          </FadeUp>
        </div>

        {/* ── Visit / call ── */}
        <div className="flex flex-col gap-12 lg:col-span-5 lg:col-start-8">
          <FadeUp trigger="mount" delay={0.25}>
            <div className="relative aspect-4/3 overflow-hidden bg-muted">
              <iframe
                title="Map showing El-Moore headquarters in the Central Business District, Abuja"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.0!2d7.49!3d9.05!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zOcKwMDMnMDAuMCJOIDfCsDI5JzI0LjAiRQ!5e0!3m2!1sen!2sng!4v1234567890"
                loading="lazy"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0 [filter:grayscale(0.85)_contrast(0.95)_sepia(0.12)]"
              />
            </div>
          </FadeUp>

          <FadeUp>
            <dl className="grid gap-8">
              <div>
                <dt className="ui-caps text-text-3">Headquarters</dt>
                <dd className="mt-2 font-serif text-[1.35rem] leading-snug font-light">
                  Plot 1242, El-Moore Plaza,
                  <br />
                  Central Business District, Abuja
                </dd>
              </div>
              <div className="grid gap-6 border-t border-hairline pt-8 sm:grid-cols-2">
                <div>
                  <dt className="ui-caps text-text-3">Call</dt>
                  <dd className="mt-2">
                    <span className="numeral text-[1.2rem]">+234 (0) 800 ELMOORE</span>
                  </dd>
                </div>
                <div>
                  <dt className="ui-caps text-text-3">Email</dt>
                  <dd className="mt-2">
                    <a href={`mailto:${CONCIERGE_EMAIL}`} className="text-body break-all hover:underline">
                      {CONCIERGE_EMAIL}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6 border-t border-hairline pt-8">
                <div>
                  <dt className="ui-caps text-text-3">Weekdays</dt>
                  <dd className="numeral mt-2 text-[1.1rem]">08:00 – 18:00</dd>
                </div>
                <div>
                  <dt className="ui-caps text-text-3">Weekends</dt>
                  <dd className="numeral mt-2 text-[1.1rem]">10:00 – 16:00</dd>
                </div>
              </div>
            </dl>
            <p className="mt-10 border-t border-hairline pt-6 text-footnote leading-relaxed text-text-3">
              El-Moore Real Estate is a registered brokerage under the Nigerian
              Investment Promotion Commission. All investment consultations are
              private and strictly by appointment.
            </p>
          </FadeUp>
        </div>
      </div>
    </div>
  );
}
