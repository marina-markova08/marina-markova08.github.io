// Импортируем get для чтения данных
import { getDatabase, ref, set, get } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithPopup, signOut, onAuthStateChanged, GithubAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getMessaging, getToken, onMessage, isSupported } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging.js";
const firebaseConfig = {
  apiKey: "AIzaSyDLyUJ0GmuJJbdUwk1cPYot984AQWDzMi4",
  authDomain: "jaba-01.firebaseapp.com",
  databaseURL: "https://jaba-01-default-rtdb.firebaseio.com",
  projectId: "jaba-01",
  storageBucket: "jaba-01.firebasestorage.app",
  messagingSenderId: "582903193533",
  appId: "1:582903193533:web:a8361f325c45037def3cd4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
let messaging = null;
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

const loginBtn = document.getElementById("loginBtn");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userInfo = document.getElementById("userInfo");

const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const emailRegisterBtn = document.getElementById("emailRegisterBtn");
const emailLoginBtn = document.getElementById("emailLoginBtn");
const emailAuthSection = document.getElementById("emailAuthSection");

// Регистрация нового пользователя
emailRegisterBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  
  // Сначала показываем статус процесса загрузки
  userInfo.innerHTML = "<p>Регистрация...</p>";

  if (!email || !password) {
    userInfo.innerHTML = '<p style="color: red; font-weight: bold;">Пожалуйста, заполните все поля!</p>';
    return;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log("Пользователь зарегистрирован:", userCredential.user);
  } catch (error) {
    console.error("Ошибка регистрации:", error.code);

    // Определяем текст ошибки в зависимости от кода Firebase
    let errorText = "Произошла ошибка..."
    if (error.code === "auth/invalid-credential" || 
      error.code === "auth/invalid-login-credentials") {
      errorText = "Неверный email или пароль";
    } else if (error.code === "auth/user-not-found") {
      errorText = "Пользователь с таким email не найден";
    } else if (error.code === "auth/wrong-password") {
      errorText = "Неверный пароль";
    } else if (error.code === "auth/invalid-email") {
      errorText = "Неверный формат электронной почты";
    } else if (error.code === "auth/user-disabled") {
      errorText = "Этот аккаунт был отключен";
    } else if (error.code === "auth/weak-password") {
      errorText = "Пароль должен содержать не менее 6 символов";
    } else if (error.code === "auth/email-already-in-use") {
      errorText = "Email уже используестся";
    }

    // Выводим красное сообщение об ошибке прямо в userInfo!
    userInfo.innerHTML = `<p style="color: red; font-weight: bold;">Ошибка: ${errorText}</p>`;
  }
});

// Вход пользователя
emailLoginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  
  // Показываем статус загрузки
  userInfo.innerHTML = "<p>Выполняется вход...</p>";

  if (!email || !password) {
    userInfo.innerHTML = '<p style="color: red; font-weight: bold;">Пожалуйста, заполните все поля!</p>';
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("Успешный вход:", userCredential.user);
  } catch (error) {
    console.error("Ошибка авторизации:", error.code);

    // Определяем текст ошибки в зависимости от кода Firebase
    let errorText = "Произошла ошибка..."
    if (error.code === "auth/invalid-credential" || 
      error.code === "auth/invalid-login-credentials") {
      errorText = "Неверный email или пароль";
    } else if (error.code === "auth/user-not-found") {
      errorText = "Пользователь с таким email не найден";
    } else if (error.code === "auth/wrong-password") {
      errorText = "Неверный пароль";
    } else if (error.code === "auth/invalid-email") {
      errorText = "Неверный формат электронной почты";
    } else if (error.code === "auth/user-disabled") {
      errorText = "Этот аккаунт был отключен";
    } else if (error.code === "auth/weak-password") {
      errorText = "Пароль должен содержать не менее 6 символов";
    }

    // Выводим красное сообщение об ошибке прямо в userInfo!
    userInfo.innerHTML = `<p style="color: red; font-weight: bold;">Ошибка: ${errorText}</p>`;
  }
});

// Новые элементы для отображения жаб
const maneSection = document.getElementById("maneSection");
const frogsContainer = document.getElementById("frogsContainer");

async function saveUserToDatabase(user) {
  const userRef = ref(db, 'users/' + user.uid);
  try {
    await set(userRef, {
      uid: user.uid,
      displayName: user.displayName || "Пользователь",
      email: user.email || "Скрыт",
      photoURL: user.photoURL || "",
      lastLogin: Date.now()
    });
  } catch (error) {
    console.error(error);
  }
}

