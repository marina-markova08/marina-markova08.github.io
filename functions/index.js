const { onValueCreated, onValueUpdated } = require("firebase-functions/v2/database");
const admin = require("firebase-admin");

admin.initializeApp();

// 1. Уведомление о новой жабе для всех пользователей
exports.notifyNewFrog = onValueCreated("/frogs/{frogId}", async (event) => {
  const newFrog = event.data.val();
  
  // Получаем токены всех зарегистрированных пользователей
  const usersSnapshot = await admin.database().ref("users").once("value");
  const tokens = [];
  
  usersSnapshot.forEach((userSnap) => {
    const fcmToken = userSnap.child("fcmToken").val();
    if (fcmToken) tokens.push(fcmToken);
  });

  if (tokens.length === 0) return;

  const message = {
    notification: {
      title: "Появилась новая жаба! 🐸",
      body: `Встречайте: ${newFrog.title || "Без названия"}`,
    },
    tokens: tokens, // Отправляем всем устройствам из списка
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(`Уведомления о жабе отправлены. Успешно: ${response.successCount}`);
  } catch (error) {
    console.error("Ошибка отправки рассылки:", error);
  }
});

// 2. Приветственное уведомление конкретному пользователю при входе
exports.notifyOnLogin = onValueUpdated("/users/{uid}/lastLogin", async (event) => {
  const uid = event.params.uid;
  
  // Получаем данные вошедшего пользователя
  const userSnapshot = await admin.database().ref(`users/${uid}`).once("value");
  const fcmToken = userSnapshot.child("fcmToken").val();
  const displayName = userSnapshot.child("displayName").val() || "Пользователь";

  if (!fcmToken) return;

  const message = {
    notification: {
      title: `С возвращением, ${displayName}!`,
      body: "Вы успешно вошли на сайт любителей жаб.",
    },
    token: fcmToken,
  };

  try {
    await admin.messaging().send(message);
    console.log(`Уведомление о входе отправлено для: ${uid}`);
  } catch (error) {
    console.error("Ошибка отправки приветствия:", error);
  }
});
