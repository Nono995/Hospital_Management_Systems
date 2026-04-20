import React, { useState } from 'react';
import { HiPlus, HiExclamationCircle, HiClipboardList, HiUserAdd } from 'react-icons/hi';

const QuickActionsPanel = ({ onEmergency, onNewConsultation }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const quickActions = [
        {
            id: 'emergency',
            label: 'Urgence',
            icon: HiExclamationCircle,
            color: 'red',
            action: onEmergency,
            description: 'Cas d\'urgence'
        },
        {
            id: 'consultation',
            label: 'Consultation',
            icon: HiClipboardList,
            color: 'blue',
            action: onNewConsultation,
            description: 'Nouvelle consultation'
        },
        {
            id: 'patient',
            label: 'Patient',
            icon: HiUserAdd,
            color: 'green',
            action: () => console.log('Nouveau patient'),
            description: 'Nouveau patient'
        }
    ];

    return (
        <div className="fixed bottom-6 right-6 z-40">
            {/* Actions rapides */}
            {isExpanded && (
                <div className="mb-4 space-y-3">
                    {quickActions.map((action) => (
                        <div
                            key={action.id}
                            className="flex items-center gap-3 animate-slideInRight"
                        >
                            <span className="bg-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium text-gray-700">
                                {action.description}
                            </span>
                            <button
                                onClick={() => {
                                    action.action();
                                    setIsExpanded(false);
                                }}
                                className={`w-12 h-12 bg-gradient-to-r from-${action.color}-500 to-${action.color}-600 text-white rounded-full shadow-lg hover:from-${action.color}-600 hover:to-${action.color}-700 transition-all duration-200 transform hover:scale-110 flex items-center justify-center`}
                            >
                                <action.icon className="text-xl" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Bouton principal */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full shadow-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 transform hover:scale-110 flex items-center justify-center ${
                    isExpanded ? 'rotate-45' : ''
                }`}
            >
                <HiPlus className="text-2xl" />
            </button>
        </div>
    );
};

export default QuickActionsPanel;
