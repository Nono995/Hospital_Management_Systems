import React, { useEffect, useState } from 'react';
import { hospitalisationAPI, doctorAPI } from '../../services/api';

const CareNotesForm = ({ hospitalisationId, onNoteAdded }) => {
  const [note, setNote] = useState({
    type: '',
    note: '',
    datetime: new Date().toISOString()
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);




  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.type || !note.note) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await hospitalisationAPI.addCareNote(hospitalisationId, note);
      setNote({
        type: '',
        note: '',
        datetime: new Date().toISOString()
      });
      if (onNoteAdded) {
        onNoteAdded();
      }
    } catch (err) {
      setError("Erreur lors de l'ajout de la note");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type de note
            </label>
            <select
              value={note.type}
              onChange={(e) => setNote({ ...note, type: e.target.value })}
              className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Sélectionner un type...</option>
              <option value="medication">Médication</option>
              <option value="observation">Observation</option>
              <option value="treatment">Traitement</option>
              <option value="other">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note
            </label>
            <textarea
              value={note.note}
              onChange={(e) => setNote({ ...note, note: e.target.value })}
              className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              rows={4}
              required
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300"
          >
            {loading ? 'Enregistrement...' : 'Ajouter la note'}
          </button>
        </div>
      </form>


    </div>
  );
}

export default CareNotesForm;