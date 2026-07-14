import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { createLaporan } from '../services/api';
import toast from 'react-hot-toast';
import { UploadCloud, Trash2, Image, AlertCircle } from 'lucide-react';

export default function SiswaFormLaporan() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const categories = [
    'Toilet/WC',
    'Kursi',
    'Meja',
    'Lampu',
    'AC',
    'Kipas',
    'Pintu',
    'Jendela',
    'Laboratorium',
    'Perpustakaan',
    'Lainnya',
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  // Handle image preview selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type and extension
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const fileExt = file.name.split('.').pop().toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExt)) {
      toast.error('Tipe file tidak didukung. Harus berupa JPG, JPEG, PNG, atau WEBP.');
      return;
    }

    // Validate size (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Ukuran file maksimal adalah 5 MB.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    toast.success('Foto terpilih untuk diunggah.');
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (!profile?.id) {
        throw new Error('Pengguna tidak terautentikasi.');
      }

      await createLaporan(
        {
          judul: data.judul,
          deskripsi: data.deskripsi,
          kategori: data.kategori,
          lokasi: data.lokasi,
          created_by: profile.id,
        },
        selectedFile
      );

      toast.success('Laporan berhasil dikirim!');
      reset();
      removeSelectedFile();
      navigate('/siswa/riwayat');
    } catch (err) {
      console.error('Error creating report:', err);
      toast.error(err.message || 'Gagal mengirimkan laporan. Harap coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          Buat Laporan Kerusakan Baru
        </h2>
        <p className="text-slate-400 text-sm">
          Isi detail kerusakan secara lengkap untuk memudahkan tim sarpras melakukan penanganan.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Judul */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Judul Laporan / Kerusakan
              </label>
              <input
                type="text"
                {...register('judul', { required: 'Judul laporan harus diisi' })}
                placeholder="Contoh: AC Ruang Kelas 11-A Bocor & Tidak Dingin"
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100"
              />
              {errors.judul && (
                <p className="mt-1 text-xs text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.judul.message}</span>
                </p>
              )}
            </div>

            {/* Kategori */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Kategori Fasilitas
              </label>
              <select
                {...register('kategori', { required: 'Pilih kategori kerusakan' })}
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.kategori && (
                <p className="mt-1 text-xs text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.kategori.message}</span>
                </p>
              )}
            </div>

            {/* Lokasi */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Lokasi Spesifik
              </label>
              <input
                type="text"
                {...register('lokasi', { required: 'Lokasi harus diisi' })}
                placeholder="Contoh: Gedung B Lantai 2, Ruang Kelas 11-A"
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100"
              />
              {errors.lokasi && (
                <p className="mt-1 text-xs text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.lokasi.message}</span>
                </p>
              )}
            </div>

            {/* Deskripsi */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Deskripsi Kerusakan
              </label>
              <textarea
                rows="4"
                {...register('deskripsi', { required: 'Deskripsi kerusakan harus diisi' })}
                placeholder="Jelaskan secara rinci kondisi kerusakan, sejak kapan terjadi, dan dampaknya..."
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder-slate-400 text-sm text-slate-800 dark:text-slate-100 resize-none"
              ></textarea>
              {errors.deskripsi && (
                <p className="mt-1 text-xs text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.deskripsi.message}</span>
                </p>
              )}
            </div>

            {/* Upload Foto */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Foto Bukti Kerusakan (Opsional)
              </label>
              
              {!previewUrl ? (
                <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer transition-colors relative group">
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-2">
                    <UploadCloud className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                    <div className="text-sm">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                        Klik untuk unggah foto
                      </span>{' '}
                      atau seret ke sini
                    </div>
                    <p className="text-xs text-slate-400">
                      Format: JPG, JPEG, PNG, WEBP (Maks. 5 MB)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4 bg-slate-50/50 dark:bg-slate-900/30">
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-slate-800">
                    <img
                      src={previewUrl}
                      alt="Pratinjau foto"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-grow text-center sm:text-left space-y-1">
                    <h4 className="font-semibold text-sm truncate max-w-[250px]">
                      {selectedFile?.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      {(selectedFile?.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <button
                      type="button"
                      onClick={removeSelectedFile}
                      className="mt-2 inline-flex items-center space-x-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus Foto</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Submit Action */}
          <div className="border-t border-slate-100 dark:border-slate-700/80 pt-6 flex justify-end space-x-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => navigate('/siswa')}
              className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white rounded-full animate-spin border-t-transparent"></span>
                  <span>Mengirimkan...</span>
                </>
              ) : (
                <span>Kirim Laporan</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
