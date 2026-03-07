'use client';

import { useState } from 'react';
import { Button } from '@kit/ui/button';
import { Input } from '@kit/ui/input';
import { Label } from '@kit/ui/label';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@kit/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@kit/ui/select';
import { VisualSelector } from './visual-selector';
import { PlaneTakeoff, CalendarIcon, Euro } from 'lucide-react';

interface TripFormData {
    budget: number;
    origin_city: string;
    start_date: string;
    end_date: string;
    travel_with: 'family' | 'friends' | 'couple' | 'solo';
    vibe: 'adventure' | 'relaxed' | 'party' | 'culture' | 'foodie';
    accommodation_types: string[];
    preferences: {
        central_location: boolean;
        early_late_flights_ok: boolean;
        include_paid_activities: boolean;
        comfort_over_price: boolean;
        prefer_local_experience: boolean;
    };
}

const REFINEMENT_QUESTIONS = [
    {
        id: 'accommodation_quality',
        question: 'La qualité de l\'hébergement est-elle plus importante que son emplacement ?',
        yesLabel: 'Oui, je veux un bon logement',
        noLabel: 'Non, je préfère être bien placé',
        yesPriority: 'accommodation' as const,
        noPriority: 'location' as const,
    },
    {
        id: 'direct_flights',
        question: 'Préfères-tu un vol direct, même s\'il coûte plus cher ?',
        yesLabel: 'Oui, vol direct',
        noLabel: 'Non, le prix avant tout',
        yesPriority: 'flight_price' as const,
        noPriority: 'flight_price' as const,
    },
    {
        id: 'activities_vs_savings',
        question: 'Préfères-tu avoir du budget pour des activités et sorties ?',
        yesLabel: 'Oui, les expériences comptent',
        noLabel: 'Non, je garde la marge',
        yesPriority: 'activities' as const,
        noPriority: 'accommodation' as const,
    },
    {
        id: 'early_flights',
        question: 'Acceptes-tu des vols tôt le matin ou tard le soir pour économiser ?',
        yesLabel: 'Oui, sans problème',
        noLabel: 'Non, je veux des horaires confortables',
        yesPriority: 'flight_price' as const,
        noPriority: 'accommodation' as const,
    },
];

interface TripGenerationResult {
    combos: Array<{
        destination: {
            name: string;
            city_code: string;
        };
        flight: {
            carrier: string;
            price: number;
            booking_url?: string;
            outbound: {
                departure_time: string;
                arrival_time: string;
            };
            return: {
                departure_time: string;
                arrival_time: string;
            };
        };
        accommodation: {
            name: string;
            type: string;
            neighborhood: string;
            total_price: number;
            rating: number;
            booking_url?: string;
        };
        activities: Array<{
            name: string;
            price: number;
        }>;
        total_cost: number;
        match_score: number;
        score_explanation: {
            neighborhood: { score: number; label: string };
            flight: { score: number; label: string };
            accommodation: { score: number; label: string };
            activities: { score: number; label: string };
            budget: { score: number; label: string };
            ai?: { score: number; label: string; justification: string };
            summary: string;
        };
        neighborhood_score: {
            recommendation: string;
            icon: string;
        };
    }>;
    requires_compromise: boolean;
    compromise_options?: Array<{
        title: string;
        description: string;
    }>;
}

