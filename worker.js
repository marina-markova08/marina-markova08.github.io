// Подключаем Firebase Compat SDK для фоновых скриптов
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

const firebaseConfig = {
    apiKey: "AIzaSyDLyUJ0GmuJJbdUwk1cPYot984AQWDzMi4",
    authDomain: "jaba-01.firebaseapp.com",
    databaseURL: "https://jaba-01-default-rtdb.firebaseio.com",
    projectId: "jaba-01",
    storageBucket: "jaba-01.firebasestorage.app",
    messagingSenderId: "582903193533",
    appId: "1:582903193533:web:a8361f325c45037def3cd4"
  };

// Инициализируем Firebase внутри воркера
firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Обработка фоновых уведомлений
messaging.onBackgroundMessage((payload) => {
  console.log("Получено фоновое сообщение в worker.js:", payload);
  
  // Вы можете вручную настроить отображение уведомления:
  const notificationTitle = payload.notification?.title || "Новое сообщение!";
  const notificationOptions = {
    body: payload.notification?.body,
    icon: "/icon.png" // Ваша кастомная иконка
  };

  //self.registration.showNotification(notificationTitle, notificationOptions);
});