// 1. Добавляем функцию автоматического заполнения базы данных (сидинг)
async function seedFrogsIfEmpty() {
  const frogsRef = ref(db, 'frogs');
  try {
    const snapshot = await get(frogsRef);
    if (!snapshot.exists()) {
      console.log("База данных пуста! Записываем начальные данные о жабах...");
      await set(frogsRef, {
        jaba1: {
          title: "Жаба в сковородке",
          image: "https://cs14.pikabu.ru/post_img/big/2022/05/05/1/1651703655174390434.png",
          description: "Посмотрите на прекрасную широкую улыбку этой жабы! А на её блестящие круглые глазки! Она выглядит очень радостной."
        },
        jaba2: {
          title: "Жабка на соломке",
          image: "https://зоопарк.екатеринбург.рф/upload/resize_cache/iblock/bab/ldvjynno0fflrg19qa2wffxgv9f2sdaq/550_550_1/aga.JPG",
          description: "Посмотрите на это маленькое создание! Ей постелили мягкую, свежую соломку, и ей очень удобно."
        }
      });
    }
  } catch (error) {
    console.error("Ошибка при проверке/записи жаб:", error);
  }
}

// 2. Функция для загрузки жаб на страницу
async function loadFrogs() {
  frogsContainer.innerHTML = "Загрузка жаб...";
  try {
    const frogsRef = ref(db, 'frogs');
    const snapshot = await get(frogsRef);
    if (snapshot.exists()) {
      const frogsData = snapshot.val();
      let html = "";
      Object.values(frogsData).forEach(frog => {
        html += `
          <div class="frog">
            <img src="${frog.image}" alt="${frog.title}">
            <h1>${frog.name}</h1>
            <h3>${frog.description}</h3>
          </div>
        `;
      });
      frogsContainer.innerHTML = html;
    } else {
      frogsContainer.innerHTML = "В базе данных пока нет жаб.";
    }
  } catch (error) {
    console.error("Ошибка загрузки жаб:", error);
    frogsContainer.innerHTML = "Не удалось загрузить жаб.";
  }
}

async function setupNotifications() {
  // 1. Проверяем, поддерживаются ли пуши в данном браузере/режиме
  if (!(await isSupported())) {
    console.warn("Уведомления не поддерживаются в этом браузере или режиме (например, Инкогнито).");
    return; // Просто выходим из функции без ошибок в консоли
  }

  // 2. Инициализируем messaging только если всё поддерживается
  messaging = getMessaging(app);

  try {
    const registration = await navigator.serviceWorker.register("/worker.js");
    console.log("Service Worker успешно зарегистрирован:", registration);

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey: "BC39fRRZYE-4FZVD4XXqJhqjTwpPf7UOHSt12_fD_bCF8d3s5KnfMSMp3gpeckd0ER_YXzpKBmTTk1rHaE1QIyk",
        serviceWorkerRegistration: registration
      });
      console.log("FCM Токен получен:", token);

      if (auth.currentUser) {
        const tokenRef = ref(db, `users/${auth.currentUser.uid}/fcmToken`);
        await set(tokenRef, token);
      }
    }
  } catch (error) {
    console.error("Ошибка настройки пуш-уведомлений:", error);
  }
}

// 3. Обновленный обработчик изменения состояния авторизации
onAuthStateChanged(auth, async (user) => {
  if (user) {
    saveUserToDatabase(user);
    
    await seedFrogsIfEmpty();
    await loadFrogs();
    await setupNotifications();
    
    // Проверка аватарки, чтобы не выводить битую картинку при входе по Email
    const avatarHtml = user.photoURL 
      ? `<img src="${user.photoURL}" width="100" style="border-radius: 50%;">` 
      : '';

    userInfo.innerHTML = `
      <h3>Добро пожаловать, ${user.displayName || "Пользователь"}!</h3>
      ${avatarHtml}
    `;
    
    // СКРЫВАЕМ элементы авторизации
    loginBtn.style.display = "none";
    googleLoginBtn.style.display = "none";
    emailAuthSection.style.display = "none"; // <-- СКРЫВАЕМ форму ввода почты!
    
    // ПОКАЗЫВАЕМ кнопку выхода и жаб
    logoutBtn.style.display = "inline-block";
    maneSection.style.display = "block"; 
  } else {
    userInfo.innerHTML = "<p>Вы не авторизованы.</p>";
    
    // ПОКАЗЫВАЕМ элементы авторизации обратно при выходе
    loginBtn.style.display = "inline-block";
    googleLoginBtn.style.display = "inline-block";
    emailAuthSection.style.display = "block"; // <-- ПОКАЗЫВАЕМ форму ввода почты!
    
    // СКРЫВАЕМ кнопку выхода и жаб
    logoutBtn.style.display = "none";
    maneSection.style.display = "none"; 
  }
});

// Обработчики кнопок входа/выхода
loginBtn.addEventListener("click", () => signInWithPopup(auth, githubProvider));
googleLoginBtn.addEventListener("click", () => signInWithPopup(auth, googleProvider));
logoutBtn.addEventListener("click", () => signOut(auth));