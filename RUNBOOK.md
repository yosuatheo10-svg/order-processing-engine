# OPERATIONAL RUNBOOK — ORDER PROCESSING ENGINE

## 1. Peta Arsitektur & Inventaris Port

| Layanan      | Image / Sumber     | Port Internal | Port Eksternal | Fungsi |
|--------------|--------------------|---------------|----------------|--------|
| frontend     | nginx:alpine       | 80            | 80 / 8080      | SPA dashboard & reverse proxy |
| api          | order-api:<tag>    | 3000          | 3000           | REST API (Express) |
| worker       | order-api:<tag>    | -             | -              | Pemroses antrean BullMQ |
| postgres     | postgres:16-alpine | 5432          | - (internal)   | Basis data |
| redis        | redis:7-alpine     | 6379          | - (internal)   | Antrean |
| prometheus   | prom/prometheus    | 9090          | 9090           | Pengumpul metrik |
| grafana      | grafana/grafana    | 3000          | 3001           | Dashboard |
| alertmanager | prom/alertmanager  | 9093          | 9093           | Notifikasi Discord/Telegram |

## 2. Prosedur Deployment Standar (Rilis SemVer)

1. Buka Pull Request ke `main`, pastikan CI dan DevSecOps Gate berstatus hijau.
2. Lakukan Squash and Merge, lalu buat tag:
   `git checkout main && git pull origin main`
   `git tag -a vX.Y.Z -m "chore(release): vX.Y.Z"`
   `git push origin vX.Y.Z`
3. Pantau migrasi SQL di log CD, lalu pastikan `GET /healthz/ready` mengembalikan HTTP 200.

## 3. Prosedur Disaster Recovery & Rollback (< 3 Menit)

1. Cek versi stabil terakhir: `cat .last_good_release` (contoh: `1.0.0`).
2. Jalankan:
   `IMAGE_TAG=1.0.0 docker compose -f deployments/docker-compose.yml up -d --no-deps api worker frontend`
3. Verifikasi: `curl -i http://localhost:3000/healthz/ready` harus HTTP 200.

**DILARANG** menjalankan `docker compose down -v` karena volume PostgreSQL akan terhapus.

Catatan: rollback image tidak membatalkan migrasi database. Pastikan skema terbaru masih kompatibel dengan versi lama.

## 4. Panduan Triage Alert (Incident Response)

- **HighCpuUtilization (>80%)**: cek panel RPS di Grafana, lalu `docker compose -f deployments/docker-compose.yml logs --tail=100 api worker`. Jika lonjakan trafik wajar, tambah replika worker/api bila konfigurasi port mengizinkan. Jika muncul setelah rilis baru, lakukan rollback (bagian 3).
- **HighMemoryHeap (>850MB)**: cek apakah heap terus naik tanpa turun (indikasi memory leak). Restart layanan: `docker compose -f deployments/docker-compose.yml restart api`. Jika berulang, rollback.
- **ApiServiceDown**: cek `docker compose -f deployments/docker-compose.yml ps` dan `... logs --tail=100 api`. Periksa koneksi postgres dan redis. Jika gagal setelah rilis, rollback.

## 5. Pencatatan Insiden & Post-Mortem (Blameless)

- Tanggal Pengujian : [isi tanggal]
- MTTD (Deteksi)    : [isi hasil ukur: load test dimulai sampai alert FIRING diterima]
- MTTR (Pemulihan)  : [isi hasil ukur: perintah rollback sampai HTTP 200]
- Akar Penyebab     : [isi ringkasan penyebab lonjakan beban]
- Tindak Lanjut     : [isi perbaikan yang direncanakan]
