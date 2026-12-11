import Link from "next/link";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import Parallax from "@/components/motion/parallax";
import FadeUp from "@/components/motion/fade-up";
import DrawLine from "@/components/motion/draw-line";
import Photo from "@/components/ui/photo";
import { photos } from "@/lib/photos";

const pillars = [
  {
    title: "Balance & Professionalism",
    body: "Every engagement — from a first inquiry to a closed sale — is handled with the same measured, professional standard, regardless of the size of the investment.",
  },
  {
    title: "Ambition & Market Leadership",
    body: "We pursue premium, high-value property offerings that reflect real market leadership, not just listings volume.",
  },
  {
    title: "Transparency & Integrity",
    body: "Verified titles, clear documentation, and honest positioning — the foundation of a real estate partner clients can trust with generational wealth.",
  },
];

const leadership = [
  "Managing Director",
  "General Manager",
  "Head of Sales & Acquisitions",
  "Head of Legal & Compliance",
];

export default function AboutUs() {
  return (
    <div className="theme-dark -mt-(--nav-h) bg-background pt-(--nav-h) text-foreground">
      {/* ── Philosophy ── */}
      {/* Fills the first screen below the navbar (svh: mobile toolbars never
          push the next section into view); the intro sits on the floor. */}
      <section className="container flex min-h-[calc(100svh-var(--nav-h))] flex-col pt-16 pb-14 md:pt-24 md:pb-20">
        <SectionLabel className="mb-8">Our Philosophy</SectionLabel>
        <RevealText
          as="h1"
          trigger="mount"
          lines={["Building wealth", <span key="c">through <em>curated</em></span>, "real estate"]}
          className="display text-[min(clamp(calc(1rem_+_28px),7vw,6.5rem),var(--cap,100vw))]"
        />
        <div className="mt-auto grid gap-10 pt-12 lg:grid-cols-12 lg:gap-8 lg:pt-16">
          <FadeUp trigger="mount" delay={0.35} className="lg:col-span-5 lg:col-start-8">
            <p className="body-editorial text-[1.05rem]">
              El-Moore Real Estate exists at the intersection of trust and
              opportunity — a partner for clients seeking verified, high-value
              property investment across Nigeria&apos;s fastest-growing districts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/listings" className="pill pill-ivory">
                View our portfolio
              </Link>
              <Link href="/helpdesk" className="pill pill-ghost">
                Speak with us
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

      <Parallax speed={40} className="overflow-hidden">
        <RevealImage
          src={photos.residenceDriveway.src}
          alt={photos.residenceDriveway.alt}
          quality={82}
          trigger="mount"
          delay={0.2}
          priority
          className="aspect-4/5 w-full sm:aspect-video md:aspect-[21/9]"
        />
      </Parallax>

      {/* ── Identity ── */}
      <section className="container grid gap-12 py-28 md:py-40 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionLabel className="mb-8">Our Identity</SectionLabel>
          <RevealText
            lines={["The mark", <em key="w">we build on</em>]}
            className="display text-[min(clamp(calc(1rem_+_22.4px),4.8vw,4.25rem),var(--cap,100vw))]"
          />
        </div>
        <FadeUp className="flex flex-col gap-5 lg:col-span-6 lg:col-start-7 lg:pt-16">
          <p className="body-editorial">
            Our brandmark is deliberate: dual curves sweeping around rising
            vertical forms. The curves reflect inclusivity and the seamless
            journey we provide clients; the towers represent premium,
            high-value property offerings and market ambition.
          </p>
          <p className="body-editorial">
            Together, the interplay of curve and line represents the
            transparency and integrity we build every client relationship on.
          </p>
        </FadeUp>

        <ol className="mt-8 grid gap-x-8 lg:col-span-12 lg:grid-cols-3">
          {pillars.map((p, i) => (
            <li key={p.title} className="border-t border-hairline pt-8 pb-10">
              <FadeUp delay={i * 0.1}>
                <span className="label text-gold">({String(i + 1).padStart(2, "0")})</span>
                <h3 className="mt-6 font-serif text-[min(clamp(calc(1rem_+_8px),2.2vw,1.9rem),var(--cap,100vw))] leading-[1.15] font-light italic">{p.title}</h3>
                <p className="mt-4 text-body leading-relaxed text-text-2">{p.body}</p>
              </FadeUp>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Verified, every time ── */}
      <section className="container grid items-center gap-12 pb-28 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <Parallax speed={50} className="lg:col-span-5">
          <RevealImage
            src={photos.officeTower.src}
            sizes="(min-width: 1024px) 42vw, 100vw"
            alt={photos.officeTower.alt}
            direction="right"
            className="aspect-4/5 w-full"
          />
        </Parallax>
        <div className="lg:col-span-6 lg:col-start-7">
          <SectionLabel className="mb-8">Our Standard</SectionLabel>
          <p className="numeral text-[min(clamp(calc(1rem_+_64px),12vw,10rem),var(--cap,100vw))] leading-none text-gold">100%</p>
          <RevealText
            lines={["Verified,", <em key="e">every time</em>]}
            className="display mt-6 text-[min(clamp(calc(1rem_+_19.2px),4vw,3.5rem),var(--cap,100vw))]"
          />
          <FadeUp className="mt-6">
            <p className="body-editorial max-w-[44ch]">
              Every property in our catalogue is titled and verified before it
              reaches a client — no exceptions.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ── Leadership ── */}
      <section className="container grid gap-12 pb-28 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionLabel className="mb-8">Our Team</SectionLabel>
          <RevealText lines={[<em key="l">Leadership</em>]} className="display text-[min(clamp(calc(1rem_+_22.4px),4.8vw,4.25rem),var(--cap,100vw))]" />
          <FadeUp className="mt-6">
            <p className="body-editorial max-w-[40ch]">
              The team responsible for every acquisition, sale and client
              relationship at El-Moore Real Estate.
            </p>
          </FadeUp>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <DrawLine />
          <ol>
            {leadership.map((role, i) => (
              <li
                key={role}
                className="flex items-baseline gap-6 border-b border-hairline py-6"
              >
                <span className="label w-10 shrink-0 text-text-3">({String(i + 1).padStart(2, "0")})</span>
                <span className="font-serif text-[min(clamp(calc(1rem_+_4px),2vw,1.6rem),var(--cap,100vw))] font-light">{role}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Closing ── */}
      <section className="relative isolate overflow-hidden">
        <Photo src={photos.residenceMarble.src} alt="" fill sizes="100vw" className="photo-grade -z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-forest-950/75" />
        <div className="container flex flex-col items-center py-32 text-center md:py-44">
          <SectionLabel className="mb-8">Private Concierge</SectionLabel>
          <RevealText
            lines={["Every story begins", <span key="c">with a <em>conversation</em></span>]}
            className="display text-[min(clamp(calc(1rem_+_22.4px),5vw,4.5rem),var(--cap,100vw))]"
            lineClassName="justify-center"
          />
          <FadeUp className="mt-8 flex flex-col items-center">
            <p className="body-editorial max-w-[46ch]">
              Let us curate your next high-value acquisition with the
              discretion you deserve.
            </p>
            <Link href="/helpdesk" className="pill pill-gold mt-10">
              Request a private consultation
            </Link>
          </FadeUp>
        </div>
      </section>
    </div>
  );
}
