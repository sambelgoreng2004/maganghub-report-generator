# Generator Laporan Harian MagangHub

Aplikasi Flask sederhana untuk menghasilkan tiga bagian laporan harian dari catatan teks atau screenshot:
- Uraian Aktivitas
- Pembelajaran yang Diperoleh
- Kendala yang Dialami

Setiap bagian divalidasi minimal 100 karakter di antarmuka. Hasil disimpan ke SQLite dan dapat dimuat kembali.

## Menjalankan di Windows

1. Instal Python 3.11 atau lebih baru.
2. Ekstrak folder proyek.
3. Buka terminal di folder proyek, lalu jalankan:

```powershell
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

4. Buka `.env`, lalu isi `GEMINI_API_KEY` dengan API key milik sendiri.
5. Jalankan:

```powershell
py app.py
```

6. Buka `http://127.0.0.1:5000` di browser.

## Menjalankan di macOS/Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Isi GEMINI_API_KEY di .env
python app.py
```

## Deploy online

Gunakan layanan hosting yang mendukung Python/Docker. Untuk produksi:
- Gunakan `requirements-prod.txt`.
- Atur `GEMINI_API_KEY`, `GEMINI_MODEL`, dan `DATABASE_PATH` melalui environment variables di hosting.
- Jalankan dengan Gunicorn: `gunicorn -w 2 -b 0.0.0.0:5000 app:app`.
- Pastikan penyimpanan SQLite berada pada persistent volume. Untuk beberapa instance, gunakan database terkelola.
- Aktifkan HTTPS dan batasi akses aplikasi bila laporan bersifat internal.

## Catatan keamanan dan batasan

- Jangan menaruh API key di JavaScript atau mengirimkannya ke browser.
- Screenshot dikirim ke penyedia AI untuk dianalisis. Hindari mengunggah data pribadi, kredensial, atau informasi sensitif.
- Versi awal ini belum memiliki login pengguna, proteksi CSRF, atau penghapusan riwayat dari UI. Tambahkan sebelum digunakan secara publik.
- AI dapat salah menafsirkan screenshot. Periksa dan koreksi semua kolom sebelum ditempel ke MagangHub.
- Validasi 100 karakter di UI; server juga memeriksa panjang hasil dari AI.
