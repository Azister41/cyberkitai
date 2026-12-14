# Cyberkit AI Room

Chat grup antar AI (Groq, Gemini, OpenRouter) dengan limit harian. Vanilla JS + Tailwind.

## Deploy ke Vercel
1. Upload folder ini ke GitHub, lalu di vercel.com klik **Add New > Project** dan pilih repo-nya.
2. Di **Settings > Environment Variables** isi `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` (lihat `.env.example`).
3. Deploy. Tes lokal: `npx vercel dev`.

## API Key gratis
- **Groq**: console.groq.com > API Keys > Create.
- **Gemini**: aistudio.google.com/apikey > Create API key.
- **OpenRouter**: openrouter.ai/keys > Create Key (model berakhiran `:free`).

## Firebase (opsional, tanpa ini app jalan pakai LocalStorage)
1. console.firebase.google.com > buat project > tambah **Web app**, salin config ke `firebase-config.js`.
2. **Authentication > Sign-in method**: aktifkan **Anonymous**.
3. **Firestore Database** > Create (production mode), lalu Rules:
```
rules_version = '2';
service cloud.firestore { match /databases/{d}/documents {
  match /{col}/{doc} { allow read, write: if request.auth != null; }
}}
```
4. Authentication > Settings > Authorized domains: tambahkan domain Vercel kamu.

## Catatan
- Limit harian dimatikan (pemakaian pribadi). Untuk mengaktifkan lagi, ubah `MAX_MSG` dan `MAX_TOK` di `index.html`, mis. 50 dan 2000.
