import { TripPlannerForm } from '../home/planner/_components/trip-planner-form';

export const metadata = {
    title: 'Test Planificateur de Voyage',
    description: 'Version de test du planificateur de voyage (sans authentification)',
};

export default function TestPlannerPage() {
    return (
        <div className="min-h-screen bg-background">
            <div className="border-b">
                <div className="container mx-auto px-4 py-4">
                    <h1 className="text-2xl font-bold">
                        Planificateur de Voyage Budget
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Version de test (sans authentification)
                    </p>
                </div>
            </div>
            <TripPlannerForm />
        </div>
    );
}
