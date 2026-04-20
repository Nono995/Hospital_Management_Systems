import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import DashboardLayout from './components/dashboard/DashboardLayout';
import SecretaryDashboard from './components/secretary/SecretaryDashboard';
import CashierDashboard from './components/cashier/CashierDashboard';
import NurseDashboard from './components/nurse/NurseDashboard';
import DoctorDashboard from './components/doctor/DoctorDashboard';
import DoctorConsultationsHistory from './components/doctor/DoctorConsultationsHistory';
import LabDashboard from './components/laboratory/LabDashboard';
import PharmacyDashboard from './components/pharmacy/PharmacyDashboard';
import PatientDashboard from './components/patient/PatientDashboard';
import AdminDashboard from './components/admin/AdminDashboard';

const App = () => {
  const PrivateRoute = ({ children }) => {
    const user = sessionStorage.getItem('user');
    return user ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route path="secretary">
            <Route index element={<SecretaryDashboard />} />
            <Route path="patients" element={<SecretaryDashboard />} />
          </Route>
          <Route path="cashier">
            <Route index element={<CashierDashboard />} />
            <Route path="payments" element={<CashierDashboard />} />
          </Route>
          <Route path="nurse">
            <Route index element={<NurseDashboard />} />
            <Route path="patients" element={<NurseDashboard />} />
          </Route>
          <Route path="doctor">
            <Route index element={<DoctorDashboard />} />
            <Route path="history" element={<DoctorConsultationsHistory />} />
            <Route path="consultations" element={<DoctorConsultationsHistory />} />
          </Route>
          <Route path="laboratory">
            <Route index element={<LabDashboard />} />
            <Route path="tests" element={<LabDashboard />} />
          </Route>
          <Route path="pharmacy">
            <Route index element={<PharmacyDashboard />} />
            <Route path="prescriptions" element={<PharmacyDashboard />} />
          </Route>
          <Route path="patient" element={<PatientDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
        <Route path="/dashboard/labtech" element={<Navigate to="/dashboard/laboratory" replace />} />
        <Route path="/dashboard/pharmacist" element={<Navigate to="/dashboard/pharmacy" replace />} />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;

