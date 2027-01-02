# الكفاحتي · EL Kafa7ty

لعبة ثلاثية الأبعاد في شوارع القاهرة: توصيل زباين، وسباقات، وتطوير أسطول. مبنية بـ Three.js و TypeScript.

## التشغيل

```
npm install
npm run dev      # http://localhost:8080
npm test         # اختبارات القواعد
npm run build    # يعمل public/hara-race.html: اللعبة كاملة في ملف واحد
```

## المكان المنشور

فرع `gh-pages` فيه `index.html`، وهو نسخة من `public/hara-race.html`، ومعاه سياسة الخصوصية والأيقونات وفولدر `radio` (أصوات إذاعة اليوم لايف، بتتحمّل وقت ما تتشغل بس). نسخة الأندرويد بتتبني لوحدها من `.github/workflows/android.yml`.

## أهم الملفات

- `src/game/engine.ts`: المحرك والشاشات.
- `src/game/streets.ts`: الشوارع. `street-life.ts`: عربيات الأكل. `service-menu.ts`: المنيوهات والأسعار.
- `src/game/profile.ts`: السواقين، والمحفظة لكل مركبة، وهدف الوردية. `vehicle-upgrades.ts` و `upgrade-look.ts`: التعديلات وشكلها.
- `src/game/dialogue.ts`: الغرز والردود. `weather.ts`: الجو. `career.ts`: المهام والشهرة. `dashboard.ts`: أزرار اللعب.
- `src/game/rider-lines.ts`: جمل الزباين. `voice-clips.ts`: التسجيلات الموجودة في `public/voices`.
- `src/game/feel.ts` و `drive-fx.ts`: وزن المركبة والثبات، وعلامات الكاوتش والدخان والفوانيس. `bloom.ts`: توهج اللمبات.
- `src/game/tunnel.ts` و `tunnel-model.ts`: نفق الأزهر بأنبوبتين ٣٥٠ متر، ضلمته وصداه ومنع الوقوف جواه. `citadel.ts`: القلعة في صلاح سالم.
- `src/game/settings-panel.ts` و `filter.ts`: صفحة «الضبط»، الجودة والفلتر والكاميرا.
- `src/game/camera-rig.ts`: كاميرا «من فوق» والكاميرا السينمائية.
- `src/game/airport.ts` و `airport-model.ts`: مطار القاهرة، بوابة الكارتة وصالة السفر والوصول والطيارات، والرحلات منه لباقي الطرق.
- `src/game/stopover.ts`: وقفات الزبون في المشوار (أكل وقهوة ومحلات) ومشهد البازار ٨ ثواني، وأجرة كل وقفة.
- `src/game/radio.ts` و `radio-laughs.ts` و `radio-player.ts`: إذاعة اليوم لايف، كلام المذيع والنكت والفوازير والمعلومات (`radio-facts.ts`) والأغاني. التسجيلات في `public/radio`.
- `src/game/goal-pin.ts`: علامة مكان النزول على الشاشة. `rating.ts` و `regulars.ts` و `near-miss.ts`: التقييم والزباين الدايمين وعدّاد الغرز.
- `src/game/economy.ts`: أحداث اليوم والشبورة والعيد. `road-events.ts` و `road-event-scene.ts`: لجنة المرور والزفة. `haptics.ts`: الاهتزاز.
- `public/sw.js`: بيحفظ آخر نسخة على الموبايل عشان اللينك يفتح من غير نت، ولازم يتنشر جنب `index.html`.
- `src/game/junction.ts`: الميدان اللي بيربط الحارة وشارع الهرم والطريق الزراعي. `country-rides.ts`: الجرار والربع نقل.
- `src/game/ramadan.ts` و `ramadan-scene.ts`: حدث رمضان. `water.ts` و `water-scene.ts`: طريق النيل والبحر.
- `src/game/haggle.ts`: الفصال. `micro.ts`: الميكروباص. `daily-gift.ts`: الهدية اليومية. `crash-notes.ts`: تقارير الأعطال ورقم النسخة.
- `public/assets`: الموديلات. شروطها في `public/assets/README.md`.
