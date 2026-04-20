import React from 'react';
import RendezVousList from './RendezVousList';

const PatientDashboard = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Espace Patient</h1>
      <p>Bienvenue sur votre tableau de bord patient. Ici, vous pourrez consulter vos rendez-vous, votre dossier médical, vos factures et plus encore.</p>
      <RendezVousList />
    </div>
  );
};

export default PatientDashboard;
