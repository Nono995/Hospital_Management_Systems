import React, { useState, useEffect } from 'react';
import { 
  HiWifi, 
  HiDeviceMobile, 
  HiHeart, 
  HiThermometer,
  HiLightningBolt,
  HiShieldCheck,
  HiExclamationTriangle,
  HiTrendingUp,
  HiClock
} from 'react-icons/hi';

const IoTDashboard = () => {
  const [devices, setDevices] = useState([]);
  const [realTimeData, setRealTimeData] = useState({});
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // Simulation des appareils IoT connectés
    setDevices([
      {
        id: 'watch_001',
        name: 'Apple Watch - Patient 001',
        type: 'smartwatch',
        status: 'connected',
        battery: 85,
        lastUpdate: new Date(),
        patient: 'Marie Kouam',
        room: 'Chambre 101'
      },
      {
        id: 'sensor_temp_101',
        name: 'Capteur Température - Ch.101',
        type: 'temperature',
        status: 'connected',
        battery: 92,
        lastUpdate: new Date(),
        location: 'Chambre 101'
      },
      {
        id: 'stethoscope_001',
        name: 'Stéthoscope Numérique - Dr.Martin',
        type: 'stethoscope',
        status: 'connected',
        battery: 67,
        lastUpdate: new Date(),
        doctor: 'Dr. Martin'
      },
      {
        id: 'air_quality_icu',
        name: 'Qualité Air - Réanimation',
        type: 'air_quality',
        status: 'connected',
        battery: 78,
        lastUpdate: new Date(),
        location: 'Réanimation'
      }
    ]);

    // Simulation des données temps réel
    const interval = setInterval(() => {
      setRealTimeData({
        heartRate: 72 + Math.floor(Math.random() * 20),
        temperature: 36.5 + Math.random() * 2,
        oxygenSaturation: 95 + Math.floor(Math.random() * 5),
        bloodPressure: {
          systolic: 120 + Math.floor(Math.random() * 20),
          diastolic: 80 + Math.floor(Math.random() * 15)
        },
        roomTemperature: 22 + Math.random() * 4,
        humidity: 45 + Math.random() * 20,
        airQuality: 85 + Math.floor(Math.random() * 15)
      });
    }, 2000);

    // Simulation des alertes
    setTimeout(() => {
      setAlerts([
        {
          id: 1,
          type: 'warning',
          device: 'Apple Watch - Patient 001',
          message: 'Rythme cardiaque élevé détecté (95 bpm)',
          timestamp: new Date(),
          severity: 'medium'
        },
        {
          id: 2,
          type: 'info',
          device: 'Capteur Température - Ch.101',
          message: 'Température ambiante optimale maintenue',
          timestamp: new Date(Date.now() - 300000),
          severity: 'low'
        }
      ]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getDeviceIcon = (type) => {
    switch (type) {
      case 'smartwatch': return <HiDeviceMobile className="text-blue-500" />;
      case 'temperature': return <HiThermometer className="text-red-500" />;
      case 'stethoscope': return <HiHeart className="text-pink-500" />;
      case 'air_quality': return <HiWifi className="text-green-500" />;
      default: return <HiWifi className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-red-600 bg-red-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête IoT */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <HiWifi className="text-3xl" />
            <div>
              <h2 className="text-2xl font-bold">Tableau de Bord IoT Médical</h2>
              <p className="text-cyan-100">Monitoring temps réel des appareils connectés</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{devices.filter(d => d.status === 'connected').length}</div>
            <div className="text-sm text-cyan-200">Appareils connectés</div>
          </div>
        </div>
      </div>

      {/* Alertes IoT */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <HiExclamationTriangle className="text-2xl text-orange-500" />
            <h3 className="text-xl font-semibold">Alertes Temps Réel</h3>
          </div>
          
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
                alert.severity === 'high' ? 'border-red-500 bg-red-50' :
                alert.severity === 'medium' ? 'border-orange-500 bg-orange-50' :
                'border-blue-500 bg-blue-50'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{alert.device}</div>
                    <div className="text-sm text-gray-600">{alert.message}</div>
                  </div>
                  <div className="text-xs text-gray-500">
                    <HiClock className="inline mr-1" />
                    {alert.timestamp.toLocaleTimeString('fr-FR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Données Temps Réel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Rythme Cardiaque */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <HiHeart className="text-2xl text-red-500" />
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
              LIVE
            </span>
          </div>
          <div className="text-3xl font-bold text-red-600 mb-1">
            {realTimeData.heartRate} <span className="text-sm text-gray-500">bpm</span>
          </div>
          <div className="text-sm text-gray-600">Rythme Cardiaque</div>
          <div className="mt-2 flex items-center text-xs text-green-600">
            <HiTrendingUp className="mr-1" />
            Normal
          </div>
        </div>

        {/* Température Corporelle */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <HiThermometer className="text-2xl text-orange-500" />
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
              LIVE
            </span>
          </div>
          <div className="text-3xl font-bold text-orange-600 mb-1">
            {realTimeData.temperature?.toFixed(1)} <span className="text-sm text-gray-500">°C</span>
          </div>
          <div className="text-sm text-gray-600">Température</div>
          <div className="mt-2 flex items-center text-xs text-green-600">
            <HiShieldCheck className="mr-1" />
            Normal
          </div>
        </div>

        {/* Saturation Oxygène */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <HiLightningBolt className="text-2xl text-blue-500" />
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
              LIVE
            </span>
          </div>
          <div className="text-3xl font-bold text-blue-600 mb-1">
            {realTimeData.oxygenSaturation} <span className="text-sm text-gray-500">%</span>
          </div>
          <div className="text-sm text-gray-600">SpO2</div>
          <div className="mt-2 flex items-center text-xs text-green-600">
            <HiShieldCheck className="mr-1" />
            Excellent
          </div>
        </div>

        {/* Tension Artérielle */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <HiHeart className="text-2xl text-purple-500" />
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
              LIVE
            </span>
          </div>
          <div className="text-2xl font-bold text-purple-600 mb-1">
            {realTimeData.bloodPressure?.systolic}/{realTimeData.bloodPressure?.diastolic}
            <span className="text-sm text-gray-500 ml-1">mmHg</span>
          </div>
          <div className="text-sm text-gray-600">Tension Artérielle</div>
          <div className="mt-2 flex items-center text-xs text-green-600">
            <HiShieldCheck className="mr-1" />
            Optimal
          </div>
        </div>
      </div>

      {/* Liste des Appareils */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <HiDeviceMobile className="text-2xl text-indigo-600" />
          <h3 className="text-xl font-semibold">Appareils IoT Connectés</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {devices.map((device) => (
            <div key={device.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  {getDeviceIcon(device.type)}
                  <div>
                    <div className="font-medium">{device.name}</div>
                    <div className="text-sm text-gray-600">
                      {device.patient && `Patient: ${device.patient}`}
                      {device.doctor && `Médecin: ${device.doctor}`}
                      {device.location && `Lieu: ${device.location}`}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(device.status)}`}>
                  {device.status === 'connected' ? 'Connecté' : 'Déconnecté'}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <HiLightningBolt className="text-green-500" />
                    <span>{device.battery}%</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <HiClock className="text-gray-400" />
                    <span>{device.lastUpdate.toLocaleTimeString('fr-FR')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Environnement Hospitalier */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">Monitoring Environnemental</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <HiThermometer className="text-3xl text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600">
              {realTimeData.roomTemperature?.toFixed(1)}°C
            </div>
            <div className="text-sm text-gray-600">Température Ambiante</div>
          </div>

          <div className="text-center p-4 bg-cyan-50 rounded-lg">
            <HiWifi className="text-3xl text-cyan-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-cyan-600">
              {realTimeData.humidity?.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600">Humidité</div>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <HiShieldCheck className="text-3xl text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">
              {realTimeData.airQuality}
            </div>
            <div className="text-sm text-gray-600">Qualité de l'Air</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IoTDashboard;