import React, { useState } from 'react';
import { doctorAPI } from '../../services/api';

const PrescriptionForm = ({ visitId }) => {
  const [prescriptionText, setPrescriptionText] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!visitId) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await doctorAPI.createPrescription({
        visit_id: visitId,
        prescription_text: prescriptionText,
        notes,
      });

      if (response.status === 'success') {
        setSuccess('Prescription enregistrée avec succès.');
        setPrescriptionText('');
        setNotes('');
      } else {
        setError(response.message || 'Erreur lors de la création de la prescription.');
      }
    } catch (err) {
      setError('Erreur lors de l\'enregistrement de la prescription.');
      console.error('Erreur prescription:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-gray-50 p-4 rounded border border-gray-200 mt-2">
      {success && <div className="text-green-600">{success}</div>}
      {error && <div className="text-red-600">{error}</div>}
      <div>
        <label className="block text-sm font-medium">Prescription</label>
        <textarea
          value={prescriptionText}
          onChange={(e) => setPrescriptionText(e.target.value)}
          placeholder="Saisissez les détails de la prescription ici..."
          className="w-full min-h-[90px] rounded-xl border-2 border-blue-300 bg-blue-50 p-4 focus:ring-2 focus:ring-blue-400 shadow-sm text-base resize-none transition"
          rows={3}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Notes (optionnel)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ajoutez des notes ou instructions supplémentaires..."
          className="w-full min-h-[90px] rounded-xl border-2 border-blue-300 bg-blue-50 p-4 focus:ring-2 focus:ring-blue-400 shadow-sm text-base resize-none transition"
          rows={2}
        />
      </div>
      <button
        type="submit"
        className="px-4 py-2 bg-blue-600 text-white rounded"
        disabled={loading}
      >
        {loading ? 'Enregistrement...' : 'Enregistrer la prescription'}
      </button>
    </form>
  );
};

export default PrescriptionForm;
