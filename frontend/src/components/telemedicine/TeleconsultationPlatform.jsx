import React, { useState, useEffect } from 'react';
import { 
  HiVideoCamera, 
  HiMicrophone, 
  HiPhone, 
  HiChat,
  HiDesktopComputer,
  HiDocumentText,
  HiPhotograph,
  HiClipboard,
  HiUsers,
  HiGlobe,
  HiShieldCheck
} from 'react-icons/hi';

const TeleconsultationPlatform = () => {
  const [activeCall, setActiveCall] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Simulation des consultations programmées
    setConsultations([
      {
        id: 1,
        patient: 'Marie Kouam',
        time: '14:30',
        type: 'Suivi post-opératoire',
        status: 'En attente',
        language: 'Français',
        translator: false
      },
      {
        id: 2,
        patient: 'Ahmed Hassan',
        time: '15:00',
        type: 'Consultation générale',
        status: 'Programmée',
        language: 'Arabe',
        translator: true
      },
      {
        id: 3,
        patient: 'John Smith',
        time: '15:30',
        type: 'Dermatologie',
        status: 'Programmée',
        language: 'Anglais',
        translator: false
      }
    ]);

    // Messages de chat simulés
    setChatMessages([
      {
        id: 1,
        sender: 'Dr. Martin',
        message: 'Bonjour Marie, comment vous sentez-vous aujourd\'hui ?',
        timestamp: new Date(Date.now() - 120000),
        type: 'doctor'
      },
      {
        id: 2,
        sender: 'Marie Kouam',
        message: 'Bonjour docteur, je me sens beaucoup mieux depuis l\'opération.',
        timestamp: new Date(Date.now() - 60000),
        type: 'patient'
      }
    ]);
  }, []);

  const startConsultation = (consultation) => {
    setActiveCall(consultation);
  };

  const endConsultation = () => {
    setActiveCall(null);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: chatMessages.length + 1,
        sender: 'Dr. Martin',
        message: newMessage,
        timestamp: new Date(),
        type: 'doctor'
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
    }
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
  };

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
  };

  if (activeCall) {
    return (
      <div className="h-screen bg-gray-900 flex flex-col">
        {/* En-tête de l'appel */}
        <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="font-bold">{activeCall.patient.charAt(0)}</span>
            </div>
            <div>
              <div className="font-semibold">{activeCall.patient}</div>
              <div className="text-sm text-gray-300">{activeCall.type}</div>
            </div>
            {activeCall.translator && (
              <div className="flex items-center space-x-2 bg-yellow-600 px-3 py-1 rounded-full">
                <HiGlobe className="text-sm" />
                <span className="text-sm">Traducteur actif</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-green-400">● En cours</span>
            <span className="text-sm text-gray-300">12:34</span>
          </div>
        </div>

        {/* Zone vidéo principale */}
        <div className="flex-1 flex">
          {/* Vidéo patient */}
          <div className="flex-1 relative bg-gray-700 flex items-center justify-center">
            <div className="text-center text-white">
              <HiVideoCamera className="text-6xl mx-auto mb-4 opacity-50" />
              <div className="text-xl font-semibold">{activeCall.patient}</div>
              <div className="text-sm text-gray-300">Patient</div>
            </div>
            
            {/* Vidéo médecin (incrustation) */}
            <div className="absolute top-4 right-4 w-48 h-36 bg-gray-600 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <HiVideoCamera className="text-2xl mx-auto mb-2 opacity-50" />
                <div className="text-sm">Dr. Martin</div>
              </div>
            </div>
          </div>

          {/* Panneau latéral */}
          <div className="w-80 bg-white flex flex-col">
            {/* Chat */}
            <div className="flex-1 flex flex-col">
              <div className="p-4 border-b">
                <h3 className="font-semibold flex items-center">
                  <HiChat className="mr-2" />
                  Chat de consultation
                </h3>
              </div>
              
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.type === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs p-3 rounded-lg ${
                      msg.type === 'doctor' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-800'
                    }`}>
                      <div className="text-sm">{msg.message}</div>
                      <div className="text-xs opacity-75 mt-1">
                        {msg.timestamp.toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 border-t">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Tapez votre message..."
                    className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={sendMessage}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Envoyer
                  </button>
                </div>
              </div>
            </div>

            {/* Outils de consultation */}
            <div className="p-4 border-t bg-gray-50">
              <h4 className="font-medium mb-3">Outils de consultation</h4>
              <div className="grid grid-cols-2 gap-2">
                <button className="flex items-center justify-center p-2 bg-white border rounded-lg hover:bg-gray-50">
                  <HiDocumentText className="mr-1" />
                  <span className="text-sm">Ordonnance</span>
                </button>
                <button className="flex items-center justify-center p-2 bg-white border rounded-lg hover:bg-gray-50">
                  <HiPhotograph className="mr-1" />
                  <span className="text-sm">Photos</span>
                </button>
                <button className="flex items-center justify-center p-2 bg-white border rounded-lg hover:bg-gray-50">
                  <HiClipboard className="mr-1" />
                  <span className="text-sm">Dossier</span>
                </button>
                <button className="flex items-center justify-center p-2 bg-white border rounded-lg hover:bg-gray-50">
                  <HiDesktopComputer className="mr-1" />
                  <span className="text-sm">Partage</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contrôles de l'appel */}
        <div className="bg-gray-800 p-4 flex items-center justify-center space-x-4">
          <button
            onClick={toggleAudio}
            className={`p-3 rounded-full ${
              isAudioEnabled ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-500'
            } text-white transition-colors`}
          >
            <HiMicrophone className="text-xl" />
          </button>
          
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full ${
              isVideoEnabled ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-500'
            } text-white transition-colors`}
          >
            <HiVideoCamera className="text-xl" />
          </button>
          
          <button
            onClick={endConsultation}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            <HiPhone className="text-xl transform rotate-135" />
          </button>
          
          <button className="p-3 rounded-full bg-gray-600 hover:bg-gray-500 text-white transition-colors">
            <HiDesktopComputer className="text-xl" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête Télémédecine */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <HiVideoCamera className="text-3xl" />
            <div>
              <h2 className="text-2xl font-bold">Plateforme de Télémédecine</h2>
              <p className="text-green-100">Consultations à distance sécurisées</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{consultations.length}</div>
            <div className="text-sm text-green-200">Consultations programmées</div>
          </div>
        </div>
      </div>

      {/* Statistiques Télémédecine */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-600">24</div>
              <div className="text-sm text-gray-600">Consultations aujourd'hui</div>
            </div>
            <HiVideoCamera className="text-3xl text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-600">98%</div>
              <div className="text-sm text-gray-600">Taux de satisfaction</div>
            </div>
            <HiShieldCheck className="text-3xl text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-purple-600">12min</div>
              <div className="text-sm text-gray-600">Durée moyenne</div>
            </div>
            <HiUsers className="text-3xl text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-orange-600">5</div>
              <div className="text-sm text-gray-600">Langues supportées</div>
            </div>
            <HiGlobe className="text-3xl text-orange-500" />
          </div>
        </div>
      </div>

      {/* Consultations Programmées */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold">Consultations Programmées</h3>
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            Nouvelle consultation
          </button>
        </div>

        <div className="space-y-4">
          {consultations.map((consultation) => (
            <div key={consultation.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="font-bold text-blue-600">
                      {consultation.patient.charAt(0)}
                    </span>
                  </div>
                  
                  <div>
                    <div className="font-semibold">{consultation.patient}</div>
                    <div className="text-sm text-gray-600">{consultation.type}</div>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-500">
                        🕐 {consultation.time}
                      </span>
                      <span className="text-sm text-gray-500">
                        🌍 {consultation.language}
                      </span>
                      {consultation.translator && (
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                          Traducteur requis
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    consultation.status === 'En attente' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {consultation.status}
                  </span>
                  
                  <button
                    onClick={() => startConsultation(consultation)}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center space-x-2"
                  >
                    <HiVideoCamera />
                    <span>Démarrer</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fonctionnalités Avancées */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sécurité et Conformité */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <HiShieldCheck className="text-2xl text-green-600" />
            <h3 className="text-lg font-semibold">Sécurité & Conformité</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">Chiffrement bout-en-bout AES-256</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">Conformité RGPD et HDS</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">Authentification à deux facteurs</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">Audit trail complet</span>
            </div>
          </div>
        </div>

        {/* Fonctionnalités Techniques */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <HiDesktopComputer className="text-2xl text-blue-600" />
            <h3 className="text-lg font-semibold">Fonctionnalités Avancées</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm">Partage d'écran en temps réel</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm">Enregistrement sécurisé</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm">Traduction automatique</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm">Intégration dossier médical</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeleconsultationPlatform;