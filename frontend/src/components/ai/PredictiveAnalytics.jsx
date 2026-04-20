import React, { useState, useEffect } from 'react';
import { 
  HiChartBar, 
  HiExclamationTriangle, 
  HiBrain, 
  HiTrendingUp,
  HiShieldCheck,
  HiLightBulb
} from 'react-icons/hi';

const PredictiveAnalytics = ({ patientId }) => {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simulation d'IA prédictive
  useEffect(() => {
    const simulateAI = () => {
      setTimeout(() => {
        setPredictions({
          riskScore: 75,
          complications: [
            { type: 'Infection nosocomiale', probability: 15, severity: 'Modéré' },
            { type: 'Complications cardiaques', probability: 8, severity: 'Élevé' },
            { type: 'Réaction allergique', probability: 3, severity: 'Faible' }
          ],
          recommendations: [
            'Surveillance renforcée des signes vitaux',
            'Prophylaxie antibiotique recommandée',
            'Consultation cardiologique dans 48h'
          ],
          optimizedTreatment: {
            medication: 'Amoxicilline 1g x3/j',
            dosage: 'Ajusté selon fonction rénale (IA)',
            duration: '7 jours (optimisé par algorithme)'
          },
          epidemiologyAlert: {
            level: 'Attention',
            message: 'Pic de grippe saisonnière détecté dans la région',
            recommendation: 'Renforcer mesures d\'hygiène'
          }
        });
        setLoading(false);
      }, 2000);
    };

    simulateAI();
  }, [patientId]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <HiBrain className="text-2xl text-purple-600 animate-pulse" />
          <h3 className="text-lg font-semibold">IA Médicale - Analyse en cours...</h3>
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Score de Risque Global */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Score de Risque IA</h3>
            <p className="text-purple-100">Analyse prédictive basée sur 50+ paramètres</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{predictions.riskScore}%</div>
            <div className="text-sm text-purple-200">Risque modéré</div>
          </div>
        </div>
        
        {/* Barre de progression */}
        <div className="mt-4 bg-purple-400 rounded-full h-3">
          <div 
            className="bg-white rounded-full h-3 transition-all duration-1000"
            style={{ width: `${predictions.riskScore}%` }}
          ></div>
        </div>
      </div>

      {/* Prédictions de Complications */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <HiExclamationTriangle className="text-2xl text-orange-500" />
          <h3 className="text-lg font-semibold">Complications Prédites</h3>
        </div>
        
        <div className="space-y-3">
          {predictions.complications.map((comp, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium">{comp.type}</div>
                <div className="text-sm text-gray-600">Sévérité: {comp.severity}</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-orange-600">{comp.probability}%</div>
                <div className="text-xs text-gray-500">Probabilité</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommandations IA */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <HiLightBulb className="text-2xl text-yellow-500" />
          <h3 className="text-lg font-semibold">Recommandations IA</h3>
        </div>
        
        <div className="space-y-2">
          {predictions.recommendations.map((rec, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
              <HiShieldCheck className="text-yellow-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{rec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Traitement Optimisé */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <HiTrendingUp className="text-2xl text-green-500" />
          <h3 className="text-lg font-semibold">Traitement Optimisé par IA</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="font-medium text-green-800">Médicament</div>
            <div className="text-sm text-green-600">{predictions.optimizedTreatment.medication}</div>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="font-medium text-blue-800">Posologie</div>
            <div className="text-sm text-blue-600">{predictions.optimizedTreatment.dosage}</div>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <div className="font-medium text-purple-800">Durée</div>
            <div className="text-sm text-purple-600">{predictions.optimizedTreatment.duration}</div>
          </div>
        </div>
      </div>

      {/* Alerte Épidémiologique */}
      <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center space-x-3 mb-3">
          <HiChartBar className="text-2xl" />
          <h3 className="text-lg font-semibold">Alerte Épidémiologique</h3>
        </div>
        
        <div className="bg-white bg-opacity-20 rounded-lg p-4">
          <div className="font-medium mb-2">{predictions.epidemiologyAlert.level}: {predictions.epidemiologyAlert.message}</div>
          <div className="text-sm text-orange-100">{predictions.epidemiologyAlert.recommendation}</div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveAnalytics;