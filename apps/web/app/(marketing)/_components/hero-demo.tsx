'use client';

import { useEffect, useState } from 'react';
import { PlaneTakeoff, Heart, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

export function HeroDemo() {
    const [step, setStep] = useState(0);

    // Typing effect for destination
    const destinationTarget = 'Barcelone';
    const [destination, setDestination] = useState('');

    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (step === 0) {
            // Step 0: Initial state, start typing
            setDestination('');
            let i = 0;
            timer = setInterval(() => {
                if (i <= destinationTarget.length) {
                    setDestination(destinationTarget.substring(0, i));
                    i++;
                } else {
                    clearInterval(timer);
                    setTimeout(() => setStep(1), 800);
                }
            }, 100);
        } else if (step === 1) {
            // Step 1: Loading state
            timer = setTimeout(() => setStep(2), 2000);
        } else if (step === 2) {
            // Step 2: Show result, then reset after a while
            timer = setTimeout(() => setStep(0), 4000);
        }

        return () => {
            if (timer) clearInterval(timer);
            if (timer) clearTimeout(timer);
        };
    }, [step]);

    return (
        <div className="relative mx-auto w-full max-w-[320px] rounded-[3rem] border-[8px] border-foreground/10 bg-background shadow-2xl overflow-hidden aspect-[9/19]">
            {/* Dynamic Island faux notch */}
            <div className="absolute top-0 inset-x-0 h-7 flex justify-center z-50">
                <div className="w-24 h-6 bg-foreground/10 rounded-b-3xl"></div>
            </div>

            {/* Content Area */}
            <div className="relative h-full flex flex-col p-5 pt-12">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <span className="text-xl font-bold tracking-tighter">EXPLORA</span>
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                </div>

                {/* Form Simulation (Visible in Step 0 & 1) */}
                <div className={`transition-all duration-500 ease-in-out ${step >= 2 ? '-translate-y-full opacity-0 absolute' : 'translate-y-0 opacity-100 relative'}`}>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Budget Total</label>
                            <div className="h-12 w-full rounded-xl bg-muted/50 border border-border/50 flex items-center px-4 font-medium text-lg">
                                800 €
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Dates</label>
                            <div className="h-12 w-full rounded-xl bg-muted/50 border border-border/50 flex items-center px-4 font-medium text-sm text-muted-foreground">
                                15 Juin - 22 Juin
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Où aller ?</label>
                            <div className="h-12 w-full rounded-xl bg-primary/5 border border-primary/20 flex items-center px-4 font-medium text-lg relative">
                                {destination}
                                {step === 0 && <span className="w-0.5 h-5 bg-primary ml-1 animate-pulse"></span>}
                            </div>
                        </div>

                        <div className={`mt-8 h-12 w-full rounded-full bg-foreground text-background font-semibold flex items-center justify-center transition-all ${step === 1 ? 'scale-95 opacity-80' : ''}`}>
                            {step === 0 ? 'Trouver mon voyage' : 'Recherche en cours...'}
                        </div>

                        {/* Loading Spinner in Step 1 */}
                        {step === 1 && (
                            <div className="flex justify-center mt-6">
                                <div className="w-8 h-8 border-3 border-muted-foreground/30 border-t-primary rounded-full animate-spin"></div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Result Simulation (Visible in Step 2) */}
                <div className={`transition-all duration-700 delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] flex-1 flex flex-col ${step === 2 ? 'translate-y-0 opacity-100 relative' : 'translate-y-20 opacity-0 absolute pointer-events-none'}`}>
                    <div className="mb-4 text-center space-y-1">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10 text-green-500 mb-2">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg text-foreground leading-tight">Match Parfait !</h3>
                        <p className="text-xs text-muted-foreground">Combo trouvé dans votre budget</p>
                    </div>

                    {/* Fake Combo Card */}
                    <div className="bg-card border border-border/50 rounded-2xl p-4 shadow-sm flex-1 flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full translate-x-4 -translate-y-4" />

                        <div className="flex items-start justify-between mb-4 relative z-10">
                            <div>
                                <h4 className="font-bold text-lg text-foreground">Barcelone</h4>
                                <div className="flex items-center text-xs text-muted-foreground gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3" /> Espagne, 7 nuits
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="font-bold text-xl text-primary block leading-none">750€</span>
                                <span className="text-[10px] text-muted-foreground block mt-1">Total estimé</span>
                            </div>
                        </div>

                        <div className="space-y-3 mt-auto relative z-10">
                            <div className="flex items-center gap-3 bg-muted/30 p-2.5 rounded-lg border border-border/30">
                                <PlaneTakeoff className="w-4 h-4 text-muted-foreground" />
                                <div className="text-xs font-medium text-foreground">Vol direct A/R inclus</div>
                            </div>
                            <div className="flex items-center gap-3 bg-muted/30 p-2.5 rounded-lg border border-border/30">
                                <Heart className="w-4 h-4 text-muted-foreground" />
                                <div className="text-xs font-medium text-foreground">Hôtel 4★ Centre-ville</div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-border/50">
                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-[93%]" />
                            </div>
                            <div className="text-[10px] text-muted-foreground text-center mt-2">
                                50€ d'économies sur votre budget
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
