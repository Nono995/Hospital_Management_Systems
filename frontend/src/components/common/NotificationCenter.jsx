import React, { useState, useEffect } from 'react';
import { HiBell, HiX, HiCheck, HiExclamation, HiInformationCircle, HiCheckCircle, HiExclamationCircle } from 'react-icons/hi';

const NotificationCenter = ({ isOpen, onClose }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all');
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen, filter]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            // TODO: Implémenter l'API des notifications quand elle sera disponible
            // Pour l'instant, utiliser des données simulées

            // Données de démonstration
            const mockNotifications = [
                {
                    id: 1,
                    type: 'warning',
                    category: 'lab_result',
                    title: 'Résultat critique',
                    message: 'Résultat de glycémie critique pour le patient Jean Martin (2.5 g/L).',
                    isRead: false,
                    priority: 'high',
                    createdAt: new Date().toISOString(),
                    data: { patient_id: 2, test_id: 1 }
                },
                {
                    id: 2,
                    type: 'info',
                    category: 'patient',
                    title: 'Nouveau patient assigné',
                    message: 'Le patient Marie Dupont vous a été assigné pour consultation.',
                    isRead: false,
                    priority: 'normal',
                    createdAt: new Date(Date.now() - 3600000).toISOString(),
                    data: { patient_id: 1 }
                },
                {
                    id: 3,
                    type: 'success',
                    category: 'prescription',
                    title: 'Prescription dispensée',
                    message: 'La prescription pour Paul Durand a été dispensée par la pharmacie.',
                    isRead: true,
                    priority: 'normal',
                    createdAt: new Date(Date.now() - 7200000).toISOString(),
                    data: { patient_id: 3, prescription_id: 1 }
                }
            ];

            // Filtrer selon le filtre sélectionné
            const filteredNotifications = filter === 'unread'
                ? mockNotifications.filter(n => !n.isRead)
                : mockNotifications;

            setNotifications(filteredNotifications);
            setUnreadCount(mockNotifications.filter(n => !n.isRead).length);

        } catch (error) {
            console.error('Erreur chargement notifications:', error);
            setNotifications([]);
            setUnreadCount(0);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            // TODO: Implémenter l'API de marquage des notifications
            // Pour l'instant, simuler le marquage
            setNotifications(prev =>
                prev.map(notif =>
                    notif.id === notificationId
                        ? { ...notif, isRead: true, readAt: new Date().toISOString() }
                        : notif
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Erreur marquage notification:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            // TODO: Implémenter l'API de marquage de toutes les notifications
            // Pour l'instant, simuler le marquage
            setNotifications(prev =>
                prev.map(notif => ({ ...notif, isRead: true, readAt: new Date().toISOString() }))
            );
            setUnreadCount(0);
        } catch (error) {
            console.error('Erreur marquage toutes notifications:', error);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success':
                return <HiCheckCircle className="text-green-500" />;
            case 'warning':
                return <HiExclamation className="text-orange-500" />;
            case 'error':
                return <HiExclamationCircle className="text-red-500" />;
            case 'urgent':
                return <HiExclamationCircle className="text-red-600" />;
            default:
                return <HiInformationCircle className="text-blue-500" />;
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'critical':
                return 'border-l-red-500 bg-red-50';
            case 'high':
                return 'border-l-orange-500 bg-orange-50';
            case 'normal':
                return 'border-l-blue-500 bg-blue-50';
            default:
                return 'border-l-gray-500 bg-gray-50';
        }
    };

    const formatTimeAgo = (dateString) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'À l\'instant';
        if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
        if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)} h`;
        return `Il y a ${Math.floor(diffInMinutes / 1440)} j`;
    };

    const filteredNotifications = notifications.filter(notif => {
        if (filter === 'unread') return !notif.isRead;
        if (filter === 'read') return notif.isRead;
        return true;
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
            
            <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
                    <div className="flex items-center gap-3">
                        <HiBell className="text-white text-xl" />
                        <h2 className="text-lg font-bold text-white">Notifications</h2>
                        {unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        <HiX className="text-xl" />
                    </button>
                </div>

                {/* Filtres */}
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex gap-2">
                        {[
                            { key: 'all', label: 'Toutes' },
                            { key: 'unread', label: 'Non lues' },
                            { key: 'read', label: 'Lues' }
                        ].map(filterOption => (
                            <button
                                key={filterOption.key}
                                onClick={() => setFilter(filterOption.key)}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                    filter === filterOption.key
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {filterOption.label}
                            </button>
                        ))}
                    </div>
                    
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Marquer toutes comme lues
                        </button>
                    )}
                </div>

                {/* Liste des notifications */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-2 text-gray-600">Chargement...</span>
                        </div>
                    ) : filteredNotifications.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <HiBell className="mx-auto text-4xl mb-2 opacity-50" />
                            <p>Aucune notification</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {filteredNotifications.map(notification => (
                                <div
                                    key={notification.id}
                                    className={`p-4 border-l-4 ${getPriorityColor(notification.priority)} ${
                                        !notification.isRead ? 'bg-blue-50' : 'bg-white'
                                    } hover:bg-gray-50 transition-colors cursor-pointer`}
                                    onClick={() => !notification.isRead && markAsRead(notification.id)}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 mt-1">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <h4 className={`text-sm font-medium ${
                                                    !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                                                }`}>
                                                    {notification.title}
                                                </h4>
                                                {!notification.isRead && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            markAsRead(notification.id);
                                                        }}
                                                        className="text-blue-600 hover:text-blue-800"
                                                        title="Marquer comme lu"
                                                    >
                                                        <HiCheck className="text-sm" />
                                                    </button>
                                                )}
                                            </div>
                                            
                                            <p className={`text-sm mt-1 ${
                                                !notification.isRead ? 'text-gray-800' : 'text-gray-600'
                                            }`}>
                                                {notification.message}
                                            </p>
                                            
                                            <div className="flex items-center justify-between mt-2">
                                                <span className="text-xs text-gray-500">
                                                    {formatTimeAgo(notification.createdAt)}
                                                </span>
                                                
                                                <span className={`text-xs px-2 py-1 rounded-full ${
                                                    notification.category === 'patient' ? 'bg-green-100 text-green-800' :
                                                    notification.category === 'lab_result' ? 'bg-purple-100 text-purple-800' :
                                                    notification.category === 'prescription' ? 'bg-blue-100 text-blue-800' :
                                                    notification.category === 'alert' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {notification.category === 'patient' ? 'Patient' :
                                                     notification.category === 'lab_result' ? 'Laboratoire' :
                                                     notification.category === 'prescription' ? 'Prescription' :
                                                     notification.category === 'alert' ? 'Alerte' :
                                                     notification.category}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationCenter;
