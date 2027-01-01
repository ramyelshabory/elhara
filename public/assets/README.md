# Game assets

Replace a file here under the same name and raise `ASSET_VERSION` in `src/game/assets.ts`, so players get the new one.
A file that is missing or broken is reported in the console and the game draws a simple shape instead.

| File | Must contain |
| --- | --- |
| `models/vehicles/tuktuk_main.glb` | Nodes `Body_Chassis`, `Wheel_Front`, `Wheel_Back_L`, `Wheel_Back_R`, `Handlebar`. Optional: `Fork_Front`, `Seat_Passenger_Anchor`, `Seat_Driver_Anchor`, `Headlight_L`, `Headlight_R` |
| `models/vehicles/trike_main.glb` | The same nodes as the tuk, without a passenger seat |
| `models/vehicles/bus_main.glb`, `car_sedan.glb`, `car_sport.glb`, `car_suv.glb` | `Body_Chassis`, `Wheel_Front_L`, `Wheel_Front_R`, `Wheel_Back_L`, `Wheel_Back_R`. The bus also has `Door_1`, `Door_2`, the sedan `Taxi_Sign`, the sport car `Spoiler` |
| `models/vehicles/scooter_main.glb`, `bicycle_main.glb` | `Body_Chassis`, `Wheel_Front`, `Wheel_Back`, `Handlebar`. The bicycle also has `Crank` with `Pedal_L`, `Pedal_R` |
| `models/vehicles/*_far.glb` | The same nodes with fewer triangles, for rivals and traffic |
| `models/characters/*.glb` | Clips `idle`, `walk`, `wave`, `sit`, `react`. `driver.glb` and `passenger_female_01.glb` also drive: `sit_drive`, `car`, `moto`, `scoot`, `cycle` |
| `env/cairo_day_night.hdr` | Equirectangular street sky for reflections |

- Draco geometry, WebP textures, wheels and feet on Y = 0, people looking along +Z. The tuk may face +Z or -Z: the game reads it from the wheels.
- Materials named `Paint`, `Stripe`, `Lamp_Front`, `Lamp_Rear` and `Shirt` are recoloured or lit by the game.
- The seat anchors sit on the floor in front of the seat, because the `sit` clip keeps the feet at zero.

Credits: the vehicles and the sky were made for this game. The people are based on Quaternius characters (CC0 1.0).
