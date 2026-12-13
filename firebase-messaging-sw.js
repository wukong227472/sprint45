importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyAFHtbRIF7rUwfLzi3KrIFOnLLM2j-jC9A",
  authDomain: "sprint45-12ea4.firebaseapp.com",
  projectId: "sprint45-12ea4",
  storageBucket: "sprint45-12ea4.firebasestorage.app",
  messagingSenderId: "981623522816",
  appId: "1:981623522816:web:8ce3877b8c3dff08fabae5"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('Background message received: ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon-192.png'
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});