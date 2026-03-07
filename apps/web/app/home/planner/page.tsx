import { TripPlannerForm } from './_components/trip-planner-form';

export const metadata = {
    title: 'Planificateur de Voyage',
    description: 'Créez votre voyage parfait selon votre budget',
};

export default function PlannerPage() {
    return <TripPlannerForm />;
}
