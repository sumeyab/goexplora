'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, Wallet, Sparkles, SlidersHorizontal, PiggyBank, MousePointerClick, CheckCircle2 } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';

// Custom Hook Component for 60fps Modern Scroll Animations
function FadeInView({ children, delay = 0, direction = "up" }: { children: React.ReactNode, delay?: number, direction?: "up" | "left" | "right" }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.15, rootMargin: "50px" });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const getTransform = () => {
    if (isVisible) return "translate-x-0 translate-y-0 scale-100";
    if (direction === "up") return "translate-y-12 scale-[0.98]";
    if (direction === "left") return "-translate-x-12 scale-100";
    if (direction === "right") return "translate-x-12 scale-100";
    return "";
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-[1200ms] shadow-sm ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-forwards ${isVisible ? 'opacity-100' : 'opacity-0'
        } ${getTransform()}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const HERO_IMAGES = [
  "/hero-images/barcelona.jpg",
  "/hero-images/budapest.jpg",
  "/hero-images/paris.jpg",
  "/hero-images/rome.jpg",
];

import { HeroDemo } from './_components/hero-demo';

export default function Home() {
  return (
    <div className="landing-page bg-background text-foreground selection:bg-primary/30">
      {/* ═══════════════════════════════════════════════
          SECTION 1 — HERO (Dynamic Mobile Split Layout)
          ═══════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-20 lg:pt-0">
        {/* Soft Warm Gradient Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="absolute top-1/4 -left-64 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />



        {/* Center Content: Two Columns */}
        <div className="relative z-10 container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center h-full">

          {/* Left Column: Text & CTA */}
          <div className="text-left mt-12 lg:mt-0 order-2 lg:order-1">
            <FadeInView delay={0} direction="left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" /> Planificateur de voyage IA
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold text-foreground tracking-tighter leading-[1.05] mb-6">
                L'IA qui planifie vos voyages <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                  selon votre budget.
                </span>
              </h1>
            </FadeInView>

            <FadeInView delay={200} direction="left">
              <p className="text-lg md:text-xl text-muted-foreground max-w-lg font-light mb-10 leading-relaxed">
                Fini les 15 onglets ouverts et la charge mentale. Saisissez votre budget total, choisissez votre ambiance, et obtenez 3 combos "Vol + Hôtel" clés en main.
              </p>
            </FadeInView>

            <FadeInView delay={400} direction="left">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Link
                  href="/planner"
                  className="group w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-full overflow-hidden transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(224,122,95,0.25)]"
                >
                  <span className="relative z-10 flex items-center gap-2 text-base">
                    Créer mon voyage sur mesure <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                  100% Gratuit. Sans inscription.
                </div>
              </div>
            </FadeInView>
          </div>

          {/* Right Column: Dynamic Mobile Mockup */}
          <div className="order-1 lg:order-2 flex justify-center lg:justify-end relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-primary/5 to-secondary/10 rounded-full blur-3xl -z-10" />
            <FadeInView delay={600} direction="up">
              {/* The mockup runs the visual loop */}
              <div className="transform transition-transform duration-1000 rotate-[-2deg] hover:rotate-0">
                <HeroDemo />
              </div>
            </FadeInView>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 2 — THE EXPLORA PROMISE (PRD Value Props)
          ═══════════════════════════════════════════════ */}
      <section className="py-32 relative bg-background overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center mb-24 max-w-3xl mx-auto">
            <FadeInView>
              <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-8 tracking-tight">Oubliez la charge mentale.</h2>
            </FadeInView>
            <FadeInView delay={200}>
              <p className="text-muted-foreground text-xl md:text-2xl font-light">
                Plus besoin d'ouvrir 15 onglets pour comparer vols, hôtels et activités. Donnez une enveloppe globale et laissez la magie opérer.
              </p>
            </FadeInView>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            {[
              {
                title: "Zéro Prompt, 100% Guidé",
                desc: "Pas de longues phrases à taper. Seulement quelques questions simples (oui/non) pour comprendre vos envies.",
                icon: <Sparkles className="w-10 h-10" />
              },
              {
                title: "Le Budget au Centre",
                desc: "L'algorithme répartit dynamiquement l'enveloppe entre le vol, le logement et les activités. Le prix affiché est le vrai prix final.",
                icon: <Wallet className="w-10 h-10" />
              },
              {
                title: "Compromis Transparents",
                desc: "Si une destination dépasse le budget, nous ne bloquons pas : nous expliquons pourquoi et proposons d'autres alternatives claires.",
                icon: <SlidersHorizontal className="w-10 h-10" />
              },
            ].map((feature, i) => (
              <FadeInView key={i} delay={i * 200} direction="up">
                <div className="p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full translate-x-10 -translate-y-10 group-hover:bg-primary/10 transition-colors" />
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-8">
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed font-light">
                    {feature.desc}
                  </p>
                </div>
              </FadeInView>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          SECTION 3 — HOW IT WORKS
          ═══════════════════════════════════════════════ */}
      <section className="py-32 relative bg-card border-t border-border overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center mb-24 max-w-2xl mx-auto">
            <FadeInView>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground tracking-tight">Comment ça marche ?</h2>
            </FadeInView>
            <FadeInView delay={200}>
              <div className="w-16 h-1 bg-primary mx-auto rounded-full opacity-60" />
            </FadeInView>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 max-w-5xl mx-auto mb-20 relative">
            {/* Connecting Line (Desktop only) */}
            <div className="hidden md:block absolute top-[4rem] left-1/6 right-1/6 h-[2px] bg-gradient-to-r from-transparent via-primary/20 to-transparent z-0" />

            {[
              {
                step: "1",
                title: "Fixez la jauge",
                desc: "Saisissez votre budget maximum total et vos dates.",
                icon: <PiggyBank className="w-8 h-8" />
              },
              {
                step: "2",
                title: "Affinez vos envies",
                desc: "Indiquez avec qui vous partez et l'ambiance désirée.",
                icon: <CheckCircle2 className="w-8 h-8" />
              },
              {
                step: "3",
                title: "Recevez vos combos",
                desc: "Découvrez jusqu'à 3 séjours clés en main, prêts à réserver.",
                icon: <MousePointerClick className="w-8 h-8" />
              },
            ].map((step, i) => (
              <FadeInView key={i} delay={i * 250}>
                <div className="text-center relative z-10 group">
                  <div className="w-32 h-32 mx-auto rounded-full bg-background border-4 border-card shadow-sm flex items-center justify-center text-primary mb-8 relative overflow-hidden transition-transform duration-700 ease-out group-hover:scale-110">
                    <div className="absolute inset-0 bg-primary/5 scale-0 group-hover:scale-100 rounded-full transition-transform duration-500 ease-out" />
                    <div className="relative z-10">{step.icon}</div>
                    <div className="absolute -top-2 -right-2 w-10 h-10 bg-primary text-primary-foreground font-bold flex items-center justify-center rounded-full text-lg shadow-md">
                      {step.step}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-foreground">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-lg font-light max-w-[250px] mx-auto">
                    {step.desc}
                  </p>
                </div>
              </FadeInView>
            ))}
          </div>

          <FadeInView delay={400}>
            <div className="mt-20 text-center">
              <Link
                href="/planner"
                className="inline-flex items-center justify-center px-12 py-5 bg-foreground text-background font-medium rounded-full hover:bg-foreground/90 transition-all duration-300 text-lg shadow-lg hover:-translate-y-1"
              >
                Démarrer la simulation
              </Link>
            </div>
          </FadeInView>
        </div>
      </section>
    </div>
  );
}
