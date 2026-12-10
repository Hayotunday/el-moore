"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import SectionLabel from "@/components/ui/section-label";
import EmptyState from "@/components/ui/empty-state";
import Field from "@/components/ui/field";
import FadeUp from "@/components/motion/fade-up";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import { useFavorites } from "@/hooks/useFavorites";
import { listMyProperties, listMySales } from "@/lib/api/customer-portal";
import { formatCurrency, formatDate, getFullName, getInitials } from "@/lib/utils";
import type { Property, Sale } from "@/lib/api/types";

export default function ProfilePage() {
  const { user } = useAuth();
  const { open: openAuthDrawer } = useAuthDrawer();

  if (!user) {
    return (
      <div className="container py-24">
        <EmptyState
          label="Members"
          title="Sign in to view your profile."
          body="Manage your details, saved estates and purchases in one place."
          action={
            <button onClick={() => openAuthDrawer("signin")} className="pill pill-forest">
              <span>Sign in</span>
            </button>
          }
        />
      </div>
    );
  }

  return <ProfileContent />;
}

type Form = { firstName: string; middleName: string; lastName: string; phone: string; dateOfBirth: string };

function ProfileContent() {
  const { user, logout, updateProfile } = useAuth();
  const { favorites } = useFavorites();

  const [portal, setPortal] = useState<{ properties: Property[]; sales: Sale[] } | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Form | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listMyProperties().catch(() => []), listMySales().catch(() => [])]).then(
      ([properties, sales]) => !cancelled && setPortal({ properties, sales }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) return null;

  const startEditing = () => {
    setForm({
      firstName: user.firstName ?? "",
      middleName: user.middleName ?? "",
      lastName: user.lastName ?? "",
      phone: user.phone ?? "",
      dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? "",
    });
    setEditing(true);
  };

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => (f ? { ...f, [k]: e.target.value } : f));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.firstName.trim() || !form.phone.trim()) {
      toast.error("First name and phone are required.");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim() || undefined,
        lastName: form.lastName.trim() || undefined,
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || undefined,
      });
      toast.success("Profile updated.");
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    toast.success("Signed out.");
  };

  const details = [
    { label: "Email", value: user.email ?? "—" },
    { label: "Phone", value: user.phone },
    ...(user.dateOfBirth ? [{ label: "Born", value: formatDate(user.dateOfBirth) }] : []),
    ...(user.createdAt ? [{ label: "Member since", value: formatDate(user.createdAt) }] : []),
  ];

  return (
    <div className="pb-28">
      <div className="container pt-14 pb-12 md:pt-20 md:pb-16">
        <PageHeader
          label="My Account"
          title={["Welcome,", <em key="n">{user.firstName}</em>]}
          aside={
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-900 font-serif text-xl text-ivory">
                {getInitials(user)}
              </span>
              <button onClick={handleSignOut} className="pill pill-ghost">
                <span>Sign out</span>
              </button>
            </div>
          }
        />
      </div>

      <div className="container grid gap-20 lg:grid-cols-12 lg:gap-8">
        {/* ── Details ── */}
        <section aria-labelledby="details-h" className="lg:col-span-5">
          <div className="mb-8 flex items-baseline justify-between">
            <SectionLabel>
              <span id="details-h">Your details</span>
            </SectionLabel>
            {!editing && (
              <button onClick={startEditing} className="ui-caps -my-3 inline-flex min-h-11 items-center text-text-2 underline-offset-4 hover:text-foreground hover:underline">
                Edit
              </button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {editing && form ? (
              <motion.form
                key="edit"
                onSubmit={handleSave}
                className="grid grid-cols-2 gap-x-5 gap-y-7"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
              >
                <Field label="First name">
                  {(p) => <input {...p} required autoComplete="given-name" value={form.firstName} onChange={set("firstName")} className="field" />}
                </Field>
                <Field label="Last name">
                  {(p) => <input {...p} autoComplete="family-name" value={form.lastName} onChange={set("lastName")} className="field" />}
                </Field>
                <Field label="Middle name" hint="Optional" className="col-span-2">
                  {(p) => <input {...p} autoComplete="additional-name" value={form.middleName} onChange={set("middleName")} className="field" />}
                </Field>
                <Field label="Phone">
                  {(p) => <input {...p} type="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} className="field" />}
                </Field>
                <Field label="Date of birth">
                  {(p) => <input {...p} type="date" autoComplete="bday" value={form.dateOfBirth} onChange={set("dateOfBirth")} className="field" />}
                </Field>
                <Field label="Email" hint="Contact support to change the email on your account." className="col-span-2">
                  {(p) => <input {...p} value={user.email ?? ""} disabled className="field opacity-60" />}
                </Field>
                <div className="col-span-2 flex justify-end gap-3">
                  <button type="button" onClick={() => setEditing(false)} disabled={saving} className="pill pill-ghost">
                    <span>Cancel</span>
                  </button>
                  <button type="submit" disabled={saving} className="pill pill-forest disabled:opacity-70">
                    <span>{saving ? "Saving…" : "Save changes"}</span>
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.dl
                key="view"
                className="border-t border-hairline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <div className="border-b border-hairline py-5">
                  <dt className="ui-caps text-caption text-text-3">Name</dt>
                  <dd className="mt-1.5 font-serif text-[1.35rem] font-light">{getFullName(user)}</dd>
                </div>
                {details.map((d) => (
                  <div key={d.label} className="flex items-baseline justify-between gap-6 border-b border-hairline py-4">
                    <dt className="ui-caps text-caption text-text-3">{d.label}</dt>
                    <dd className="truncate text-body">{d.value}</dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </AnimatePresence>
        </section>

        {/* ── Portfolio ── */}
        <div className="flex flex-col gap-20 lg:col-span-6 lg:col-start-7">
          <FadeUp trigger="mount" delay={0.2}>
            <Link
              href="/saved"
              className="group flex flex-wrap items-end justify-between gap-x-6 gap-y-4 bg-forest-900 p-8 text-ivory theme-dark"
            >
              <span>
                <span className="ui-caps text-text-3">Watchlist</span>
                <span className="mt-3 flex items-baseline gap-3">
                  <span className="numeral text-[3.5rem] leading-none text-gold">{favorites.length}</span>
                  <span className="label text-text-2">saved {favorites.length === 1 ? "estate" : "estates"}</span>
                </span>
              </span>
              <span className="ui-caps inline-flex items-center gap-2 text-ivory">
                View
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} />
              </span>
            </Link>
          </FadeUp>

          <section aria-labelledby="owned-h">
            <SectionLabel className="mb-6">
              <span id="owned-h">My properties</span>
            </SectionLabel>
            {!portal ? (
              <RowSkeleton />
            ) : portal.properties.length ? (
              <ul className="border-t border-hairline">
                {portal.properties.map((p) => (
                  <li key={p.id}>
                    <Link href={`/listings/${p.id}`} className="group flex items-baseline justify-between gap-6 border-b border-hairline py-5">
                      <span>
                        <span className="ui-caps block text-caption text-text-3">{p.location}</span>
                        <span className="mt-1 block font-serif text-[1.25rem] font-light underline-offset-4 decoration-1 group-hover:underline">
                          {p.title}
                        </span>
                      </span>
                      <span className="numeral whitespace-nowrap text-emphasis">{formatCurrency(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-y border-hairline py-6 text-body text-text-2">
                Properties you purchase with El-Moore will appear here.
              </p>
            )}
          </section>

          <section aria-labelledby="sales-h">
            <SectionLabel className="mb-6">
              <span id="sales-h">Purchase history</span>
            </SectionLabel>
            {!portal ? (
              <RowSkeleton />
            ) : portal.sales.length ? (
              <ul className="border-t border-hairline">
                {portal.sales.map((s) => (
                  <li key={s.id} className="flex items-baseline justify-between gap-6 border-b border-hairline py-5">
                    <span>
                      <span className="block text-body">
                        {s.saleType === "INSTALLMENT" ? "Installment plan" : "Outright purchase"}
                      </span>
                      {s.createdAt && (
                        <span className="ui-caps mt-1 block text-caption text-text-3">{formatDate(s.createdAt)}</span>
                      )}
                    </span>
                    <span className="numeral whitespace-nowrap">{formatCurrency(s.totalAmount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-y border-hairline py-6 text-body text-text-2">No purchases on record yet.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="h-14 animate-pulse bg-muted" />
      <div className="h-14 animate-pulse bg-muted" />
    </div>
  );
}
