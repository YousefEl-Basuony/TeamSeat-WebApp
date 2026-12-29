# TeamSeat — نسخة الويب

<img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/hero_banner.png" width="100%" alt="TeamSeat — تيم مشروعك بطريقة حجز السينما" />

نسخة الويب من تطبيق **TeamSeat** لتكوين فرق مشاريع الجامعة بطريقة حجز مقاعد السينما: قائد الفريق ينشئ المشروع ويحدد المقاعد والتخصص المطلوب لكل مقعد، والطلبة يحجزوا المقعد المناسب لمهاراتهم.

النسخة دي معمولة عشان أي طالب يقدر يستخدم TeamSeat من المتصفح، خصوصًا مستخدمي iPhone اللي مش بيقدروا يشغّلوا تطبيق الأندرويد. الويب مربوط بنفس مشروع Firebase بتاع تطبيق الموبايل، يعني نفس الحسابات ونفس قاعدة البيانات ونفس الفرق والمقاعد والطلبات والإشعارات.

## الروابط

- **الموقع (Firebase Hosting):** https://teamseat-app-2026.web.app/
- **تطبيق الأندرويد:** https://github.com/YousefEl-Basuony/TeamSeat-App

## المميزات

- تسجيل دخول وإنشاء حساب وتسجيل بـGoogle، بنفس حسابات تطبيق الموبايل.
- الصفحة الرئيسية واستكشاف الفرق والبحث والفلاتر.
- خريطة مقاعد تفاعلية بحالات: متاح، قيد المراجعة، محجوز.
- إنشاء فريق وتحديد التخصص المطلوب لكل مقعد.
- مراجعة قائد الفريق لطلبات الانضمام، وقبول الطلب يلغي باقي الطلبات المعلقة.
- مساحة عمل الفريق: شات لحظي، تقويم ومواعيد، روابط GitHub وDrive، قفل واعتماد الفريق، وتسليم PDF.
- طلباتي، الإشعارات، حسابي، ولوحة المشرف وإعلانات البث.
- وضع ليلي، وتصميم متجاوب: على التلفون زي التطبيق، وعلى الشاشات الكبيرة بعرض أوسع.

## التقنيات

- React + Vite
- Firebase Authentication
- Cloud Firestore (نفس قاعدة بيانات تطبيق الأندرويد)
- Firebase Cloud Messaging للإشعارات
- Firebase Hosting

## لقطات الشاشة

| <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/01_splash.png" width="200" alt="Splash Screen" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/02_login.jpg" width="200" alt="Login Screen" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/03_home_light.jpg" width="200" alt="Home Light" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/04_home_dark.jpg" width="200" alt="Home Dark" /> |
| <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/13_search_explore.jpg" width="200" alt="Search and Explore" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/05_seat_map.jpg" width="200" alt="Interactive Seat Map" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/07_workspace.jpg" width="200" alt="Team Workspace" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/12_team_chat.png" width="200" alt="Team Group Chat" /> |
| <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/08_calendar.jpg" width="200" alt="Team Calendar" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/06_notifications.jpg" width="200" alt="Notifications" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/09_profile.jpg" width="200" alt="My Profile" /> | <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/10_admin_teams.jpg" width="200" alt="Super Admin Teams" /> |
| <img src="https://raw.githubusercontent.com/YousefEl-Basuony/TeamSeat-App/main/docs/screenshots/11_admin_broadcast.jpg" width="200" alt="Admin Broadcast" /> | | | |

## التشغيل محليًا

```bash
npm install
npm run dev
```

## البناء والنشر

```bash
npm run build
```

الناتج في مجلد `dist/`، ويتنشر على Firebase Hosting.

## فريق العمل

فريق **Stack Mates** — نفس فريق تطبيق الأندرويد. التفاصيل في [ريبو التطبيق](https://github.com/YousefEl-Basuony/TeamSeat-App).

## License

**All Rights Reserved © 2026 Yousef Mohamed Saad El-Basuony & Stack Mates Team.**
This repository is made public strictly for academic evaluation and portfolio showcase purposes. Copying, redistributing, or reusing the source code or UI assets without explicit written permission is prohibited.
