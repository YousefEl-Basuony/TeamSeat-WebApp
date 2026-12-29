import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { doc, updateDoc } from 'firebase/firestore';
import { app, db, firebaseConfig } from './firebase.jsx';
import vapid from './vapid.json';

export async function initFcm(uid) {
  try {
    if (!vapid.vapidKey || !('serviceWorker' in navigator) || !('Notification' in window)) return;
    if (!(await isSupported())) return;
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;
    const params = new URLSearchParams(firebaseConfig);
    const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${params}`);
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey: vapid.vapidKey, serviceWorkerRegistration: registration });
    if (token) await updateDoc(doc(db, 'users', uid), { fcmToken: token });
    onMessage(messaging, (payload) => {
      const title = payload.notification?.title || 'TeamSeat';
      const body = payload.notification?.body || '';
      registration.showNotification(title, { body });
    });
  } catch (_) { /* FCM optional; in-app notifications still work */ }
}