export function TripPlannerForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<TripGenerationResult | null>(null);
    const [avatarState, setAvatarState] = useState<'idle' | 'thinking' | 'excited' | 'planning'>('idle');

    const [formData, setFormData] = useState<TripFormData>({
        budget: 600,
        origin_city: 'PAR', // Paris par défaut
        start_date: '',
        end_date: '',
        travel_with: 'friends',
        vibe: 'party',
        accommodation_types: ['hotel', 'hostel', 'airbnb'],
        preferences: {
            central_location: false,
            early_late_flights_ok: true,
            include_paid_activities: true,
            comfort_over_price: false,
            prefer_local_experience: false,
        },
    });

    // Interactive question state
    const [questionStep, setQuestionStep] = useState<'form' | 'asking' | 'done'>('form');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [questionAnswers, setQuestionAnswers] = useState<Record<string, boolean>>({});
    const [answerAnimating, setAnswerAnimating] = useState(false);

    // Derive priorities from answers
    const buildPriorities = (answers: Record<string, boolean>) => {
        const preferDirectFlights = answers['direct_flights'] === true;
        const wantsEarlyFlights = answers['early_flights'] === true;
        const wantsComfort = answers['accommodation_quality'] === true;
        const wantsActivities = answers['activities_vs_savings'] === true;

        let topPriority: 'accommodation' | 'location' | 'flight_price' | 'activities' = 'accommodation';
        if (wantsActivities) topPriority = 'activities';
        else if (!wantsComfort) topPriority = 'location';
        else if (preferDirectFlights || !wantsEarlyFlights) topPriority = 'flight_price';
        else topPriority = 'accommodation';

        return {
            top_priority: topPriority,
            prefer_direct_flights: preferDirectFlights,
            early_flights_ok: wantsEarlyFlights,
        };
    };

    const fireApiCall = async (answers: Record<string, boolean>) => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        setAnswerAnimating(false);

        try {
            const priorities = buildPriorities(answers);
            const requestData = {
                ...formData,
                accommodation_types: formData.accommodation_types, // send as array
                start_date: formData.start_date
                    ? new Date(formData.start_date + 'T12:00:00').toISOString()
                    : '',
                end_date: formData.end_date
                    ? new Date(formData.end_date + 'T12:00:00').toISOString()
                    : '',
                preferences: {
                    ...formData.preferences,
                    early_late_flights_ok: priorities.early_flights_ok ?? formData.preferences.early_late_flights_ok,
                },
                priorities: {
                    top_priority: priorities.top_priority,
                    prefer_direct_flights: priorities.prefer_direct_flights,
                },
            };

            const response = await fetch('/api/trip/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Une erreur est survenue');
            setResult(data.data);
            setAvatarState('excited');
            setQuestionStep('done');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue');
            setAvatarState('idle');
            setQuestionStep('form');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setQuestionStep('asking');
        setCurrentQuestionIndex(0);
        setQuestionAnswers({});
        setAvatarState('thinking');
        setResult(null);
        setError(null);
    };

    const handleAnswer = (questionId: string, answer: boolean) => {
        setAnswerAnimating(true);
        const newAnswers = { ...questionAnswers, [questionId]: answer };
        setQuestionAnswers(newAnswers);

        const nextIndex = currentQuestionIndex + 1;
        setTimeout(() => {
            setAnswerAnimating(false);
            if (nextIndex < REFINEMENT_QUESTIONS.length) {
                setCurrentQuestionIndex(nextIndex);
            } else {
                // All questions answered — fire API
                setAvatarState('planning');
                fireApiCall(newAnswers);
            }
        }, 400);
    };

    const resetToForm = () => {
        setQuestionStep('form');
        setResult(null);
        setError(null);
        setAvatarState('idle');
        setCurrentQuestionIndex(0);
        setQuestionAnswers({});
    };

    return (
        <div className="mx-auto max-w-5xl space-y-12">
            {/* Header Area */}
            <div className="flex flex-col items-center justify-center text-center space-y-6">
                <div className="space-y-4 max-w-2xl">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                        Créez votre voyage sur mesure
                    </h2>
                    <p className="text-muted-foreground text-lg md:text-xl font-light">
                        Laissez-nous paramétrer chaque détail selon vos envies et votre budget.
                    </p>
                </div>
            </div>

            {/* Form Section — hidden during question phase */}
            <div className={questionStep !== 'form' ? 'hidden' : ''}>
                <div className="bg-card border border-border/50 shadow-sm rounded-3xl p-8 md:p-12 relative overflow-hidden">
                    {/* Subtle decorative background element */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-full translate-x-20 -translate-y-20 pointer-events-none" />

                    <form onSubmit={handleSubmit} className="relative z-10 space-y-10">

                        {/* Top Row: Origin, Budget, Dates */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Budget */}
                            <div className="space-y-3">
                                <Label className="text-muted-foreground font-semibold tracking-wide text-xs uppercase flex items-center gap-2">
                                    <Euro className="w-3.5 h-3.5" /> Budget Total
                                </Label>
                                <Input
                                    id="budget"
                                    type="number"
                                    min="100"
                                    max="10000"
                                    className="h-14 bg-background border-border text-lg font-semibold rounded-xl focus-visible:ring-primary/20 shadow-sm"
                                    value={formData.budget}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            budget: parseInt(e.target.value),
                                        })
                                    }
                                    required
                                />
                            </div>

                            {/* Origin City */}
                            <div className="space-y-3">
                                <Label htmlFor="origin_city" className="text-muted-foreground font-semibold tracking-wide text-xs uppercase flex items-center gap-2">
                                    <PlaneTakeoff className="w-3.5 h-3.5" /> Départ depuis
                                </Label>
                                <Select
                                    value={formData.origin_city}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, origin_city: value })
                                    }
                                >
                                    <SelectTrigger id="origin_city" className="h-14 bg-background border-border rounded-xl focus:ring-primary/20 shadow-sm text-base">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-card border-border text-foreground">
                                        <SelectItem value="PAR">Paris</SelectItem>
                                        <SelectItem value="NCE">Nice</SelectItem>
                                        <SelectItem value="LON">Londres</SelectItem>
                                        <SelectItem value="BRU">Bruxelles</SelectItem>
                                        <SelectItem value="AMS">Amsterdam</SelectItem>
                                        <SelectItem value="BER">Berlin</SelectItem>
                                        <SelectItem value="MAD">Madrid</SelectItem>
                                        <SelectItem value="ROM">Rome</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Start Date */}
                            <div className="space-y-3">
                                <Label htmlFor="start_date" className="text-muted-foreground font-semibold tracking-wide text-xs uppercase flex items-center gap-2">
                                    <CalendarIcon className="w-3.5 h-3.5" /> Aller
                                </Label>
                                <Input
                                    id="start_date"
                                    type="date"
                                    className="h-14 bg-background border-border rounded-xl focus-visible:ring-primary/20 shadow-sm text-base"
                                    value={formData.start_date}
                                    onChange={(e) =>
                                        setFormData({ ...formData, start_date: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            {/* End Date */}
                            <div className="space-y-3">
                                <Label htmlFor="end_date" className="text-muted-foreground font-semibold tracking-wide text-xs uppercase flex items-center gap-2">
                                    <CalendarIcon className="w-3.5 h-3.5" /> Retour
                                </Label>
                                <Input
                                    id="end_date"
                                    type="date"
                                    className="h-14 bg-background border-border rounded-xl focus-visible:ring-primary/20 shadow-sm text-base"
                                    value={formData.end_date}
                                    onChange={(e) =>
                                        setFormData({ ...formData, end_date: e.target.value })
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="h-px w-full bg-border/40" />

                        {/* Middle Row: Visual Selectors */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {/* Travel With */}
                            <div className="space-y-4">
                                <Label className="text-muted-foreground font-semibold tracking-wide text-xs uppercase">
                                    Avec qui voyagez-vous ?
                                </Label>
                                <VisualSelector
                                    value={formData.travel_with}
                                    onChange={(value) => {
                                        setFormData({ ...formData, travel_with: value as typeof formData.travel_with });
                                        setAvatarState('thinking');
                                        setTimeout(() => setAvatarState('idle'), 2000);
                                    }}
                                    options={[
                                        { value: 'solo', label: 'Solo' },
                                        { value: 'couple', label: 'En couple' },
                                        { value: 'friends', label: 'Entre amis' },
                                        { value: 'family', label: 'En famille' },
                                    ]}
                                />
                            </div>

                            {/* Vibe */}
                            <div className="space-y-4">
                                <Label className="text-muted-foreground font-semibold tracking-wide text-xs uppercase">
                                    Ambiance du voyage
                                </Label>
                                <VisualSelector
                                    value={formData.vibe}
                                    onChange={(value) => {
                                        setFormData({ ...formData, vibe: value as typeof formData.vibe });
                                        setAvatarState('thinking');
                                        setTimeout(() => setAvatarState('idle'), 2000);
                                    }}
                                    options={[
                                        { value: 'party', label: 'Festif' },
                                        { value: 'relaxed', label: 'Relax' },
                                        { value: 'culture', label: 'Culture' },
                                        { value: 'adventure', label: 'Aventure' },
                                        { value: 'foodie', label: 'Gastronomie' },
                                    ]}
                                />
                            </div>
                        </div>

                        <div className="h-px w-full bg-border/40" />

                        {/* Accommodation Type Selector (Multi-select) */}
                        <div className="space-y-4">
                            <Label className="text-muted-foreground font-semibold tracking-wide text-xs uppercase">
                                Type de logement <span className="text-muted-foreground/60 font-normal">(plusieurs choix possibles)</span>
                            </Label>
                            <VisualSelector
                                multiple
                                values={formData.accommodation_types}
                                onChangeMultiple={(values) => {
                                    setFormData({ ...formData, accommodation_types: values });
                                }}
                                options={[
                                    { value: 'hotel', label: 'Hôtel' },
                                    { value: 'hostel', label: 'Auberge' },
                                    { value: 'airbnb', label: 'Appartement' },
                                ]}
                            />
                        </div>




                        {/* Bottom Row: Preferences & Submit */}
                        <div className="flex flex-col md:flex-row justify-between items-end gap-10">
                            <div className="space-y-4 flex-1 w-full">
                                <Label className="text-muted-foreground font-semibold tracking-wide text-xs uppercase">
                                    Préférences avancées
                                </Label>
                                <div className="grid sm:grid-cols-2 gap-3 text-sm text-foreground/80">
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className="relative flex items-center justify-center w-5 h-5 rounded border border-input bg-background group-hover:border-primary transition-colors">
                                            <input
                                                type="checkbox"
                                                className="opacity-0 absolute inset-0 cursor-pointer"
                                                checked={formData.preferences.central_location}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        preferences: { ...formData.preferences, central_location: e.target.checked },
                                                    })
                                                }
                                            />
                                            {formData.preferences.central_location && <div className="w-2.5 h-2.5 rounded-sm bg-primary" />}
                                        </div>
                                        <span className="font-medium">Logement hyper-centre</span>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className="relative flex items-center justify-center w-5 h-5 rounded border border-input bg-background group-hover:border-primary transition-colors">
                                            <input
                                                type="checkbox"
                                                className="opacity-0 absolute inset-0 cursor-pointer"
                                                checked={formData.preferences.early_late_flights_ok}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        preferences: { ...formData.preferences, early_late_flights_ok: e.target.checked },
                                                    })
                                                }
                                            />
                                            {formData.preferences.early_late_flights_ok && <div className="w-2.5 h-2.5 rounded-sm bg-primary" />}
                                        </div>
                                        <span className="font-medium">Vols éco (tôt/tard OK)</span>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className="relative flex items-center justify-center w-5 h-5 rounded border border-input bg-background group-hover:border-primary transition-colors">
                                            <input
                                                type="checkbox"
                                                className="opacity-0 absolute inset-0 cursor-pointer"
                                                checked={formData.preferences.include_paid_activities}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        preferences: { ...formData.preferences, include_paid_activities: e.target.checked },
                                                    })
                                                }
                                            />
                                            {formData.preferences.include_paid_activities && <div className="w-2.5 h-2.5 rounded-sm bg-primary" />}
                                        </div>
                                        <span className="font-medium">Activités payantes</span>
                                    </label>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full md:w-auto px-10 h-14 bg-primary hover:brightness-110 text-primary-foreground font-bold tracking-wide rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-105"
                            >
                                {isLoading ? (
                                    <span className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Génération...
                                    </span>
                                ) : 'Trouver mon voyage'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>{/* end hidden wrapper */}

            {/* ── Interactive YES/NO Question Screen ─────────────────── */}
            {questionStep === 'asking' && !isLoading && (() => {
                const q = REFINEMENT_QUESTIONS[currentQuestionIndex];

                if (!q) return null;
                return (
                    <div
                        key={currentQuestionIndex}
                        className={`transition-all duration-300 ${answerAnimating ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'}`}
                    >
                        <div className="bg-card border border-border/50 shadow-sm rounded-3xl max-w-2xl mx-auto p-8 md:p-12 space-y-10 text-center relative overflow-hidden">
                            {/* Subtle decorative background element */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-bl-full translate-x-12 -translate-y-12 pointer-events-none" />

                            {/* Progress */}
                            <div className="space-y-3 relative z-10">
                                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-widest">
                                    Question {currentQuestionIndex + 1} / {REFINEMENT_QUESTIONS.length}
                                </p>
                                <div className="h-1.5 bg-secondary rounded-full overflow-hidden w-full max-w-xs mx-auto">
                                    <div
                                        className="h-full bg-primary transition-all duration-500 rounded-full"
                                        style={{ width: `${((currentQuestionIndex) / REFINEMENT_QUESTIONS.length) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Question */}
                            <p className="text-2xl md:text-3xl font-bold text-foreground leading-snug px-4 relative z-10">
                                {q.question}
                            </p>

                            {/* Yes / No Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <button
                                    type="button"
                                    onClick={() => handleAnswer(q.id, true)}
                                    className="flex-1 max-w-[250px] mx-auto sm:mx-0 py-4 px-6 rounded-xl border-2 border-primary/20 bg-background hover:bg-primary/10 hover:border-primary text-foreground font-semibold transition-all duration-200 hover:scale-105 shadow-sm"
                                >
                                    ✅ {q.yesLabel}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleAnswer(q.id, false)}
                                    className="flex-1 max-w-[250px] mx-auto sm:mx-0 py-4 px-6 rounded-xl border-2 border-border bg-background hover:bg-secondary/20 hover:border-secondary text-foreground font-semibold transition-all duration-200 hover:scale-105 shadow-sm"
                                >
                                    ❌ {q.noLabel}
                                </button>
                            </div>

                            {/* Back to form */}
                            <button
                                type="button"
                                onClick={resetToForm}
                                className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors mt-4"
                            >
                                ← Modifier mes critères
                            </button>
                        </div>
                    </div>
                );
            })()
            }

            {/* Loading after all questions answered */}
            {
                isLoading && (
                    <div className="bg-card border border-border/50 shadow-sm rounded-3xl max-w-xl mx-auto flex flex-col items-center gap-6 py-16">
                        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                        <p className="text-foreground font-medium text-lg text-center px-4">Analyse de vos préférences et recherche des meilleures options...</p>
                    </div>
                )
            }


            {
                error && (
                    <Card className="border-red-500">
                        <CardHeader>
                            <CardTitle className="text-red-600">Erreur</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>{error}</p>
                        </CardContent>
                    </Card>
                )
            }

            {/* Results */}
            {
                result && (
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold">
                            {result.combos.length > 0
                                ? `${result.combos.length} voyage(s) trouvé(s) !`
                                : 'Aucun voyage trouvé'}
                        </h2>

                        {/* Compromise Options */}
                        {result.requires_compromise && result.compromise_options && (
                            <Card className="border-yellow-500">
                                <CardHeader>
                                    <CardTitle>Compromis nécessaires</CardTitle>
                                    <CardDescription>
                                        Votre budget nécessite quelques ajustements
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {result.compromise_options.map((option, i) => (
                                        <div key={i} className="rounded border p-3">
                                            <p className="font-semibold">{option.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {option.description}
                                            </p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Trip Combos */}
                        {result.combos.map((combo, i) => (
                            <Card key={i}>
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle>
                                                {combo.destination.name}
                                            </CardTitle>
                                            <CardDescription>
                                                {combo.score_explanation?.summary || `Score: ${combo.match_score}/100`}
                                            </CardDescription>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">
                                                {combo.neighborhood_score.icon}
                                            </span>
                                            <span className={`text-lg font-bold ${combo.match_score >= 80 ? 'text-green-500' :
                                                combo.match_score >= 60 ? 'text-yellow-500' :
                                                    'text-orange-500'
                                                }`}>
                                                {combo.match_score}/100
                                            </span>
                                        </div>
                                    </div>
                                    {/* Score Breakdown */}
                                    {combo.score_explanation && (
                                        <div className="mt-3 grid grid-cols-5 gap-2 text-xs">
                                            {[
                                                { key: 'neighborhood', emoji: '📍', weight: '30%' },
                                                { key: 'flight', emoji: '✈️', weight: '20%' },
                                                { key: 'accommodation', emoji: '🏨', weight: '25%' },
                                                { key: 'activities', emoji: '🎯', weight: '15%' },
                                                { key: 'budget', emoji: '💰', weight: '10%' },
                                            ].map(({ key, emoji, weight }) => {
                                                const item = combo.score_explanation[key as keyof typeof combo.score_explanation];
                                                if (typeof item === 'string') return null;
                                                return (
                                                    <div key={key} className="text-center">
                                                        <div className="text-sm mb-1">{emoji}</div>
                                                        <div className={`font-bold ${(item as { score: number }).score >= 80 ? 'text-green-500' :
                                                            (item as { score: number }).score >= 60 ? 'text-yellow-500' :
                                                                'text-orange-500'
                                                            }`}>
                                                            {(item as { score: number }).score}
                                                        </div>
                                                        <div className="text-muted-foreground truncate" title={(item as { label: string }).label}>
                                                            {(item as { label: string }).label}
                                                        </div>
                                                        <div className="text-muted-foreground/50">{weight}</div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* AI Insights Block */}
                                    {combo.score_explanation?.ai && (
                                        <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 flex items-start gap-3 text-sm">
                                            <div className="text-xl mt-0.5 animate-pulse">✨</div>
                                            <div>
                                                <p className="font-bold text-foreground">
                                                    {combo.score_explanation.ai.label} <span className="text-primary opacity-80">({combo.score_explanation.ai.score}/100)</span>
                                                </p>
                                                <p className="text-muted-foreground mt-1 leading-relaxed">
                                                    <span className="font-semibold text-foreground/70">Analyse Web Locale : </span> 
                                                    {combo.score_explanation.ai.justification}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Flight */}
                                    <div className="rounded border p-4">
                                        <div className="mb-3 flex items-start justify-between">
                                            <div>
                                                <h4 className="font-semibold">✈️ Vol Aller-Retour</h4>
                                                <p className="text-sm font-medium text-muted-foreground">
                                                    {combo.flight.carrier}
                                                </p>
                                            </div>
                                            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded font-medium">
                                                ~{combo.flight.price}€ est.
                                            </span>
                                        </div>
                                        <div className="space-y-1 text-sm mb-3">
                                            <p>
                                                <span className="font-medium">Départ :</span>{' '}
                                                {new Date(combo.flight.outbound.departure_time).toLocaleString('fr-FR', {
                                                    weekday: 'short', day: 'numeric', month: 'short',
                                                    hour: '2-digit', minute: '2-digit',
                                                })}
                                            </p>
                                            <p>
                                                <span className="font-medium">Retour :</span>{' '}
                                                {new Date(combo.flight.return.departure_time).toLocaleString('fr-FR', {
                                                    weekday: 'short', day: 'numeric', month: 'short',
                                                    hour: '2-digit', minute: '2-digit',
                                                })}
                                            </p>
                                        </div>
                                        {combo.flight.booking_url && (
                                            <a
                                                href={combo.flight.booking_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                                            >
                                                🔍 Voir les vols disponibles sur Google Flights →
                                            </a>
                                        )}
                                        <p className="mt-2 text-center text-[10px] text-muted-foreground italic">
                                            Prix réel affiché directement sur Google Flights
                                        </p>
                                    </div>

                                    {/* Accommodation */}
                                    <div className="rounded border p-4">
                                        <div className="mb-3 flex items-start justify-between">
                                            <div>
                                                <h4 className="font-semibold">🏨 Hébergement</h4>
                                                <p className="text-sm capitalize text-muted-foreground">
                                                    {combo.accommodation.type} • {combo.accommodation.neighborhood}
                                                </p>
                                            </div>
                                            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded font-medium">
                                                ~{Math.round(combo.accommodation.total_price / Math.max(1, Math.ceil((new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / 86400000)))}€/nuit est.
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold">{combo.accommodation.name}</p>
                                        <p className="text-xs mt-1">
                                            Note : {combo.accommodation.rating}/5 ⭐
                                        </p>
                                        <p className="mt-1 text-xs italic text-muted-foreground">
                                            {combo.neighborhood_score.recommendation}
                                        </p>
                                        {combo.accommodation.booking_url && (
                                            <a
                                                href={combo.accommodation.booking_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                                            >
                                                🏨 Réserver cet hébergement →
                                            </a>
                                        )}
                                        <p className="mt-2 text-center text-[10px] text-muted-foreground italic">
                                            Prix réel et disponibilité sur Booking.com
                                        </p>
                                    </div>

                                    {/* Activities */}
                                    {combo.activities.length > 0 && (
                                        <div className="rounded border p-4">
                                            <h4 className="mb-2 font-semibold">
                                                🎯 Activités recommandées ({combo.activities.length})
                                            </h4>
                                            <ul className="space-y-2">
                                                {combo.activities.slice(0, 5).map((activity, j) => (
                                                    <li
                                                        key={j}
                                                        className="flex items-start justify-between text-sm"
                                                    >
                                                        <span className="flex-1">{activity.name}</span>
                                                        <span className="ml-2 font-medium">
                                                            {activity.price}€
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <p className="mt-2 text-xs text-muted-foreground">
                                                Total activités:{' '}
                                                {combo.activities
                                                    .reduce((sum, a) => sum + a.price, 0)
                                                    .toFixed(0)}
                                                €
                                            </p>
                                        </div>
                                    )}

                                    {/* Total Summary */}
                                    <div className="rounded border-2 border-primary bg-primary/5 p-4">
                                        <div className="mb-1 flex items-center justify-between">
                                            <h4 className="text-base font-bold">💰 Budget indicatif</h4>
                                            <span className="text-xl font-bold text-primary">
                                                ~{combo.total_cost.toFixed(0)}€
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-amber-600 italic mb-3">Estimation — les prix réels sont sur les sites partenaires</p>
                                        <div className="space-y-1 text-sm">
                                            <div className="flex justify-between">
                                                <span>Vol aller-retour</span>
                                                <span>~{combo.flight.price}€</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Hébergement (total séjour)</span>
                                                <span>~{combo.accommodation.total_price}€</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Activités ({combo.activities.length})</span>
                                                <span>~{combo.activities.reduce((sum, a) => sum + a.price, 0).toFixed(0)}€</span>
                                            </div>
                                            <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
                                                <span>Budget restant estimé</span>
                                                <span className={formData.budget - combo.total_cost >= 0 ? 'text-green-600' : 'text-red-600'}>
                                                    {(formData.budget - combo.total_cost).toFixed(0)}€
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )
            }
        </div >
    );
}
