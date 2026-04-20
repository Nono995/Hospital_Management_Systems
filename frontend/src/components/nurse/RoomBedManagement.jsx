import React, { useState, useEffect } from 'react';
import {
  HiHome,
  HiBadgeCheck,
  HiUsers,
  HiCog,
  HiRefresh,
  HiSearch,
  HiFilter,
  HiEye,
  HiCheckCircle,
  HiExclamationCircle,
  HiUser,
  HiCalendar,
  HiStar,
  HiShieldCheck,
  HiViewGrid,
  HiViewList,
  HiLocationMarker,
  HiCurrencyDollar,
  HiClock,
  HiTrendingUp,
  HiChevronDown,
  HiChevronUp,
  HiInformationCircle
} from 'react-icons/hi';
import { nurseAPI, doctorAPI } from '../../services/api';

const RoomBedManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);
  const [hospitalisations, setHospitalisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('overview'); // overview, rooms, beds
  const [selectedService, setSelectedService] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [statistics, setStatistics] = useState({});

  const services = [
    'Cardiologie',
    'Pédiatrie', 
    'Chirurgie',
    'Maternité',
    'Réanimation',
    'Médecine générale',
    'Urgences'
  ];

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Utiliser les endpoints spécialisés pour l'espace infirmière
      const [roomsResponse, bedsResponse] = await Promise.all([
        fetch('/api/nurse/rooms', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        }).then(res => res.json()),
        fetch('/api/nurse/beds', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        }).then(res => res.json())
      ]);

      const roomsData = roomsResponse.rooms || [];
      const bedsData = bedsResponse.beds || [];

      // Enrichir les données des chambres avec les lits
      const enrichedRooms = roomsData.map(room => {
        const roomBeds = bedsData.filter(bed => bed.roomId === room.id);

        return {
          ...room,
          beds: roomBeds,
          // Les statistiques sont déjà calculées côté serveur
          total_beds: room.total_beds || roomBeds.length,
          occupied_beds: room.occupied_beds || roomBeds.filter(bed => bed.status === 'occupied').length,
          free_beds: room.free_beds || roomBeds.filter(bed => bed.status === 'free').length,
          maintenance_beds: room.maintenance_beds || roomBeds.filter(bed => bed.status === 'maintenance').length,
          occupancy_rate: room.occupancy_rate || 0
        };
      });

      // Calculer les statistiques globales
      const totalRooms = enrichedRooms.length;
      const totalBeds = bedsData.length;
      const totalOccupied = bedsData.filter(bed => bed.status === 'occupied').length;
      const totalFree = bedsData.filter(bed => bed.status === 'free').length;
      const totalMaintenance = bedsData.filter(bed => bed.status === 'maintenance').length;
      const globalOccupancyRate = totalBeds > 0 ? (totalOccupied / totalBeds) * 100 : 0;

      // Statistiques par service
      const serviceStats = {};
      enrichedRooms.forEach(room => {
        if (!serviceStats[room.service]) {
          serviceStats[room.service] = {
            service: room.service,
            rooms_count: 0,
            beds_count: 0,
            occupied_beds: 0,
            free_beds: 0,
            maintenance_beds: 0,
            total_price: 0
          };
        }

        const stat = serviceStats[room.service];
        stat.rooms_count++;
        stat.beds_count += room.total_beds || 0;
        stat.occupied_beds += room.occupied_beds || 0;
        stat.free_beds += room.free_beds || 0;
        stat.maintenance_beds += room.maintenance_beds || 0;
        stat.total_price += room.pricePerDay || 0;
      });

      // Convertir en array et calculer les moyennes
      const serviceStatsArray = Object.values(serviceStats).map(stat => ({
        ...stat,
        avg_price: stat.rooms_count > 0 ? stat.total_price / stat.rooms_count : 0,
        occupancy_rate: stat.beds_count > 0 ? (stat.occupied_beds / stat.beds_count) * 100 : 0
      }));

      setRooms(enrichedRooms);
      setBeds(bedsData);
      setStatistics({
        global: {
          total_rooms: totalRooms,
          total_beds: totalBeds,
          occupied_beds: totalOccupied,
          free_beds: totalFree,
          maintenance_beds: totalMaintenance,
          occupancy_rate: globalOccupancyRate
        },
        by_service: serviceStatsArray
      });

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);

      // Données de fallback en cas d'erreur API
      const mockRooms = [
        {
          id: 1,
          name: 'Chambre 101',
          service: 'Cardiologie',
          category: 'standard',
          capacity: 2,
          price_per_day: 25000,
          status: 'active',
          total_beds: 2,
          free_beds: 1,
          occupied_beds: 1,
          maintenance_beds: 0,
          occupancy_rate: 50,
          current_patients: [
            {
              patient_name: 'Jean Dupont',
              patient_age: 45,
              bed_number: '01',
              admission_date: '2024-01-15',
              days_hospitalized: 3,
              doctor_name: 'Dr. Martin'
            }
          ]
        },
        {
          id: 2,
          name: 'Chambre 102',
          service: 'Cardiologie',
          category: 'vip',
          capacity: 1,
          price_per_day: 45000,
          status: 'active',
          total_beds: 1,
          free_beds: 1,
          occupied_beds: 0,
          maintenance_beds: 0,
          occupancy_rate: 0,
          current_patients: []
        },
        {
          id: 3,
          name: 'Chambre 201',
          service: 'Pédiatrie',
          category: 'standard',
          capacity: 3,
          price_per_day: 20000,
          status: 'active',
          total_beds: 3,
          free_beds: 2,
          occupied_beds: 1,
          maintenance_beds: 0,
          occupancy_rate: 33.3,
          current_patients: [
            {
              patient_name: 'Marie Petit',
              patient_age: 8,
              bed_number: '01',
              admission_date: '2024-01-16',
              days_hospitalized: 2,
              doctor_name: 'Dr. Dubois'
            }
          ]
        }
      ];

      const mockBeds = [
        {
          id: 1,
          room_id: 1,
          bed_number: '01',
          status: 'occupied',
          features: 'Lit électrique, Table de chevet, TV',
          additional_price_per_day: 0,
          room_name: 'Chambre 101',
          room_service: 'Cardiologie',
          room_category: 'standard',
          room_price_per_day: 25000,
          total_price_per_day: 25000,
          current_patient: {
            patient_name: 'Jean Dupont',
            patient_age: 45,
            admission_date: '2024-01-15',
            days_hospitalized: 3,
            doctor_name: 'Dr. Martin'
          }
        },
        {
          id: 2,
          room_id: 1,
          bed_number: '02',
          status: 'free',
          features: 'Lit électrique, Table de chevet, TV',
          additional_price_per_day: 0,
          room_name: 'Chambre 101',
          room_service: 'Cardiologie',
          room_category: 'standard',
          room_price_per_day: 25000,
          total_price_per_day: 25000,
          current_patient: null
        },
        {
          id: 3,
          room_id: 2,
          bed_number: '01',
          status: 'free',
          features: 'Lit électrique, Table de chevet, TV, Réfrigérateur, Climatisation',
          additional_price_per_day: 5000,
          room_name: 'Chambre 102',
          room_service: 'Cardiologie',
          room_category: 'vip',
          room_price_per_day: 45000,
          total_price_per_day: 50000,
          current_patient: null
        }
      ];

      const mockStats = {
        global: {
          total_rooms: 15,
          total_beds: 35,
          free_beds: 22,
          occupied_beds: 10,
          maintenance_beds: 3,
          occupancy_rate: 28.6
        },
        by_service: [
          {
            service: 'Cardiologie',
            rooms_count: 3,
            beds_count: 6,
            free_beds: 4,
            occupied_beds: 2,
            maintenance_beds: 0,
            avg_price: 35000,
            occupancy_rate: 33.3
          },
          {
            service: 'Pédiatrie',
            rooms_count: 3,
            beds_count: 8,
            free_beds: 6,
            occupied_beds: 2,
            maintenance_beds: 0,
            avg_price: 20000,
            occupancy_rate: 25.0
          }
        ]
      };

      setRooms(mockRooms);
      setBeds(mockBeds);
      setStatistics(mockStats);
      setHospitalisations([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les données selon les critères
  const getFilteredRooms = () => {
    return rooms.filter(room => {
      const matchesService = selectedService === 'all' || room.service === selectedService;
      const matchesStatus = selectedStatus === 'all' || room.status === selectedStatus;
      const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           room.service.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesService && matchesStatus && matchesSearch;
    });
  };

  const getFilteredBeds = () => {
    return beds.filter(bed => {
      const matchesService = selectedService === 'all' || bed.room_service === selectedService;
      const matchesStatus = selectedStatus === 'all' || bed.status === selectedStatus;
      const matchesSearch = 
        bed.bed_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bed.room_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bed.room_service.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesService && matchesStatus && matchesSearch;
    });
  };

  // Composant carte de lit
  const BedCard = ({ bed, room }) => {
    const getStatusColor = (status) => {
      switch (status) {
        case 'free': return 'bg-green-100 text-green-800 border-green-200';
        case 'occupied': return 'bg-red-100 text-red-800 border-red-200';
        case 'maintenance': return 'bg-orange-100 text-orange-800 border-orange-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    };

    const getStatusIcon = (status) => {
      switch (status) {
        case 'free': return <HiCheckCircle className="text-green-500" />;
        case 'occupied': return <HiUser className="text-red-500" />;
        case 'maintenance': return <HiCog className="text-orange-500" />;
        default: return <HiExclamationCircle className="text-gray-500" />;
      }
    };

    const getStatusText = (status) => {
      switch (status) {
        case 'free': return 'Libre';
        case 'occupied': return 'Occupé';
        case 'maintenance': return 'Maintenance';
        default: return 'Inconnu';
      }
    };

    const totalPrice = (room?.pricePerDay || 0) + (bed.additionalPricePerDay || 0);

    return (
      <div className={`bg-white rounded-lg shadow-md border-2 hover:shadow-lg transition-all duration-200 ${
        bed.status === 'occupied' ? 'border-red-200' :
        bed.status === 'free' ? 'border-green-200' : 'border-orange-200'
      }`}>
        {/* En-tête du lit */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${
                bed.status === 'occupied' ? 'bg-red-100' :
                bed.status === 'free' ? 'bg-green-100' : 'bg-orange-100'
              }`}>
                {getStatusIcon(bed.status)}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">
                  Lit {bed.bedNumber}
                </h4>
                <p className="text-sm text-gray-600">
                  {room?.name} - {room?.service}
                </p>
              </div>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(bed.status)}`}>
              {getStatusText(bed.status)}
            </span>
          </div>

          {/* Prix */}
          <div className="text-center bg-gray-50 rounded-lg p-2">
            <div className="text-sm font-bold text-gray-900">
              {totalPrice.toLocaleString()} FCFA/jour
            </div>
            <div className="text-xs text-gray-500">
              Chambre: {room?.pricePerDay?.toLocaleString() || 0} + Lit: {bed.additionalPricePerDay?.toLocaleString() || 0}
            </div>
          </div>
        </div>

        {/* Informations du patient ou statut */}
        {bed.status === 'occupied' && bed.current_patient ? (
          <div className="p-4 bg-red-50">
            <div className="text-red-700">
              <div className="flex items-center gap-2 mb-2">
                <HiUser className="text-lg" />
                <div className="text-sm font-medium">Patient hospitalisé</div>
              </div>
              <div className="text-xs space-y-1">
                <div><strong>Nom:</strong> {bed.current_patient.patient_name}</div>
                <div><strong>Âge:</strong> {bed.current_patient.patient_age} ans</div>
                <div><strong>Médecin:</strong> {bed.current_patient.doctor_name}</div>
                <div><strong>Durée:</strong> {bed.current_patient.days_hospitalized} jour(s)</div>
                {bed.current_patient.medical_condition && (
                  <div><strong>Condition:</strong> {bed.current_patient.medical_condition}</div>
                )}
              </div>
            </div>
          </div>
        ) : bed.status === 'occupied' ? (
          <div className="p-4 bg-red-50">
            <div className="text-center text-red-700">
              <HiUser className="mx-auto text-2xl mb-1" />
              <div className="text-sm font-medium">Lit occupé</div>
              <div className="text-xs text-red-600 mt-1">
                Patient hospitalisé
              </div>
            </div>
          </div>
        ) : bed.status === 'free' ? (
          <div className="p-4 bg-green-50">
            <div className="text-center text-green-700">
              <HiCheckCircle className="mx-auto text-2xl mb-1" />
              <div className="text-sm font-medium">Lit disponible</div>
              <div className="text-xs text-green-600 mt-1">
                Prêt pour admission
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-orange-50">
            <div className="text-center text-orange-700">
              <HiCog className="mx-auto text-2xl mb-1" />
              <div className="text-sm font-medium">En maintenance</div>
              <div className="text-xs text-orange-600 mt-1">
                Indisponible temporairement
              </div>
            </div>
          </div>
        )}

        {/* Équipements */}
        {bed.features && (
          <div className="p-3 border-t border-gray-100 bg-gray-50">
            <div className="text-xs text-gray-600">
              <HiInformationCircle className="inline mr-1" />
              {bed.features}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Composant carte de chambre
  const RoomCard = ({ room }) => {
    const [expanded, setExpanded] = useState(false);

    const getStatusColor = (status) => {
      switch (status) {
        case 'active': return 'bg-green-100 text-green-800';
        case 'maintenance': return 'bg-orange-100 text-orange-800';
        case 'closed': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    const getCategoryIcon = (category) => {
      switch (category) {
        case 'vip': return <HiStar className="text-yellow-500" />;
        case 'suite': return <HiShieldCheck className="text-purple-500" />;
        default: return <HiHome className="text-blue-500" />;
      }
    };

    const getCategoryLabel = (category) => {
      switch (category) {
        case 'vip': return 'VIP';
        case 'suite': return 'Suite';
        default: return 'Standard';
      }
    };

    const getCategoryColor = (category) => {
      switch (category) {
        case 'vip': return 'bg-yellow-100 text-yellow-800';
        case 'suite': return 'bg-purple-100 text-purple-800';
        default: return 'bg-blue-100 text-blue-800';
      }
    };

    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200">
        {/* En-tête de la carte */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {getCategoryIcon(room.category)}
              <div>
                <h3 className="text-lg font-bold text-gray-900">{room.name}</h3>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-600">{room.service}</p>
                  <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(room.category)}`}>
                    {getCategoryLabel(room.category)}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                {room.status === 'active' ? 'Actif' :
                 room.status === 'maintenance' ? 'Maintenance' : 'Fermé'}
              </span>
              <div className="text-lg font-bold text-gray-900 mt-1">
                {room.pricePerDay?.toLocaleString() || 0} FCFA/jour
              </div>
            </div>
          </div>

          {/* Statistiques des lits */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="text-center">
              <div className="text-xl font-bold text-blue-600">{room.total_beds || 0}</div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-green-600">{room.free_beds || 0}</div>
              <div className="text-xs text-gray-500">Libres</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-600">{room.occupied_beds || 0}</div>
              <div className="text-xs text-gray-500">Occupés</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-orange-600">{room.maintenance_beds || 0}</div>
              <div className="text-xs text-gray-500">Maintenance</div>
            </div>
          </div>

          {/* Barre de progression d'occupation */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Taux d'occupation</span>
              <span>{(room.occupancy_rate || 0).toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  (room.occupancy_rate || 0) > 80 ? 'bg-red-500' :
                  (room.occupancy_rate || 0) > 60 ? 'bg-orange-500' : 'bg-green-500'
                }`}
                style={{ width: `${room.occupancy_rate || 0}%` }}
              ></div>
            </div>
          </div>

          {/* Bouton pour voir/masquer les lits */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <HiBadgeCheck className="text-lg" />
            {expanded ? 'Masquer les lits' : `Voir les ${room.total_beds || 0} lits`}
            {expanded ? <HiChevronUp /> : <HiChevronDown />}
          </button>
        </div>

        {/* Patients actuels */}
        {!expanded && (
          <div className="p-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <HiUsers className="text-gray-500" />
              Patients actuels ({room.current_patients?.length || 0})
            </h4>

            {room.current_patients && room.current_patients.length > 0 ? (
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {room.current_patients.slice(0, 3).map((patient, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                    <HiUser className="text-blue-500 text-sm" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {patient.patient_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        Lit {patient.bed_number} • {patient.days_hospitalized} jour(s) • Dr. {patient.doctor_name}
                      </div>
                    </div>
                  </div>
                ))}
                {room.current_patients.length > 3 && (
                  <div className="text-xs text-gray-500 text-center">
                    +{room.current_patients.length - 3} autres patients
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                <HiHome className="mx-auto text-2xl mb-2 opacity-50" />
                <div className="text-sm">Aucun patient</div>
              </div>
            )}
          </div>
        )}

        {/* Lits de la chambre (expandable) */}
        {expanded && (
          <div className="p-4 bg-gray-50">
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <HiBadgeCheck className="text-gray-500" />
              Lits de la chambre ({room.beds?.length || 0})
            </h4>

            {room.beds && room.beds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {room.beds.map((bed, index) => (
                  <BedCard key={bed.id || index} bed={bed} room={room} />
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                <HiBadgeCheck className="mx-auto text-2xl mb-2 opacity-50" />
                <div className="text-sm">Aucun lit configuré</div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="p-4 border-t border-gray-100 bg-white rounded-b-xl">
          <div className="flex gap-2">
            <button className="flex-1 px-3 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors text-sm font-medium flex items-center justify-center gap-2">
              <HiEye className="text-sm" />
              Détails complets
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-1"
            >
              <HiBadgeCheck className="text-sm" />
              {expanded ? 'Masquer' : 'Lits'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <HiHome className="text-pink-600" />
              Gestion des Chambres et Lits
            </h2>
            <p className="text-gray-600">
              Supervision optimisée des chambres d'hospitalisation et de leurs lits
            </p>
          </div>
          <button
            onClick={fetchAllData}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors flex items-center gap-2"
          >
            <HiRefresh className="text-sm" />
            Actualiser
          </button>
        </div>

        {/* Sélecteur de vue */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveView('overview')}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeView === 'overview'
                  ? 'bg-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <HiTrendingUp className="text-lg" />
              Vue d'ensemble
            </button>
            <button
              onClick={() => setActiveView('rooms')}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeView === 'rooms'
                  ? 'bg-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <HiHome className="text-lg" />
              Chambres ({rooms.length})
            </button>
            <button
              onClick={() => setActiveView('beds')}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                activeView === 'beds'
                  ? 'bg-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <HiBadgeCheck className="text-lg" />
              Lits ({beds.length})
            </button>
          </div>
        </div>

        {/* Filtres et recherche */}
        {activeView !== 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={`Rechercher ${activeView === 'rooms' ? 'une chambre' : 'un lit'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>

            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="all">Tous les services</option>
              {services.map(service => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="all">Tous les statuts</option>
              {activeView === 'rooms' ? (
                <>
                  <option value="active">Actif</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="closed">Fermé</option>
                </>
              ) : (
                <>
                  <option value="free">Libres</option>
                  <option value="occupied">Occupés</option>
                  <option value="maintenance">Maintenance</option>
                </>
              )}
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                <HiViewGrid />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                <HiViewList />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Contenu selon la vue active */}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Statistiques globales */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{statistics.global?.total_rooms || 0}</div>
                  <div className="text-blue-100">Chambres totales</div>
                </div>
                <HiHome className="text-4xl text-blue-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{statistics.global?.free_beds || 0}</div>
                  <div className="text-green-100">Lits libres</div>
                </div>
                <HiCheckCircle className="text-4xl text-green-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{statistics.global?.occupied_beds || 0}</div>
                  <div className="text-red-100">Lits occupés</div>
                </div>
                <HiUsers className="text-4xl text-red-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">{statistics.global?.occupancy_rate || 0}%</div>
                  <div className="text-orange-100">Taux d'occupation</div>
                </div>
                <HiTrendingUp className="text-4xl text-orange-200" />
              </div>
            </div>
          </div>

          {/* Statistiques par service */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistiques par Service</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {statistics.by_service?.map((service, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">{service.service}</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Chambres:</span>
                      <span className="font-medium ml-2">{service.rooms_count}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Lits:</span>
                      <span className="font-medium ml-2">{service.beds_count}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Occupation:</span>
                      <span className="font-medium ml-2">{service.occupancy_rate}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Prix moyen:</span>
                      <span className="font-medium ml-2">{service.avg_price?.toLocaleString()} FCFA</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Vue Chambres */}
      {activeView === 'rooms' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Chambres ({getFilteredRooms().length})
            </h3>
          </div>

          {getFilteredRooms().length > 0 ? (
            <div className={`${
              viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
            }`}>
              {getFilteredRooms().map(room => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <HiHome className="mx-auto text-6xl text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucune chambre trouvée
              </h3>
              <p className="text-gray-600">
                Aucune chambre ne correspond aux critères de recherche.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Vue Lits */}
      {activeView === 'beds' && (
        <div className="space-y-6">
          {/* Lits par catégorie */}
          {['standard', 'vip', 'suite'].map(category => {
            const categoryRooms = getFilteredRooms().filter(room => room.category === category);
            const categoryBeds = categoryRooms.flatMap(room =>
              (room.beds || []).map(bed => ({ ...bed, room }))
            );

            if (categoryBeds.length === 0) return null;

            const getCategoryTitle = (cat) => {
              switch (cat) {
                case 'vip': return 'Lits VIP';
                case 'suite': return 'Lits Suite';
                default: return 'Lits Standard';
              }
            };

            const getCategoryColor = (cat) => {
              switch (cat) {
                case 'vip': return 'from-yellow-500 to-yellow-600';
                case 'suite': return 'from-purple-500 to-purple-600';
                default: return 'from-blue-500 to-blue-600';
              }
            };

            return (
              <div key={category} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${getCategoryColor(category)} text-white`}>
                      {category === 'vip' ? <HiStar className="text-xl" /> :
                       category === 'suite' ? <HiShieldCheck className="text-xl" /> :
                       <HiBadgeCheck className="text-xl" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getCategoryTitle(category)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {categoryBeds.length} lits dans {categoryRooms.length} chambres
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">
                      Libres: {categoryBeds.filter(bed => bed.status === 'free').length} |
                      Occupés: {categoryBeds.filter(bed => bed.status === 'occupied').length}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {categoryBeds.map((bedWithRoom, index) => (
                    <BedCard
                      key={bedWithRoom.id || index}
                      bed={bedWithRoom}
                      room={bedWithRoom.room}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Message si aucun lit */}
          {getFilteredRooms().every(room => !room.beds || room.beds.length === 0) && (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <HiBadgeCheck className="mx-auto text-6xl text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun lit trouvé
              </h3>
              <p className="text-gray-600">
                Aucun lit ne correspond aux critères de recherche.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RoomBedManagement;
