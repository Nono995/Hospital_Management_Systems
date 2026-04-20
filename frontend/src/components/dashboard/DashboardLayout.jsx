import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { authAPI } from '../../services/api';
import {
    HiHome,
    HiClipboardList,
    HiUserGroup,
    HiCash,
    HiBeaker,
    HiHeart,
    HiMenu,
    HiX,
    HiLogout,
    HiBell,
    HiCog,
    HiUser,
    HiChevronDown
} from 'react-icons/hi';
import '../../styles/dashboard-layout.css';

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const storedUser = sessionStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;

    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    const handleLogout = () => {
        authAPI.logout();
        navigate('/login');
    };

    const getRoleSpecificLinks = () => {
        switch (user?.role) {
            case 'secretary':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/secretary', icon: HiHome, color: 'blue' },
                    { label: 'Patients', path: '/dashboard/secretary/patients', icon: HiUserGroup, color: 'green' }
                ];
            case 'cashier':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/cashier', icon: HiHome, color: 'blue' },
                    { label: 'Paiements', path: '/dashboard/cashier/payments', icon: HiCash, color: 'green' }
                ];
            case 'nurse':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/nurse', icon: HiHome, color: 'pink' },
                    { label: 'Signes Vitaux', path: '/dashboard/nurse/vitals', icon: HiHeart, color: 'pink' },
                    { label: 'Préparation', path: '/dashboard/nurse/preparation', icon: HiClipboardList, color: 'purple' },
                    { label: 'Chambres & Lits', path: '/dashboard/nurse/rooms', icon: HiUserGroup, color: 'blue' }
                ];
            case 'doctor':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/doctor', icon: HiHome, color: 'blue' },
                    { label: 'Consultations', path: '/dashboard/doctor/consultations', icon: HiClipboardList, color: 'indigo' },
                    { label: 'Historique', path: '/dashboard/doctor/history', icon: HiClipboardList, color: 'gray' }
                ];
            case 'labtech':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/laboratory', icon: HiHome, color: 'blue' },
                    { label: 'Tests', path: '/dashboard/laboratory/tests', icon: HiBeaker, color: 'yellow' }
                ];
            case 'pharmacist':
                return [
                    { label: 'Tableau de bord', path: '/dashboard/pharmacy', icon: HiHome, color: 'blue' },
                    { label: 'Prescriptions', path: '/dashboard/pharmacy/prescriptions', icon: HiHeart, color: 'pink' }
                ];
            default:
                return [];
        }
    };

    const getRoleInfo = () => {
        const roleMap = {
            'secretary': { 
                label: 'Secrétaire', 
                color: 'rose', 
                bgColor: 'bg-rose-100',
                gradient: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                headerGradient: 'linear-gradient(135deg, #f472b6 0%, #ec4899 50%, #be185d 100%)'
            },
            'cashier': { 
                label: 'Caissier', 
                color: 'emerald', 
                bgColor: 'bg-emerald-100',
                gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                headerGradient: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)'
            },
            'nurse': { 
                label: 'Infirmier(ère)', 
                color: 'pink', 
                bgColor: 'bg-pink-100',
                gradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                headerGradient: 'linear-gradient(135deg, #ec4899 0%, #be185d 50%, #9d174d 100%)'
            },
            'doctor': { 
                label: 'Médecin', 
                color: 'green', 
                bgColor: 'bg-green-100',
                gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                headerGradient: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)'
            },
            'labtech': { 
                label: 'Laborantin', 
                color: 'cyan', 
                bgColor: 'bg-cyan-100',
                gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                headerGradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 50%, #0e7490 100%)'
            },
            'pharmacist': { 
                label: 'Pharmacien', 
                color: 'blue', 
                bgColor: 'bg-blue-100',
                gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                headerGradient: 'linear-gradient(135deg, #1e40af 0%, #3730a3 50%, #1e3a8a 100%)'
            }
        };
        return roleMap[user?.role] || { 
            label: user?.role, 
            color: 'gray', 
            bgColor: 'bg-gray-100',
            gradient: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
            headerGradient: 'linear-gradient(135deg, #6b7280 0%, #4b5563 50%, #374151 100%)'
        };
    };

    const roleInfo = getRoleInfo();

    return (
        <div className="min-h-screen" style={{background: user?.role === 'nurse' ? 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #f0f9ff 100%)' : 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0f9ff 100%)'}}>
            {/* Header moderne avec gradient spécialisé */}
            <header className="sticky top-0 z-40 shadow-2xl" style={{background: roleInfo.headerGradient}}>
                <div className="flex items-center justify-between px-8 py-6">
                    {/* Logo et titre redesigné */}
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="md:hidden p-3 text-white hover:bg-white/20 rounded-2xl transition-all duration-200 transform hover:scale-105"
                        >
                            {sidebarOpen ? <HiX className="text-xl" /> : <HiMenu className="text-xl" />}
                        </button>

                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
                                {user?.role === 'nurse' ? (
                                    <HiHeart className="w-8 h-8 text-white" />
                                ) : (
                                    <img src="/logo192.png" alt="Logo" className="w-10 h-10" />
                                )}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                                    Af-MeD
                                    {user?.role === 'nurse' && (
                                        <span className="text-lg font-medium px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                                            Infirmière
                                        </span>
                                    )}
                                </h1>
                                <p className="text-white/80 text-lg font-medium">
                                    {user?.role === 'nurse' ? 'Espace Soins & Coordination' : 'Système de gestion hospitalière'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Barre utilisateur redesignée */}
                    {user && (
                        <div className="flex items-center gap-6">
                            {/* Notifications redesignées */}
                            <button className="relative p-4 text-white hover:bg-white/20 rounded-2xl transition-all duration-200 transform hover:scale-105 backdrop-blur-sm">
                                <HiBell className="text-2xl" />
                                <span className="absolute -top-1 -right-1 w-6 h-6 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg"
                                      style={{background: user?.role === 'nurse' ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'}}>
                                    3
                                </span>
                            </button>

                            {/* Menu utilisateur redesigné */}
                            <div className="relative">
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-4 p-4 text-white hover:bg-white/20 rounded-2xl transition-all duration-200 transform hover:scale-105 backdrop-blur-sm border border-white/20"
                                >
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                                        <span className="font-bold text-xl">
                                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                        </span>
                                    </div>
                                    <div className="hidden md:block text-left">
                                        <div className="font-bold text-lg">{user.name}</div>
                                        <div className="text-white/80 text-sm font-medium">{roleInfo.label}</div>
                                    </div>
                                    <HiChevronDown className={`text-xl transition-transform duration-300 ${userMenuOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {/* Dropdown menu redesigné */}
                                {userMenuOpen && (
                                    <div className="absolute right-0 top-full mt-3 w-80 bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 py-3 z-50">
                                        <div className="px-6 py-4 border-b border-gray-100">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                                                     style={{background: roleInfo.gradient}}>
                                                    <span className="font-bold text-2xl text-white">
                                                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <div className="font-bold text-xl text-gray-800">{user.name}</div>
                                                    <div className="text-gray-600 font-medium">{user.email || 'Email non renseigné'}</div>
                                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold mt-2"
                                                         style={{backgroundColor: user?.role === 'nurse' ? '#fce7f3' : '#f0fdf4', color: user?.role === 'nurse' ? '#be185d' : '#059669'}}>
                                                        {user?.role === 'nurse' ? <HiHeart className="text-sm" /> : <HiUser className="text-sm" />}
                                                        {roleInfo.label}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="py-3">
                                            <button className="w-full px-6 py-3 text-left text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 flex items-center gap-4 font-medium transition-all duration-200">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                                    <HiUser className="text-gray-600" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold">Mon profil</div>
                                                    <div className="text-sm text-gray-500">Gérer mes informations</div>
                                                </div>
                                            </button>
                                            <button className="w-full px-6 py-3 text-left text-gray-700 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 flex items-center gap-4 font-medium transition-all duration-200">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                                    <HiCog className="text-gray-600" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold">Paramètres</div>
                                                    <div className="text-sm text-gray-500">Préférences système</div>
                                                </div>
                                            </button>
                                        </div>

                                        <div className="border-t border-gray-100 pt-3">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full px-6 py-3 text-left text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 flex items-center gap-4 font-bold transition-all duration-200"
                                            >
                                                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                                                    <HiLogout className="text-red-600" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold">Déconnexion</div>
                                                    <div className="text-sm text-red-500">Quitter la session</div>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Layout principal avec sidebar */}
            <div className="flex relative">
                {/* Sidebar redesignée avec glassmorphism */}
                <aside className={`
                    fixed md:static inset-y-0 left-0 z-30 w-80 bg-white/95 backdrop-blur-sm shadow-2xl transform transition-all duration-300 ease-in-out
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                    border-r border-white/20
                `}>
                    {/* En-tête sidebar redesigné */}
                    <div className="p-8 border-b border-white/20" style={{background: user?.role === 'nurse' ? 'linear-gradient(135deg, #fdf2f8 0%, white 100%)' : 'linear-gradient(135deg, #f0fdf4 0%, white 100%)'}}>
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                                 style={{background: roleInfo.gradient}}>
                                <span className="font-bold text-2xl text-white">
                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </span>
                            </div>
                            <div>
                                <h3 className="font-bold text-xl text-gray-800">{user?.name}</h3>
                                <p className="text-lg font-semibold" style={{color: user?.role === 'nurse' ? '#be185d' : '#059669'}}>{roleInfo.label}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: user?.role === 'nurse' ? '#ec4899' : '#10b981'}}></div>
                                    <span className="text-sm text-gray-600 font-medium">En ligne</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation redesignée */}
                    <nav className="p-6 space-y-4">
                        {getRoleSpecificLinks().map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`
                                        flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all duration-300 group transform hover:scale-105 shadow-lg
                                        ${isActive
                                            ? 'text-white'
                                            : 'text-gray-700 hover:text-white'
                                        }
                                    `}
                                    style={{
                                        background: isActive 
                                            ? (user?.role === 'nurse' ? 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' : roleInfo.gradient)
                                            : isActive ? undefined : (user?.role === 'nurse' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(16, 185, 129, 0.1)')
                                    }}
                                >
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                        isActive ? 'bg-white/20' : (user?.role === 'nurse' ? 'bg-pink-100' : 'bg-green-100')
                                    }`}>
                                        <link.icon className={`text-2xl ${
                                            isActive ? 'text-white' : (user?.role === 'nurse' ? 'text-pink-600' : 'text-green-600')
                                        }`} />
                                    </div>
                                    <div className="flex-1">
                                        <span className="text-lg">{link.label}</span>
                                        {isActive && (
                                            <div className="text-sm opacity-80 font-medium">Section active</div>
                                        )}
                                    </div>
                                    {isActive && (
                                        <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Section informations redesignée */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/20" 
                         style={{background: user?.role === 'nurse' ? 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)' : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'}}>
                        <div className="text-center space-y-3">
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                                     style={{background: roleInfo.gradient}}>
                                    {user?.role === 'nurse' ? (
                                        <HiHeart className="text-white text-sm" />
                                    ) : (
                                        <span className="text-white font-bold text-xs">A</span>
                                    )}
                                </div>
                                <div className="font-bold text-lg" style={{color: user?.role === 'nurse' ? '#be185d' : '#059669'}}>
                                    Système Af-MeD
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm font-semibold text-gray-600">Version 2.0.0 - {roleInfo.label}</div>
                                <div className="text-xs text-gray-500 font-medium">
                                    © 2024 - Gestion Hospitalière Intelligente
                                </div>
                                <div className="flex items-center justify-center gap-2 mt-2">
                                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: user?.role === 'nurse' ? '#ec4899' : '#10b981'}}></div>
                                    <span className="text-xs font-medium" style={{color: user?.role === 'nurse' ? '#be185d' : '#059669'}}>
                                        Système opérationnel
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Overlay pour mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    ></div>
                )}

                {/* Contenu principal */}
                <main className="flex-1 min-h-screen">
                    <div className="p-6 md:p-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;