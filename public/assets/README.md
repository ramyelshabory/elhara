# Game assets

Replace a file here under the same name and raise `ASSET_VERSION` in `src/game/assets.ts`, so players get the new one.
A file that is missing or broken is reported in the console and the game draws a simple shape instead.

| File | Must contain |
| --- | --- |
| `models/vehicles/tuktuk_main.glb` | Nodes `Body_Chassis`, `Wheel_Front`, `Wheel_Back_L`, `Wheel_Back_R`, `Handlebar`. Optional: `Fork_Front`, `Seat_Passenger_Anchor`, `Seat_Driver_Anchor`, `Headlight_L`, `Headlight_R` |
| `models/vehicles/tuktuk_far.glb` | The same nodes with fewer triangles, for rivals and traffic |
| `models/characters/*.glb` | Clips `idle`, `walk`, `wave`, `sit`, `react`. `driver.glb` also has `sit_drive` |
| `env/cairo_day_night.hdr` | Equirectangular street sky for reflections |

- Draco geometry, WebP textures, wheels and feet on Y = 0, people looking along +Z. The tuk may face +Z or -Z: the game reads it from the wheels.
- Materials named `Paint`, `Stripe`, `Lamp_Front`, `Lamp_Rear` and `Shirt` are recoloured or lit by the game.
- The seat anchors sit on the floor in front of the seat, because the `sit` clip keeps the feet at zero.

Credits: the tuk and the sky were made for this game. The people are based on Quaternius characters (CC0 1.0).
