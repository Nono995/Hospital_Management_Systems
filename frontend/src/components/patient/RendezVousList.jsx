import React, { useEffect, useState } from 'react';
import { getPatientAppointments, createAppointment } from '../../services/api';

const RendezVousList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ doctor_id: '', appointment_date: '', notes: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      // Supposons que l'ID du patient est stocké dans le sessionStorage
      const patientId = JSON.parse(sessionStorage.getItem('user'))?.id;
      const data = await getPatientAppointments(patientId);
      setAppointments(data);
    } catch (err) {
      setError('Erreur lors du chargement des rendez-vous');
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const patientId = JSON.parse(sessionStorage.getItem('user'))?.id;
      await createAppointment({ ...form, patient_id: patientId });
      setShowForm(false);
      fetchAppointments();
    } catch (err) {
      setError('Erreur lors de la prise de rendez-vous');
    }
  };

  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold mb-2">Mes rendez-vous</h2>
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <ul className="mb-4">
          {appointments.length === 0 && <li>Aucun rendez-vous.</li>}
          {appointments.map((rdv) => (
            <li key={rdv.id} className="border-b py-2">
              <b>Date :</b> {new Date(rdv.appointment_date).toLocaleString()}<br />
              <b>Médecin :</b> {rdv.doctor_name || rdv.doctor_id}<br />
              <b>Statut :</b> {rdv.status}
            </li>
          ))}
        </ul>
      )}
      <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={() => setShowForm(!showForm)}>
        Prendre un rendez-vous
      </button>
      {showForm && (
        <form className="mt-4 space-y-2" onSubmit={handleSubmit}>
          <div>
            <label>Médecin (ID): </label>
            <input type="text" name="doctor_id" value={form.doctor_id} onChange={handleChange} className="border px-2 py-1" required />
          </div>
          <div>
            <label>Date et heure: </label>
            <input type="datetime-local" name="appointment_date" value={form.appointment_date} onChange={handleChange} className="border px-2 py-1" required />
          </div>
          <div>
            <label>Notes: </label>
            <input type="text" name="notes" value={form.notes} onChange={handleChange} className="border px-2 py-1" />
          </div>
          {error && <div className="text-red-600">{error}</div>}
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Valider</button>
        </form>
      )}
    </div>
  );
};

export default RendezVousList;
