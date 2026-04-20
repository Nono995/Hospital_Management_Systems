import React, { useState } from 'react';
import { HiBell, HiX, HiExclamationCircle, HiInformationCircle } from 'react-icons/hi';

const NotificationCenter = ({ notifications, onDismiss }) => {
    const [isOpen, setIsOpen] = useState(false);

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'urgent':
                return HiExclamationCircle;
            case 'warning':
                return HiExclamationCircle;
            case 'info':
            default:
                return HiInformationCircle;
        }
    };

    const getNotificationColor = (type) => {
        switch (type) {
            case 'urgent':
                return 'red';
            case 'warning':
                return 'yellow';
            case 'info':
            default:
                return 'blue';
        }
    };

    return (
        <div className="relative">
            {/* Bouton de notification */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors duration-200"
            >
                <HiBell className="text-xl text-white" />
                {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {notifications.length}
                    </span>
                )}
            </button>

            {/* Panel de notifications */}
            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800">Notifications</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <HiX />
                            </button>
                        </div>
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                <HiBell className="mx-auto text-3xl mb-2 opacity-50" />
                                <p>Aucune notification</p>
                            </div>
                        ) : (
                            notifications.map((notification) => {
                                const Icon = getNotificationIcon(notification.type);
                                const color = getNotificationColor(notification.type);
                                
                                return (
                                    <div
                                        key={notification.id}
                                        className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`p-2 bg-${color}-100 rounded-lg`}>
                                                <Icon className={`text-${color}-600`} />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-800 text-sm">
                                                    {notification.title}
                                                </h4>
                                                <p className="text-gray-600 text-sm mt-1">
                                                    {notification.message}
                                                </p>
                                                {notification.action && (
                                                    <button
                                                        onClick={() => {
                                                            notification.action();
                                                            setIsOpen(false);
                                                        }}
                                                        className={`mt-2 text-${color}-600 hover:text-${color}-800 text-sm font-medium`}
                                                    >
                                                        Voir →
                                                    </button>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => onDismiss(notification.id)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                <HiX className="text-sm" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
