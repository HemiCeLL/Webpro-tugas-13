# Task Manager (`webpro-ai-frontend`)

Aplikasi frontend Task Manager berbasis Vite, React, dan TypeScript yang terhubung dengan backend autentikasi, manajemen task, serta rekomendasi prioritas berbasis AI.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Perintah pengujian dan build produksi:

```bash
npm run test
npm run test:run
npm run build
```

## Kontrak Fungsi Murni (`src/utils/taskHelpers.ts`)

### 1. `validateTaskTitle(title: string)`
Memvalidasi judul task sebelum dikirim ke backend atau fitur saran prioritas AI.

- **Seharusnya terjadi**:
  - Menghapus spasi di awal dan akhir judul sebelum memeriksa panjang karakter.
  - Mengembalikan `{ valid: true, error: null }` apabila panjang judul hasil trim berada pada rentang 3 hingga 100 karakter.
  - Mengembalikan `{ valid: false, error: <pesan> }` apabila judul kosong, hanya spasi, kurang dari 3 karakter, atau lebih dari 100 karakter.
- **Tidak seharusnya terjadi**:
  - Tidak melempar exception untuk string kosong atau terlalu panjang.
  - Tidak memodifikasi state UI atau melakukan pemanggilan API.

### 2. `filterTasks(tasks: readonly Task[], query: string, priority?: Priority | 'all')`
Menyaring daftar task berdasarkan kata kunci pencarian dan prioritas.

- **Seharusnya terjadi**:
  - Melakukan pencocokan kata kunci secara case-insensitive pada `title` dan `description`, dengan mengabaikan spasi di awal/akhir kata kunci.
  - Menyaring berdasarkan `priority` apabila nilainya bukan `'all'`.
  - Mengembalikan seluruh daftar task (sebagai array baru) apabila kata kunci kosong dan prioritas `'all'`.
  - Mengembalikan array kosong `[]` apabila daftar input kosong atau tidak ada task yang cocok.
- **Tidak seharusnya terjadi**:
  - Tidak memutasi array `tasks` asli.
  - Tidak gagal ketika `description` kosong atau tidak terdefinisi.

### 3. `formatTaskDate(isoDate: string)`
Memformat timestamp ISO (`createdAt`) menjadi tanggal ringkas yang mudah dibaca (`dd MMM yyyy`).

- **Seharusnya terjadi**:
  - Mengonversi string ISO yang valid (misalnya `2026-05-14T10:30:00.000Z`) menjadi format ringkas deterministik (`14 Mei 2026`), termasuk padding nol untuk tanggal satu digit (`02 Jan 2026`).
  - Mengembalikan `"-"` apabila input kosong, hanya berisi spasi, atau bukan tanggal yang valid.
- **Tidak seharusnya terjadi**:
  - Tidak mengembalikan string `"Invalid Date"`.
  - Tidak melempar error pada format tanggal yang rusak.

## Unit Testing

Unit test ditulis menggunakan Vitest pada `src/utils/taskHelpers.test.ts` dengan pola **Arrange-Act-Assert**, mencakup minimal 3 skenario per fungsi (kasus normal, nilai batas, dan input tidak valid).

## Optimisasi Performa Frontend (`src/App.tsx`)

1. **Debouncing Input Pencarian (300 ms)**
   - State `searchInput` memperbarui kolom input secara langsung agar mengetik tetap responsif, sedangkan `debouncedSearch` baru diperbarui 300 ms setelah pengguna berhenti mengetik melalui `setTimeout` dan cleanup `clearTimeout`.
2. **Memoization & Stable List Keys (`useMemo`, `useCallback`, `React.memo`, `key={task.id}`)**
   - `filteredTasks` dan `titleValidation` di-memoize dengan `useMemo` sehingga proses penyaringan daftar dan validasi judul hanya berjalan ulang ketika dependensinya berubah.
   - Handler seperti `handleLogin`, `handleLogout`, `submit`, dan `askAi` dibungkus `useCallback` untuk menjaga stabilitas referensi fungsi.
   - Setiap item daftar dipisah ke komponen `TaskItem` yang dibungkus `React.memo` dan dirender dengan kunci stabil `key={task.id}` agar React tidak melakukan re-render atau re-mount DOM item yang tidak berubah.

### Mengapa Optimisasi Ini Berdampak?

- **Debouncing** mencegah fungsi penyaringan berjalan pada setiap ketikan tombol, sehingga mengurangi beban kerja main thread (JavaScript execution time) dan menjaga responsivitas input (INP/TBT) saat daftar task membesar.
- **Memoization (`useMemo`, `useCallback`, `React.memo`) dan `key={task.id}`** mencegah komputasi filter dan render ulang komponen item yang tidak perlu setiap kali pengguna mengetik pada form tambah task atau kolom pencarian, sehingga mengurangi kerja reconciliation React dan mutasi DOM.

## Audit Performa Lighthouse (Before vs After)

Jalankan audit di Chrome DevTools (tab **Lighthouse** -> mode **Navigation**, kategori **Performance**) sebelum dan sesudah optimisasi, lalu lengkapi tabel berikut:

| Metrik / Skor | Before | After | Catatan Perubahan |
| --- | --- | --- | --- |
| Performance Score | _TBD_ | _TBD_ | _Isi skor 0-100 dari Lighthouse_ |
| First Contentful Paint (FCP) | _TBD_ | _TBD_ | _Isi dalam detik/ms_ |
| Largest Contentful Paint (LCP) | _TBD_ | _TBD_ | _Isi dalam detik/ms_ |
| Total Blocking Time (TBT) | _TBD_ | _TBD_ | _Isi dalam ms_ |
| Cumulative Layout Shift (CLS) | _TBD_ | _TBD_ | _Isi nilai CLS_ |

### Rekomendasi Teratas Lighthouse (Before)

1. _[Placeholder: misalnya, Reduce unused JavaScript / minimalkan eksekusi skrip pada main thread]_
2. _[Placeholder: misalnya, Eliminate render-blocking resources atau gunakan build produksi Vite]_
3. _[Placeholder: misalnya, Avoid excessive DOM updates / optimalkan pembaruan daftar]_

## Dokumentasi Screenshot

Simpan screenshot tahapan pengerjaan di folder `docs/screenshots/`:

- `docs/screenshots/unit-tests.png` - Hasil eksekusi `npm run test:run` (semua test lulus)
- `docs/screenshots/lighthouse-before.png` - Skor Lighthouse sebelum optimisasi
- `docs/screenshots/lighthouse-after.png` - Skor Lighthouse sesudah optimisasi
- `docs/screenshots/ui-desktop.png` - Tampilan aplikasi pada desktop
- `docs/screenshots/ui-mobile.png` - Tampilan aplikasi pada mobile
