// Config Firebase. Ganti placeholder dengan config dari Firebase Console (Project settings > Web app).
// Catatan: config web Firebase memang boleh publik; keamanan diatur lewat Firestore Rules (lihat README).
window.FIREBASE_CONFIG = {
  apiKey: 'ISI_FIREBASE_API_KEY',
  authDomain: 'PROJECT_ID.firebaseapp.com',
  projectId: 'PROJECT_ID',
  storageBucket: 'PROJECT_ID.appspot.com',
  messagingSenderId: 'SENDER_ID',
  appId: 'APP_ID'
};

// Helper cloud: kalau Firebase belum diisi, semua fungsi diam saja dan app tetap jalan pakai LocalStorage.
window.cloud = { ready: false, uid: null, save() {} };
(function () {
  if (!window.firebase || window.FIREBASE_CONFIG.apiKey.startsWith('ISI_')) return;
  try {
    firebase.initializeApp(window.FIREBASE_CONFIG);
    const db = firebase.firestore();
    // Login anonim biar user nggak perlu daftar
    firebase.auth().signInAnonymously().then(u => {
      window.cloud.uid = u.user.uid; window.cloud.ready = true;
    }).catch(e => console.warn('Auth anonim gagal:', e.message));
    // Simpan dokumen ke koleksi (rooms, messages, agents, usage)
    window.cloud.save = (col, id, data) => {
      if (!window.cloud.ready) return;
      db.collection(col).doc(id).set({ ...data, uid: window.cloud.uid }, { merge: true }).catch(() => {});
    };
  } catch (e) { console.warn('Firebase error:', e.message); }
})();
