MotoCare — Projet final prêt pour Capacitor/Android Studio (Style sobre, splash & icons)

Contenu : projet Vite + React avec :
- Icônes (public/icons/)
- Splash images (public/splash/)
- manifest.webmanifest (public/manifest.webmanifest)
- service-worker.js (public/service-worker.js)
- Source : src/App.jsx, src/main.jsx, src/styles.css

IMPORTANT : Je ne peux pas générer l'APK ici. Ce package contient tout le code et ressources pour produire un APK sur ton PC.

Étapes pour créer l'APK (sur ton PC) :
1) Installe Node.js (LTS), Java JDK 17 et Android Studio.
2) Déplace-toi dans le dossier du projet :
   cd MotoCare_Final_Project
3) Installe les dépendances :
   npm install
4) Construis la version web :
   npm run build
5) Installe Capacitor et initialise le projet Android :
   npm install --save @capacitor/core @capacitor/cli @capacitor/android
   npx cap init MotoCare com.motocare.sanya --web-dir=dist
   npx cap add android
6) Ouvre Android Studio :
   npx cap open android
7) Dans Android Studio : Build -> Build Bundle(s) / APK(s) -> Build APK(s)
   L'APK se trouvera dans app/build/outputs/apk/debug/app-debug.apk

Notes :
- Le splash et icônes sont sobres (fond #e63946, texte blanc "MotoCare").
- L'app contient les rappels configurés pour ta Sanya 125-10 (basés sur ton plan d'entretien).
