import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';

const CareHistory = ({ hospitalisationId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, [hospitalisationId]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await doctorAPI.getCareNotes(hospitalisationId);
      setHistory(data.history || []);
      setError('');
    } catch (err) {
      setError('Erreur lors du chargement de l\'historique');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Chargement de l'historique...</div>;
  }

  if (error) {
    return <div className="text-red-600 bg-red-50 p-4 rounded-md">{error}</div>;
  }

  if (history.length === 0) {
    return (
      <div className="text-gray-500 text-center p-4 bg-gray-50 rounded-md">
        Aucune note de soin enregistrée pour ce patient.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Historique des soins</h3>
      <div className="flow-root">
        <ul role="list" className="-mb-8">
          {history.map((note, noteIdx) => (
            <li key={note.id}>
              <div className="relative pb-8">
                {noteIdx !== history.length - 1 ? (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`
                      h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white
                      ${note.type === 'medication' ? 'bg-blue-500' 
                      : note.type === 'observation' ? 'bg-green-500'
                      : note.type === 'treatment' ? 'bg-purple-500'
                      : 'bg-gray-500'}
                    `}>
                      {note.type === 'medication' ? '💊'
                        : note.type === 'observation' ? '👁️'
                        : note.type === 'treatment' ? '🏥'
                        : '📝'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-500">
                      <span className="font-medium text-gray-900 mr-2">
                        {note.type === 'medication' ? 'Médication'
                          : note.type === 'observation' ? 'Observation'
                          : note.type === 'treatment' ? 'Traitement'
                          : 'Note'}
                      </span>
                      par {note.createdBy || note.created_by_name || 'Inconnu'}
                      {note.createdAt ? ` - ${new Date(note.createdAt).toLocaleString('fr-FR')}` : ''}
                    </div>
                    <div className="mt-2 text-sm text-gray-700">
                      {/* Afficher le contenu exact de la note en testant plusieurs champs possibles */}
                      {note.note || note.content || note.text || <em>Aucun contenu</em>}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CareHistory;