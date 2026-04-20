import React from 'react';
import { HiUserGroup, HiClock, HiTrendingUp, HiExclamationCircle, HiCheckCircle } from 'react-icons/hi';

const DashboardOverview = ({ doctorData, patientQueue, onStartConsultation, onViewQueue }) => {
    const totalPatients = patientQueue.urgent.length + patientQueue.normal.length + patientQueue.followUp.length;
    
    // Calcul du prochain patient prioritaire
    const nextPatient = patientQueue.urgent[0] || patientQueue.normal[0] || patientQueue.followUp[0];
    
    // Métriques de performance
    const performanceMetrics = [
        {
            title: 'Consultations aujourd\'hui',
            value: doctorData.todayStats.completed,
            target: 20,
            icon: HiCheckCircle,
            color: 'green',
            trend: '+12%'
        },
        {
            title: 'Temps moyen/consultation',
            value: `${doctorData.todayStats.avgTime}min`,
            target: '15min',
            icon: HiClock,
            color: 'blue',
            trend: '-5%'
        },
        {
            title: 'Patients en attente',
            value: totalPatients,
            target: 0,
            icon: HiUserGroup,
            color: totalPatients > 5 ? 'orange' : 'purple',
            trend: totalPatients > 5 ? 'Élevé' : 'Normal'
        },
        {
            title: 'Efficacité',
            value: '94%',
            target: '90%',
            icon: HiTrendingUp,
            color: 'indigo',
            trend: '+2%'
        }
    ];

    return (
        <div className="space-y-6">
            {/* Métriques de performance */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {performanceMetrics.map((metric, index) => (
                    <div key={index} className={`bg-gradient-to-br from-${metric.color}-500 to-${metric.color}-600 rounded-2xl shadow-lg p-6 text-white transform hover:scale-105 transition-all duration-200`}>
                        <div className="flex items-center justify-between mb-4">
                            <metric.icon className="text-3xl opacity-80" />
                            <span className={`text-sm px-2 py-1 rounded-full ${
                                metric.trend.includes('+') ? 'bg-green-400/30' : 
                                metric.trend.includes('-') ? 'bg-red-400/30' : 
                                'bg-white/20'
                            }`}>
                                {metric.trend}
                            </span>
                        </div>
                        <div className="text-3xl font-bold mb-1">{metric.value}</div>
                        <div className="text-sm opacity-80">{metric.title}</div>
                        <div className="text-xs opacity-60 mt-1">Objectif: {metric.target}</div>
                    </div>
                ))}
            </div>

            {/* Section principale avec actions rapides */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Prochain patient */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Prochain patient</h2>
                        <button 
                            onClick={onViewQueue}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Voir la file d'attente →
                        </button>
                    </div>

                    {nextPatient ? (
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border-l-4 border-blue-500">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                                        <span className="text-white font-bold text-xl">
                                            {nextPatient.name?.charAt(0)?.toUpperCase() || 'P'}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">{nextPatient.name}</h3>
                                        <p className="text-gray-600">#{nextPatient.patientNumber || nextPatient.patientId}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            {patientQueue.urgent.includes(nextPatient) && (
                                                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                                                    🚨 Urgent
                                                </span>
                                            )}
                                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">
                                                {nextPatient.serviceName || 'Service général'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onStartConsultation(nextPatient)}
                                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg font-medium"
                                >
                                    🩺 Commencer la consultation
                                </button>
                            </div>
                            
                            {/* Informations supplémentaires */}
                            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Âge:</span>
                                    <span className="ml-2 font-medium">
                                        {nextPatient.dateOfBirth ? 
                                            new Date().getFullYear() - new Date(nextPatient.dateOfBirth).getFullYear() 
                                            : 'Non spécifié'} ans
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Temps d'attente:</span>
                                    <span className="ml-2 font-medium">~15 min</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <HiCheckCircle className="text-gray-400 text-4xl" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun patient en attente</h3>
                            <p className="text-gray-500">Excellente nouvelle ! Vous êtes à jour.</p>
                        </div>
                    )}
                </div>

                {/* Résumé de la file d'attente */}
                <div className="bg-white rounded-2xl shadow-xl p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-6">File d'attente</h3>
                    
                    <div className="space-y-4">
                        {/* Patients urgents */}
                        <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                            <div className="flex items-center gap-3">
                                <HiExclamationCircle className="text-red-500 text-xl" />
                                <div>
                                    <div className="font-medium text-red-800">Urgents</div>
                                    <div className="text-sm text-red-600">Attention immédiate</div>
                                </div>
                            </div>
                            <div className="text-2xl font-bold text-red-600">{patientQueue.urgent.length}</div>
                        </div>

                        {/* Patients normaux */}
                        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                            <div className="flex items-center gap-3">
                                <HiUserGroup className="text-blue-500 text-xl" />
                                <div>
                                    <div className="font-medium text-blue-800">Normaux</div>
                                    <div className="text-sm text-blue-600">Consultation standard</div>
                                </div>
                            </div>
                            <div className="text-2xl font-bold text-blue-600">{patientQueue.normal.length}</div>
                        </div>

                        {/* Patients de suivi */}
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                            <div className="flex items-center gap-3">
                                <HiCheckCircle className="text-green-500 text-xl" />
                                <div>
                                    <div className="font-medium text-green-800">Suivi</div>
                                    <div className="text-sm text-green-600">Contrôle de routine</div>
                                </div>
                            </div>
                            <div className="text-2xl font-bold text-green-600">{patientQueue.followUp.length}</div>
                        </div>
                    </div>

                    <button
                        onClick={onViewQueue}
                        className="w-full mt-6 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 py-3 rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-200 font-medium"
                    >
                        Voir tous les patients
                    </button>
                </div>
            </div>

            {/* Actions rapides */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Actions rapides</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200 text-center">
                        <div className="text-2xl mb-2">📋</div>
                        <div className="text-sm font-medium text-blue-800">Nouvelle consultation</div>
                    </button>
                    <button className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors duration-200 text-center">
                        <div className="text-2xl mb-2">🏥</div>
                        <div className="text-sm font-medium text-purple-800">Hospitalisation</div>
                    </button>
                    <button className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors duration-200 text-center">
                        <div className="text-2xl mb-2">💊</div>
                        <div className="text-sm font-medium text-green-800">Prescription</div>
                    </button>
                    <button className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors duration-200 text-center">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="text-sm font-medium text-orange-800">Rapports</div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardOverview;
