import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await authAPI.login(email, password);
            if (response.status === 'success' && response.token && response.user) {
                sessionStorage.setItem('token', response.token);
                sessionStorage.setItem('user', JSON.stringify(response.user));
                const role = response.user.role.toLowerCase();
                if (role === 'labtech' || role === 'lab_technician') {
                    navigate('/dashboard/laboratory');
                } else if (role === 'pharmacist') {
                    navigate('/dashboard/pharmacy');
                } else if (role === 'secretary') {
                    navigate('/dashboard/secretary');
                } else if (role === 'doctor') {
                    navigate('/dashboard/doctor');
                } else if (role === 'nurse') {
                    navigate('/dashboard/nurse');
                } else if (role === 'admin') {
                    navigate('/dashboard/admin');
                } else {
                    alert('Rôle non reconnu: ' + role + '\nRedirection vers l\'accueil.');
                    navigate('/dashboard');
                }
            } else {
                setError(response.message || 'Erreur lors de la connexion');
            }
        } catch (error) {
            setError(error?.response?.data?.message || 'Erreur de connexion au serveur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden" 
             style={{background: 'linear-gradient(135deg, #0c4a6e 0%, #164e63 50%, #155e75 100%)'}}>
            
            {/* Éléments décoratifs de fond */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'}}></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)'}}></div>
                <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full opacity-30" 
                     style={{backgroundColor: '#67e8f9'}}></div>
                <div className="absolute top-3/4 right-1/4 w-3 h-3 rounded-full opacity-20" 
                     style={{backgroundColor: '#ff6b6b'}}></div>
            </div>

            <div className="relative z-10 w-full max-w-md mx-4">
                {/* Carte principale */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                    
                    {/* En-tête avec logo et titre */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4" 
                             style={{background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)'}}>
                            <i className="fas fa-heartbeat text-3xl text-white"></i>
                        </div>
                        <h1 className="text-3xl font-bold mb-2" style={{color: '#0c4a6e'}}>
                            Af-MeD
                        </h1>
                        <p className="text-gray-600 font-medium">
                            Système de Gestion Hospitalière
                        </p>
                        <div className="w-16 h-1 mx-auto mt-3 rounded-full" 
                             style={{background: 'linear-gradient(90deg, #67e8f9 0%, #ff6b6b 100%)'}}></div>
                    </div>

                    {/* Message d'erreur */}
                    {error && (
                        <div className="mb-6 p-4 rounded-xl border-l-4 animate-pulse" 
                             style={{backgroundColor: '#fef2f2', borderColor: '#ff6b6b', color: '#dc2626'}}>
                            <div className="flex items-center">
                                <i className="fas fa-exclamation-triangle mr-3" style={{color: '#ff6b6b'}}></i>
                                <span className="font-medium">{error}</span>
                            </div>
                        </div>
                    )}

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-envelope mr-2" style={{color: '#67e8f9'}}></i>
                                    Adresse Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#67e8f9'}}
                                    required
                                    autoComplete="username"
                                    placeholder="votre.email@hopital.fr"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-lock mr-2" style={{color: '#67e8f9'}}></i>
                                    Mot de Passe
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#67e8f9'}}
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••••"
                                />
                            </div>
                        </div>

                        {/* Bouton de connexion */}
                        <button
                            type="submit"
                            className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all duration-300 transform hover:scale-105 shadow-lg ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-xl'}`}
                            style={{
                                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
                                boxShadow: loading ? 'none' : '0 10px 25px rgba(14, 165, 233, 0.3)'
                            }}
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <i className="fas fa-spinner fa-spin mr-3"></i>
                                    Connexion en cours...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <i className="fas fa-sign-in-alt mr-3"></i>
                                    Se Connecter
                                </div>
                            )}
                        </button>
                    </form>

                    {/* Lien d'inscription */}
                    <div className="mt-8 text-center">
                        <div className="flex items-center justify-center mb-4">
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                            <span className="px-4 text-sm text-gray-500 font-medium">Nouveau sur Af-MeD ?</span>
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                        </div>
                        <button
                            className="inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                            style={{
                                color: '#0c4a6e',
                                backgroundColor: 'rgba(103, 232, 249, 0.1)',
                                border: '2px solid rgba(103, 232, 249, 0.3)'
                            }}
                            onClick={() => navigate('/register')}
                            type="button"
                        >
                            <i className="fas fa-user-plus mr-2" style={{color: '#67e8f9'}}></i>
                            Créer un Compte
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-white/70 text-sm font-medium">
                        © {new Date().getFullYear()} Af-MeD - Innovation Médicale
                    </p>
                    <div className="flex justify-center items-center mt-2 space-x-4">
                        <span className="text-white/50 text-xs">Sécurisé</span>
                        <div className="w-1 h-1 rounded-full bg-white/50"></div>
                        <span className="text-white/50 text-xs">Conforme RGPD</span>
                        <div className="w-1 h-1 rounded-full bg-white/50"></div>
                        <span className="text-white/50 text-xs">IA Intégrée</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;