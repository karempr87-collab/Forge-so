// إعدادات Firebase. المفتاح ده عام بطبيعته؛ الحماية الحقيقية في firestore.rules
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

export const app = initializeApp({
  apiKey: "AIzaSyBA0OMStdwGsylYQPb5aNXE5ZSqqqBxXqw",
  authDomain: "chatka-c1bc6.firebaseapp.com",
  databaseURL: "https://chatka-c1bc6-default-rtdb.firebaseio.com",
  projectId: "chatka-c1bc6",
  storageBucket: "chatka-c1bc6.firebasestorage.app",
  messagingSenderId: "1053703888603",
  appId: "1:1053703888603:web:45d7c7b5c56c8e9a2936fe"
});
export const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
