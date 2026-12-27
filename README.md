# CHATPLUS

Kebutuhan: Node.js 22+, JDK 21, Android Studio 2025.2.1+ (atau build lewat GitHub Actions).

```bash
npm install
npm test
npm run build
cd app
npx cap add android      # sekali saja, lalu commit folder android/
npx cap sync android
```

Tanpa Android Studio: push ke GitHub, buka tab Actions, unduh artefak `chatplus-debug`.
