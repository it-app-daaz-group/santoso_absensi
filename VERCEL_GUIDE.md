# Panduan Deployment ke Vercel

Aplikasi ini telah dikonfigurasi agar kompatibel dengan platform Vercel (Frontend + Backend Serverless).

## Persiapan Database
Karena Vercel adalah platform serverless, Anda tidak bisa menggunakan database lokal (Laragon/localhost). Anda memerlukan database MySQL yang di-hosting di cloud.
Opsi populer dan gratis/murah:
1. **PlanetScale** (MySQL compatible)
2. **Railway** (MySQL)
3. **Aiven** (MySQL)
4. **Supabase** (PostgreSQL - perlu ubah provider di `schema.prisma` jika ingin pindah)

Pastikan Anda memiliki **Connection String** (DATABASE_URL) dari penyedia database cloud Anda.

## Langkah Deployment

1. **Push kode ke Git Repository** (GitHub/GitLab/Bitbucket).
2. **Login ke Dashboard Vercel** dan klik **"Add New..."** -> **"Project"**.
3. **Import Repository** Anda.
4. Vercel akan mendeteksi konfigurasi `vercel.json` di root.
5. **Environment Variables**:
   Pada bagian "Environment Variables", tambahkan:
   
   | Key | Value | Keterangan |
   |-----|-------|------------|
   | `DATABASE_URL` | `mysql://user:pass@host:port/dbname` | URL Database Cloud Anda |
   | `JWT_SECRET` | `rahasia_anda_di_sini` | Secret key untuk token JWT |

6. **Deploy**: Klik tombol Deploy.

## Catatan Teknis Perubahan
Aplikasi telah disesuaikan dengan perubahan berikut:
1. **Backend Serverless**: Menambahkan `server/api/index.js` sebagai entry point untuk Vercel Function.
2. **Vercel Config**: Menambahkan `vercel.json` di root untuk mengatur routing:
   - `/api/*` diarahkan ke Backend.
   - `/*` diarahkan ke Frontend (React).
3. **Client Configuration**:
   - `vite.config.js`: Menambahkan proxy untuk local development.
   - `AuthContext.jsx`: Menggunakan base URL dinamis (default ke `/api` jika di production).
4. **Prisma**: Menambahkan script `postinstall` di `server/package.json` untuk memastikan Prisma Client di-generate saat deployment.

## Troubleshooting
- Jika terjadi error **Prisma Client**, pastikan `postinstall` script berjalan sukses di log build Vercel.
- Jika API mengembalikan 404, cek konfigurasi `vercel.json` dan pastikan struktur folder sesuai.
