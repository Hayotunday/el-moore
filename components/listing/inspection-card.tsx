"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import Field from "@/components/ui/field";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useAuth } from "@/contexts/auth-context";
import { formatCurrency, getFullName } from "@/lib/utils";
import type { Property } from "@/lib/api/types";

type Form = { name: string; email: string; date: string; time: string };
type Errors = Partial<Record<keyof Form, string>>;

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

/** Inspections run Mon–Fri, 09:00–16:00, and can't be in the past. */
function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please tell us who's coming.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (!f.date) e.date = "Choose a date.";
  else {
    const day = new Date(`${f.date}T12:00:00`).getDay();
    if (f.date < todayISO()) e.date = "Choose a date from today onwards.";
    else if (day === 0 || day === 6) e.date = "Inspections run Monday to Friday.";
  }
  if (!f.time) e.time = "Choose a time.";
  else if (f.time < "09:00" || f.time > "16:00") e.time = "Between 09:00 and 16:00.";
  return e;
}

/**
 * Sticky booking card — the page's one gold action. Fields validate inline
 * once touched (not only on submit), and prefill from the signed-in user.
 */
export default function InspectionCard({ property }: { property: Property }) {
  const { user } = useAuth();
  // Only what the visitor typed is stored; untouched fields fall back to the
  // signed-in user's details, so no effect is needed to prefill them.
  const [typed, setTyped] = useState<Partial<Form>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  const form: Form = {
    name: typed.name ?? (user ? getFullName(user) : ""),
    email: typed.email ?? user?.email ?? "",
    date: typed.date ?? "",
    time: typed.time ?? "",
  };
  const errors = validate(form);
  const shown = (k: keyof Form) => (touched[k] ? errors[k] : undefined);

  const bind = (k: keyof Form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setTyped((t) => ({ ...t, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, date: true, time: true });
    if (Object.keys(errors).length) return;
    setSubmitted(true);
  };

  const unavailable = property.status === "SOLD";

  return (
    <aside className="theme-dark p-7 md:p-8" aria-label="Request an inspection">
      <p className="ui-caps text-text-3">Entry value</p>
      <p className="numeral mt-2 text-[min(calc(1rem_+_22.4px),9vw)] text-gold">{formatCurrency(property.price)}</p>

      <div className="hairline my-7 h-px" />

      <AnimatePresence mode="wait" initial={false}>
        {unavailable ? (
          <motion.div key="sold" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="font-serif text-xl font-light">This estate has been sold.</p>
            <p className="body-editorial mt-3 text-sm">
              Similar verified estates are listed below, and new ones are added regularly.
            </p>
          </motion.div>
        ) : !submitted ? (
          <motion.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <h2 className="font-serif text-[1.45rem] leading-tight font-light">
              Request an <em>inspection</em>
            </h2>

            <Field label="Full name" error={shown("name")}>
              {(p) => <input {...p} {...bind("name")} type="text" autoComplete="name" className="field" />}
            </Field>
            <Field label="Email" error={shown("email")}>
              {(p) => <input {...p} {...bind("email")} type="email" autoComplete="email" className="field" />}
            </Field>
            <div className="grid grid-cols-2 gap-5">
              <Field label="Date" error={shown("date")}>
                {(p) => <input {...p} {...bind("date")} type="date" min={todayISO()} className="field" />}
              </Field>
              <Field label="Time" error={shown("time")}>
                {(p) => <input {...p} {...bind("time")} type="time" min="09:00" max="16:00" step={1800} className="field" />}
              </Field>
            </div>

            <p className="flex items-start gap-2.5 text-footnote leading-relaxed text-text-2">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.75} />
              Inspections run Monday to Friday, 09:00 – 16:00, with a member of our team.
            </p>

            <button type="submit" className="pill pill-gold mt-1 w-full">
              <span>Request inspection</span>
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="done"
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-forest-950">
              <Check className="h-5 w-5" strokeWidth={2} />
            </span>
            <p className="mt-5 font-serif text-[1.45rem] leading-tight font-light">Request received.</p>
            <p className="body-editorial mt-3 text-sm">
              Our concierge team has received your request and will send a calendar invite to{" "}
              <span className="text-ivory">{form.email}</span> shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setTyped((t) => ({ ...t, date: "", time: "" }));
                setTouched({});
              }}
              className="ui-caps mt-4 inline-flex min-h-11 items-center text-text-2 underline-offset-4 hover:text-ivory hover:underline"
            >
              Schedule another
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
