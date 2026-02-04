import { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    officeStartTime: '',
    officeEndTime: '',
    lateToleranceMinutes: '',
    overtimeMinMinutes: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/settings');
      const data = response.data.data;
      setFormData({
        officeStartTime: data.officeStartTime,
        officeEndTime: data.officeEndTime,
        lateToleranceMinutes: data.lateToleranceMinutes,
        overtimeMinMinutes: data.overtimeMinMinutes
      });
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      setMessage({ type: 'error', text: 'Gagal memuat pengaturan.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.put('/settings', formData);
      setMessage({ type: 'success', text: 'Pengaturan berhasil disimpan.' });
    } catch (error) {
      console.error('Failed to update settings:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Gagal menyimpan pengaturan.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Pengaturan Absensi</h1>
        <p className="text-slate-500">Konfigurasi jam kerja dan toleransi kehadiran</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <h2 className="font-semibold text-slate-700">Jam Operasional Kantor</h2>
        </div>

        <div className="p-6">
          {message.text && (
            <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
              message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {message.type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Jam Masuk Kantor
                </label>
                <input
                  type="time"
                  name="officeStartTime"
                  value={formData.officeStartTime}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Waktu dimulainya jam kerja normal.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Jam Pulang Kantor
                </label>
                <input
                  type="time"
                  name="officeEndTime"
                  value={formData.officeEndTime}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Waktu berakhirnya jam kerja normal.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Toleransi Keterlambatan (Menit)
                </label>
                <input
                  type="number"
                  name="lateToleranceMinutes"
                  value={formData.lateToleranceMinutes}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Batas waktu toleransi sebelum dianggap terlambat.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Minimal Waktu Lembur (Menit)
                </label>
                <input
                  type="number"
                  name="overtimeMinMinutes"
                  value={formData.overtimeMinMinutes}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <p className="mt-1 text-xs text-slate-500">
                  Durasi minimal kelebihan jam kerja untuk dihitung sebagai lembur.
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-70"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>Simpan Pengaturan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
