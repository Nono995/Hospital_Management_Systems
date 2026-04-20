import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../../services/api';

const Register = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            const res = await registerUser(form);
            if (res.message && res.message.toLowerCase().includes('success')) {
                setSuccess('Inscription réussie ! Vous pouvez vous connecter.');
                setTimeout(() => navigate('/login'), 1500);
            } else {
                setError(res.message || 'Erreur lors de l\'inscription');
            }
        } catch (err) {
            setError(err.message || 'Erreur lors de l\'inscription');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden" 
             style={{background: 'linear-gradient(135deg, #0c4a6e 0%, #164e63 50%, #155e75 100%)'}}>
            
            {/* Éléments décoratifs de fond */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)'}}></div>
                <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-10" 
                     style={{background: 'linear-gradient(135deg, #67e8f9 0%, #06b6d4 100%)'}}></div>
                <div className="absolute top-1/3 right-1/4 w-2 h-2 rounded-full opacity-30" 
                     style={{backgroundColor: '#ff6b6b'}}></div>
                <div className="absolute top-2/3 left-1/4 w-3 h-3 rounded-full opacity-20" 
                     style={{backgroundColor: '#67e8f9'}}></div>
            </div>

            <div className="relative z-10 w-full max-w-lg mx-4">
                {/* Carte principale */}
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                    
                    {/* En-tête avec logo et titre */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4" 
                             style={{background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)'}}>
                            <i className="fas fa-user-plus text-3xl text-white"></i>
                        </div>
                        <h1 className="text-3xl font-bold mb-2" style={{color: '#0c4a6e'}}>
                            Rejoindre Af-MeD
                        </h1>
                        <p className="text-gray-600 font-medium">
                            Créez votre compte professionnel
                        </p>
                        <div className="w-16 h-1 mx-auto mt-3 rounded-full" 
                             style={{background: 'linear-gradient(90deg, #ff6b6b 0%, #67e8f9 100%)'}}></div>
                    </div>

                    {/* Messages d'erreur et succès */}
                    {error && (
                        <div className="mb-6 p-4 rounded-xl border-l-4 animate-pulse" 
                             style={{backgroundColor: '#fef2f2', borderColor: '#ff6b6b', color: '#dc2626'}}>
                            <div className="flex items-center">
                                <i className="fas fa-exclamation-triangle mr-3" style={{color: '#ff6b6b'}}></i>
                                <span className="font-medium">{error}</span>
                            </div>
                        </div>
                    )}
                    
                    {success && (
                        <div className="mb-6 p-4 rounded-xl border-l-4 animate-pulse" 
                             style={{backgroundColor: '#f0fdf4', borderColor: '#10b981', color: '#059669'}}>
                            <div className="flex items-center">
                                <i className="fas fa-check-circle mr-3" style={{color: '#10b981'}}></i>
                                <span className="font-medium">{success}</span>
                            </div>
                        </div>
                    )}

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-user mr-2" style={{color: '#ff6b6b'}}></i>
                                    Nom Complet
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#ff6b6b'}}
                                    required
                                    placeholder="Dr. Jean Dupont"
                                />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-envelope mr-2" style={{color: '#ff6b6b'}}></i>
                                    Adresse Email Professionnelle
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#ff6b6b'}}
                                    required
                                    placeholder="jean.dupont@hopital.fr"
                                />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-lock mr-2" style={{color: '#ff6b6b'}}></i>
                                    Mot de Passe Sécurisé
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#ff6b6b'}}
                                    required
                                    placeholder="••••••••••"
                                />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold mb-2" style={{color: '#0c4a6e'}}>
                                    <i className="fas fa-user-md mr-2" style={{color: '#ff6b6b'}}></i>
                                    Fonction Hospitalière
                                </label>
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-transparent focus:outline-none focus:ring-2 transition-all duration-300 bg-gray-50/50"
                                    style={{focusRingColor: '#ff6b6b'}}
                                    required
                                >
                                    <option value="">Sélectionnez votre fonction...</option>
                                    <option value="doctor">👨‍⚕️ Médecin</option>
                                    <option value="nurse">👩‍⚕️ Infirmier(ère)</option>
                                    <option value="secretary">📋 Secrétaire Médical(e)</option>
                                    <option value="cashier">💰 Caissier(ère)</option>
                                    <option value="pharmacist">💊 Pharmacien(ne)</option>
                                    <option value="labtech">🔬 Technicien Laboratoire</option>
                                    <option value="admin">⚙️ Administrateur Système</option>
                                </select>
                            </div>
                        </div>

                        {/* Bouton d'inscription */}
                        <button
                            type="submit"
                            className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all duration-300 transform hover:scale-105 shadow-lg ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-xl'}`}
                            style={{
                                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)',
                                boxShadow: loading ? 'none' : '0 10px 25px rgba(255, 107, 107, 0.3)'
                            }}
                            disabled={loading}
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <i className="fas fa-spinner fa-spin mr-3"></i>
                                    Création du compte...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <i className="fas fa-user-plus mr-3"></i>
                                    Créer mon Compte
                                </div>
                            )}
                        </button>
                    </form>

                    {/* Lien de connexion */}
                    <div className="mt-8 text-center">
                        <div className="flex items-center justify-center mb-4">
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                            <span className="px-4 text-sm text-gray-500 font-medium">Déjà membre ?</span>
                            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                        </div>
                        <button
                            className="inline-flex items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                            style={{
                                color: '#0c4a6e',
                                backgroundColor: 'rgba(255, 107, 107, 0.1)',
                                border: '2px solid rgba(255, 107, 107, 0.3)'
                            }}
                            onClick={() => navigate('/login')}
                            type="button"
                        >
                            <i className="fas fa-sign-in-alt mr-2" style={{color: '#ff6b6b'}}></i>
                            Se Connecter
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-white/70 text-sm font-medium">
                        © {new Date().getFullYear()} Af-MeD - Innovation Médicale
                    </p>
                    <div className="flex justify-center items-center mt-2 space-x-4">
                        <span className="text-white/50 text-xs">Données Protégées</span>
                        <div className="w-1 h-1 rounded-full bg-white/50"></div>
                        <span className="text-white/50 text-xs">Accès Sécurisé</span>
                        <div className="w-1 h-1 rounded-full bg-white/50"></div>
                        <span className="text-white/50 text-xs">Validation Médicale</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
