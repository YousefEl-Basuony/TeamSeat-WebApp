importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js');
const params = new URLSearchParams(self.location.search);
firebase.initializeApp(Object.fromEntries(params.entries()));
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || 'TeamSeat';
  self.registration.showNotification(title, { body: payload.notification?.body || '' });
});
