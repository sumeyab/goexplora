import Image from 'next/image';

import { TripPlannerForm } from '../../home/planner/_components/trip-planner-form';

export const metadata = {
    title: 'Planificateur de Voyage | Explora',
    description: 'Créez votre voyage parfait selon votre budget',
};

export default function PlannerPage() {
    return (
        <div className="relative min-h-screen bg-background">
            {/* Header */}
            <div className="pt-24 pb-8 text-center text-foreground">
                <div className="flex items-center justify-center gap-3 mb-4">
                    <h1 className="text-3xl font-bold tracking-tight">EXPLORA</h1>
                </div>
                <p className="text-muted-foreground text-sm">
                    Planifiez votre voyage idéal en quelques clics
                </p>
            </div>

            {/* Planner Form */}
            <div className="pb-16">
                <TripPlannerForm />
            </div>
        </div>
    );
}
