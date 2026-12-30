# Task Manager AI (Tugas 13)

Aplikasi Task Manager fullstack dengan integrasi AI berbasis API Groq untuk mengubah kalimat bebas menjadi draf task terstruktur.

## Struktur Folder
- `webpro-ai-frontend`: frontend Vite + React + TypeScript
- `webpro-ai-backend`: backend NestJS + Prisma + PostgreSQL

## Fitur AI
Endpoint `POST /ai/parse-task` menerima teks bebas dari pengguna (dilindungi JWT dan validasi DTO 3 sampai 500 karakter), mengirimkannya ke Groq API memakai `GROQ_API_KEY` dari `.env` backend, lalu memvalidasi hasilnya dengan fungsi `normalize()` sebelum dikembalikan ke frontend.

Hasil AI hanya mengisi form sebagai draf (human-in-the-loop). Data baru disimpan ke database saat pengguna menekan tombol Simpan.

## Cara Menjalankan
1. Backend (`webpro-ai-backend`):
   - Isi `.env` dengan `DATABASE_URL`, `GROQ_API_KEY`, dan `CORS_ORIGIN`.
   - Jalankan `npm install`, `npx prisma migrate deploy`, lalu `npm run start:dev`.
2. Frontend (`webpro-ai-frontend`):
   - Isi `.env` dengan `VITE_API_URL=http://localhost:3001`.
   - Jalankan `npm install`, lalu `npm run dev`.
