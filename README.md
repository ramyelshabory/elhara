# كريزي توك · Crazy Tuk

لعبة ثلاثية الأبعاد في شوارع القاهرة: توصيل زباين، وسباقات، وتطوير أسطول. مبنية بـ Three.js و TypeScript.

## التشغيل

```
npm install
npm run dev      # http://localhost:8080
npm test         # اختبارات القواعد
npm run build    # يعمل public/hara-race.html: اللعبة كاملة في ملف واحد
```

## المكان المنشور

فرع `gh-pages` فيه ملف واحد، `index.html`، وهو نسخة من `public/hara-race.html`.

## أهم الملفات

- `src/game/engine.ts`: المحرك والشاشات.
- `src/game/streets.ts`: الشوارع. `street-life.ts`: عربيات الأكل. `service-menu.ts`: المنيوهات والأسعار.
- `src/game/profile.ts`: السواقين، والمحفظة لكل مركبة، وهدف الوردية. `vehicle-upgrades.ts` و `upgrade-look.ts`: التعديلات وشكلها.
- `src/game/dialogue.ts`: الغرز والردود. `weather.ts`: الجو. `career.ts`: المهام والشهرة. `dashboard.ts`: أزرار اللعب.
- `src/game/rider-lines.ts`: جمل الزباين. `voice-clips.ts`: التسجيلات الموجودة في `public/voices`.
- `public/assets`: الموديلات. شروطها في `public/assets/README.md`.
