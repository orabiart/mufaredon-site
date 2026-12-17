// طبقة المصادقة والشهادات — المفردون
// تشتغل بوضعين: Firebase (لو المفاتيح متظبطة في firebase-config.js) أو وضع تجريبي محلي (localStorage).
(function () {
  'use strict';

  var CFG = window.MUF_FIREBASE_CONFIG || null;
  var NEED = ['apiKey', 'authDomain', 'projectId', 'appId'];
  var missing = NEED.filter(function (k) { return !(CFG && String(CFG[k] || '').trim()); });
  var READY = missing.length === 0;
  var CONFIG_PROBLEM = READY ? null :
    'إعدادات Firebase ناقصة (' + missing.join(' / ') + '). الموقع شغال في وضع تجريبي لحد ما تتكمل.';
  var ADMIN = (window.MUF_ADMIN_EMAILS || []).map(function (e) { return (e || '').toLowerCase(); });
  var K_USER = 'mufaredon.auth.demo.user.v1';
  var K_USERS = 'mufaredon.auth.demo.users.v1';
  var K_CERT = 'mufaredon.certs.demo.v1';
  var fbCache = null;

  function ls(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  async function fb() {
    if (fbCache) return fbCache;
    var appMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    var authMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    var fsMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    var app = appMod.initializeApp(CFG);
    fbCache = { app: app, auth: authMod.getAuth(app), db: fsMod.getFirestore(app), a: authMod, f: fsMod };
    return fbCache;
  }

  function certId(courseId) {
    var y = new Date().getFullYear();
    var r = Math.random().toString(36).slice(2, 8).toUpperCase();
    return 'MUF-' + String(courseId).toUpperCase().slice(0, 4) + '-' + y + '-' + r;
  }

  function friendly(e) {
    var code = (e && e.code) ? String(e.code) : '';
    var msg = (e && e.message) ? String(e.message) : '';
    var raw = (code + ' ' + msg).toLowerCase();
    var text = null;
    if (raw.indexOf('auth/email-already-in-use') > -1) text = 'الإيميل ده متسجل قبل كده، جرّب تدخل بيه.';
    else if (raw.indexOf('auth/invalid-email') > -1) text = 'الإيميل مش مظبوط.';
    else if (raw.indexOf('auth/weak-password') > -1) text = 'كلمة السر ضعيفة: خليها ٦ حروف على الأقل.';
    else if (raw.indexOf('auth/invalid-credential') > -1 || raw.indexOf('auth/wrong-password') > -1 || raw.indexOf('auth/user-not-found') > -1) text = 'الإيميل أو كلمة السر غير صحيحة.';
    else if (raw.indexOf('auth/operation-not-allowed') > -1) text = 'طريقة الدخول دي مش مفعّلة في Firebase: فعّل Email/Password وGoogle من Authentication ← Sign-in method.';
    else if (raw.indexOf('auth/unauthorized-domain') > -1) text = 'الدومين ده مش مسموح في Firebase Auth: ضيفه من Authentication ← Settings ← Authorized domains.';
    else if (raw.indexOf('popup') > -1) text = 'نافذة دخول جوجل اتقفلت قبل ما تكمل، جرّب تاني.';
    else if (raw.indexOf('auth/too-many-requests') > -1) text = 'محاولات كتير في وقت قصير، استنى شوية وجرّب تاني.';
    else if (raw.indexOf('permission-denied') > -1 || raw.indexOf('insufficient permissions') > -1) text = 'Firestore رافض العملية: قواعد الأمان لسه مش متنشورة (Firestore ← Rules)، أو الإيميل ده مش من إيميلات الفريق.';
    else if (raw.indexOf('failed-precondition') > -1) text = 'قاعدة بيانات Firestore مش متظبطة في المشروع.';
    else if (raw.indexOf('unavailable') > -1 || raw.indexOf('network-request-failed') > -1 || raw.indexOf('failed to fetch') > -1 || raw.indexOf('dynamically imported') > -1) text = 'مش قادر أوصل لـFirebase، اتأكد من الاتصال بالإنترنت وجرّب تاني.';
    else if (raw.indexOf('auth/internal-error') > -1) text = 'Firebase رجّع خطأ داخلي، جرّب تاني بعد شوية.';
    if (!text) text = 'حصل خطأ: ' + (msg || code || 'غير معروف');
    var err = new Error(text);
    err.code = code;
    err.original = msg;
    return err;
  }

  var API = {
    mode: READY ? 'firebase' : 'demo',
    configProblem: CONFIG_PROBLEM,
    adminEmails: ADMIN,

    isAdmin: function (user) { return !!(user && ADMIN.indexOf((user.email || '').toLowerCase()) > -1); },

    onChange: function (cb) {
      if (!READY) { cb(API.currentUser()); return function () {}; }
      var unsub = null;
      fb().then(function (m) { unsub = m.a.onAuthStateChanged(m.auth, function (u) { cb(u ? { uid: u.uid, email: u.email, name: u.displayName || '' } : null); }); });
      return function () { if (unsub) unsub(); };
    },

    currentUser: function () {
      if (!READY) return ls(K_USER, null);
      return null; // استخدم onChange في وضع Firebase
    },

    signUp: async function (email, password, name) {
      if (!READY) {
        var users = ls(K_USERS, {});
        if (users[email]) throw new Error('الإيميل ده متسجل قبل كده');
        users[email] = { email: email, password: password, name: name || '', uid: 'demo-' + Math.random().toString(36).slice(2, 10) };
        lsSet(K_USERS, users);
        lsSet(K_USER, { uid: users[email].uid, email: email, name: users[email].name });
        return ls(K_USER, null);
      }
      var m = await fb();
      var cred = await m.a.createUserWithEmailAndPassword(m.auth, email, password);
      if (name) await m.a.updateProfile(cred.user, { displayName: name });
      await m.f.setDoc(m.f.doc(m.db, 'users', cred.user.uid), {
        email: email, name: name || '', createdAt: m.f.serverTimestamp()
      });
      return { uid: cred.user.uid, email: email, name: name || '' };
    },

    signIn: async function (email, password) {
      if (!READY) {
        var users = ls(K_USERS, {});
        var u = users[email];
        if (!u || u.password !== password) throw new Error('الإيميل أو كلمة السر غير صحيحة');
        lsSet(K_USER, { uid: u.uid, email: u.email, name: u.name });
        return ls(K_USER, null);
      }
      var m = await fb();
      var cred = await m.a.signInWithEmailAndPassword(m.auth, email, password);
      return { uid: cred.user.uid, email: cred.user.email, name: cred.user.displayName || '' };
    },

    signInGoogle: async function () {
      if (!READY) throw new Error('دخول جوجل محتاج إعداد Firebase الأول');
      var m = await fb();
      var provider = new m.a.GoogleAuthProvider();
      var cred = await m.a.signInWithPopup(m.auth, provider);
      var ref = m.f.doc(m.db, 'users', cred.user.uid);
      var snap = await m.f.getDoc(ref);
      if (!snap.exists()) {
        await m.f.setDoc(ref, { email: cred.user.email, name: cred.user.displayName || '', createdAt: m.f.serverTimestamp() });
      }
      return { uid: cred.user.uid, email: cred.user.email, name: cred.user.displayName || '' };
    },

    saveName: async function (name) {
      if (!READY) {
        var u = ls(K_USER, null);
        if (!u) throw new Error('لازم تسجل دخول الأول');
        u.name = name; lsSet(K_USER, u);
        var users = ls(K_USERS, {});
        if (users[u.email]) { users[u.email].name = name; lsSet(K_USERS, users); }
        return u;
      }
      var m = await fb();
      var user = m.auth.currentUser;
      await m.a.updateProfile(user, { displayName: name });
      await m.f.setDoc(m.f.doc(m.db, 'users', user.uid), { name: name, email: user.email }, { merge: true });
      return { uid: user.uid, email: user.email, name: name };
    },

    signOut: async function () {
      if (!READY) { localStorage.removeItem(K_USER); return; }
      var m = await fb(); await m.a.signOut(m.auth);
    },

    issueCertificate: async function (o) {
      // o = {uid, email, name, courseId, courseTitle, score}
      var id = certId(o.courseId);
      var rec = {
        id: id, uid: o.uid, email: o.email, name: o.name,
        courseId: o.courseId, courseTitle: o.courseTitle,
        score: o.score, issuedAt: new Date().toISOString()
      };
      if (!READY) {
        var all = ls(K_CERT, {}); all[id] = rec; lsSet(K_CERT, all);
        return rec;
      }
      var m = await fb();
      await m.f.setDoc(m.f.doc(m.db, 'certificates', id), {
        uid: o.uid, email: o.email, name: o.name, courseId: o.courseId,
        courseTitle: o.courseTitle, score: o.score, issuedAt: m.f.serverTimestamp()
      });
      return rec;
    },

    getCertificate: async function (id) {
      if (!READY) { var all = ls(K_CERT, {}); return all[id] || null; }
      var m = await fb();
      var snap = await m.f.getDoc(m.f.doc(m.db, 'certificates', id));
      return snap.exists() ? Object.assign({ id: id }, snap.data()) : null;
    },

    myCertificates: async function (uid) {
      if (!READY) {
        var all = ls(K_CERT, {});
        return Object.keys(all).map(function (k) { return all[k]; }).filter(function (c) { return c.uid === uid; });
      }
      var m = await fb();
      var q = m.f.query(m.f.collection(m.db, 'certificates'), m.f.where('uid', '==', uid));
      var res = await m.f.getDocs(q);
      return res.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    },

    adminData: async function () {
      if (!READY) {
        var users = ls(K_USERS, {});
        var certs = ls(K_CERT, {});
        return {
          users: Object.keys(users).map(function (k) { var u = users[k]; return { email: u.email, name: u.name, createdAt: '' }; }),
          certificates: Object.keys(certs).map(function (k) { return certs[k]; })
        };
      }
      var m = await fb();
      var uSnap = await m.f.getDocs(m.f.collection(m.db, 'users'));
      var cSnap = await m.f.getDocs(m.f.collection(m.db, 'certificates'));
      return {
        users: uSnap.docs.map(function (d) { return d.data(); }),
        certificates: cSnap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      };
    }
  };

  var WRAP = ['signUp', 'signIn', 'signInGoogle', 'saveName', 'signOut', 'issueCertificate', 'getCertificate', 'myCertificates', 'adminData'];
  WRAP.forEach(function (k) {
    var orig = API[k];
    if (typeof orig !== 'function') return;
    API[k] = function () {
      var args = arguments, self = this;
      return Promise.resolve().then(function () { return orig.apply(self, args); })
        .catch(function (e) { throw friendly(e); });
    };
  });

  window.MufAuth = API;
})();
