import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Clock, 
  Calendar, 
  MapPin, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Loader2
} from 'lucide-react';

const Attendance = () => {
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState({
    today: null,
    history: []
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch attendance data
  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/attendance/me');
      setAttendanceData(response.data.data);
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    setActionLoading(true);
    setError('');
    try {
      await axios.post('/attendance/clock-in');
      await fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal melakukan Clock In');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    setActionLoading(true);
    setError('');
    try {
      await axios.post('/attendance/clock-out');
      await fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal melakukan Clock Out');
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('id-ID', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours} jam ${mins} menit`;
    }
    return `${mins} menit`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'LATE': return 'bg-yellow-100 text-yellow-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const { today, history } = attendanceData;

  // Determine current status for UI
  const hasClockIn = !!today?.clockIn;
  const hasClockOut = !!today?.clockOut;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Absensi</h1>
        <p className="text-slate-500">Catat kehadiran harian Anda</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clock In/Out Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center h-full">
            <div className="w-full border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-lg font-semibold text-slate-700">{formatDate(currentTime)}</h2>
              <div className="text-4xl font-bold text-blue-600 mt-2 font-mono">
                {formatTime(currentTime)}
              </div>
            </div>

            {error && (
              <div className="w-full mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center justify-center space-x-2">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="flex-1 flex flex-col justify-center w-full space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-blue-600" size={32} />
                </div>
              ) : hasClockOut ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <CheckCircle className="mx-auto text-green-600 mb-2" size={48} />
                  <h3 className="text-lg font-bold text-green-800">Selesai Bekerja</h3>
                  <p className="text-green-600">Anda sudah absen pulang hari ini.</p>
                </div>
              ) : hasClockIn ? (
                <div className="w-full space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-sm text-blue-600 mb-1">Masuk Pukul</p>
                    <p className="text-xl font-bold text-blue-800">
                      {formatDateTime(today.clockIn)}
                    </p>
                  </div>
                  <button
                    onClick={handleClockOut}
                    disabled={actionLoading}
                    className="w-full py-4 bg-red-600 text-white rounded-xl font-bold text-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? (
                      <Loader2 className="animate-spin" size={24} />
                    ) : (
                      <>
                        <Clock size={24} />
                        <span>CLOCK OUT</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleClockIn}
                  disabled={actionLoading}
                  className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <>
                      <Clock size={24} />
                      <span>CLOCK IN</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="mt-6 flex items-center text-slate-400 text-sm">
              <MapPin size={16} className="mr-1" />
              <span>Kantor Pusat</span>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center space-x-2 text-slate-700">
                <Calendar size={20} />
                <h2 className="font-semibold">Riwayat Kehadiran (30 Hari Terakhir)</h2>
              </div>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-slate-600">Tanggal</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Jam Masuk</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Jam Pulang</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Status</th>
                    <th className="px-6 py-3 font-semibold text-slate-600">Keterlambatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                        <div className="flex justify-center items-center space-x-2">
                          <Loader2 className="animate-spin" size={20} />
                          <span>Memuat data...</span>
                        </div>
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                        Belum ada riwayat absensi
                      </td>
                    </tr>
                  ) : (
                    history.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-800">
                          {new Date(record.date).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {formatDateTime(record.clockIn)}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {formatDateTime(record.clockOut)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {record.lateDuration > 0 ? (
                            <span className="text-red-600 font-medium">{formatDuration(record.lateDuration)}</span>
                          ) : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
