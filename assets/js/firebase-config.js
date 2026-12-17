// إعدادات Firebase — المفردون
// المشروع: mufaredon (خطة Spark المجانية). مفاتيح تطبيق الويب دي عامة بطبيعتها وبتوصل للمتصفح،
// والحماية الفعلية بتيجي من قواعد Firestore ومن إعداد Authentication في الكونسول.
// لو المفاتيح دي فاضية، الموقع بيرجع لوضع تجريبي محلي (localStorage) للعرض بس.
window.MUF_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBdMSuRZqrj7ycvTzbE4TaK2J4U8NZtDug",
  authDomain: "mufaredon.firebaseapp.com",
  databaseURL: "https://mufaredon-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "mufaredon",
  storageBucket: "mufaredon.firebasestorage.app",
  messagingSenderId: "810011469553",
  appId: "1:810011469553:web:4e48ab198968092eb0ab50"
};

// إيميلات الفريق المسموح لها تدخل لوحة الإدارة (لازم نفس الإيميل يكون في firestore.rules)
window.MUF_ADMIN_EMAILS = ["almufaredon@gmail.com"];
