import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, 
  Filter, 
  Download, 
  Loader2,
  Calendar,
  Search
} from 'lucide-react';

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  
  // Default date range: start of current month to today
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const [filters, setFilters] = useState({
    startDate: firstDay.toISOString().split('T')[0],
    endDate: today.toISOString().split('T')[0],
    departmentId: 'all'
  });

  useEffect(() => {
    fetchDepartments();
    fetchReports();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/departments');
      setDepartments(response.data.data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters);
      const response = await axios.get(`/reports?${params}`);
      setRecords(response.data.data);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilter = (e) => {
    e.preventDefault();
    fetchReports();
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}j ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Laporan Absensi</h1>
          <p className="text-slate-500">Rekap kehadiran karyawan</p>
        </div>
        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
          <Download size={20} />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <form onSubmit={handleApplyFilter} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mulai Tanggal</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Sampai Tanggal</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Departemen</label>
            <div className="relative">
              <Filter className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <select
                name="departmentId"
                value={filters.departmentId}
                onChange={handleFilterChange}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Semua Departemen</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Search size={20} />
            <span>Tampilkan</span>
          </button>
        </form>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-bold">Total Hari Kerja</p>
            <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm">
            <p className="text-xs text-green-600 uppercase font-bold">Hadir</p>
            <p className="text-2xl font-bold text-green-800">{stats.present}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 shadow-sm">
            <p className="text-xs text-yellow-600 uppercase font-bold">Terlambat</p>
            <p className="text-2xl font-bold text-yellow-800">{stats.late}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-xl border border-red-200 shadow-sm">
            <p className="text-xs text-red-600 uppercase font-bold">Absen</p>
            <p className="text-2xl font-bold text-red-800">{stats.absent}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 shadow-sm">
            <p className="text-xs text-blue-600 uppercase font-bold">Lembur</p>
            <p className="text-2xl font-bold text-blue-800">{stats.overtime}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-semibold text-slate-600">Tanggal</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Karyawan</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Departemen</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Jam Masuk</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Jam Pulang</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Status</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Keterlambatan</th>
                <th className="px-6 py-3 font-semibold text-slate-600">Lembur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500">
                    <div className="flex justify-center items-center space-x-2">
                      <Loader2 className="animate-spin" size={20} />
                      <span>Memuat data laporan...</span>
                    </div>
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-slate-500">
                    Tidak ada data absensi untuk periode ini.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800 text-sm">{record.employeeName}</p>
                      <p className="text-xs text-slate-500">{record.employeeCode}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {record.department}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {formatDateTime(record.clockIn)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {formatDateTime(record.clockOut)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        record.status === 'PRESENT' ? 'bg-green-100 text-green-800' :
                        record.status === 'LATE' ? 'bg-yellow-100 text-yellow-800' :
                        record.status === 'ABSENT' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {record.lateDuration > 0 ? (
                        <span className="text-red-600 font-medium">{formatDuration(record.lateDuration)}</span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">
                      {record.overtimeDuration > 0 ? (
                        <span className="text-blue-600 font-medium">{formatDuration(record.overtimeDuration)}</span>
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
  );
};

export default Reports;
