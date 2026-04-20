import React, { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiDownload, HiEye, HiDocumentText, HiPhotograph, HiClipboard, HiX, HiUpload } from 'react-icons/hi';

const PatientDocuments = ({ patient }) => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showUploadForm, setShowUploadForm] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [newDocument, setNewDocument] = useState({
        title: '',
        category: 'certificate',
        description: '',
        file: null
    });

    // Catégories de documents
    const documentCategories = [
        { id: 'certificate', label: 'Certificats médicaux', icon: '📄', color: 'blue' },
        { id: 'prescription', label: 'Ordonnances', icon: '💊', color: 'green' },
        { id: 'lab_result', label: 'Résultats de laboratoire', icon: '🧪', color: 'purple' },
        { id: 'imaging', label: 'Imagerie médicale', icon: '📷', color: 'indigo' },
        { id: 'report', label: 'Rapports médicaux', icon: '📋', color: 'yellow' },
        { id: 'consent', label: 'Consentements', icon: '✍️', color: 'red' },
        { id: 'insurance', label: 'Documents d\'assurance', icon: '🛡️', color: 'gray' },
        { id: 'other', label: 'Autres documents', icon: '📁', color: 'gray' }
    ];

    useEffect(() => {
        if (patient) {
            fetchDocuments();
        }
    }, [patient, selectedCategory]);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/documents?category=${selectedCategory}`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                setDocuments(data.documents || []);
            }
        } catch (error) {
            console.error('❌ Erreur chargement documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadDocument = async () => {
        if (!newDocument.file) {
            alert('Veuillez sélectionner un fichier');
            return;
        }

        const formData = new FormData();
        formData.append('file', newDocument.file);
        formData.append('title', newDocument.title);
        formData.append('category', newDocument.category);
        formData.append('description', newDocument.description);

        try {
            const response = await fetch(`http://localhost:5000/api/patients/${patient.id}/documents`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                },
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                setDocuments(prev => [...prev, data.document]);
                setNewDocument({
                    title: '',
                    category: 'certificate',
                    description: '',
                    file: null
                });
                setShowUploadForm(false);
                console.log('✅ Document ajouté');
            }
        } catch (error) {
            console.error('❌ Erreur upload document:', error);
        }
    };

    const handleDeleteDocument = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/documents/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                setDocuments(prev => prev.filter(doc => doc.id !== id));
                console.log('✅ Document supprimé');
            }
        } catch (error) {
            console.error('❌ Erreur suppression document:', error);
        }
    };

    const handleDownloadDocument = async (document) => {
        try {
            const response = await fetch(`http://localhost:5000/api/documents/${document.id}/download`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = document.filename || document.title;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error('❌ Erreur téléchargement document:', error);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Non spécifié';
        return new Date(dateString).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return 'Taille inconnue';
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getCategoryInfo = (categoryId) => {
        return documentCategories.find(cat => cat.id === categoryId) || documentCategories[documentCategories.length - 1];
    };

    const getCategoryColor = (categoryId) => {
        const category = getCategoryInfo(categoryId);
        const colors = {
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            green: 'bg-green-100 text-green-800 border-green-200',
            purple: 'bg-purple-100 text-purple-800 border-purple-200',
            indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
            yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            red: 'bg-red-100 text-red-800 border-red-200',
            gray: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[category.color] || colors.gray;
    };

    const getFileIcon = (filename) => {
        if (!filename) return <HiDocumentText className="w-6 h-6" />;
        
        const extension = filename.split('.').pop().toLowerCase();
        switch (extension) {
            case 'pdf':
                return <HiDocumentText className="w-6 h-6 text-red-500" />;
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif':
                return <HiPhotograph className="w-6 h-6 text-green-500" />;
            case 'doc':
            case 'docx':
                return <HiClipboard className="w-6 h-6 text-blue-500" />;
            default:
                return <HiDocumentText className="w-6 h-6 text-gray-500" />;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                <span className="ml-3 text-gray-600">Chargement des documents...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <HiDocumentText className="text-teal-600" />
                    Documents Médicaux
                </h3>
                <div className="flex items-center gap-4">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                    >
                        <option value="all">Tous les documents</option>
                        {documentCategories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.label}
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={() => setShowUploadForm(true)}
                        className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 flex items-center gap-2"
                    >
                        <HiUpload className="w-4 h-4" />
                        Ajouter un document
                    </button>
                </div>
            </div>

            {/* Statistiques par catégorie */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {documentCategories.map(category => {
                    const count = documents.filter(doc => doc.category === category.id).length;
                    return (
                        <div key={category.id} className="bg-white border border-gray-200 rounded-lg p-3 text-center">
                            <div className="text-2xl mb-1">{category.icon}</div>
                            <div className="text-lg font-bold text-gray-900">{count}</div>
                            <div className="text-xs text-gray-600">{category.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Liste des documents */}
            <div className="bg-white rounded-lg border border-gray-200">
                {documents.length === 0 ? (
                    <div className="text-center py-8">
                        <div className="text-gray-400 text-4xl mb-2">📄</div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Aucun document trouvé
                        </h3>
                        <p className="text-gray-500">
                            {selectedCategory === 'all' 
                                ? 'Aucun document médical enregistré pour ce patient.'
                                : `Aucun document de type "${getCategoryInfo(selectedCategory).label}" trouvé.`
                            }
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {documents.map((document) => (
                            <div key={document.id} className="p-4 hover:bg-gray-50 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0">
                                            {getFileIcon(document.filename)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-medium text-gray-900">{document.title}</h4>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(document.category)}`}>
                                                    {getCategoryInfo(document.category).icon}
                                                    <span className="ml-1">{getCategoryInfo(document.category).label}</span>
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span>Ajouté le {formatDate(document.createdAt)}</span>
                                                {document.fileSize && (
                                                    <span>{formatFileSize(document.fileSize)}</span>
                                                )}
                                                {document.uploadedBy && (
                                                    <span>par {document.uploadedBy}</span>
                                                )}
                                            </div>
                                            {document.description && (
                                                <p className="text-sm text-gray-600 mt-1">{document.description}</p>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleDownloadDocument(document)}
                                            className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50"
                                            title="Télécharger"
                                        >
                                            <HiDownload className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => window.open(`http://localhost:5000/api/documents/${document.id}/view`, '_blank')}
                                            className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50"
                                            title="Visualiser"
                                        >
                                            <HiEye className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteDocument(document.id)}
                                            className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50"
                                            title="Supprimer"
                                        >
                                            <HiTrash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal d'upload */}
            {showUploadForm && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowUploadForm(false)}></div>
                        
                        <div className="relative bg-white rounded-lg max-w-lg w-full mx-auto shadow-xl">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Ajouter un document
                                    </h3>
                                    <button
                                        onClick={() => setShowUploadForm(false)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HiX className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Titre du document *
                                    </label>
                                    <input
                                        type="text"
                                        value={newDocument.title}
                                        onChange={(e) => setNewDocument({...newDocument, title: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Ex: Certificat médical du 25/06/2025"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Catégorie *
                                    </label>
                                    <select
                                        value={newDocument.category}
                                        onChange={(e) => setNewDocument({...newDocument, category: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                    >
                                        {documentCategories.map(category => (
                                            <option key={category.id} value={category.id}>
                                                {category.icon} {category.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={newDocument.description}
                                        onChange={(e) => setNewDocument({...newDocument, description: e.target.value})}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        placeholder="Description ou notes sur le document..."
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Fichier *
                                    </label>
                                    <input
                                        type="file"
                                        onChange={(e) => setNewDocument({...newDocument, file: e.target.files[0]})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Formats acceptés: PDF, DOC, DOCX, JPG, PNG, GIF (max 10MB)
                                    </p>
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowUploadForm(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleUploadDocument}
                                    disabled={!newDocument.title || !newDocument.file}
                                    className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Ajouter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientDocuments;
