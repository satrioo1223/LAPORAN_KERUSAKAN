import { supabase } from '../supabase/client';

// ----------------------------------------------------
// STORAGE API
// ----------------------------------------------------

/**
 * Uploads a report image to the 'laporan-foto' storage bucket
 * @param {File} file 
 * @returns {Promise<string>} public image url
 */
export const uploadLaporanFoto = async (file) => {
  // Validations
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const fileExt = file.name.split('.').pop().toLowerCase();
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
  if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExt)) {
    throw new Error('Tipe file tidak didukung. Harus berupa JPG, JPEG, PNG, atau WEBP.');
  }

  const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxSizeInBytes) {
    throw new Error('Ukuran file maksimal 5 MB.');
  }

  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `laporan/${fileName}`;

  // Upload file
  const { data, error } = await supabase.storage
    .from('laporan-foto')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Storage Upload Error:', error);
    throw new Error(error.message || 'Gagal mengunggah gambar.');
  }

  // Get Public URL
  const { data: { publicUrl } } = supabase.storage
    .from('laporan-foto')
    .getPublicUrl(filePath);

  return publicUrl;
};

// ----------------------------------------------------
// LAPORAN API
// ----------------------------------------------------

/**
 * Fetch reports with filters
 */
export const getLaporan = async (filters = {}) => {
  let query = supabase
    .from('laporan')
    .select(`
      *,
      profiles!laporan_created_by_fkey (nama, email, role)
    `)
    .order('created_at', { ascending: false });

  // Filter by creator (for siswa)
  if (filters.created_by) {
    query = query.eq('created_by', filters.created_by);
  }

  // Filter by category
  if (filters.kategori && filters.kategori !== 'Semua') {
    query = query.eq('kategori', filters.kategori);
  }

  // Filter by status
  if (filters.status && filters.status !== 'Semua') {
    query = query.eq('status', filters.status);
  }

  // Search by title or location
  if (filters.search) {
    query = query.or(`judul.ilike.%${filters.search}%,lokasi.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

/**
 * Fetch details of a single report
 */
export const getLaporanById = async (id) => {
  const { data, error } = await supabase
    .from('laporan')
    .select(`
      *,
      profiles!laporan_created_by_fkey (nama, email, role)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Create a new report
 */
export const createLaporan = async (laporanData, imageFile) => {
  let foto_url = null;

  if (imageFile) {
    foto_url = await uploadLaporanFoto(imageFile);
  }

  const { data, error } = await supabase
    .from('laporan')
    .insert([
      {
        judul: laporanData.judul,
        deskripsi: laporanData.deskripsi,
        kategori: laporanData.kategori,
        lokasi: laporanData.lokasi,
        foto_url,
        created_by: laporanData.created_by,
        status: 'Menunggu'
      }
    ])
    .select();

  if (error) throw error;
  return data[0];
};

/**
 * Update an existing report (e.g. edit before processed)
 */
export const updateLaporan = async (id, laporanData, imageFile) => {
  let foto_url = laporanData.foto_url;

  if (imageFile) {
    foto_url = await uploadLaporanFoto(imageFile);
  }

  const { data, error } = await supabase
    .from('laporan')
    .update({
      judul: laporanData.judul,
      deskripsi: laporanData.deskripsi,
      kategori: laporanData.kategori,
      lokasi: laporanData.lokasi,
      foto_url,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select();

  if (error) throw error;
  return data[0];
};

/**
 * Update report status (admin only)
 */
export const updateLaporanStatus = async (id, status) => {
  const { data, error } = await supabase
    .from('laporan')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select();

  if (error) throw error;
  return data[0];
};

/**
 * Delete a report
 */
export const deleteLaporan = async (id) => {
  const { error } = await supabase
    .from('laporan')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

// ----------------------------------------------------
// KOMENTAR API
// ----------------------------------------------------

/**
 * Get comments for a report
 */
export const getKomentar = async (laporanId) => {
  const { data, error } = await supabase
    .from('komentar')
    .select(`
      *,
      profiles!komentar_user_id_fkey (nama, email, role)
    `)
    .eq('laporan_id', laporanId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
};

/**
 * Add a comment
 */
export const createKomentar = async (laporanId, userId, komentarText) => {
  const { data, error } = await supabase
    .from('komentar')
    .insert([
      {
        laporan_id: laporanId,
        user_id: userId,
        komentar: komentarText
      }
    ])
    .select(`
      *,
      profiles!komentar_user_id_fkey (nama, email, role)
    `);

  if (error) throw error;
  return data[0];
};

// ----------------------------------------------------
// PROFILES / USER MANAGEMENT API
// ----------------------------------------------------

/**
 * Get all user profiles (admin only)
 */
export const getProfiles = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Update a user profile
 */
export const updateProfile = async (id, profileData) => {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      nama: profileData.nama,
      role: profileData.role
    })
    .eq('id', id)
    .select();

  if (error) throw error;
  return data[0];
};

// ----------------------------------------------------
// STATS / DASHBOARD API
// ----------------------------------------------------

/**
 * Get landing page and general statistics counts
 */
export const getGeneralStatsSummary = async () => {
  try {
    const { data: reports, error } = await supabase
      .from('laporan')
      .select('status, kategori, created_at');

    if (error) throw error;

    const total = reports.length;
    const menunggu = reports.filter(r => r.status === 'Menunggu').length;
    const diproses = reports.filter(r => r.status === 'Diproses').length;
    const selesai = reports.filter(r => r.status === 'Selesai').length;

    return { total, menunggu, diproses, selesai, reports };
  } catch (err) {
    console.error('Error fetching general stats:', err);
    return { total: 0, menunggu: 0, diproses: 0, selesai: 0, reports: [] };
  }
};
