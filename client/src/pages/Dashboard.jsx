import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserCheck, Clock, AlertCircle, Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
    <p className="text-xs text-gray-400 mt-4">{description}</p>
  </div>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    stats: {
      totalEmployees: 0,
      present: 0,
      late: 0,
      leave: 0
    },
    recentActivity: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/dashboard/stats');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  const { stats, recentActivity } = data;

  const statCards = [
    { 
      title: 'Total Karyawan', 
      value: stats.totalEmployees, 
      icon: Users, 
      color: 'bg-blue-500', 
      description: 'Total karyawan aktif' 
    },
    { 
      title: 'Hadir Hari Ini', 
      value: stats.present, 
      icon: UserCheck, 
      color: 'bg-green-500', 
      description: `${stats.totalEmployees > 0 ? Math.round((stats.present / stats.totalEmployees) * 100) : 0}% kehadiran` 
    },
    { 
      title: 'Terlambat', 
      value: stats.late, 
      icon: Clock, 
      color: 'bg-yellow-500', 
      description: 'Butuh perhatian' 
    },
    { 
      title: 'Izin / Sakit', 
      value: stats.leave, 
      icon: AlertCircle, 
      color: 'bg-red-500', 
      description: 'Data hari ini' 
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Aktivitas Terbaru</h3>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">Belum ada aktivitas hari ini</p>
            ) : (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                      {getInitials(activity.employeeName)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{activity.employeeName}</p>
                      <p className="text-xs text-gray-500">{activity.type}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    activity.status === 'LATE' ? 'text-yellow-600 bg-yellow-50' : 'text-green-600 bg-green-50'
                  }`}>
                    {formatTime(activity.time)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Pengumuman</h3>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-800 font-medium">Libur Nasional</p>
            <p className="text-xs text-blue-600 mt-1">Besok adalah hari libur nasional, kantor tutup.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
