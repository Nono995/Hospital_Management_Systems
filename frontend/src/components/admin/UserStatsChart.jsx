import React from 'react';
import {
  HiUserGroup, HiShieldCheck, HiUsers, HiKey, HiCube, HiBeaker
} from 'react-icons/hi';

const UserStatsChart = ({ stats }) => {
  const userCategories = [
    {
      role: 'doctor',
      name: 'Médecins',
      count: stats.totalDoctors || 0,
      icon: HiShieldCheck,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      emoji: '👨‍⚕️'
    },
    {
      role: 'secretary',
      name: 'Secrétaires',
      count: stats.totalSecretaries || 0,
      icon: HiUsers,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      emoji: '👩‍💼'
    },
    {
      role: 'nurse',
      name: 'Infirmières',
      count: stats.totalNurses || 0,
      icon: HiUsers,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      emoji: '👩‍⚕️'
    },
    {
      role: 'cashier',
      name: 'Caissiers',
      count: stats.totalCashiers || 0,
      icon: HiCube,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      emoji: '💰'
    },
    {
      role: 'admin',
      name: 'Administrateurs',
      count: stats.totalAdmins || 0,
      icon: HiKey,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
      emoji: '🔐'
    }
  ];

  // Ajouter les autres catégories si elles existent
  const otherRoles = stats.usersByRole || {};
  const knownRoles = ['doctor', 'secretary', 'nurse', 'cashier', 'admin'];
  
  Object.entries(otherRoles).forEach(([role, count]) => {
    if (!knownRoles.includes(role) && count > 0) {
      let roleInfo = {
        role: role,
        name: role,
        count: count,
        icon: HiUserGroup,
        color: 'bg-gray-500',
        bgColor: 'bg-gray-50',
        textColor: 'text-gray-600',
        emoji: '👤'
      };

      // Personnaliser selon le rôle
      if (role === 'pharmacist') {
        roleInfo.name = 'Pharmaciens';
        roleInfo.emoji = '💊';
        roleInfo.color = 'bg-teal-500';
        roleInfo.bgColor = 'bg-teal-50';
        roleInfo.textColor = 'text-teal-600';
      } else if (role === 'labtech') {
        roleInfo.name = 'Laborantins';
        roleInfo.emoji = '🔬';
        roleInfo.icon = HiBeaker;
        roleInfo.color = 'bg-indigo-500';
        roleInfo.bgColor = 'bg-indigo-50';
        roleInfo.textColor = 'text-indigo-600';
      }

      userCategories.push(roleInfo);
    }
  });

  // Calculer le total pour les pourcentages
  const totalUsers = userCategories.reduce((sum, cat) => sum + cat.count, 0);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          👥 Personnel par Catégorie
        </h3>
        <div className="text-sm text-gray-500">
          Total: {totalUsers} utilisateurs
        </div>
      </div>

      <div className="space-y-4">
        {userCategories
          .filter(cat => cat.count > 0)
          .sort((a, b) => b.count - a.count)
          .map((category) => {
            const percentage = totalUsers > 0 ? (category.count / totalUsers) * 100 : 0;
            
            return (
              <div key={category.role} className={`p-4 rounded-lg ${category.bgColor} border border-gray-100`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${category.color}`}>
                      <category.icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">
                        {category.emoji} {category.name}
                      </span>
                      <div className="text-sm text-gray-600">
                        {percentage.toFixed(1)}% du personnel
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${category.textColor}`}>
                      {category.count}
                    </div>
                    <div className="text-sm text-gray-500">
                      {category.count === 1 ? 'personne' : 'personnes'}
                    </div>
                  </div>
                </div>
                
                {/* Barre de progression */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${category.color} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Résumé rapide */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalDoctors || 0}
            </div>
            <div className="text-gray-600">Médecins</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {(stats.totalSecretaries || 0) + (stats.totalNurses || 0) + (stats.totalCashiers || 0)}
            </div>
            <div className="text-gray-600">Personnel Support</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserStatsChart;
