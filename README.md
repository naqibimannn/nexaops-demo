# NexaOps — Sales, E-Commerce & Business Operations Dashboard (Demo)

Dashboard demo interaktif **100% frontend** (React + Vite + Tailwind CSS + Recharts) yang direka khas untuk dipamerkan dalam portfolio dan sesi demo bersama bakal client.

## Ciri-ciri Utama
- **Executive Overview:** 4 KPI dinamik (`RM`), graf interaktif *Revenue vs Expenses* (`7D / 30D / 1Y`), *Sales by Category* donut chart, *Recent Orders*, dan *Top Products/Services*.
- **Customers / CRM:** Carian, filter status (`Active`, `VIP`, `Lead`, `Inactive`), Tambah/Edit/Padam pelanggan, dan **Slide-over Detail Drawer**.
- **Invoices & Billing (Admin sahaja):** Ringkasan bayaran, **1-klik Mark as Paid**, cipta invois baru, serta **Live Invoice Preview + Print / Save PDF**.
- **Orders & Projects:** Tukar paparan antara **Table View** dan **Kanban Board** (`New` → `In Progress` → `Review` → `Completed`).
- **Reports & Analytics (Admin sahaja):** Graf jualan bulanan, *Top Customers Leaderboard*, **Export CSV**, dan **Print / Export PDF**.
- **Team & Settings (Admin sahaja):** Direktori staf serta **Live Company Branding** (tukar nama/tagline syarikat dan terus nampak di sidebar & invois).
- **Live Role Switcher (`Admin` / `Staff`):** Tunjukkan kawalan akses (*RBAC*) secara langsung tanpa logout.
- **Quick Search (`Ctrl + K`):** Lompat pantas ke halaman, pelanggan, invois, atau pesanan.
- **Dark / Light Mode + Reset Demo:** Semua perubahan disimpan dalam `localStorage` browser dan boleh di-reset bila-bila masa.

## Cara Jalankan Secara Lokal
```bash
npm install
npm run dev
```

## Cara Deploy ke GitHub Pages (Percuma)
1. Buat **repository baru** di GitHub (contoh: `nexaops-demo`).
2. Buka terminal di dalam folder `nexaops-demo/` ini dan jalankan:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: NexaOps interactive dashboard demo"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/nexaops-demo.git
   git push -u origin main
   ```
3. Di GitHub repository tersebut, pergi ke **Settings → Pages**.
4. Di bahagian **Build and deployment → Source**, pilih **GitHub Actions**.
5. Tunggu ~1 minit di tab **Actions** sehingga workflow *Deploy to GitHub Pages* selesai.
6. Link live anda akan tersedia di:
   `https://USERNAME_ANDA.github.io/nexaops-demo/`

> **Tip Portfolio:** Setiap kali anda kemas kini kod dan `git push` ke branch `main`, GitHub Actions akan auto-build dan kemas kini link live secara automatik.
