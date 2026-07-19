"use client";

import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Activity, ArrowDown, ArrowUpRight, BadgeCheck, Brain, CalendarDays, ChevronDown, CircleUserRound, Dna, HeartPulse, Menu, Microscope, ScanLine, ShieldCheck, Stethoscope, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { AnatomyCanvas } from "@/components/anatomy/anatomy-canvas";
import { AppointmentDialog, PortalDialog } from "@/components/experience-dialogs";
import { useLanguage } from "@/components/language-provider";
import { Preloader } from "@/components/preloader";
import { localeCookie } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

const programIcons = [Microscope, Activity, Dna, Brain, HeartPulse];

export function NurayaExperience() {
  const root = useRef<HTMLElement>(null);
  const sceneProgress = useRef(0);
  const { copy, locale, opposite } = useLanguage();
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const medicalUi = locale === "ar"
    ? { baseline: "خط الأساس الصحي", live: "سياق مباشر", program: "برنامج سريري", care: "مرحلة الرعاية", profile: "ملف تصوري موثق", environment: "بيئة الرعاية" }
    : { baseline: "PATIENT BASELINE", live: "LIVE CONTEXT", program: "CLINICAL PROGRAM", care: "CARE PHASE", profile: "VERIFIED CONCEPT PROFILE", environment: "CARE ENVIRONMENT" };

  const switchLocale = () => {
    document.cookie = `${localeCookie}=${opposite}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.classList.add("locale-leave");
    window.setTimeout(() => {
      window.location.assign(`/${opposite}${window.location.hash}`);
    }, 360);
  };

  useLayoutEffect(() => {
    if (!root.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const phases = gsap.utils.toArray<HTMLElement>(".hero-copy-phase");
      const systemMarkers = gsap.utils.toArray<HTMLElement>(".system-marker");
      gsap.set(phases, { autoAlpha: 0, y: 50, filter: "blur(12px)" });
      gsap.set(phases[0], { autoAlpha: 1, y: 0, filter: "blur(0px)" });
      gsap.set(systemMarkers, { opacity: 0.24, scale: 0.96 });
      gsap.set(systemMarkers[0], { opacity: 1, scale: 1 });

      if (!reduced) {
        gsap.fromTo(".hero-ui-enter", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, delay: 1.15, ease: "power3.out" });

        const hero = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".anatomy-hero",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.15,
            onUpdate: (self) => { sceneProgress.current = self.progress; },
          },
        });

        phases.forEach((phase, index) => {
          const at = index;
          if (index > 0) {
            hero.to(phases[index - 1], { autoAlpha: 0, y: -54, filter: "blur(14px)", duration: 0.23 }, at)
              .to(systemMarkers[index - 1], { opacity: 0.24, scale: 0.96, duration: 0.18 }, at)
              .fromTo(phase, { autoAlpha: 0, y: 54, filter: "blur(14px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.23 }, at)
              .to(systemMarkers[index], { opacity: 1, scale: 1, duration: 0.22 }, at);
          }
          if (index < phases.length - 1) hero.to(phase, { autoAlpha: 1, duration: 0.64 }, at + 0.26);
        });
        hero.to(phases.at(-1)!, { autoAlpha: 0, y: -45, filter: "blur(12px)", duration: 0.24 }, phases.length)
          .to(".hero-interface", { autoAlpha: 0, duration: 0.25 }, "<")
          .to(".body-system-rail", { autoAlpha: 0, x: locale === "ar" ? -24 : 24, duration: 0.25 }, "<")
          .to(".anatomy-hero-stage", { backgroundColor: "#FBF9F5", duration: 0.45 }, "<0.05");

        gsap.to(".clinical-reticle", { rotate: 270 * (locale === "ar" ? -1 : 1), scale: 1.18, ease: "none", scrollTrigger: { trigger: ".anatomy-hero", start: "top top", end: "bottom bottom", scrub: 1 } });

        const manifestoWords = gsap.utils.toArray<HTMLElement>(".manifesto-word");
        gsap.fromTo(manifestoWords, { opacity: 0.12, y: 24 }, {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: ".philosophy-title", start: "top 78%", end: "bottom 46%", scrub: 0.8 },
        });

        gsap.from(".philosophy-fact", {
          y: 60,
          opacity: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".philosophy-facts", start: "top 84%" },
        });

        gsap.fromTo(".baseline-wave-path", { strokeDashoffset: 980 }, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: ".clinical-baseline", start: "top 86%", end: "bottom 38%", scrub: 1 },
        });
        gsap.fromTo(".baseline-metric", { y: 28, opacity: 0 }, {
          y: 0,
          opacity: 1,
          stagger: 0.09,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".clinical-baseline", start: "top 75%" },
        });

        const media = gsap.matchMedia();
        media.add("(min-width: 901px)", () => {
          const track = root.current?.querySelector<HTMLElement>(".program-track");
          if (!track) return;
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
          gsap.to(track, {
            x: () => locale === "ar" ? distance() : -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: ".program-cinema",
              start: "top top",
              end: () => `+=${distance() * 1.15}`,
              pin: ".program-stage",
              scrub: 1.05,
              invalidateOnRefresh: true,
            },
          });
        });

        const scans = gsap.utils.toArray<HTMLElement>(".diagnostic-card");
        if (scans.length) {
          gsap.set(scans.slice(1), { autoAlpha: 0, y: 48, scale: 0.92 });
          const scanTimeline = gsap.timeline({
            scrollTrigger: { trigger: ".diagnostics-cinema", start: "top top", end: "+=300%", pin: ".diagnostics-stage", scrub: 1.1 },
          });
          scans.forEach((card, index) => {
            if (index === 0) return;
            scanTimeline.to(scans[index - 1], { autoAlpha: 0, y: -44, scale: 1.05, duration: 0.42 })
              .to(card, { autoAlpha: 1, y: 0, scale: 1, duration: 0.56 }, "<0.16");
          });
        }

        gsap.fromTo(".diagnostic-body-map", { scale: 0.72, opacity: 0, filter: "blur(14px)" }, {
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          ease: "none",
          scrollTrigger: { trigger: ".diagnostics-cinema", start: "top 85%", end: "top 25%", scrub: 1 },
        });

        gsap.fromTo(".care-path-progress", { scaleY: 0 }, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".journey-list", start: "top 72%", end: "bottom 70%", scrub: 1 },
        });

        gsap.utils.toArray<HTMLElement>(".journey-step").forEach((step) => {
          gsap.fromTo(step, { opacity: 0.18, y: 50 }, {
            opacity: 1,
            y: 0,
            scrollTrigger: { trigger: step, start: "top 82%", end: "top 42%", scrub: 0.75 },
          });
        });

        gsap.utils.toArray<HTMLElement>(".specialist-card").forEach((card, index) => {
          const image = card.querySelector(".specialist-image");
          gsap.fromTo(card, { y: 100, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, delay: index * 0.08, ease: "power4.out", scrollTrigger: { trigger: card, start: "top 88%" } });
          if (image) gsap.fromTo(image, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 1 } });
        });

        gsap.fromTo(".facility-image", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".facility", start: "top bottom", end: "bottom top", scrub: 1 } });
        gsap.fromTo(".facility-clinical-hud", { y: 54, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".facility", start: "top 55%" } });
        gsap.fromTo(".final-orbit", { rotate: -20, scale: 0.65 }, { rotate: 160, scale: 1.2, ease: "none", scrollTrigger: { trigger: ".final-invitation", start: "top bottom", end: "bottom top", scrub: 1 } });
        gsap.fromTo(".final-ecg-path", { strokeDashoffset: 760 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".final-invitation", start: "top 75%", end: "center 40%", scrub: 1 } });

        const magnetic = gsap.utils.toArray<HTMLElement>(".magnetic");
        const listeners = magnetic.map((item) => {
          const move = (event: PointerEvent) => {
            const bounds = item.getBoundingClientRect();
            gsap.to(item, { x: (event.clientX - bounds.left - bounds.width / 2) * 0.12, y: (event.clientY - bounds.top - bounds.height / 2) * 0.12, duration: 0.3, ease: "power2.out" });
          };
          const leave = () => gsap.to(item, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, .35)" });
          item.addEventListener("pointermove", move);
          item.addEventListener("pointerleave", leave);
          return () => { item.removeEventListener("pointermove", move); item.removeEventListener("pointerleave", leave); };
        });

        return () => {
          media.revert();
          listeners.forEach((remove) => remove());
        };
      } else {
        sceneProgress.current = 0.28;
        gsap.set(phases, { autoAlpha: 0 });
        gsap.set(phases[0], { autoAlpha: 1, y: 0, filter: "none" });
      }
    }, root);

    return () => ctx.revert();
  }, [locale]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main ref={root} className="nuraya-page">
      <Preloader />
      <AnatomyCanvas progress={sceneProgress} locale={locale} />

      <header className="site-header hero-ui-enter">
        <a href="#top" className="brand" aria-label="Nuraya Longevity home">
          <Image src="/nuraya-mark.svg" width={48} height={48} alt="" priority />
          <span><b>NURAYA</b><small>ADVANCED MEDICAL CENTER / نورايا</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <a href="#philosophy">{copy.nav.philosophy}</a>
          <a href="#programs">{copy.nav.programs}</a>
          <a href="#diagnostics">{copy.nav.diagnostics}</a>
          <a href="#specialists">{copy.nav.specialists}</a>
        </nav>
        <div className="header-actions">
          <button className="language-switch" type="button" onClick={switchLocale}>{copy.nav.switch}</button>
          <button className="portal-trigger" type="button" onClick={() => setPortalOpen(true)}><CircleUserRound />{copy.nav.signIn}</button>
          <button className="book-trigger magnetic" type="button" onClick={() => setAppointmentOpen(true)}><CalendarDays />{copy.nav.book}</button>
          <button className="menu-trigger" type="button" onClick={() => setMenuOpen(true)} aria-label={copy.nav.menu}><Menu /></button>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" onClick={closeMenu} aria-label={copy.nav.close}><X /></button>
        <nav>
          <a href="#philosophy" onClick={closeMenu}>{copy.nav.philosophy}</a>
          <a href="#programs" onClick={closeMenu}>{copy.nav.programs}</a>
          <a href="#diagnostics" onClick={closeMenu}>{copy.nav.diagnostics}</a>
          <a href="#specialists" onClick={closeMenu}>{copy.nav.specialists}</a>
        </nav>
        <button type="button" onClick={() => { closeMenu(); setPortalOpen(true); }}>{copy.nav.signIn}</button>
        <button type="button" onClick={() => { closeMenu(); setAppointmentOpen(true); }}>{copy.nav.book}<ArrowUpRight /></button>
      </div>

      <section id="top" className="anatomy-hero">
        <div className="anatomy-hero-stage">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-interface hero-ui-enter">
            <span className="hero-coordinate">RIYADH / ADVANCED MEDICINE</span>
            <div className="hero-vitals"><i><b /></i><span>HUMAN ATLAS / LIVE</span></div>
            <span className="hero-count">01 — 05</span>
          </div>
          <div className="clinical-reticle hero-ui-enter" aria-hidden="true"><i /><i /><b /></div>
          <div className="body-system-rail hero-ui-enter" aria-hidden="true">
            {copy.hero.phases.map((phase, index) => <span className="system-marker" title={phase.kicker} key={phase.phase}><b>0{index + 1}</b><i /></span>)}
          </div>
          <div className="hero-phases">
            {copy.hero.phases.map((phase, index) => (
              <article className={`hero-copy-phase hero-copy-${index}`} key={phase.phase}>
                <p>{phase.kicker}</p>
                <h1><span>{phase.title}</span><em>{phase.accent}</em></h1>
                <div><span>0{index + 1}</span><p>{phase.body}</p></div>
              </article>
            ))}
          </div>
          <a className="hero-scroll hero-ui-enter" href="#philosophy"><span>{copy.hero.scroll}</span><i /><ArrowDown /></a>
          <div className="hero-medical-note hero-ui-enter"><ShieldCheck /><span>FICTIONAL MEDICAL CONCEPT<br />NO DATA COLLECTED</span></div>
        </div>
      </section>

      <section id="philosophy" className="philosophy section-light">
        <div className="section-kicker"><span>{copy.philosophy.kicker}</span><i /></div>
        <div className="clinical-baseline" aria-hidden="true">
          <div className="baseline-status"><Stethoscope /><span>{medicalUi.baseline}</span><i /><b>{medicalUi.live}</b></div>
          <svg viewBox="0 0 980 130" preserveAspectRatio="none">
            <path className="baseline-grid-line" d="M0 65H980" />
            <path className="baseline-wave-path" pathLength="980" d="M0 65H110L132 62L150 68L168 64H228L244 61L259 66L278 65H350L370 60L386 70L404 65H470L492 65L505 20L523 112L541 65H620L644 61L662 69L680 65H742L760 62L778 68L798 65H850L870 63L890 67L910 65H980" />
          </svg>
          <div className="baseline-metrics">
            {copy.philosophy.facts.map((fact, index) => <span className="baseline-metric" key={fact.label}><small>0{index + 1}</small><b>{fact.value}</b><i>{fact.label}</i></span>)}
          </div>
        </div>
        <h2 className="philosophy-title">
          {copy.philosophy.title.split(" ").map((word, index) => <span className="manifesto-word" key={`${word}-${index}`}>{word}</span>)}
        </h2>
        <div className="philosophy-bottom">
          <p>{copy.philosophy.body}</p>
          <div className="philosophy-facts">
            {copy.philosophy.facts.map((fact) => <div className="philosophy-fact" key={fact.label}><strong>{fact.value}</strong><span>{fact.label}</span></div>)}
          </div>
        </div>
      </section>

      <section id="programs" className="programs-prologue section-light">
        <div className="section-kicker"><span>{copy.programs.kicker}</span><i /></div>
        <div className="prologue-grid"><h2>{copy.programs.title}</h2><p>{copy.programs.intro}</p></div>
      </section>

      <section className="program-cinema">
        <div className="program-stage">
          <div className="program-track">
            {copy.programs.items.map((program, index) => {
              const ProgramIcon = programIcons[index];
              return <article className={`program-panel program-panel-${index}`} key={program.title}>
                <div className="program-atmosphere" aria-hidden="true"><i /><i /><i /></div>
                <ProgramIcon className="program-medical-icon" aria-hidden="true" />
                <div className="program-clinical-scan" aria-hidden="true">
                  <span className="scan-corners" />
                  <ScanLine />
                  <div><b>0{index + 1}</b><i /><small>{medicalUi.program}</small></div>
                  <svg viewBox="0 0 240 74" preserveAspectRatio="none"><path d="M0 38H35L48 33L62 43L76 38H101L111 6L125 68L139 38H168L181 32L195 45L208 38H240" /></svg>
                </div>
                <span className="program-number">{program.number}</span>
                <div className="program-copy"><p>{program.meta}</p><h3>{program.title}</h3><div><span>{program.number} / 05</span><p>{program.text}</p></div></div>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section id="diagnostics" className="diagnostics-prologue section-dark">
        <div className="section-kicker"><span>{copy.diagnostics.kicker}</span><i /></div>
        <div className="prologue-grid"><h2>{copy.diagnostics.title}</h2><p>{copy.diagnostics.body}</p></div>
      </section>

      <section className="diagnostics-cinema section-dark">
        <div className="diagnostics-stage">
          <div className="diagnostic-radar" aria-hidden="true"><i /><i /><i /><b /></div>
          <div className="diagnostic-body-map" aria-hidden="true">
            <span className="map-head" /><span className="map-neck" /><span className="map-thorax" /><span className="map-pelvis" />
            <i className="map-spine" /><i className="map-scanline" /><b className="map-focus" />
          </div>
          {copy.diagnostics.scans.map((scan, index) => (
            <article className="diagnostic-card" key={scan.label}>
              <span>{scan.value}</span>
              <h3>{scan.label}</h3>
              <p>{scan.detail}</p>
              <div className="diagnostic-chart" aria-hidden="true">{Array.from({ length: 18 }, (_, item) => <i key={item} style={{ height: `${18 + ((item * 17 + index * 11) % 64)}%` }} />)}</div>
              <small>CONTEXT STREAM / 0{index + 1}</small>
            </article>
          ))}
          <div className="diagnostics-labels" aria-hidden="true"><span>NEURAL</span><span>METABOLIC</span><span>RHYTHM</span></div>
        </div>
      </section>

      <section className="journey section-light">
        <div className="section-kicker"><span>{copy.journey.kicker}</span><i /></div>
        <div className="journey-layout">
          <div className="journey-sticky"><h2>{copy.journey.title}</h2><div className="journey-pulse" aria-hidden="true"><i /><b /></div></div>
          <div className="journey-list">
            <div className="care-path-line" aria-hidden="true"><i className="care-path-progress" /></div>
            {copy.journey.steps.map((step, index) => <article className="journey-step" key={step.title}><span>{step.number}</span><div><small><BadgeCheck /> {medicalUi.care} / 0{index + 1}</small><h3>{step.title}</h3><p>{step.text}</p></div><ArrowUpRight /></article>)}
          </div>
        </div>
      </section>

      <section id="specialists" className="specialists section-ice">
        <div className="section-kicker"><span>{copy.specialists.kicker}</span><i /></div>
        <div className="specialists-heading"><h2>{copy.specialists.title}</h2><p>{copy.specialists.intro}</p></div>
        <div className="specialist-grid">
          {copy.specialists.people.map((person, index) => (
            <article className="specialist-card" key={person.name}>
              <div className="specialist-frame"><Image className="specialist-image" src={person.image} alt={person.name} fill sizes="(max-width: 800px) 90vw, 31vw" /><span>0{index + 1}</span><i /><b className="specialist-scanline" /></div>
              <div className="specialist-copy"><p>{person.role}</p><h3>{person.name}</h3><span>{person.focus}</span><small><ShieldCheck /> {medicalUi.profile}</small></div>
            </article>
          ))}
        </div>
      </section>

      <section className="facility">
        <Image className="facility-image" src="/images/facility-nuraya.webp" alt="Fictional Nuraya Longevity reception interior" fill sizes="100vw" />
        <div className="facility-wash" />
        <div className="facility-copy"><p>{copy.facility.kicker}</p><h2>{copy.facility.title}</h2><span>{copy.facility.body}</span></div>
        <div className="facility-clinical-hud" aria-hidden="true"><span><i />{medicalUi.environment}</span><b>04</b><ScanLine /></div>
        <div className="facility-details">{copy.facility.details.map((detail) => <span key={detail}>{detail}</span>)}</div>
      </section>

      <section className="faq section-light">
        <div className="section-kicker"><span>{copy.faq.kicker}</span><i /></div>
        <div className="faq-layout"><h2>{copy.faq.title}</h2><div className="faq-list">{copy.faq.items.map((item, index) => <details key={item.question}><summary><span>0{index + 1}</span>{item.question}<ChevronDown /></summary><p>{item.answer}</p></details>)}</div></div>
      </section>

      <section className="final-invitation section-dark">
        <div className="final-orbit" aria-hidden="true"><i /><i /><i /></div>
        <svg className="final-ecg" viewBox="0 0 760 140" preserveAspectRatio="none" aria-hidden="true"><path className="final-ecg-path" pathLength="760" d="M0 72H128L152 66L176 78L199 72H286L310 12L338 128L365 72H470L493 62L520 82L548 72H760" /></svg>
        <p>{copy.final.kicker}</p>
        <h2>{copy.final.title}</h2>
        <span>{copy.final.body}</span>
        <div><button className="final-primary magnetic" type="button" onClick={() => setAppointmentOpen(true)}>{copy.final.book}<CalendarDays /></button><button className="final-secondary magnetic" type="button" onClick={() => setPortalOpen(true)}>{copy.final.signIn}<ArrowUpRight /></button></div>
      </section>

      <footer className="site-footer section-dark">
        <div className="footer-brand"><Image src="/nuraya-mark.svg" width={58} height={58} alt="" /><div><b>NURAYA</b><span>{copy.footer.concept}</span></div></div>
        <div className="footer-contact"><span>{copy.footer.location}</span><a href="mailto:hello@nuraya.example">{copy.footer.email}</a></div>
        <p>{copy.footer.disclaimer}</p>
        <div className="footer-bottom"><span>{copy.footer.rights}</span><div className="zs-credit"><span>CONCEPT BY</span><Image src="/zs-credit.svg" alt="ZS Digitals" width={128} height={36} /></div><a href="#top">BACK TO TOP <ArrowUpRight /></a></div>
      </footer>

      <AppointmentDialog open={appointmentOpen} onOpenChange={setAppointmentOpen} />
      <PortalDialog open={portalOpen} onOpenChange={setPortalOpen} />
    </main>
  );
}
