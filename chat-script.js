import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Ваша конфигурация проекта jaba-01 (скопируйте из консоли Firebase)
const firebaseConfig = {
	projectId: "jaba-01",
    // Добавьте сюда apiKey, authDomain и другие поля из консоли
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const messagesRef = collection(db, "messages");

const messagesDiv = document.getElementById("messages");
const usernameInput = document.getElementById("username");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");

// 1. Слушаем сообщения в реальном времени
const q = query(messagesRef, orderBy("createdAt", "asc"));
onSnapshot(q, (snapshot) => {
    messagesDiv.innerHTML = "";
    snapshot.forEach((doc) => {
		const data = doc.data();
		const msgElement = document.createElement("div");
		msgElement.className = "msg";
		msgElement.innerHTML = `<span class="sender">${data.sender}:</span> ${data.text}`;
		messagesDiv.appendChild(msgElement);
    });
    messagesDiv.scrollTop = messagesDiv.scrollHeight; // Скролл вниз
});

// 2. Отправка сообщения
async function sendMessage() {
    const text = msgInput.value.trim();
    const sender = usernameInput.value.trim() || "Аноним";
    if (text) {
		msgInput.value = "";
		await addDoc(messagesRef, {
			text,
			sender,
			createdAt: serverTimestamp()
		});
    }
}

sendBtn.addEventListener("click", sendMessage);
msgInput.addEventListener("keypress", (e) => { if (e.key === "Enter") sendMessage(); });
