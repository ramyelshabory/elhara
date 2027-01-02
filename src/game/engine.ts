import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bestStorageKey, nitroTop, personaAt, racePlace, chaseBoost, rivalCruise, type Persona } from "./race-rules";
import { crossedStage, stageFor, TUK_LADDER } from "./garage";
import { BODY_LOW, FUEL_LOW, driveFactor, fuelCost, jobPace, fuelUse, repairCost, stageReward, wearUse } from "./service";
import { bumpCombo, breakCombo } from "./combo";
import { DRIVERS, PROFILE_KEY, RIDES, SHIFT_CHOICES, activeDriver, checkTargetBonus, cleanName, createDefaultProfile, readProfile, shiftTargetFor, type RideAccountKey, type ShiftMinutes } from "./profile";
import { buyUpgrade, shownParts, upgradeGains, upgradeMultipliers } from "./vehicle-upgrades";
import { LIFE, climb, countLife, goalText, lifeGains, nextLife, readLife, type GoalKind } from "./life";
import { playFilm, popGoal } from "./life-film";
import { CAST, CASUAL_SHIRT, HERO, STORY_CAR, STORY_KEY, STORY_MINUTES, dayPlan, endDay, endScene, newStory, nextScene, payDebt, readStory, storyGains, type StoryState } from "./story";
import { drawHub, drawScene, storyCard } from "./story-panel";
import { ABU, LEGEND_KEY, answer as answerEvent, buyLevel, driveDay, isFirm, legendGains, legendPlan, newLegend, nextLegendScene, passDays, readLegend, rise, stageOf, type LegendState } from "./legend";
import { drawLegend, drawResult, legendCard } from "./legend-panel";
import { drawLife, goalList, home, lifeCard } from "./life-panel";
import { hornFile, hornFor, hornReach, type HornId } from "./horns";
import { BEAT_PAY, TALK_TIME, pickPrey, rivalPace, rivalWins } from "./rival";
import { personPitch, stretchVoice } from "./voice-shift";
import { GATE_SHARE, buildGiza, gateTrip } from "./giza";
import { pickBanter, talkHold, type TalkTime } from "./banter";
import { upgradeParts } from "./upgrade-look";
import { DRIVER_LINES, LIFE_CHEER, LOYAL, RIVAL_LINES, THRILL_TIP, THRILL_TIP_MAX, createSwerveTracker, detectSwerve, pickDialogue, swerveMood, type TalkKind } from "./dialogue";
import { WEATHERS, createWeather, type WeatherId } from "./weather";
import { COACH_KEY, FULL_MENU_AT, LESSONS, coachHoldsClock, coachShare, coachStep, menuStage, type CoachStep } from "./coach";
import { GAME_VERSION, NOTES_KEY, RUN_KEY, addNote, readNotes, reportText } from "./crash-notes";
import { COOL_KEY, DETAIL, DETAIL_KEY, DETAIL_LOOK, DETAIL_START, frameGap, newDetail, tuneUnder, warmTop, warmth } from "./detail";
import {
  DRIVER_IFTAR, IN_TIME_TIP, LANTERN_PRIZES, RAMADAN_CHOICES, RAMADAN_DAY_SECONDS, RAMADAN_KEY, TABLE_HOST, cannonFires, isFasting, isHurry, isQuiet, nextPrize, ramadanOn, ramadanSays, readLanterns,
  seasonOf, secondsToIftar, tablesOpen, takeLantern, type LanternState, type RamadanChoice,
} from "./ramadan";
import { buildRamadan, iftarTable, makePickups, tentCloth } from "./ramadan-scene";
import { GIFTS, GIFT_KEY, giftToday, readGift, takeGift } from "./daily-gift";
import { DEAL_MOOD, HAGGLE_KEY, TEMPERS, driverSays, haggleOver, pickTemper, riderSays, settleHaggle, type Move, type Outcome, type Temper } from "./haggle";
import { CALLER_SPOT, MICRO_DOOR, MICRO_TAIL, buildMicroModel, microSeat } from "./micro-model";
import { MICRO_SEATS, callerSays, microDoor, microFare, microGoal, microSays, newMicro, rollOn, waitForMicro, wantOff, wantOn, type Micro } from "./micro";
import { EYES, buildCabin, type CabinKind } from "./cabin";
import { HULL, SWIM, WATER_LINES, dryFrom, isWet, rideLevel, roadGone, roadLevel, swimShare, type WaterZone } from "./water";
import { COUNTRY_PACE, buildCountryRide, isCountryRide } from "./country-rides";
import { EXITS, MOUTH, ROAD_NAMES, inMouth, isLinked, nearOpening, openingTo, wayOut, type LinkedRoad, type Opening, between, route } from "./junction";
import { SOCIAL_KEY, WORK_FARE, WORK_SAID, closeShift, contractOf, deliver, putOff, readSocial, sign, startWork, suits, workHere } from "./contracts";
import { HOOD_SAID, MISSION_WORTH, earnHood, friendPrice, hoodOf, standingIn, worthOf, type HoodTrip } from "./hoods";
import { postings, workCard } from "./work-card";
import { RANKS, RANK_KEY, RANK_SAID, climbed, rankName, rankOf, readSeen } from "./rank";
import { drawRanks, rankStrip } from "./rank-panel";
import { RING_CARS, RING_SAVING, LONGEST, SET_DOWN, beyond, ringPace, ringTrip, waiting } from "./ring";
import { chunkMeshes } from "./merge-static";
import { addRating, average, opensVip, readRatings, tripStars } from "./rating";
import { SPECIAL_FARE, afterRide, greeting, readBonds, regularOf, sendRegular } from "./regulars";
import { newStitch, passClose, stitchTimes } from "./near-miss";
import { MIST_SAID, RAIN_SAID, dawned, fareToday, isFeast, mistAt, mistDensity, priceToday, rollDay, type DayEvent } from "./economy";
import { makeHaptics } from "./haptics";
import { AHEAD, CHECK_FINE, CHECK_PACE, CHECK_PAY, CHEERS, CONVOY, GATE, ROAD_SAID, WEDDING_PACE, WEDDING_PAY, WEDDING_TIME, followed, judgeCheck, nextIn, type Happening } from "./road-events";
import { buildCheckpoint, dressWedding } from "./road-event-scene";
import { mountGoalPin, placePin, type Goal } from "./goal-pin";
import { mountRadio } from "./radio-player";
import { RADIO_TRIP, SALUTES } from "./radio";
import { buildFloats, buildWater, makeFoam } from "./water-scene";
import { mountLandscape } from "./landscape";
import { VIP_COLOR, VIP_FARE, advanceMission, dayKey, fameOf, readCareer, rollVipChance, type MissionId } from "./career";
import { SIDE_PAGES, STEPS, isStep, stepFrom, stepsFor, swipeOf } from "./menu-steps";
import { cineShot, highShot, openSide } from "./camera-rig";
import { CAMERAS, CAMERA_NAMES, mountDashboard, type DashState } from "./dashboard";
import { DELIVERY_LINES, HURRY, PIECES, WALK_SPEED, carryPlan, dropFrontOf, handPlan, pickFront, type Spot } from "./delivery";
import { Front, Porter, disposeDelivery, goodShape, goodsLook } from "./delivery-scene";
import { guestPays, sendToGiza, sendFromAirport, sendAcross, sendFar, sendOnRing, earnsLong, closePassPay, dealCargo, dealDelivery, dealOffers, dealScooter, tripFare, perkMark, settleFare, FOOD_LOW, FOOD_START, FOOD_USE, SHIFT_SECONDS, shiftClock, trafficForStage, type Offer } from "./fare-rules";
import { linesFor, boardLine, rideLine, dropLine, hurryLine, pickupIsLate, riderFrom, riderVoice, tripIsLate, tripShouldNag, type RiderVoice } from "./rider-lines";
import { mountBackKey, mountQuit } from "./quit";
import { menuPicture } from "./menu-icons";
import { RIDE_TITLES, buildHome } from "./home-screen";
import { makeClipCache } from "./clip-cache";
import { makeRecorder, openVoices } from "./my-voice";
import { mountVoiceBoard } from "./voice-board";
import { buildBoard, mountBoard } from "./board-panel";
import { ANGLES, MOODS, SHOT, frameOn, paintCard, screenFov, standIn, type AngleId, type MoodId, type Size } from "./photo";
import { mountPhoto } from "./photo-sheet";
import { splitAtZ } from "./two-paints";
import { trikeTrim } from "./trike-trim";
import { TOW_SAID, TOW_TIME, afterTow, nearestBay, stranded, towPays, towPrice } from "./tow";
import { mountPictureGuard } from "./picture-guard";
import { mountSettings } from "./settings-panel";
import { CHOICE_KEYS, LOOK_KEY, SHIRT_RACK, dressed, readLook } from "./look";
import { portrait } from "./portraits";
import { inCairo, placeOffers, sightOn, vipTrip } from "./places";
import { BAY_OFFSETS, nextBay, onServiceBay, setStations, stationMarks } from "./pits";
import { CANAL_BODY, CANAL_TOW, DIRT_FARE, RADARS, RADAR_FINE, RADAR_LIMIT, TOLLS, TOLL_CARD, WILD_SAVING, caught, dirtGrip, fitsRoad, inCanal, onPlanks, passedMark, wayFits } from "./wild-roads";
import { gloomAt, pastTube } from "./tunnel";
import { buildTunnel } from "./tunnel-model";
import { AIRPORT_LINES, ARM_GAP, ARRIVING, FLIGHT_FAR, FLIGHT_TRIP, KARTA, WINDOW, arrivals, departure, gatePace } from "./airport";
import { buildAirport } from "./airport-model";
import { BAZAAR_TALK, FILM, MISSED, STOPS, STOP_AHEAD, STOP_TIME, roomForStop, shopsOn, shotAt, stopFits, stopSays, wishOf, type StopKind } from "./stopover";
import { buildCitadel } from "./citadel";
import { CLEAN_STOP, JAM_CLOCK, LINE_BACK, OFFICER, RED_FINE, SIGNAL_LINES, STOP, lightAt, nearSignal, paceToLine } from "./signals";
import { buildSignals } from "./signal-scene";
import { BIG_ROAD, LANE, STREET } from "./streets";
import { boxGap, boxPush, loopGap } from "./traffic-rules";
import { chooseVoice, masri } from "./masri";
import { CLIPS, clipName } from "./voice-clips";
import { addFine, collect, fixTuk, growGarage, hire, inSafe, newFleet, onPlan, payPlans, postTo, readFleet, settle, workOn, type Fleet } from "./fleet";
import { answerAsk, buyGood, goodOf, newStore, openDay, readStore, usePart, type Store } from "./store";
import { drawGarage, type GarageTab } from "./garage-panel";
import { backWords, cleanWords, rainGrip, OIL_DUE, tukRating, PAINTS, buyPart, fareWith, fuelSaving, joltShare, nitroCharge, oilState, readWorkshop, tipWith, tuneStats, tyreWear, wearLook, wearPace, type Workshop } from "./workshop";
import { loadAssets, type Assets, type PersonKind, type RideFile } from "./assets";
import { Cast, newPerson, wrapScarf, type Want } from "./cast";
import type { CharacterAnimator, Clip } from "./character-animator";
import { PARTS, benchPlace, bindTuk, type TukRig } from "./tuk-rig";
import { SPRINGS, exhaustRate, gripHold, leanForward, leanOut, newSpring, skidDepth, slipShare, speedTremble, stepSpring, viewAngle, wheelLift, type Spring } from "./feel";
import { makePuffs, makeSkids, rearLamps, softSpot } from "./drive-fx";
import { BLOOM_KEY, makeBloom } from "./bloom";
import { BED_MIDDLE, BED_TOP, buildCargoTrike } from "./cargo-trike";
import { bakeColors, flatten, mergeStatic, thin } from "./merge-static";
import { SEATS, STEP_TIME, STOP_HALF, busyStop, layStops, leavingAt, newLine, nextStop, passTime, throughDoor, type BusLine } from "./bus";
import { BUS_SIZE, DOOR, buildBusModel, makePeople, seatSpot } from "./bus-model";
import { BAY_HALF, ERRAND_PAYS, FISH_WELCOME, FOOD_BAY_BACK, STEADY_SHARE, STOP_HOLD, STOP_KMH, arabic, buyDeal, dealsFor, holdStop, insideBay, type Bay, type BayKind, type Kit } from "./service-menu";
import { COMMENT_GAP, COMMENT_HOLD, MOOD_START, moodFace, newSense, riderType, senseRide, shiftMood, tipFor, type RideEvent } from "./rider-mood";
import { DAY_SECONDS, FIXED_HOUR, RUSH_FARE, START_HOUR, advanceHour, isRush, skyAt, type Sky, type TimeChoice } from "./day-night";
import { STEAM_FROM, fishSign, isFood, kosharySign, type FoodKind, buildBayPaint, buildFoodCart, iconTexture, makeSparks, makeStars, makeSteam, type SteamSource } from "./street-life";
import { shiftStars, starText } from "./stars";
import { DAILY_KEY, countDaily, dailyCash, dailyOf, dailyText, readDaily } from "./daily";
import { mountSaveSheet } from "./save-sheet";
import { TEMPOS, TEMPO_KEY, clockAt, paceOf, readTempo, targetAt, type Tempo } from "./tempo";
import { autoGear, gearCap, gearFactor, shiftGear } from "./gearbox";
import type { StreetBox } from "./street-kit";
import { CAIRO_TRACKS, planStreet, type StreetPlan, type Track } from "./streets";
import { TRAIN_CAR, ficusTree, palmTree, trainCar, willowTree } from "./street-models";
import { ATLAS, buildFacades, cellRect, type FacadeKit, type GlassWall, type Quad } from "./facade-kit";
import { paintAtlas, paintCurtain, paintBrick, paintPlaster } from "./facade-atlas";

export type VehicleId = "tuktuk" | "bicycle" | "scooter" | "car" | "moto" | "bus";
export type RiderId = "boy" | "girl";

type TouchState = {
  throttle: number;
  brake: number;
  left: boolean;
  right: boolean;
  horn: boolean;
  nitro: boolean;
};

/** `roll` is set on wheels that know their own size and which way is forward. */
type Wheel = { pivot: THREE.Object3D; radius: number; roll?: 1 | -1 };

type RiderRig = {
  root: THREE.Group;
  head: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  baseY: number;
  /** The animated driver, when the character files are there. */
  live?: CharacterAnimator;
  pose?: Clip;
};

type Actor = {
  kind: VehicleId;
  radius: number;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  lat: number;
  root: THREE.Group;
  visual: THREE.Group;
  wheels: Wheel[];
  rider: RiderRig;
  spin: number;
  baseX: number;
  phase: number;
  cruise: number;
  stats: Stats;
  along: number;
  done: boolean;
  hit: boolean;
  stuck: number;
  hop: number;
  name: string;
  persona: Persona;
  lastSpeed?: number;
};

type Person = {
  x: number;
  y: number;
  z: number;
  phase: number;
  yaw: number;
  spot: "street" | "balcony";
  scale: number;
  /** Set on people who walk along the sidewalk. Speed is signed. */
  walk?: { s: number; out: number; speed: number };
};

type Stats = { accel: number; brake: number; max: number; drag: number; turn: number; radius: number };

type Variant = {
  id: string;
  family: VehicleId;
  name: string;
  paint: number;
  accent: number;
  trim: number;
  sx: number;
  sy: number;
  sz: number;
  spoiler: boolean;
  stats: Stats;
  /** The box of a trike, when it is not the colour of the rest. */
  box?: number;
};

const MICRO_KIT = "micro-line";
/** Strong and steady, and slower to turn than a saloon. */
const SUV_STATS = { accel: 10.2, brake: 17, max: 18.2, drag: 2.2, turn: 1.38, radius: 1.6 };
const isSuv = (id: string) => id.startsWith("suv-");
const SUV_KEY = "hara-suv";

const VARIANTS: Variant[] = [
  { id: "tuk-balad", family: "tuktuk", name: "توك البلد", paint: 0xe36a1c, accent: 0xd45312, trim: 0x1d4e89, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 8.4, brake: 15, max: 10.2, drag: 3.3, turn: 1.7, radius: 1.2 } },
  { id: "tuk-race", family: "tuktuk", name: "توك سباق", paint: 0xf0c014, accent: 0x1a1c20, trim: 0xc23b5a, sx: 0.96, sy: 0.9, sz: 1.12, spoiler: false, stats: { accel: 10.6, brake: 16, max: 13.4, drag: 2.8, turn: 1.85, radius: 1.15 } },
  { id: "tuk-night", family: "tuktuk", name: "توك ليلي", paint: 0x243044, accent: 0x7ec8e3, trim: 0xf2c14e, sx: 1.04, sy: 1.08, sz: 0.96, spoiler: false, stats: { accel: 9.1, brake: 16, max: 11.6, drag: 3, turn: 1.95, radius: 1.2 } },
  { id: "tuk-load", family: "tuktuk", name: "توك شحن", paint: 0x2f6b3a, accent: 0xe7c98a, trim: 0x1a1c20, sx: 1.14, sy: 1.02, sz: 1.08, spoiler: false, stats: { accel: 7.2, brake: 14, max: 9.2, drag: 3.6, turn: 1.45, radius: 1.3 } },
  { id: "tuk-gold", family: "tuktuk", name: "توك ذهبي", paint: 0xe7c98a, accent: 0x8c2f2f, trim: 0x1d4e89, sx: 0.98, sy: 1.12, sz: 1.02, spoiler: false, stats: { accel: 9.8, brake: 15, max: 12.4, drag: 3, turn: 1.6, radius: 1.22 } },
  { id: "bike-hara", family: "bicycle", name: "دراجة الحارة", paint: 0xd22525, accent: 0x1d4fa8, trim: 0xf0c014, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 10.4, brake: 12, max: 12.8, drag: 2.5, turn: 2.3, radius: 0.75 } },
  { id: "bike-road", family: "bicycle", name: "دراجة طريق", paint: 0xf4f6f8, accent: 0x1a1c20, trim: 0xc23b5a, sx: 0.92, sy: 0.96, sz: 1.14, spoiler: false, stats: { accel: 11.8, brake: 13, max: 15.2, drag: 2.2, turn: 2.15, radius: 0.72 } },
  { id: "bike-hill", family: "bicycle", name: "دراجة جبل", paint: 0x2f6b3a, accent: 0xf0c014, trim: 0x1a1c20, sx: 1.08, sy: 1.06, sz: 0.94, spoiler: false, stats: { accel: 9.6, brake: 14, max: 11.8, drag: 2.6, turn: 2.55, radius: 0.8 } },
  { id: "bike-race", family: "bicycle", name: "دراجة سباق", paint: 0xf0c014, accent: 0x1d4e89, trim: 0xd22525, sx: 0.9, sy: 0.88, sz: 1.16, spoiler: false, stats: { accel: 12.4, brake: 13, max: 16.4, drag: 2.1, turn: 2.2, radius: 0.7 } },
  { id: "bike-drop", family: "bicycle", name: "دراجة توصيل", paint: 0xe07a32, accent: 0x243044, trim: 0xf4f6f8, sx: 1.02, sy: 1, sz: 1.04, spoiler: false, stats: { accel: 10.8, brake: 13, max: 13.6, drag: 2.4, turn: 2.25, radius: 0.78 } },
  { id: "scoot-pink", family: "scooter", name: "سكوتر وردي", paint: 0xf7f7f8, accent: 0xe4378b, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 12.6, brake: 17, max: 15.4, drag: 2.8, turn: 2, radius: 0.9 } },
  { id: "scoot-sport", family: "scooter", name: "سكوتر رياضي", paint: 0x1d4e89, accent: 0xf0c014, trim: 0xf7f7f8, sx: 0.94, sy: 0.9, sz: 1.14, spoiler: true, stats: { accel: 14.8, brake: 18, max: 17.8, drag: 2.5, turn: 2.05, radius: 0.88 } },
  { id: "scoot-classic", family: "scooter", name: "سكوتر كلاسيك", paint: 0xe7c98a, accent: 0x8c2f2f, trim: 0x243044, sx: 1.08, sy: 1.06, sz: 0.96, spoiler: false, stats: { accel: 11.4, brake: 16, max: 14.2, drag: 3, turn: 1.9, radius: 0.92 } },
  { id: "scoot-night", family: "scooter", name: "سكوتر ليلي", paint: 0x1a1c20, accent: 0x7ec8e3, trim: 0xc6f135, sx: 1, sy: 0.94, sz: 1.08, spoiler: false, stats: { accel: 13.6, brake: 17, max: 16.8, drag: 2.6, turn: 2.1, radius: 0.9 } },
  { id: "scoot-light", family: "scooter", name: "سكوتر خفيف", paint: 0xc6f135, accent: 0x1a1c20, trim: 0xf7f7f8, sx: 0.88, sy: 0.92, sz: 0.94, spoiler: false, stats: { accel: 15.2, brake: 16, max: 18.6, drag: 2.3, turn: 2.2, radius: 0.82 } },
  { id: "car-city", family: "car", name: "عربية مدينة", paint: 0xf7f7f8, accent: 0xd22525, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 9.2, brake: 15, max: 17.2, drag: 2.3, turn: 1.45, radius: 1.45 } },
  { id: "car-race", family: "car", name: "عربية سباق", paint: 0xd22525, accent: 0xf0c014, trim: 0x1a1c20, sx: 1.06, sy: 0.86, sz: 1.12, spoiler: true, stats: { accel: 11.4, brake: 17, max: 21.2, drag: 2, turn: 1.55, radius: 1.42 } },
  { id: "car-muscle", family: "car", name: "عربية عضلات", paint: 0x1d4e89, accent: 0xf4f6f8, trim: 0xf0c014, sx: 1.16, sy: 0.96, sz: 1.08, spoiler: true, stats: { accel: 10.2, brake: 14, max: 19.4, drag: 2.2, turn: 1.28, radius: 1.55 } },
  { id: "car-taxi", family: "car", name: "عربية تاكسي", paint: 0xf0c014, accent: 0x1a1c20, trim: 0xf7f7f8, sx: 1.02, sy: 1.08, sz: 1.04, spoiler: false, stats: { accel: 8.6, brake: 16, max: 16.2, drag: 2.4, turn: 1.4, radius: 1.48 } },
  { id: "car-super", family: "car", name: "عربية سوبر", paint: 0x111111, accent: 0xe4378b, trim: 0xf0c014, sx: 1.08, sy: 0.8, sz: 1.18, spoiler: true, stats: { accel: 12.2, brake: 18, max: 23.4, drag: 1.9, turn: 1.48, radius: 1.4 } },
  { id: "car-lux", family: "car", name: "الألماني ١٨٠", paint: 0x0d0f13, accent: 0xc9ced4, trim: 0x1a1c20, sx: 1.06, sy: 0.98, sz: 1.14, spoiler: false, stats: { accel: 9.4, brake: 17, max: 17.6, drag: 2.2, turn: 1.44, radius: 1.48 } },
  { id: "suv-black", family: "car", name: "جيب أسود", paint: 0x0b0d11, accent: 0xc9ced4, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: SUV_STATS },
  { id: "suv-white", family: "car", name: "جيب أبيض", paint: 0xf4f5f6, accent: 0x1a1c20, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: SUV_STATS },
  { id: "suv-red", family: "car", name: "جيب نبيتي", paint: 0x6e0f1c, accent: 0xc9ced4, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: SUV_STATS },
  { id: "suv-blue", family: "car", name: "جيب كحلي", paint: 0x12305c, accent: 0xc9ced4, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: SUV_STATS },
  { id: "suv-gold", family: "car", name: "جيب رملي", paint: 0xb59a6a, accent: 0x1a1c20, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: SUV_STATS },
  { id: "moto-work", family: "moto", name: "تروسيكل شغل", paint: 0x1f8a4c, accent: 0xf2c14e, trim: 0x1a1a1a, sx: 1.08, sy: 1, sz: 1.06, spoiler: false, stats: { accel: 11.2, brake: 14, max: 17.6, drag: 2.5, turn: 1.9, radius: 0.95 } },
  { id: "moto-race", family: "moto", name: "تروسيكل سباق", paint: 0xe36a1c, accent: 0x1d4e89, trim: 0x1a1a1a, sx: 0.94, sy: 0.9, sz: 1.12, spoiler: true, stats: { accel: 14.2, brake: 16, max: 22.2, drag: 2.1, turn: 2.15, radius: 0.84 } },
  { id: "moto-green", family: "moto", name: "تروسيكل أخضر", paint: 0xc6f135, accent: 0x243044, trim: 0xf7f7f8, sx: 1, sy: 1.04, sz: 1, spoiler: false, stats: { accel: 12.8, brake: 15, max: 19.6, drag: 2.3, turn: 2.05, radius: 0.88 } },
  { id: "moto-light", family: "moto", name: "تروسيكل خفيف", paint: 0xf4f6f8, accent: 0xd22525, trim: 0x1a1a1a, sx: 0.86, sy: 0.92, sz: 0.94, spoiler: false, stats: { accel: 15, brake: 15, max: 23.6, drag: 2, turn: 2.25, radius: 0.78 } },
  { id: "moto-heavy", family: "moto", name: "تروسيكل ثقيل", paint: 0x0826a0, accent: 0xf0c014, trim: 0x1a1a1a, sx: 1.16, sy: 1.08, sz: 1.1, spoiler: false, stats: { accel: 10.4, brake: 16, max: 16.4, drag: 2.7, turn: 1.7, radius: 1.05 } },
  { id: "bus-line", family: "bus", name: "أتوبيس الخط", paint: 0x0b5d6b, accent: 0xf2c14e, trim: 0xf3f0e8, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 7.6, brake: 15, max: 15, drag: 2.4, turn: 1.65, radius: 1.5 } },
  { id: MICRO_KIT, family: "bus", name: "ميكروباص", paint: 0xf4f4f0, accent: 0x1d5fb0, trim: 0x1a1c20, sx: 1, sy: 1, sz: 1, spoiler: false, stats: { accel: 8.6, brake: 16, max: 16, drag: 2.4, turn: 1.7, radius: 1.4 } },
];

function variantsOf(family: VehicleId) {
  return VARIANTS.filter((item) => item.family === family && item.id !== STORY_CAR && !isSuv(item.id));
}

function variantById(id: string) {
  return VARIANTS.find((item) => item.id === id) ?? VARIANTS[0]!;
}

type CourseKnot = { x: number; z: number };

const RACE_TRACKS: Track[] = [
  {
    id: "hara",
    theme: "hara",
    name: "حارة وسط",
    detail: "مربع البيوت",
    half: STREET,
    knots: [
      { x: 0, z: 48 },
      { x: 0, z: 8 },
      { x: 0, z: -36 },
      { x: 0, z: -78 },
      { x: 14, z: -98 },
      { x: 46, z: -106 },
      { x: 92, z: -106 },
      { x: 138, z: -98 },
      { x: 156, z: -74 },
      { x: 162, z: -36 },
      { x: 162, z: 4 },
      { x: 162, z: 40 },
      { x: 146, z: 60 },
      { x: 104, z: 70 },
      { x: 52, z: 70 },
      { x: 16, z: 60 },
      { x: 0, z: 48 },
    ],
  },
  {
    id: "corniche",
    theme: "corniche",
    name: "الكورنيش",
    detail: "على البحر",
    half: BIG_ROAD,
    knots: [
      { x: 0, z: 0 },
      { x: 48, z: -22 },
      { x: 120, z: -36 },
      { x: 210, z: -28 },
      { x: 300, z: 4 },
      { x: 360, z: 52 },
      { x: 372, z: 108 },
      { x: 320, z: 148 },
      { x: 220, z: 158 },
      { x: 110, z: 142 },
      { x: 24, z: 96 },
      { x: -12, z: 42 },
      { x: 0, z: 0 },
    ],
  },
  {
    id: "alleys",
    theme: "alleys",
    name: "أزقة النزلة",
    detail: "زجزاج",
    half: STREET,
    knots: [
      { x: 0, z: 12 },
      { x: 0, z: -56 },
      { x: 28, z: -100 },
      { x: 62, z: -78 },
      { x: 68, z: -28 },
      { x: 95, z: 5 },
      { x: 128, z: -18 },
      { x: 132, z: -70 },
      { x: 165, z: -100 },
      { x: 198, z: -65 },
      { x: 200, z: 10 },
      { x: 182, z: 65 },
      { x: 132, z: 85 },
      { x: 62, z: 85 },
      { x: 15, z: 62 },
      { x: 0, z: 12 },
    ],
  },
  ...CAIRO_TRACKS,
];

let ROAD_HALF = RACE_TRACKS[0]!.half;
/** The water of the road being driven, if it has any. */
let WATER: WaterZone | null = null;
const STEP = 1 / 60;

type CourseSample = {
  x: number;
  z: number;
  s: number;
  yaw: number;
  tx: number;
  tz: number;
  rx: number;
  rz: number;
};

function buildCourse(knots: CourseKnot[]) {
  const loop = knots.slice(0, -1);
  const n = loop.length;
  const dense: { x: number; z: number }[] = [];
  const steps = 16;
  for (let i = 0; i < n; i++) {
    const p0 = loop[(i - 1 + n) % n]!;
    const p1 = loop[i]!;
    const p2 = loop[(i + 1) % n]!;
    const p3 = loop[(i + 2) % n]!;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      dense.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        z: 0.5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
      });
    }
  }
  const acc = [0];
  for (let i = 1; i < dense.length; i++) {
    acc.push(acc[i - 1]! + Math.hypot(dense[i]!.x - dense[i - 1]!.x, dense[i]!.z - dense[i - 1]!.z));
  }
  const close = Math.hypot(dense[0]!.x - dense[dense.length - 1]!.x, dense[0]!.z - dense[dense.length - 1]!.z);
  const total = acc[acc.length - 1]! + close;
  const samples: CourseSample[] = [];
  const stride = 3;
  for (let s = 0; s < total - 0.01; s += stride) {
    let x = 0;
    let z = 0;
    let tx = 0;
    let tz = 0;
    if (s <= acc[acc.length - 1]!) {
      let i = 1;
      while (i < acc.length - 1 && acc[i]! < s) i++;
      const i0 = i - 1;
      const span = Math.max(0.0001, acc[i]! - acc[i0]!);
      const u = (s - acc[i0]!) / span;
      const a = dense[i0]!;
      const b = dense[i]!;
      x = a.x + (b.x - a.x) * u;
      z = a.z + (b.z - a.z) * u;
      const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      tx = (b.x - a.x) / len;
      tz = (b.z - a.z) / len;
    } else {
      const u = (s - acc[acc.length - 1]!) / Math.max(0.0001, close);
      const a = dense[dense.length - 1]!;
      const b = dense[0]!;
      x = a.x + (b.x - a.x) * u;
      z = a.z + (b.z - a.z) * u;
      tx = (b.x - a.x) / Math.max(0.0001, close);
      tz = (b.z - a.z) / Math.max(0.0001, close);
    }
    samples.push({ x, z, s, yaw: Math.atan2(-tx, -tz), tx, tz, rx: -tz, rz: tx });
  }
  return { samples, length: total };
}

let COURSE = buildCourse(RACE_TRACKS[0]!.knots);

function sampleAt(distance: number): CourseSample {
  const length = COURSE.length;
  let u = distance % length;
  if (u < 0) u += length;
  const samples = COURSE.samples;
  // The last one before this place, found by halving: the ring road has more than a thousand.
  let i = 0;
  for (let high = samples.length - 1; i < high; ) {
    const mid = (i + high + 1) >> 1;
    if (samples[mid]!.s < u) i = mid;
    else high = mid - 1;
  }
  const a = samples[i]!;
  const b = samples[(i + 1) % samples.length]!;
  const span = b.s > a.s ? b.s - a.s : length - a.s + b.s;
  const t = Math.min(1, Math.max(0, span < 0.001 ? 0 : (u - a.s) / span));
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    s: u,
    yaw: a.yaw,
    tx: a.tx,
    tz: a.tz,
    rx: a.rx,
    rz: a.rz,
  };
}

function nearestCourse(x: number, z: number, hint?: number) {
  const samples = COURSE.samples;
  const length = COURSE.length;
  let best = 0;
  let bestD = Infinity;
  const local = hint == null ? null : hint % length;
  for (let i = 0; i < samples.length; i++) {
    if (local != null) {
      let ds = samples[i]!.s - local;
      if (ds > length * 0.5) ds -= length;
      if (ds < -length * 0.5) ds += length;
      if (Math.abs(ds) > 26) continue;
    }
    const dx = x - samples[i]!.x;
    const dz = z - samples[i]!.z;
    const d = dx * dx + dz * dz;
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  if (bestD === Infinity) return nearestCourse(x, z);
  const p = samples[best]!;
  return { ...p, side: (x - p.x) * p.rx + (z - p.z) * p.rz };
}

function advanceAlong(prev: number, s: number) {
  const length = COURSE.length;
  let lap = Math.floor(prev / length);
  const local = prev - lap * length;
  const d = s - local;
  if (d > length * 0.5) lap -= 1;
  else if (d < -length * 0.5) lap += 1;
  return Math.max(0, lap * length + s);
}

const TRACKS = ["يا سلام على السرعة", "ليل الحارة", "كلاكس وناس", "عدّي يا وحش", "قهوة على الرصيف", "السباق سخن"];

const PLACES = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن"];

declare global {
  interface Window {
    HARA_ADS?: Record<string, string>;
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      setSteer?: (v: number) => void;
      setKeys?: (codes: string[]) => void;
    };
  }
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function mountRace(host: HTMLElement) {
  host.replaceChildren();

  const canvas = document.createElement("canvas");
  const hud = document.createElement("div");
  hud.className = "hud is-hidden";
  hud.innerHTML =
    "<div class='race-chip'><div><span data-k='place-label'>المركز</span><strong data-k='place'>—</strong></div><div><span data-k='dist-label'>المسافة</span><strong data-k='dist'>—</strong></div></div>" +
    "<button type='button' class='pause-btn' data-act='pause'>إيقاف</button>" +
    "<div class='radio'><b>اليوم لايف</b><span data-k='track'>يا سلام على السرعة</span></div>" +
    "<div class='bus-seats is-hidden' data-k='bus-seats'><b data-k='bus-count'></b><i aria-hidden='true'></i><span data-k='bus-next'></span></div>" +
    "<div class='fare-chip is-hidden'><b data-k='fare-who'>زبون</b><span data-k='fare-where'></span></div>" +
    "<div class='radar-wrap'><canvas data-k='radar' width='180' height='180'></canvas></div>" +
    "<div class='speedo'><div class='shift-clock' data-k='shift-clock'></div><div><strong data-k='speed'>0</strong><span>كم/س</span></div></div>" +
    "<div class='nitro-meter'><span>نيترو</span><i><b data-k='nitro'></b></i></div>" +
    "<div class='taxi-bars is-hidden'><b data-k='shift'>٢:٠٠</b><b data-k='combo'>كومبو x1</b><div class='fuel-row'><span>بنزين</span><i><b data-k='fuel'></b></i></div><div><span data-k='body-label'>حالة التوك</span><i><b data-k='body'></b></i></div><div><span>الشبع</span><i><b data-k='food'></b></i></div><small data-k='bag'></small></div>";

  const streak = document.createElement("div");
  streak.className = "streak";
  const grade = document.createElement("div");
  grade.className = "grade";

  const phrase = document.createElement("div");
  phrase.className = "phrase";

  const touch = document.createElement("div");
  touch.className = "touch is-hidden";
  touch.innerHTML =
    "<div class='pedals'>" +
    "<button type='button' class='pedal brake' data-act='brake' aria-label='فرامل'><b>فرامل</b></button>" +
    "<button type='button' class='pedal gas' data-act='throttle' aria-label='بنزين'><b>بنزين</b></button>" +
    "</div>" +
    "<button type='button' class='horn' data-act='horn' aria-label='كلاكس'>كلاكس</button>" +
    "<button type='button' class='nitro-btn' data-act='nitro' aria-label='نيترو'>نيترو</button>" +
    "<div class='cluster steer'>" +
    "<button type='button' data-act='left' aria-label='يسار'>◀</button>" +
    "<button type='button' data-act='right' aria-label='يمين'>▶</button>" +
    "</div>" +
    "<div class='gears is-hidden'>" +
    "<button type='button' data-act='gear-down' aria-label='غيار أنزل'>−</button>" +
    "<b data-k='gear'>أ١</b>" +
    "<button type='button' data-act='gear-up' aria-label='غيار أطلع'>+</button>" +
    "</div>";

  const menu = buildHome();
  const boardSheet = buildBoard();

  const sheet = document.createElement("div");
  sheet.className = "sheet is-hidden";
  sheet.innerHTML =
    "<div class='card'>" +
    "<p class='kicker'>النهاية</p>" +
    "<p class='place' data-k='finish-place'></p>" +
    "<p class='lede' data-k='finish-time'></p>" +
    "<div class='career' data-k='finish-career'></div>" +
    "<div class='choices' id='finish-garage'></div>" +
    "<div class='row'>" +
    "<button type='button' data-act='retry'>مرة تانية</button>" +
    "<button type='button' class='ghost is-hidden' data-act='garage'>الجراج</button>" +
    "<button type='button' class='ghost is-hidden' data-act='life'>رحلة الكفاح</button>" +
    "<button type='button' class='ghost' data-act='menu'>القائمة</button>" +
    "</div></div>";

  const pauseSheet = document.createElement("div");
  pauseSheet.className = "sheet is-hidden";
  pauseSheet.innerHTML =
    "<div class='card'>" +
    "<p class='kicker'>متوقف</p>" +
    "<p class='lede'>اللعبة واقفة لحد ما تكمّل.</p>" +
    "<p class='map-key'><b>الخريطة</b><span style='--c:#ffd84a'>زبون</span><span class='sq' style='--c:#35c46a'>بنزينة</span><span class='sq' style='--c:#ff8a2b'>صيانة</span><span class='sq' style='--c:#3f8cff'>سوبر ماركت</span><span class='sq' style='--c:#ff5a4d'>أكل</span><span class='goal'>هدفك</span></p>" +
    "<div class='row'>" +
    "<button type='button' data-act='resume'>كمّل</button>" +
    "<button type='button' class='ghost' data-sound data-words></button>" +
    "<button type='button' class='ghost' data-act='end-shift'>أنهي الوردية</button>" +
    "<button type='button' class='ghost' data-act='quit'>القائمة الرئيسية</button>" +
    "<button type='button' class='ghost' data-act='exit'>اقفل اللعبة</button>" +
    "</div></div>";

  host.append(canvas, grade, streak, hud, phrase, touch, menu, sheet, pauseSheet, boardSheet);
  const loading = document.createElement("div");
  loading.className = "loading";
  loading.setAttribute("role", "status");
  loading.innerHTML = "<div class='logo'><h1><em>الكفاحتي</em></h1><p dir='ltr'>EL Kafa7ty</p></div><i><b></b></i><p>بنجهّز التوك توك والناس · <span></span></p>";
  const loadingFill = loading.querySelector<HTMLElement>("i b")!;
  const loadingText = loading.querySelector<HTMLElement>("p span")!;
  host.append(loading);
  const serviceSheet = document.createElement("div");
  serviceSheet.className = "service-sheet is-hidden";
  serviceSheet.setAttribute("role", "dialog");
  serviceSheet.setAttribute("aria-modal", "true");
  const stopHint = document.createElement("div");
  stopHint.className = "stop-hint is-hidden";
  stopHint.textContent = "فرمل تماماً للخدمة";
  const face = document.createElement("div");
  face.className = "ride-face is-hidden";
  const garageSheet = document.createElement("div");
  garageSheet.className = "garage-sheet is-hidden";
  garageSheet.setAttribute("role", "dialog");
  garageSheet.setAttribute("aria-label", "الجراج");
  const lifeSheet = document.createElement("div");
  lifeSheet.className = "garage-sheet life-sheet is-hidden";
  lifeSheet.setAttribute("role", "dialog");
  lifeSheet.setAttribute("aria-label", "رحلة الكفاح");
  const storySheet = document.createElement("div");
  storySheet.className = "story-sheet is-hidden";
  storySheet.setAttribute("role", "dialog");
  storySheet.setAttribute("aria-label", "القصة");
  const coachCard = document.createElement("div");
  coachCard.className = "coach is-hidden";
  coachCard.setAttribute("role", "status");
  coachCard.innerHTML = "<i aria-hidden='true'></i><div><b></b><p></p><u><s></s></u></div><button type='button'>تخطي</button>";
  const haggleCard = document.createElement("div");
  haggleCard.className = "haggle is-hidden";
  haggleCard.setAttribute("role", "dialog");
  haggleCard.setAttribute("aria-label", "الفصال في الأجرة");
  let haggling = true;
  try {
    haggling = localStorage.getItem(HAGGLE_KEY) !== "off";
  } catch {
    /* on by default */
  }
  host.append(haggleCard, face, stopHint, coachCard, serviceSheet, garageSheet, lifeSheet, storySheet);
  const perf = document.createElement("div");
  perf.className = "perf is-hidden";
  host.append(perf);
  let showPerf = false;
  let savedCamera: DashState["camera"] = "chase";
  try {
    const kept = localStorage.getItem("hara-camera");
    savedCamera = CAMERAS.find((name) => name === kept) ?? "chase";
  } catch {
    /* the usual view */
  }
  /** The player turned the radio off himself, so a long trip does not turn it on again. */
  let radioOff = false;
  const dash: DashState = { camera: savedCamera, radio: "off", lights: false, map: true, rival: true };
  const dashboard = mountDashboard(hud, dash, (what, note) => {
    shout(note, 0.9);
    if (what === "rival") {
      saveRig();
      if (!dash.rival) clearPoacher();
    }
    if (what === "map") hud.querySelector(".radar-wrap")?.classList.toggle("is-hidden", !dash.map);
    if (what === "lights") applyAtmosphere();
    if (what === "radio") radioOff = dash.radio === "off";
    // Coming back from the driver's seat, the camera starts behind the vehicle and not inside it.
    if (what === "camera") {
      try {
        localStorage.setItem("hara-camera", dash.camera);
      } catch {
        /* ignore quota */
      }
    }
    if (what === "camera" && dash.camera !== "hood" && dash.camera !== "cabin" && player) camera.position.set(player.x + Math.sin(player.yaw) * 5, 2.4, player.z + Math.cos(player.yaw) * 5);
  });

  const placeEl = hud.querySelector<HTMLElement>("[data-k='place']")!;
  const placeLabel = hud.querySelector<HTMLElement>("[data-k='place-label']")!;
  const distEl = hud.querySelector<HTMLElement>("[data-k='dist']")!;
  const distLabel = hud.querySelector<HTMLElement>("[data-k='dist-label']")!;
  const fareChip = hud.querySelector<HTMLElement>(".fare-chip")!;
  const fareWho = hud.querySelector<HTMLElement>("[data-k='fare-who']")!;
  const fareWhere = hud.querySelector<HTMLElement>("[data-k='fare-where']")!;
  const taxiBars = hud.querySelector<HTMLElement>(".taxi-bars")!;
  const fuelFill = hud.querySelector<HTMLElement>("[data-k='fuel']")!;
  const foodFill = hud.querySelector<HTMLElement>("[data-k='food']")!;
  const bagEl = hud.querySelector<HTMLElement>("[data-k='bag']")!;
  const bodyFill = hud.querySelector<HTMLElement>("[data-k='body']")!;
  const bodyLabel = hud.querySelector<HTMLElement>("[data-k='body-label']")!;
  const shiftEl = hud.querySelector<HTMLElement>("[data-k='shift']")!;
  const clockEl = hud.querySelector<HTMLElement>("[data-k='shift-clock']")!;
  const comboEl = hud.querySelector<HTMLElement>("[data-k='combo']")!;
  const gearEl = touch.querySelector<HTMLElement>("[data-k='gear']")!;
  const gearBox = touch.querySelector<HTMLElement>(".gears")!;
  const hornBtn = touch.querySelector<HTMLButtonElement>("[data-act='horn']");
  const speedEl = hud.querySelector<HTMLElement>("[data-k='speed']")!;
  const nitroFill = hud.querySelector<HTMLElement>("[data-k='nitro']")!;
  const trackEl = hud.querySelector<HTMLElement>("[data-k='track']")!;
  const radar = hud.querySelector<HTMLCanvasElement>("[data-k='radar']")!;
  const radarCtx = radar.getContext("2d");
  const bestEl = menu.querySelector<HTMLElement>("[data-k='best']")!;
  const finishPlace = sheet.querySelector<HTMLElement>("[data-k='finish-place']")!;
  const finishTime = sheet.querySelector<HTMLElement>("[data-k='finish-time']")!;

  let vehicle: VehicleId = "tuktuk";
  let variantId = "tuk-balad";
  // The road, the weather and the time of day the player left the game on.
  let picks = readLook(null, []);
  try {
    picks = readLook(localStorage.getItem(LOOK_KEY), RACE_TRACKS.map((track) => track.id));
  } catch {
    /* the plain choices */
  }
  const keepLook = (change: Partial<typeof picks>) => {
    picks = { ...picks, ...change };
    try {
      localStorage.setItem(LOOK_KEY, JSON.stringify(picks));
    } catch {
      /* ignore quota */
    }
  };
  let trackId = picks.track;
  const layRoad = (track: (typeof RACE_TRACKS)[number]) => {
    trackId = track.id;
    ROAD_HALF = track.half;
    WATER = track.water ?? null;
    COURSE = buildCourse(track.knots);
    setStations(track.stations ?? null);
  };
  layRoad(RACE_TRACKS.find((track) => track.id === picks.track) ?? RACE_TRACKS[0]!);
  let timeOfDay: TimeChoice = picks.time;
  // The Ramadan season: lanterns, the cannon, and free tables.
  let ramadanChoice: RamadanChoice = "auto";
  let lanterns: LanternState = { season: 0, count: 0 };
  try {
    const saved = localStorage.getItem(RAMADAN_KEY) as RamadanChoice;
    if (RAMADAN_CHOICES.includes(saved)) ramadanChoice = saved;
    lanterns = readLanterns(localStorage.getItem("hara-lanterns"), seasonOf(new Date()));
  } catch {
    /* follows the calendar */
  }
  let ramadan = ramadanOn(ramadanChoice);
  let ramadanGlow: ((night: number) => void) | null = null;
  let pickups: ReturnType<typeof makePickups> | null = null;
  let fedToday = new Set<string>();
  const daySeconds = () => (ramadan && playMode === "taxi" ? RAMADAN_DAY_SECONDS : DAY_SECONDS);
  let hour = START_HOUR;
  /** The city's own clock. It runs even when the player has stopped the sky at noon or at night. */
  let cityHour = START_HOUR;
  let rushNow = false;
  type Quality = "low" | "medium" | "high";
  const deviceQuality: Quality =
    window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4
      ? "low"
      : (navigator.hardwareConcurrency || 8) <= 6
        ? "medium"
        : "high";
  /** The player's own pick, or nothing when the game chooses for the phone it runs on. */
  let pickedQuality: Quality | null = null;
  let detail = newDetail(DETAIL_START[deviceQuality]);
  try {
    const saved = localStorage.getItem("hara-gfx");
    if (saved === "low" || saved === "medium" || saved === "high") pickedQuality = saved;
    const level = localStorage.getItem(DETAIL_KEY);
    if (level != null) detail = newDetail(Number(level));
  } catch {
    /* the plain start is fine */
  }
  let quality: Quality = pickedQuality ?? deviceQuality;
  /** Battery saver: half the pictures, and a plainer one. */
  let cool = false;
  try {
    cool = localStorage.getItem(COOL_KEY) === "on";
  } catch {
    /* ignore */
  }
  const drawRatio = () => Math.min(window.devicePixelRatio || 1, cool ? DETAIL[3]!.ratio : 9, pickedQuality ? { low: 1, medium: 1.25, high: 1.5 }[quality] : DETAIL[detail.level]!.ratio);
  let laps = 1;
  let aiLevel: "easy" | "normal" | "hard" = "normal";
  let playMode: "race" | "taxi" = "taxi";
  let job: RideAccountKey = "tuk";
  /** Work with many riders at once, in a big vehicle. */
  const lineJob = () => job === "bus" || job === "micro";
  /** Driver, name, shift length, and one purse for each kind of vehicle. */
  let profile = readProfile(null);
  let career = readCareer(null, dayKey());
  let life = readLife(null);
  let rider: RiderId = "boy";
  let weatherId: WeatherId = picks.weather;
  let shiftTarget = 0;
  let bonusPaid = false;
  let bonusMoney = 0;
  /** Extra tips the riders promised for a good weave on this trip. */
  let thrillTips = 0;
  let swerve = createSwerveTracker();
  let swerveRest = 0;
  /** What the driver answers once the rider has finished talking. */
  let reply: { said: string; left: number } | null = null;
  /** The story keeps its own purse, car and days. Null while the free game is on. */
  let story: StoryState | null = null;
  /** The thousand days of Abu Bisan. Only one of the two stories runs at a time. */
  let legend: LegendState | null = null;
  const inTale = () => !!(story || legend);
  /** What each day of the story counts. */
  const tally = { drops: 0, money: 0, clean: 0, tip: 0 };
  let goalShown = false;
  const driverNow = () => (legend ? ABU : story ? { ...HERO, shirt: story.flags.includes("casual") ? CASUAL_SHIRT : HERO.shirt } : dressed(activeDriver(profile), picks));
  /** What the driver's own life or story adds. */
  const ownGains = () => (legend ? legendGains(legend) : story ? storyGains(story, !!active && riderFrom(active.name) === "foreign") : lifeGains(life, profile.driverId));
  const haulJob = () => job === "cargo" || job === "bicycle";
  /** On a scooter the rider sits behind the driver, on the same seat. */
  const pillion = () => playMode === "taxi" && job === "scooter";
  /** A bicycle has no engine, so it needs no petrol and no oil. */
  const pedals = () => playMode === "taxi" && job === "bicycle";
  /** How fast everything on wheels goes, as the player likes it. */
  let tempo = readTempo(null);
  try {
    tempo = readTempo(localStorage.getItem(TEMPO_KEY));
  } catch {
    /* as the game came */
  }
  const tempoPace = () => paceOf(tempo);
  /** Tricks are judged by what this speed feels like: the same share of the top is the same trick. */
  const feltSpeed = (speed: number) => speed / tempoPace();

  /** Where this driver stands. His steps are his own, and fame and the garage belong to everyone who drives. */
  const standing = () => ({ lifeStep: life[profile.driverId]?.step ?? 0, reputation: career.reputation, garage: fleet.garage });
  const rankNow = () => rankOf(standing());
  const rankTitle = () => rankName(rankNow().rank, driverNow().gender === "girl");
  /** What the bought parts and the driver's own life add together. */
  const gains = () => {
    const parts = upgradeGains(job, profile.accounts[job].upgrades);
    const own = ownGains();
    return { speed: parts.speed + own.speed, fare: parts.fare + own.fare + (inTale() ? 0 : rankNow().rank.fare), tip: parts.tip + own.tip, fuel: Math.min(0.6, parts.fuel + own.fuel), nitro: parts.nitro + own.nitro, armor: Math.min(0.75, parts.armor + own.armor) };
  };
  /** What the weather and the bought upgrades add to every fare. */
  let suvId = "suv-black";
  try {
    const saved = localStorage.getItem(SUV_KEY) ?? "";
    if (isSuv(saved) && VARIANTS.some((item) => item.id === saved)) suvId = saved;
  } catch {
    /* black by default */
  }
  /** A big comfortable car asks for more, and so does a crowded street. */
  const fareScale = () => (job === "suv" ? 1.35 : 1) * (trackId === "ezba" ? DIRT_FARE : 1) * (jam() ? 1.3 : 1) * (1 + gains().fare) * WEATHERS[weatherId].fareBonus;
  let gearbox: "auto" | "manual" = "auto";
  let gear = 1;
  let taxiClock = 0;
  let patience = 0;
  let shiftLeft: number = SHIFT_SECONDS;
  let shiftElapsed = 0;
  let lastCall = false;
  let workshop: Workshop = readWorkshop(null);
  let fleet: Fleet = newFleet();
  let social = readSocial(null);
  let daily = readDaily(null, dayKey());
  /** Another save has been put in, and this page is about to start again: it must not write over it. */
  let frozen = false;
  let store: Store = newStore();
  /** What the drivers made during this shift. */
  let crewMoney = 0;
  let garageOpen = false;
  let garageTab: GarageTab = "ride";
  let garageTurn = 0.6;
  let garageRide: { root: THREE.Group; wheels: Wheel[]; live?: CharacterAnimator } | null = null;
  let food = FOOD_START;
  let hungry = false;
  let fresh = 0;
  let errand = false;
  let hungerNag = 0;
  let combo = 1;
  /** Stars of the last trips, and how the five regulars feel about this driver. */
  let ratings: number[] = [];
  let bonds = readBonds(null);
  try {
    ratings = readRatings(localStorage.getItem("hara-ratings"));
    bonds = readBonds(localStorage.getItem("hara-regulars"));
  } catch {
    /* a new driver */
  }
  let stitch = newStitch();
  /** What is special about today, and how many city days it still lasts. */
  let today: DayEvent | null = null;
  let todayLeft = 0;
  let lastNews = "";
  let mistSaid = false;
  const haptics = makeHaptics();
  let bestCombo = 1;
  let tripHits = 0;
  let tripDrifts = 0;
  let tripHorned = false;
  let driftHeld = false;
  let offerSeed = 1;
  type LiveOffer = Offer & { /** The company he works for. */ work?: string; pickS: number; side: number; born: number; passed: boolean; temper?: Temper; /** The part of the fare that was agreed on. */ deal?: number; /** Wants to be home before the cannon. */ iftar?: boolean; end?: Outcome["end"] };
  let lives: LiveOffer[] = [];
  let active: LiveOffer | null = null;
  let taxiMoney = 0;
  let taxiDrops = 0;
  let fareAge = 0;
  let taxiStep: "choose" | "drop" | "shop" | "gas" | "alight" | "line" = "choose";
  let farePop = 0;
  let wallet = 0;
  let earned = 0;
  let fuel = 100;
  let condition = 100;
  try {
    profile = readProfile(localStorage.getItem(PROFILE_KEY), { wallet: Number(localStorage.getItem("hara-wallet")) || 0, earned: Number(localStorage.getItem("hara-earned")) || 0 });
    career = readCareer(localStorage.getItem("hara-career-v1"), dayKey());
    life = readLife(localStorage.getItem("hara-life-v2"), localStorage.getItem("hara-life-v1"));
    dash.rival = localStorage.getItem("hara-rival") !== "off";
    ({ wallet, earned } = profile.accounts[job]);
    rider = driverNow().gender;
    workshop = readWorkshop(localStorage.getItem("hara-workshop"));
    fleet = readFleet(localStorage.getItem("hara-fleet"));
    social = readSocial(localStorage.getItem(SOCIAL_KEY));
    daily = readDaily(localStorage.getItem(DAILY_KEY), dayKey());
    store = readStore(localStorage.getItem("hara-store"));
    const savedFuel = localStorage.getItem("hara-fuel");
    const savedBody = localStorage.getItem("hara-body");
    if (savedFuel != null) fuel = Math.max(0, Math.min(100, Number(savedFuel)));
    if (savedBody != null) condition = Math.max(0, Math.min(100, Number(savedBody)));
  } catch {
    wallet = 0;
    earned = 0;
  }
  let phase: "menu" | "grid" | "race" | "paused" | "done" = "menu";
  let countdown = 0;
  let countShown = 0;
  let launchGrace = 0;
  let phraseTimer = 0;
  let hornCd = 0;
  let hornLatch = false;
  let shake = 0;
  let viewW = 1;
  let viewH = 1;
  let raceTime = 0;
  let finishedOnce = false;
  let previewT = 0;

  const keys = new Set<string>();
  let probeKeys: string[] | null = null;
  let steerOverride: number | null = null;
  let viewFar = 240;
  function setView() {
    const far = viewFar * (pickedQuality ? 1 : DETAIL[detail.level]!.view);
    if (camera.far === far) return;
    camera.far = far;
    camera.updateProjectionMatrix();
  }
  /** The finish line, which only a race has. */
  let raceGate: THREE.Group | null = null;
  const touchState: TouchState = { throttle: 0, brake: 0, left: false, right: false, horn: false, nitro: false };

  const rand = mulberry32(11);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const disposables: Array<{ dispose: () => void }> = [];

  function mat(hex: number, rough = 0.62, metal = 0.05) {
    const key = `${hex}-${rough}-${metal}`;
    let material = mats.get(key);
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
      mats.set(key, material);
      disposables.push(material);
    }
    return material;
  }

  const paints = new Map<number, THREE.MeshPhysicalMaterial>();
  function paintMat(hex: number) {
    let material = paints.get(hex);
    if (!material) {
      material = new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.3,
        metalness: 0.64,
        clearcoat: 0.78,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.2,
      });
      paints.set(hex, material);
      disposables.push(material);
    }
    return material;
  }

  function shinePaint(root: THREE.Object3D, colors: number[]) {
    const wanted = new Set(colors);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material || Array.isArray(mesh.material)) return;
      const current = mesh.material as THREE.MeshStandardMaterial;
      if (!current.color || !wanted.has(current.color.getHex())) return;
      mesh.material = paintMat(current.color.getHex());
    });
  }

  function solidBox(w: number, h: number, d: number, color: number, rough = 0.6, metal = 0.05) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function tube(a: THREE.Vector3, b: THREE.Vector3, radius: number, color: number) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = Math.max(0.05, dir.length());
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 7), mat(color, 0.4, 0.25));
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
  }

  function makeWheel(radius: number, width: number, rim: number, wall = 0, spokes = 0) {
    const pivot = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 22), mat(0x1a1a1a, 0.92, 0.02));
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rimMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.62, 16),
      mat(rim, 0.32, 0.62),
    );
    rimMesh.rotation.z = Math.PI / 2;
    pivot.add(tire, rimMesh);
    if (wall) {
      const side = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.9, width * 0.38, 6, 20), mat(wall, 0.62, 0.04));
      side.rotation.y = Math.PI / 2;
      pivot.add(side);
    }
    if (spokes > 0) {
      const spokeMat = mat(0xd5dbe3, 0.3, 0.7);
      for (let i = 0; i < spokes; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(width * 0.18, radius * 0.96, 0.012), spokeMat);
        spoke.rotation.x = (i / spokes) * Math.PI;
        pivot.add(spoke);
      }
    }
    return pivot;
  }

  function limb(x: number, y: number, color: number) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.18, 3, 5), mat(color, 0.65));
    mesh.position.y = -0.13;
    mesh.castShadow = true;
    pivot.add(mesh);
    return pivot;
  }

  function makeRider(kind: RiderId): RiderRig {
    const g = new THREE.Group();
    const skin = kind === "girl" ? 0xf3c2a5 : 0xd9a57a;
    const shirt = kind === "girl" ? 0xf2c14e : 0x2457a6;
    const pants = kind === "girl" ? 0x2a2d33 : 0x1e3a5f;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.3, 4, 8), mat(shirt, 0.86));
    torso.position.y = 0.42;
    torso.castShadow = true;
    const shoulders = solidBox(0.44, 0.1, 0.2, shirt, 0.86);
    shoulders.position.y = 0.58;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), mat(skin, 0.58));
    head.position.y = 0.84;
    head.castShadow = true;
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.175, 14, 12),
      mat(kind === "girl" ? 0xc23b5a : 0x1d4e89, 0.32, 0.45),
    );
    helmet.position.y = 0.9;
    helmet.scale.set(1.02, 0.62, 1.08);
    helmet.castShadow = true;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      mat(kind === "girl" ? 0x1a120d : 0x2b2118, 0.9),
    );
    hair.position.set(0, kind === "girl" ? 0.78 : 0.96, kind === "girl" ? 0.08 : 0);
    hair.scale.set(1, kind === "girl" ? 0.7 : 0.45, 1);
    const armL = limb(-0.22, 0.52, skin);
    const armR = limb(0.22, 0.52, skin);
    const legL = limb(-0.08, 0.16, pants);
    const legR = limb(0.08, 0.16, pants);
    g.add(torso, shoulders, head, helmet, hair, armL, armR, legL, legR);
    if (kind === "girl") {
      const scarf = solidBox(0.22, 0.26, 0.14, 0xc23b5a);
      scarf.position.set(0, 0.68, 0.02);
      g.add(scarf);
    }
    return { root: g, head, armL, armR, legL, legR, baseY: 0 } as RiderRig;
  }

  function makeSignTexture(text: string, bg: string, fg: string) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = fg;
    g.font = "700 112px 'FreeSerif', 'DejaVu Sans', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 136);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(tex);
    return tex;
  }

  const ADS = [
    { src: "/ads/elyoum.webp", brand: "اليوم مباشر" },
    { src: "/ads/era.webp", brand: "إيرا للتنمية" },
    { src: "/ads/quiz.webp", brand: "مسابقة الإسلام" },
    { src: "/ads/san3a-shop.webp", brand: "صانع في مصر" },
    { src: "/ads/san3a-machines.webp", brand: "ورش الصانع" },
    { src: "/ads/san3a-tee.webp", brand: "تيشيرت الصانع" },
    { src: "/ads/san3a-hoodie.webp", brand: "هودي الصانع" },
    { src: "/ads/san3a-work2.webp", brand: "ورشة الصانع" },
  ];
  const adImages: Array<HTMLImageElement | null> = ADS.map(() => null);
  const adCanvases: HTMLCanvasElement[] = [];
  const adTextures: THREE.CanvasTexture[] = [];

  function paintAdCanvas(index: number) {
    const canvas = adCanvases[index];
    const ad = ADS[index];
    if (!canvas || !ad) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    g.fillStyle = "#14110e";
    g.fillRect(0, 0, 1024, 512);
    const img = adImages[index];
    if (img && img.naturalWidth > 0) {
      const scale = Math.max(1024 / img.naturalWidth, 400 / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      g.drawImage(img, (1024 - w) / 2, (400 - h) / 2, w, h);
    }
    g.fillStyle = "rgba(18,16,14,0.82)";
    g.fillRect(0, 400, 1024, 112);
    g.fillStyle = "#f2c14e";
    g.font = "700 58px Cairo, Noto Naskh Arabic, sans-serif";
    g.textAlign = "right";
    g.direction = "rtl";
    g.fillText(ad.brand, 980, 472);
    const tex = adTextures[index];
    if (tex) tex.needsUpdate = true;
  }

  function makeAdTexture(ad: (typeof ADS)[number]) {
    const index = ADS.indexOf(ad);
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    adCanvases[index] = canvas;
    paintAdCanvas(index);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    adTextures[index] = tex;
    disposables.push(tex);
    return tex;
  }

  ADS.forEach((ad, index) => {
    const img = new Image();
    img.onload = () => {
      adImages[index] = img;
      paintAdCanvas(index);
    };
    const file = ad.src.split("/").pop() ?? "";
    img.src = window.HARA_ADS?.[file] ?? ad.src;
  });

  function sticker(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const board = document.createElement("canvas");
    board.width = 512;
    board.height = 512;
    const g = board.getContext("2d");
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h));
    if (!g) return mesh;
    draw(g);
    const tex = new THREE.CanvasTexture(board);
    tex.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.48,
      metalness: 0.04,
      transparent: true,
      depthWrite: false,
    });
    disposables.push(tex, material);
    mesh.material = material;
    return mesh;
  }

  function poseRider(person: RiderRig, pose: VehicleId) {
    if (pose === "bicycle") {
      person.root.rotation.x = 0.48;
      person.armL.rotation.set(-1.05, 0, 0.2);
      person.armR.rotation.set(-1.05, 0, -0.2);
      person.legL.rotation.x = 0.55;
      person.legR.rotation.x = -0.15;
    } else if (pose === "scooter" || pose === "moto") {
      person.root.rotation.x = pose === "moto" ? 0.18 : 0;
      person.armL.rotation.set(-0.95, 0, 0.38);
      person.armR.rotation.set(-0.95, 0, -0.38);
      person.legL.rotation.x = 0.62;
      person.legR.rotation.x = 0.28;
    } else {
      person.armL.rotation.set(-0.55, 0, 0.42);
      person.armR.rotation.set(-0.55, 0, -0.42);
      person.legL.rotation.x = 1.15;
      person.legR.rotation.x = 1.15;
    }
  }

  function wheelAt(parent: THREE.Group, wheels: Wheel[], x: number, y: number, z: number, r: number, w: number, rim: number, wall = 0, spokes = 0) {
    const pivot = makeWheel(r, w, rim, wall, spokes);
    pivot.position.set(x, y, z);
    parent.add(pivot);
    wheels.push({ pivot, radius: r });
  }

  let assets: Assets | null = null;
  /** The pool of animated people. Empty until their files arrive, and simple figures stand in until then. */
  let cast: Cast | null = null;
  /** People get on and off only when the wheels have stopped, this close to them. */
  const RIDER_REACH = 3.6;
  const STILL = 0.5;
  let riderHint = false;
  const trikePaints = new Map<number, THREE.MeshPhysicalMaterial>();
  let trikePlate: THREE.MeshStandardMaterial | null = null;

  function buildTrike(kit: Variant, who: RiderId) {
    const root = new THREE.Group();
    const visual = new THREE.Group();
    root.add(visual);
    visual.scale.set(0.98 + (kit.sx - 1) * 0.35, 0.98 + (kit.sy - 1) * 0.25, 0.98 + (kit.sz - 1) * 0.35);
    const glossOf = (color: number) => {
      let gloss = trikePaints.get(color);
      if (!gloss) {
        gloss = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.7 });
        trikePaints.set(color, gloss);
        disposables.push(gloss);
      }
      return gloss;
    };
    const { body, wheels } = buildCargoTrike(glossOf(kit.paint), kit.accent, mat, glossOf(kit.box ?? kit.paint));
    mergeStatic(body, [], true);
    visual.add(body);
    for (const wheel of wheels) visual.add(wheel.pivot);
    if (!trikePlate) {
      trikePlate = new THREE.MeshStandardMaterial({ map: makeSignTexture("الحارة", "#17181b", "#ffffff"), roughness: 0.5 });
      disposables.push(trikePlate);
    }
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), trikePlate);
    plate.position.set(0, BED_TOP + 0.17, 1.375);
    visual.add(plate);
    const person = makeRider(who);
    person.root.position.set(0, 0.62, -0.2);
    person.root.scale.setScalar(0.68);
    person.baseY = 0.62;
    poseRider(person, "moto");
    visual.add(person.root);
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 16), contactMat);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.075;
    root.add(blob);
    return { root, visual, wheels, rider: person };
  }

  let busGlass: THREE.MeshStandardMaterial | null = null;
  let busSign: THREE.MeshStandardMaterial | null = null;

  function buildMicro(kit: Variant, who: RiderId) {
    const root = new THREE.Group();
    const visual = new THREE.Group();
    root.add(visual);
    const coat = (color: number) => {
      let gloss = trikePaints.get(color);
      if (!gloss) {
        gloss = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.22, envMapIntensity: 0.75 });
        trikePaints.set(color, gloss);
        disposables.push(gloss);
      }
      return gloss;
    };
    if (!busGlass) {
      busGlass = new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.28 });
      disposables.push(busGlass);
    }
    const { body, doors, wheels } = buildMicroModel(coat(kit.paint), coat(kit.accent), busGlass, mat);
    mergeStatic(body, doors.map((door) => door.leaf));
    visual.add(body);
    for (const door of doors) visual.add(door.leaf);
    for (const wheel of wheels) visual.add(wheel.pivot);
    const person = makeRider(who);
    person.root.position.set(-0.4, 0.72, -1.18);
    person.root.scale.setScalar(0.66);
    person.baseY = 0.72;
    poseRider(person, "bus");
    visual.add(person.root);
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1.4, 18), contactMat);
    blob.rotation.x = -Math.PI / 2;
    blob.scale.set(0.8, 1.7, 1);
    blob.position.y = 0.075;
    root.add(blob);
    root.userData.doors = doors;
    root.userData.tail = MICRO_TAIL;
    return { root, visual, wheels, rider: person };
  }

  function buildBus(kit: Variant, who: RiderId) {
    const root = new THREE.Group();
    const visual = new THREE.Group();
    root.add(visual);
    let gloss = trikePaints.get(kit.paint);
    if (!gloss) {
      gloss = new THREE.MeshPhysicalMaterial({ color: kit.paint, roughness: 0.38, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.22, envMapIntensity: 0.75 });
      trikePaints.set(kit.paint, gloss);
      disposables.push(gloss);
    }
    if (!busGlass) {
      busGlass = new THREE.MeshStandardMaterial({ color: 0xbfe0ea, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.28 });
      disposables.push(busGlass);
    }
    if (!busSign) {
      busSign = new THREE.MeshStandardMaterial({ map: makeSignTexture("خط الحارة", "#f2c14e", "#17181b"), roughness: 0.5, emissive: new THREE.Color(0xf2c14e), emissiveIntensity: 0.12 });
      disposables.push(busSign);
    }
    const { body, doors, wheels } = buildBusModel(gloss, busGlass, mat);
    for (const [z, turn] of [[-1.62, Math.PI], [2.42, 0]] as const) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(turn ? 0.9 : 0.6, turn ? 0.36 : 0.22), busSign);
      sign.position.set(0, turn ? 2.36 : 1.86, z);
      sign.rotation.y = turn;
      body.add(sign);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 0.05), mat(0x1a1b1e, 0.6));
    back.position.set(0, 2.36, -1.59);
    body.add(back);
    mergeStatic(body, [], true);
    visual.add(body);
    for (const door of doors) {
      mergeStatic(door.leaf, [], true);
      visual.add(door.leaf);
    }
    for (const wheel of wheels) visual.add(wheel.pivot);
    const person = makeRider(who);
    person.root.position.set(-0.42, 0.78, -1.44);
    person.root.scale.setScalar(0.68);
    person.baseY = 0.78;
    poseRider(person, "bus");
    visual.add(person.root);
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1.5, 18), contactMat);
    blob.rotation.x = -Math.PI / 2;
    blob.scale.set(0.8, 1.75, 1);
    blob.position.y = 0.075;
    root.add(blob);
    root.userData.doors = doors;
    return { root, visual, wheels, rider: person };
  }

  const ridePaints = new Map<string, THREE.Material>();
  const lampMat = new THREE.MeshStandardMaterial({ name: "Lamp_Front", color: 0xfff4d6, roughness: 0.12, metalness: 0.1, emissive: new THREE.Color(0xffe2a0), emissiveIntensity: 0.05 });
  disposables.push(lampMat);
  type Look = { fit: number; pose: Clip; blob: [number, number] };
  /** How each file is shown: its size in the street, and how its driver sits. */
  const RIDE_LOOK: Record<VehicleId, Look> = {
    tuktuk: { fit: 0.785, pose: "sit_drive", blob: [0.75, 1.18] },
    moto: { fit: 0.81, pose: "moto", blob: [0.72, 1.3] },
    bus: { fit: 1, pose: "sit_drive", blob: [1.2, 2.6] },
    car: { fit: 0.8, pose: "car", blob: [0.9, 1.75] },
    scooter: { fit: 0.94, pose: "scoot", blob: [0.36, 0.85] },
    bicycle: { fit: 0.96, pose: "cycle", blob: [0.26, 0.85] },
  };
  const badRides = new Set<RideFile>();

  function rideFile(kit: Variant): RideFile {
    if (kit.family === "tuktuk") return "tuk";
    if (kit.family === "moto") return "trike";
    if (isSuv(kit.id)) return "suv";
    if (kit.family === "car") return kit.spoiler ? "sport" : "sedan";
    return kit.family;
  }

  /** A person frozen in one pose as a single plain mesh, for traffic and light quality. */
  const statues = new Map<string, THREE.BufferGeometry>();
  function statue(kind: PersonKind, pose: Clip, shirtColor: number) {
    const key = `${kind}/${pose}/${shirtColor}`;
    let geometry = statues.get(key);
    if (!geometry) {
      const file = assets?.people.get(kind);
      if (!file) return null;
      const { actor, shirt } = newPerson(file);
      actor.play(actor.has(pose) ? pose : "sit", 0);
      actor.update(0.3);
      actor.mesh.updateMatrixWorld(true);
      const parts: THREE.BufferGeometry[] = [];
      const point = new THREE.Vector3();
      const tint = new THREE.Color();
      actor.mesh.traverse((node) => {
        if (!(node instanceof THREE.SkinnedMesh)) return;
        const source = node.geometry as THREE.BufferGeometry;
        const { position, color } = source.attributes;
        const spots = new Float32Array(position!.count * 3);
        const colors = new Float32Array(position!.count * 3);
        for (let i = 0; i < position!.count; i++) {
          node.getVertexPosition(i, point).applyMatrix4(node.matrixWorld).toArray(spots, i * 3);
          if (color) tint.setRGB(color.getX(i), color.getY(i), color.getZ(i));
          else tint.setHex(shirtColor);
          tint.toArray(colors, i * 3);
        }
        const part = new THREE.BufferGeometry();
        part.setAttribute("position", new THREE.BufferAttribute(spots, 3));
        part.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        if (source.index) part.setIndex(source.index.clone());
        part.computeVertexNormals();
        parts.push(part.index ? part.toNonIndexed() : part);
      });
      actor.dispose();
      shirt?.dispose();
      const merged = mergeGeometries(parts);
      if (!merged) return null;
      geometry = merged;
      statues.set(key, geometry);
      disposables.push(geometry);
    }
    const mesh = new THREE.Mesh(geometry, bakedMat);
    mesh.castShadow = true;
    mesh.userData.keepGeometry = true;
    return mesh;
  }

  /** A vehicle from public/assets. `close` is the full one, for the player and the menu. `still` is for traffic. */
  const trikeNames = new Map<string, { side: THREE.Material; back: THREE.Material }>();
  /** The name of the game where a maker would put his own. */
  function trikeWords(box: number) {
    // Dark letters on a light box.
    const light = 0.3 * (box >> 16) + 0.59 * ((box >> 8) & 255) + 0.11 * (box & 255) > 150;
    const ink = light ? "#20232a" : "#fff6df";
    const ready = trikeNames.get(ink);
    if (ready) return ready;
    const paintWords = (ink: string, size: number, w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const write = () => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = ink;
        g.font = `400 ${size}px 'Kafa7ty Title', 'Kafa7ty Text', sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.direction = "rtl";
        g.fillText("الكفاحتي", w / 2, h * 0.5, w * 0.94);
        tex.needsUpdate = true;
      };
      write();
      // The lettering may arrive after the trike.
      void document.fonts.load(`400 ${size}px 'Kafa7ty Title'`, "الكفاحتي").then(write, () => undefined);
      const made = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.5 });
      disposables.push(tex, made);
      return made;
    };
    const words = { side: paintWords(ink, 118, 420, 128), back: paintWords("#ffc94d", 104, 384, 232) };
    trikeNames.set(ink, words);
    return words;
  }

  /** In the trike's own model the box and the frame end here, behind the driver. Its front is +z. */
  const BOX_ENDS = -0.11;
  const twoPaints = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();

  function buildRide(kit: Variant, who: RiderId, close: boolean, still: boolean) {
    const name = rideFile(kit);
    const files = assets?.rides.get(name);
    const file = close ? (files?.main ?? files?.far) : (files?.far ?? files?.main);
    if (!file || badRides.has(name)) return null;
    const model = file.clone(true);
    const { rig, missing } = bindTuk(model, PARTS[kit.family]);
    if (!rig) {
      console.error(`[assets] ${name} has no part named ${missing.join(", ")}, using the simple shape instead.`);
      badRides.add(name);
      return null;
    }
    const look = RIDE_LOOK[kit.family];
    const own = (part: "Paint" | "Stripe", make: () => THREE.Material, color = part === "Paint" ? kit.paint : kit.accent) => {
      const key = `${part}/${color}`;
      let material = ridePaints.get(key);
      if (!material) {
        material = make();
        ridePaints.set(key, material);
        disposables.push(material);
      }
      return material;
    };
    if (kit.id !== "car-taxi" && kit.id !== STORY_CAR) model.getObjectByName("Taxi_Sign")?.removeFromParent();
    if (!kit.spoiler) model.getObjectByName("Spoiler")?.removeFromParent();
    const boxes: Array<(box: number | undefined) => void> = [];
    model.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const skin = node.material as THREE.MeshStandardMaterial;
      node.receiveShadow = true;
      node.castShadow = !/Glass|Lamp|Amber|Plate|Bead/.test(skin.name);
      if (skin.name === "Paint") {
        const painted = (color: number) => own("Paint", () => new THREE.MeshPhysicalMaterial({ name: "Paint", color, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }), color);
        const whole = node.geometry;
        const paintBox = (box: number | undefined) => {
          if (box === undefined) {
            node.geometry = whole;
            node.material = painted(kit.paint);
            return;
          }
          let shape = twoPaints.get(whole);
          if (!shape) {
            shape = splitAtZ(whole, BOX_ENDS);
            twoPaints.set(whole, shape);
            disposables.push(shape);
          }
          node.geometry = shape;
          node.userData.keepGeometry = true;
          node.material = [painted(box), painted(kit.paint)];
        };
        paintBox(kit.box);
        if (kit.family === "moto") boxes.push(paintBox);
      } else if (skin.name === "Stripe") {
        node.material = own("Stripe", () => {
          const stripe = skin.clone();
          stripe.color.setHex(kit.accent);
          return stripe;
        });
      } else if (skin.name === "Lamp_Rear") node.material = close ? tailMat : rearGlowMat;
      else if (skin.name === "Lamp_Front") node.material = lampMat;
    });
    if (kit.family === "moto" && close) {
      const trim = trikeTrim(mat, trikeWords(kit.box ?? kit.paint), lampMat);
      rig.body.add(trim.body);
      model.getObjectByName("Fork_Front")?.add(trim.fork);
      for (const wheel of rig.wheels) wheel.add(trim.tread.clone());
    }
    const root = new THREE.Group();
    if (boxes.length) root.userData.paintBox = (box: number | undefined) => boxes.forEach((paint) => paint(box));
    const visual = new THREE.Group();
    root.add(visual);
    const turn = new THREE.Group();
    turn.scale.set(look.fit * (1 + (kit.sx - 1) * 0.3), look.fit * (1 + (kit.sy - 1) * 0.2), look.fit * (1 + (kit.sz - 1) * 0.3));
    if (rig.facesPlusZ) turn.rotation.y = Math.PI;
    turn.add(model);
    visual.add(turn);
    const wheels: Wheel[] = rig.wheels.map((pivot) => ({ pivot, radius: rig.wheelRadius * look.fit, roll: rig.facesPlusZ ? 1 : -1 }));
    // The simple figure stays as the driver's handle, and is shown only when the people files are missing.
    const person = makeRider(who);
    const chosen = driverNow();
    const kind: PersonKind = close ? chosen.person : who === "girl" ? "woman1" : "driver";
    const people = assets?.people.get(kind);
    const shirtColor = close ? chosen.shirt : kit.accent;
    const frozen = still || (!close && quality === "low");
    if (people && !frozen) {
      const { actor, shirt } = newPerson(people);
      shirt?.color.setHex(shirtColor);
      if (close && !inTale() && rankNow().level > 1) wrapScarf(actor.mesh, rankNow().rank.color);
      actor.play(actor.has(look.pose) ? look.pose : "sit", 0);
      actor.update(0);
      rig.driverSeat.add(actor.mesh);
      person.live = actor;
      person.pose = look.pose;
      person.root.visible = false;
    } else {
      const doll = people ? statue(kind, look.pose, shirtColor) : null;
      if (doll) {
        rig.driverSeat.add(doll);
        person.root.visible = false;
      } else {
        const seat = new THREE.Vector3();
        visual.updateMatrixWorld(true);
        visual.worldToLocal(rig.driverSeat.getWorldPosition(seat));
        const high = kit.family === "bicycle" ? 0.62 : kit.family === "scooter" || kit.family === "moto" ? 0.55 : 0.2;
        person.root.position.set(seat.x, seat.y + high, seat.z + (kit.family === "tuktuk" ? 0.17 : 0));
        person.root.scale.setScalar(0.7);
        person.baseY = person.root.position.y;
        poseRider(person, kit.family);
        visual.add(person.root);
      }
    }
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 18), contactMat);
    blob.rotation.x = -Math.PI / 2;
    blob.scale.set(look.blob[0], look.blob[1], 1);
    blob.position.y = 0.075;
    root.add(blob);
    root.userData.rig = rig;
    if (kit.family === "tuktuk") root.userData.fit = look.fit;
    root.userData.crank = model.getObjectByName("Crank");
    const front = rig.facesPlusZ ? 1 : -1;
    const leaves = ["Door_1", "Door_2"].map((part) => model.getObjectByName(part));
    if (leaves[0] && leaves[1]) root.userData.doors = leaves.map((leaf, i) => ({ leaf, shut: leaf!.position.z, way: i ? -front : front, x: -front }));
    return { root, visual, wheels, rider: person };
  }

  function buildVehicle(kind: VehicleId, who: RiderId, kit: Variant, close = false, still = false) {
    if (kit.id === MICRO_KIT) return buildMicro(kit, who);
    const real = buildRide(kit, who, close, still);
    if (real) return real;
    if (kind === "bus") return buildBus(kit, who);
    if (kind === "moto") return buildTrike(kit, who);
    const root = new THREE.Group();
    const visual = new THREE.Group();
    root.add(visual);
    visual.scale.set(kit.sx, kit.sy, kit.sz);
    const wheels: Wheel[] = [];
    const person = makeRider(who);
    const kitPaint = kit.paint;
    const kitAccent = kit.accent;
    const kitTrim = kit.trim;

    if (kind === "tuktuk") {
      const body = kitPaint;
      const trim = kitTrim;
      const roofC = kitAccent;
      const skirt = solidBox(1.28, 0.28, 1.85, trim, 0.48, 0.08);
      skirt.position.set(0, 0.5, 0.02);
      const nose = solidBox(1.08, 0.38, 0.72, body, 0.42, 0.12);
      nose.position.set(0, 0.74, -0.72);
      const noseCap = solidBox(0.72, 0.22, 0.28, body, 0.42, 0.12);
      noseCap.position.set(0, 0.58, -1.08);
      const fender = solidBox(0.42, 0.08, 0.62, body, 0.45, 0.1);
      fender.position.set(0, 0.58, -1.18);
      const cabin = solidBox(1.22, 0.16, 1.35, body, 0.45, 0.1);
      cabin.position.set(0, 0.78, 0.18);
      const sideR = solidBox(0.07, 0.92, 1.2, body, 0.45, 0.1);
      sideR.position.set(0.6, 1.28, 0.12);
      const sideL = solidBox(0.07, 0.92, 0.62, body, 0.45, 0.1);
      sideL.position.set(-0.6, 1.28, 0.38);
      const pillar = solidBox(0.07, 0.7, 0.07, 0x2a2d33, 0.4, 0.35);
      pillar.position.set(-0.5, 1.25, -0.28);
      const roof = solidBox(1.34, 0.07, 1.48, roofC, 0.5, 0.08);
      roof.position.set(0, 1.78, 0.12);
      const header = solidBox(1.22, 0.16, 0.1, trim, 0.45, 0.1);
      header.position.set(0, 1.62, 0.82);
      const bench = solidBox(1.02, 0.12, 0.46, trim, 0.72);
      bench.position.set(0, 0.96, 0.38);
      const benchBack = solidBox(1.02, 0.42, 0.08, trim, 0.72);
      benchBack.position.set(0, 1.18, 0.58);
      const driverSeat = solidBox(0.42, 0.1, 0.4, 0x1a1a1a, 0.7);
      driverSeat.position.set(0, 0.9, -0.08);
      const driverBack = solidBox(0.4, 0.46, 0.07, 0x1a1a1a, 0.7);
      driverBack.position.set(0, 1.12, 0.1);
      const step = solidBox(0.34, 0.06, 0.42, body, 0.5, 0.1);
      step.position.set(-0.72, 0.42, -0.05);
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xb7e4f5,
        roughness: 0.04,
        metalness: 0.72,
        transparent: true,
        opacity: 0.46,
        envMapIntensity: 1.45,
      });
      disposables.push(glassMat);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), glassMat);
      glass.position.set(0, 1.32, -0.55);
      glass.rotation.x = 0.42;
      const wiper = solidBox(0.46, 0.02, 0.03, 0x111111, 0.4, 0.3);
      wiper.position.set(0.12, 1.18, -0.62);
      wiper.rotation.z = 0.4;
      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xfff6d8,
        roughness: 0.25,
        metalness: 0.1,
        emissive: new THREE.Color(0xffe7a8),
        emissiveIntensity: 0.8,
      });
      disposables.push(lampMat);
      const lampL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), lampMat);
      lampL.position.set(-0.32, 0.7, -1.08);
      const lampR = lampL.clone();
      lampR.position.x = 0.32;
      const tailMat = new THREE.MeshStandardMaterial({
        color: 0xc42828,
        roughness: 0.35,
        emissive: new THREE.Color(0x8a1212),
        emissiveIntensity: 0.4,
      });
      disposables.push(tailMat);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.05), tailMat);
      tail.position.set(-0.42, 0.72, 0.96);
      const tail2 = tail.clone();
      tail2.position.x = 0.42;
      const mirror = solidBox(0.16, 0.08, 0.06, 0x222222, 0.3, 0.5);
      mirror.position.set(0.72, 1.35, -0.35);
      const rack = [
        solidBox(1.05, 0.035, 0.04, 0x2b2b2b, 0.4, 0.55),
        solidBox(1.05, 0.035, 0.04, 0x2b2b2b, 0.4, 0.55),
        solidBox(0.04, 0.035, 1.15, 0x2b2b2b, 0.4, 0.55),
        solidBox(0.04, 0.035, 1.15, 0x2b2b2b, 0.4, 0.55),
      ];
      rack[0]!.position.set(0, 1.9, 0.35);
      rack[1]!.position.set(0, 1.9, -0.15);
      rack[2]!.position.set(-0.42, 1.9, 0.1);
      rack[3]!.position.set(0.42, 1.9, 0.1);
      const plate = sticker(0.36, 0.2, (g) => {
        g.fillStyle = "#141414";
        g.fillRect(40, 150, 432, 210);
        g.strokeStyle = "#f2c14e";
        g.lineWidth = 14;
        g.strokeRect(48, 158, 416, 194);
        g.fillStyle = "#f7f1e6";
        g.font = "700 92px sans-serif";
        g.textAlign = "center";
        g.fillText("EGY", 256, 230);
        g.font = "700 78px sans-serif";
        g.fillText(kit.name.slice(0, 4), 256, 320);
      });
      plate.position.set(0, 0.62, -1.2);
      plate.rotation.y = Math.PI;
      const wings = sticker(0.7, 0.28, (g) => {
        g.fillStyle = "#1d4e89";
        g.beginPath();
        g.moveTo(250, 360);
        g.quadraticCurveTo(80, 220, 16, 80);
        g.quadraticCurveTo(150, 180, 250, 250);
        g.fill();
        g.beginPath();
        g.moveTo(262, 360);
        g.quadraticCurveTo(432, 220, 496, 80);
        g.quadraticCurveTo(362, 180, 262, 250);
        g.fill();
        g.fillStyle = "#e6b15a";
        g.beginPath();
        g.arc(256, 300, 58, 0, Math.PI * 2);
        g.fill();
      });
      wings.position.set(0, 0.9, -1.09);
      wings.rotation.y = Math.PI;
      const pharaoh = sticker(0.46, 0.62, (g) => {
        g.fillStyle = "#1d4e89";
        g.beginPath();
        g.moveTo(256, 36);
        g.lineTo(430, 210);
        g.lineTo(390, 470);
        g.lineTo(122, 470);
        g.lineTo(82, 210);
        g.closePath();
        g.fill();
        g.fillStyle = "#f2c14e";
        for (let i = 0; i < 5; i++) g.fillRect(148 + i * 46, 160, 16, 300);
        g.fillStyle = "#e6b15a";
        g.beginPath();
        g.ellipse(256, 290, 78, 96, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#1a120d";
        g.beginPath();
        g.ellipse(224, 278, 16, 9, 0, 0, Math.PI * 2);
        g.ellipse(288, 278, 16, 9, 0, 0, Math.PI * 2);
        g.fill();
      });
      pharaoh.position.set(0.66, 1.28, 0.12);
      pharaoh.rotation.y = Math.PI / 2;
      const badge = sticker(0.78, 0.24, (g) => {
        g.fillStyle = "#163a6b";
        g.fillRect(16, 150, 480, 200);
        g.fillStyle = "#f2c14e";
        g.font = "800 104px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("TUK-TUK", 256, 255);
      });
      badge.position.set(0, 1.66, 0.9);
      const badgeFront = badge.clone();
      badgeFront.position.set(0, 1.95, -0.62);
      badgeFront.rotation.y = Math.PI;
      person.root.position.set(0, 0.74, -0.12);
      person.baseY = 0.74;
      poseRider(person, "tuktuk");
      visual.add(
        skirt, nose, noseCap, fender, cabin, sideR, sideL, pillar, roof, header,
        bench, benchBack, driverSeat, driverBack, step, glass, wiper, lampL, lampR,
        tail, tail2, mirror, ...rack, plate, wings, pharaoh, badge, badgeFront, person.root,
      );
      wheelAt(visual, wheels, 0, 0.36, -1.16, 0.36, 0.18, 0x222222);
      wheelAt(visual, wheels, -0.64, 0.36, 0.78, 0.36, 0.18, 0x333333);
      wheelAt(visual, wheels, 0.64, 0.36, 0.78, 0.36, 0.18, 0x333333);
    } else if (kind === "bicycle") {
      const red = kitPaint;
      const blue = kitAccent;
      const gold = kitTrim;
      const rear = new THREE.Vector3(0, 0.42, 0.74);
      const front = new THREE.Vector3(0, 0.42, -0.78);
      const bb = new THREE.Vector3(0, 0.42, 0.02);
      const seatP = new THREE.Vector3(0, 1.02, 0.28);
      const head = new THREE.Vector3(0, 0.96, -0.52);
      visual.add(
        tube(rear, bb, 0.03, blue),
        tube(bb, head, 0.034, red),
        tube(seatP, head, 0.032, red),
        tube(rear, seatP, 0.026, red),
        tube(head, front, 0.03, blue),
        tube(new THREE.Vector3(0, 0.62, -0.62), front, 0.028, gold),
        tube(new THREE.Vector3(0, 0.42, 0.28), rear, 0.024, gold),
      );
      const seat = solidBox(0.16, 0.05, 0.28, 0x161616, 0.55);
      seat.position.set(0, 1.08, 0.3);
      const post = solidBox(0.04, 0.22, 0.04, 0x222222, 0.35, 0.4);
      post.position.set(0, 0.96, 0.26);
      const stem = solidBox(0.04, 0.16, 0.04, 0x222222, 0.3, 0.45);
      stem.position.set(0, 1.08, -0.52);
      const bar = solidBox(0.46, 0.035, 0.045, gold, 0.4, 0.2);
      bar.position.set(0, 1.16, -0.56);
      const dropL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 12, Math.PI), mat(gold, 0.4, 0.15));
      dropL.rotation.y = Math.PI / 2;
      dropL.position.set(-0.2, 1.05, -0.56);
      const dropR = dropL.clone();
      dropR.position.x = 0.2;
      const crank = new THREE.Group();
      crank.position.set(0.09, 0.42, 0.02);
      const arm = solidBox(0.03, 0.32, 0.04, 0x222222, 0.35, 0.5);
      const pedal = solidBox(0.1, 0.03, 0.05, 0x111111, 0.5, 0.2);
      pedal.position.y = -0.16;
      crank.add(arm, pedal);
      visual.add(crank);
      wheels.push({ pivot: crank, radius: 0.1 });
      const chain = tube(new THREE.Vector3(0.08, 0.42, 0.02), new THREE.Vector3(0.08, 0.42, 0.62), 0.012, 0x222222);
      person.root.position.set(0, 0.86, 0.12);
      person.baseY = 0.86;
      poseRider(person, "bicycle");
      visual.add(seat, post, stem, bar, dropL, dropR, chain, person.root);
      wheelAt(visual, wheels, 0, 0.42, -0.78, 0.42, 0.07, 0x2a2d33, 0xd7b07a, 8);
      wheelAt(visual, wheels, 0, 0.42, 0.74, 0.42, 0.07, 0x2a2d33, 0xd7b07a, 8);
    } else if (kind === "scooter") {
      const shell = kitPaint;
      const pink = kitAccent;
      const deck = solidBox(0.38, 0.07, 0.85, 0x1c1e22, 0.55, 0.15);
      deck.position.set(0, 0.46, 0.02);
      const fairing = solidBox(0.46, 0.62, 0.42, shell, 0.32, 0.18);
      fairing.position.set(0, 0.86, -0.62);
      const nose = solidBox(0.34, 0.28, 0.22, shell, 0.32, 0.18);
      nose.position.set(0, 0.72, -0.86);
      const stripe = solidBox(0.5, 0.08, 0.36, pink, 0.4, 0.12);
      stripe.position.set(0, 0.78, -0.64);
      const belly = solidBox(0.42, 0.22, 0.7, pink, 0.4, 0.12);
      belly.position.set(0, 0.58, 0.05);
      const side = solidBox(0.5, 0.28, 0.85, shell, 0.35, 0.16);
      side.position.set(0, 0.74, 0.12);
      const seat = solidBox(0.32, 0.12, 0.62, 0x1a1a1a, 0.7);
      seat.position.set(0, 0.96, 0.18);
      const hump = solidBox(0.28, 0.1, 0.28, 0x1a1a1a, 0.7);
      hump.position.set(0, 1.04, 0.38);
      const tail = solidBox(0.28, 0.22, 0.28, pink, 0.4, 0.12);
      tail.position.set(0, 0.78, 0.58);
      const stem = solidBox(0.05, 0.42, 0.05, 0x222222, 0.3, 0.5);
      stem.position.set(0, 1.12, -0.48);
      const bar = solidBox(0.62, 0.04, 0.05, 0x1a1a1a, 0.35, 0.45);
      bar.position.set(0, 1.32, -0.48);
      const mirrorL = solidBox(0.12, 0.06, 0.05, 0x222222, 0.3, 0.55);
      mirrorL.position.set(-0.34, 1.42, -0.42);
      const mirrorR = mirrorL.clone();
      mirrorR.position.x = 0.34;
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x1c242b,
        roughness: 0.04,
        metalness: 0.7,
        transparent: true,
        opacity: 0.5,
        envMapIntensity: 1.4,
      });
      disposables.push(glassMat);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), glassMat);
      screen.position.set(0, 1.22, -0.58);
      screen.rotation.x = 0.35;
      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xd7ecff,
        emissive: new THREE.Color(0x9fd4ff),
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      disposables.push(lampMat);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.04), lampMat);
      lamp.position.set(0, 0.84, -0.98);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 10), mat(0xb7bdc4, 0.3, 0.7));
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(0.28, 0.42, 0.48);
      const mark = sticker(0.28, 0.14, (g) => {
        g.fillStyle = "#" + kitAccent.toString(16).padStart(6, "0");
        g.font = "800 150px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("R3", 256, 270);
      });
      mark.position.set(0.27, 0.78, -0.15);
      mark.rotation.y = Math.PI / 2;
      const fork = tube(new THREE.Vector3(0, 0.7, -0.7), new THREE.Vector3(0, 0.36, -0.9), 0.025, 0xc5c9ce);
      person.root.position.set(0, 0.78, 0.08);
      person.baseY = 0.78;
      poseRider(person, "scooter");
      visual.add(
        deck, fairing, nose, stripe, belly, side, seat, hump, tail, stem, bar,
        mirrorL, mirrorR, screen, lamp, exhaust, mark, fork, person.root,
      );
      wheelAt(visual, wheels, 0, 0.34, -0.9, 0.34, 0.12, pink);
      wheelAt(visual, wheels, 0, 0.32, 0.58, 0.32, 0.16, 0x222222);
    } else if (kind === "car") {
      const paint = kitPaint;
      const accent = kitAccent;
      const shell = solidBox(1.72, 0.38, 3.35, paint, 0.32, 0.28);
      shell.position.set(0, 0.58, 0);
      const skirt = solidBox(1.78, 0.16, 3.45, 0x1a1c20, 0.55, 0.2);
      skirt.position.set(0, 0.36, 0);
      const cabin = solidBox(1.5, 0.42, 1.45, paint, 0.3, 0.25);
      cabin.position.set(0, 0.95, 0.05);
      const roof = solidBox(1.35, 0.08, 1.2, accent, 0.35, 0.2);
      roof.position.set(0, 1.2, 0.02);
      const hood = solidBox(1.5, 0.1, 0.9, paint, 0.28, 0.35);
      hood.position.set(0, 0.84, -1.15);
      const stripe = solidBox(0.16, 0.05, 3.4, accent, 0.4, 0.15);
      stripe.position.set(0, 0.8, 0);
      const spoiler = solidBox(1.4, 0.06, 0.22, accent, 0.35, 0.2);
      spoiler.position.set(0, 1.12, 1.55);
      const legL = solidBox(0.06, 0.16, 0.06, 0x222222, 0.4, 0.4);
      legL.position.set(-0.48, 1.0, 1.55);
      const legR = legL.clone();
      legR.position.x = 0.48;
      spoiler.visible = kit.spoiler;
      legL.visible = kit.spoiler;
      legR.visible = kit.spoiler;
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0xb7e4f5,
        roughness: 0.04,
        metalness: 0.7,
        transparent: true,
        opacity: 0.42,
        envMapIntensity: 1.45,
      });
      disposables.push(glassMat);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.48), glassMat);
      glass.position.set(0, 1.05, -0.72);
      glass.rotation.x = 0.42;
      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xfff6d8,
        emissive: new THREE.Color(0xffe7a8),
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      disposables.push(lampMat);
      const lampL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), lampMat);
      lampL.position.set(-0.55, 0.62, -1.68);
      const lampR = lampL.clone();
      lampR.position.x = 0.55;
      const tailMat = new THREE.MeshStandardMaterial({
        color: 0xc42828,
        emissive: new THREE.Color(0x8a1212),
        emissiveIntensity: 0.55,
        roughness: 0.35,
      });
      disposables.push(tailMat);
      const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.06), tailMat);
      tailL.position.set(-0.55, 0.7, 1.7);
      const tailR = tailL.clone();
      tailR.position.x = 0.55;
      person.root.position.set(0, 0.7, 0.02);
      person.baseY = 0.7;
      poseRider(person, "car");
      visual.add(shell, skirt, cabin, roof, hood, stripe, spoiler, legL, legR, glass, lampL, lampR, tailL, tailR, person.root);
      wheelAt(visual, wheels, -0.78, 0.34, -1.15, 0.34, 0.22, 0x222222);
      wheelAt(visual, wheels, 0.78, 0.34, -1.15, 0.34, 0.22, 0x222222);
      wheelAt(visual, wheels, -0.78, 0.34, 1.18, 0.34, 0.24, 0x222222);
      wheelAt(visual, wheels, 0.78, 0.34, 1.18, 0.34, 0.24, 0x222222);
    }

    shinePaint(visual, [kitPaint, kitAccent]);
    const rearZ = kind === "car" ? 1.72 : kind === "tuktuk" ? 0.98 : kind === "bicycle" ? 0.78 : 0.7;
    const rearY = kind === "car" ? 0.78 : kind === "bicycle" ? 0.62 : 0.72;
    const rearW = kind === "car" ? 1.15 : kind === "tuktuk" ? 0.9 : kind === "bicycle" ? 0.12 : 0.42;
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(rearW, 0.07, 0.045), rearGlowMat);
    rearBar.position.set(0, rearY, rearZ);
    visual.add(rearBar);
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(kind === "car" ? 1.45 : kind === "tuktuk" ? 1.05 : 0.72, 18),
      contactMat,
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.075;
    root.add(blob);

    return { root, visual, wheels, rider: person };
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe08958);
  const haze = new THREE.FogExp2(0xc5dff0, 0.0098);
  scene.fog = haze;

  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 240);
  camera.position.set(0, 4.2, 16);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === "high" });
  renderer.setPixelRatio(drawRatio());
  renderer.setSize(host.clientWidth || 1, host.clientHeight || 1, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const hemi = new THREE.HemisphereLight(0xffd7b8, 0x3e5568, 0.68);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc27a, 2.35);
  sun.position.set(-14, 16, 10);
  sun.castShadow = quality !== "low";
  sun.shadow.mapSize.setScalar(quality === "high" ? 2048 : 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 70;
  sun.shadow.camera.left = -25;
  sun.shadow.camera.right = 25;
  sun.shadow.camera.top = 25;
  sun.shadow.camera.bottom = -25;
  sun.shadow.bias = -0.00035;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0x8fb4d8, 0.4);
  fill.position.set(16, 9, -12);
  scene.add(fill);

  const contactSpot = softSpot(0.45);
  const contactMat = new THREE.MeshBasicMaterial({
    color: 0x0a0c0f,
    transparent: true,
    opacity: 0.9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    // Dark under the middle and gone at the edge, so the wheels sit on the road.
    alphaMap: contactSpot,
    depthWrite: false,
  });
  const rearGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff2a2a,
    emissive: new THREE.Color(0xff1c1c),
    emissiveIntensity: 1.7,
    roughness: 0.28,
  });
  // The player's own lamps get brighter under braking, so they need their own material.
  const tailMat = rearGlowMat.clone();
  tailMat.color.setHex(0xb01010);
  tailMat.emissive.setHex(0xff1408);
  if (contactSpot) disposables.push(contactSpot);
  disposables.push(contactMat, rearGlowMat, tailMat);

  /** Two red lamps on the back of a tuk-tuk. */
  function addTailLights(root: THREE.Object3D, material: THREE.Material) {
    // Measure solid parts only: the flat shadow under the vehicle is wider than its body.
    const size = new THREE.Box3();
    root.updateWorldMatrix(true, true);
    root.traverse((node) => {
      if (node instanceof THREE.Mesh && node.castShadow) size.expandByObject(node);
    });
    const lamps = new THREE.Group();
    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.05), material);
      const own = root.userData.tail as readonly [number, number, number] | undefined;
      if (own) lamp.position.set(side * own[0], own[1], own[2]);
      else lamp.position.set(side * (size.max.x - size.min.x) * 0.36, size.min.y + (size.max.y - size.min.y) * 0.36, size.max.z - 0.01);
      lamps.add(lamp);
    }
    mergeStatic(lamps);
    return lamps;
  }


  function makeEnv(stops: string[], ground: number, skyColor: number, sunColor: number) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const board = document.createElement("canvas");
    board.width = 16;
    board.height = 256;
    const ctx = board.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      stops.forEach((stop, index) => grad.addColorStop(index / Math.max(1, stops.length - 1), stop));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 256);
    }
    const tex = new THREE.CanvasTexture(board);
    tex.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
    const deck = new THREE.Mesh(new THREE.CircleGeometry(30, 24), new THREE.MeshBasicMaterial({ color: ground }));
    deck.rotation.x = -Math.PI / 2;
    envScene.add(dome, deck);
    envScene.add(new THREE.AmbientLight(skyColor, 0.7));
    const key = new THREE.DirectionalLight(sunColor, 2.2);
    key.position.set(-6, 8, 4);
    envScene.add(key);
    const envMap = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
    dome.geometry.dispose();
    (dome.material as THREE.Material).dispose();
    deck.geometry.dispose();
    (deck.material as THREE.Material).dispose();
    tex.dispose();
    return envMap;
  }
  const makeEnvs = () => ({
    day: makeEnv(["#7ec8ef", "#d7eeff", "#f7fbff", "#b7c9a4"], 0x9aaf98, 0xd6ecff, 0xfff4dd),
    sunset: makeEnv(["#6eafd4", "#f2b48a", "#e07a3a", "#5c4034"], 0x2c3138, 0xffd8c0, 0xffc08a),
    night: makeEnv(["#05070e", "#15203a", "#24345c", "#070b14"], 0x0c1018, 0x24345c, 0xb7c6e4),
  });
  const envMaps = makeEnvs();
  let envSky: THREE.Texture | null = null;
  /** The light of the real street in every shiny thing. */
  function useSky(sky: THREE.Texture) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const reflections = pmrem.fromEquirectangular(sky).texture;
    pmrem.dispose();
    sky.dispose();
    envSky = sky;
    const old = envMaps.day;
    envMaps.day = reflections;
    disposables.push(reflections);
    if (scene.environment === old) scene.environment = reflections;
  }
  scene.environment = envMaps.day;
  scene.environmentIntensity = 1.05;
  disposables.push(envMaps.day, envMaps.sunset, envMaps.night);

  function makeAsphaltMap(fresh = false) {
    const size = quality === "low" ? 512 : 1024;
    const board = document.createElement("canvas");
    board.width = size;
    board.height = size;
    const ctx = board.getContext("2d");
    if (!ctx) return null;
    const rnd = mulberry32(7);
    const px = size / 1024;
    ctx.fillStyle = "#5b5c5e";
    ctx.fillRect(0, 0, size, size);
    // Worn wheel tracks and dusty edges run along the road.
    const wear = ctx.createLinearGradient(0, 0, size, 0);
    wear.addColorStop(0, "rgba(196,168,120,0.5)");
    wear.addColorStop(0.07, "rgba(150,132,104,0.12)");
    wear.addColorStop(0.24, "rgba(34,35,38,0.26)");
    wear.addColorStop(0.36, "rgba(110,110,112,0.08)");
    wear.addColorStop(0.5, "rgba(120,120,122,0.1)");
    wear.addColorStop(0.64, "rgba(110,110,112,0.08)");
    wear.addColorStop(0.76, "rgba(34,35,38,0.26)");
    wear.addColorStop(0.93, "rgba(150,132,104,0.12)");
    wear.addColorStop(1, "rgba(196,168,120,0.5)");
    ctx.fillStyle = wear;
    ctx.fillRect(0, 0, size, size);
    // Repair patches.
    for (let i = 0; i < (fresh ? 0 : 6); i++) {
      const w = (90 + rnd() * 150) * px;
      const h = (70 + rnd() * 170) * px;
      const x = rnd() * (size - w);
      const y = rnd() * (size - h);
      ctx.fillStyle = i % 2 ? "rgba(48,49,52,0.55)" : "rgba(122,121,118,0.32)";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(28,28,30,0.5)";
      ctx.lineWidth = 3 * px;
      ctx.strokeRect(x, y, w, h);
    }
    // Gravel grain.
    const grains = quality === "low" ? 9000 : 26000;
    for (let i = 0; i < grains; i++) {
      const shade = rnd() < 0.55 ? 40 + rnd() * 40 : 120 + rnd() * 60;
      ctx.fillStyle = `rgba(${shade},${shade},${shade - 2},${0.18 + rnd() * 0.3})`;
      const dot = (1 + rnd() * 2.2) * px;
      ctx.fillRect(rnd() * size, rnd() * size, dot, dot);
    }
    // Cracks.
    ctx.strokeStyle = "rgba(24,24,26,0.72)";
    for (let i = 0; i < (fresh ? 1 : 9); i++) {
      let x = rnd() * size;
      let y = rnd() * size;
      let turn = rnd() * Math.PI * 2;
      ctx.lineWidth = (1.4 + rnd() * 2) * px;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 12; k++) {
        turn += (rnd() - 0.5) * 1.3;
        x += Math.cos(turn) * 26 * px;
        y += Math.sin(turn) * 26 * px;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Oil stains.
    for (let i = 0; i < (fresh ? 1 : 5); i++) {
      const x = (0.2 + rnd() * 0.6) * size;
      const y = (0.1 + rnd() * 0.8) * size;
      const radius = (18 + rnd() * 34) * px;
      const oil = ctx.createRadialGradient(x, y, 0, x, y, radius);
      oil.addColorStop(0, "rgba(22,22,24,0.5)");
      oil.addColorStop(1, "rgba(22,22,24,0)");
      ctx.fillStyle = oil;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    const tex = new THREE.CanvasTexture(board);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    disposables.push(tex);
    return tex;
  }
  const asphaltMap = makeAsphaltMap();
  let freshMap: ReturnType<typeof makeAsphaltMap> = null;
  let dirtMap: THREE.Texture | null = null;
  /** Packed earth: two smooth wheel tracks, a rough middle, small stones and dried puddles. */
  function makeDirtMap() {
    const board = document.createElement("canvas");
    board.width = board.height = 512;
    const ctx = board.getContext("2d");
    if (!ctx) return null;
    const rnd = mulberry32(21);
    ctx.fillStyle = "#b08a5c";
    ctx.fillRect(0, 0, 512, 512);
    const wear = ctx.createLinearGradient(0, 0, 512, 0);
    for (const [at, ink] of [[0, "rgba(70,48,28,0.55)"], [0.2, "rgba(120,88,54,0.1)"], [0.33, "rgba(214,182,132,0.55)"], [0.43, "rgba(110,80,48,0.2)"], [0.57, "rgba(110,80,48,0.2)"], [0.67, "rgba(214,182,132,0.55)"], [0.82, "rgba(120,88,54,0.12)"], [1, "rgba(104,104,54,0.4)"]] as const) wear.addColorStop(at, ink);
    ctx.fillStyle = wear;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 3 ? "rgba(84,60,36,0.22)" : "rgba(226,198,150,0.2)";
      ctx.beginPath();
      ctx.ellipse(rnd() * 512, 60 + rnd() * 392, 18 + rnd() * 34, 24 + rnd() * 36, rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 11000; i++) {
      const shade = rnd();
      ctx.fillStyle = shade < 0.5 ? `rgba(78,54,32,${0.15 + rnd() * 0.3})` : `rgba(222,194,150,${0.12 + rnd() * 0.3})`;
      const dot = 1 + rnd() * (i % 40 ? 1.6 : 5);
      ctx.fillRect(rnd() * 512, rnd() * 512, dot, dot);
    }
    const map = new THREE.CanvasTexture(board);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    disposables.push(map);
    return map;
  }
  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltMap ?? undefined,
    color: 0xa8a8aa,
    roughness: 0.96,
    metalness: 0,
    envMapIntensity: 0.35,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0xe6d8c6,
    roughness: 0.94,
    metalness: 0,
  });
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xc6a36a,
    roughness: 1,
    metalness: 0,
  });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c4, roughness: 0.9, metalness: 0, envMapIntensity: 0.4 });
  disposables.push(roadMat, sidewalkMat, groundMat, lineMat);

  let skyCtx: CanvasRenderingContext2D | null = null;
  const skyBoard = document.createElement("canvas");
  skyBoard.width = 8;
  skyBoard.height = 256;
  const skyCtxLocal = skyBoard.getContext("2d");
  skyCtx = skyCtxLocal;
  if (skyCtxLocal) {
    const skyGrad = skyCtxLocal.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, "#8ec4e6");
    skyGrad.addColorStop(0.42, "#f2b48a");
    skyGrad.addColorStop(0.7, "#e07a45");
    skyGrad.addColorStop(1, "#c45b32");
    skyCtxLocal.fillStyle = skyGrad;
    skyCtxLocal.fillRect(0, 0, 8, 256);
  }
  const skyMap = new THREE.CanvasTexture(skyBoard);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  disposables.push(skyMap);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(210, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyMap, side: THREE.BackSide, depthWrite: false, fog: false }),
  );
  sky.renderOrder = -2;
  scene.add(sky);
  const stars = makeStars();
  stars.renderOrder = -1;
  scene.add(stars);
  disposables.push(stars.geometry, stars.material as THREE.Material);

  const city = new THREE.Group();
  scene.add(city);
  let persons: Person[] = [];
  let bodies: THREE.InstancedMesh;
  let heads: THREE.InstancedMesh;
  let armsL: THREE.InstancedMesh;
  let armsR: THREE.InstancedMesh;
  let pants: THREE.InstancedMesh;
  let hair: THREE.InstancedMesh;

  let windowGlow: THREE.MeshStandardMaterial | null = null;
  let curtainGlow: THREE.MeshStandardMaterial | null = null;
  let lampGlow: THREE.MeshStandardMaterial | null = null;
  let streetLights: THREE.PointLight[] = [];

  const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
  /** The horizon sits at the middle of the dome. Below it the sky turns into the haze color. */
  function paintSky(now: Sky) {
    if (!skyCtx) return;
    const grad = skyCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, hex(now.top));
    grad.addColorStop(0.36, hex(now.mid));
    grad.addColorStop(0.475, hex(now.horizon));
    grad.addColorStop(0.53, hex(now.fog));
    grad.addColorStop(1, hex(now.fog));
    skyCtx.fillStyle = grad;
    skyCtx.fillRect(0, 0, 8, 256);
    skyMap.needsUpdate = true;
  }

  const poolMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    color: 0xffc56a,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  disposables.push(poolMat);

  const shopGlass = new THREE.MeshStandardMaterial({ color: 0x9fd4e8, roughness: 0.15, metalness: 0.35, emissive: new THREE.Color(0xffd99a), emissiveIntensity: 0 });
  const canopyGlow = new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.4, emissive: new THREE.Color(0xffc040), emissiveIntensity: 0 });
  disposables.push(shopGlass, canopyGlow);
  const cartBulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: new THREE.Color(0xffaa33), emissiveIntensity: 0, roughness: 0.4 });
  disposables.push(cartBulbMat);
  /** Two lamps are moved to the closest food carts, so the light count never changes. */
  const cartLights = [0, 1].map(() => {
    const light = new THREE.PointLight(0xffaa33, 0, 8.5, 1.8);
    scene.add(light);
    return light;
  });
  const glowBoard = document.createElement("canvas");
  glowBoard.width = 64;
  glowBoard.height = 64;
  const glowPen = glowBoard.getContext("2d");
  if (glowPen) {
    const fade = glowPen.createRadialGradient(32, 32, 4, 32, 32, 32);
    fade.addColorStop(0, "#ffffff");
    fade.addColorStop(0.55, "#8a8a8a");
    fade.addColorStop(1, "#000000");
    glowPen.fillStyle = fade;
    glowPen.fillRect(0, 0, 64, 64);
  }
  const glowMap = new THREE.CanvasTexture(glowBoard);
  disposables.push(glowMap);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x35d6ff, map: glowMap, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
  disposables.push(glowMat);
  const headlight = new THREE.SpotLight(0xffe9c0, 0, 34, 0.46, 0.55, 0.9);
  const headlight2 = headlight.clone();
  scene.add(headlight, headlight.target, headlight2, headlight2.target);
  const lampSpot = new THREE.Vector3();

  const flatSky = new THREE.Color();
  scene.background = flatSky;
  const sunFrom = new THREE.Vector3(-0.6, 0.7, 0.4);
  let night = 0;

  const airTint = new THREE.Color();
  const airMix = new THREE.Color();
  const weather = createWeather(scene);
  disposables.push(weather);

  /** Wet asphalt is dark and shines. Dry asphalt is what the street was painted with. */
  let dryRoad = 0xffffff;
  function soakRoad() {
    const air = WEATHERS[weatherId];
    roadMat.color.setHex(dryRoad).multiplyScalar(air.roadShade);
    roadMat.roughness = air.roadRoughness;
    roadMat.envMapIntensity = weatherId === "rainy" ? 1.5 : 1;
  }

  /** Everything that depends on the clock is set here and nowhere else. */
  function applyAtmosphere() {
    const now = skyAt(timeOfDay === "cycle" ? hour : FIXED_HOUR[timeOfDay]);
    // Under the vault it is always evening, whatever the sky does outside.
    night = Math.max(now.night, gloom * 0.8);
    const air = WEATHERS[weatherId];
    if (air.fogTint !== null) {
      // Clouds and dust are as dark as the hour is.
      airTint.setHex(air.fogTint).multiplyScalar(1 - night * 0.88);
      const veil = (hex: number, share: number) => airMix.setHex(hex).lerp(airTint, share).getHex();
      now.top = veil(now.top, air.tint * 0.85);
      now.mid = veil(now.mid, air.tint);
      now.horizon = veil(now.horizon, air.tint);
      now.fog = veil(now.fog, air.tint);
    }
    const clock = timeOfDay === "cycle" ? hour : FIXED_HOUR[timeOfDay];
    const mist = phase === "race" || phase === "paused" ? mistAt(clock, trackId) : 0;
    const xenon = playMode === "taxi" && workshop.parts.lights > 0;
    if (mist > 0) {
      airTint.setHex(0xdfe3e4).multiplyScalar(1 - night * 0.8);
      const pale = (hex: number, share: number) => airMix.setHex(hex).lerp(airTint, share * mist).getHex();
      now.top = pale(now.top, 0.6);
      now.mid = pale(now.mid, 0.85);
      now.horizon = pale(now.horizon, 0.95);
      now.fog = pale(now.fog, 0.95);
      now.light.power *= 1 - mist * 0.4;
      now.fogDensity *= mistDensity(mist, xenon);
    }
    if (trackId === "ezba") {
      // Warm damp air lies over the canal, and on a weak phone it also hides what is not drawn.
      airTint.setHex(0xf0dcb4).multiplyScalar(1 - night * 0.86);
      now.fog = airMix.setHex(now.fog).lerp(airTint, 0.55).getHex();
      now.horizon = airMix.setHex(now.horizon).lerp(airTint, 0.5).getHex();
      now.fogDensity *= quality === "low" ? 1.7 : 1.2;
    }
    now.fogDensity *= air.fogScale;
    now.light.power *= air.sun;
    paintSky(now);
    if (scene.environment !== envMaps[now.envName]) scene.environment = envMaps[now.envName];
    scene.environmentIntensity = now.env;
    flatSky.setHex(now.fog);
    haze.color.setHex(now.fog).lerp(airTint.setHex(0x2a2018), gloom * 0.92);
    haze.density = now.fogDensity + gloom * 0.0035;
    hemi.color.setHex(now.hemiSky);
    hemi.groundColor.setHex(now.hemiGround);
    hemi.intensity = now.hemi;
    if (gloom > 0) {
      hemi.color.lerp(airTint.setHex(0xffd8a0), gloom);
      hemi.groundColor.lerp(airTint.setHex(0x5a4630), gloom);
      hemi.intensity = THREE.MathUtils.lerp(now.hemi, 1.15, gloom);
      scene.environmentIntensity = now.env * (1 - gloom * 0.85);
    }
    sun.color.setHex(now.light.moon ? 0xd5def2 : now.sun);
    sun.intensity = now.light.power * (1 - gloom);
    sunFrom.set(now.light.x, now.light.y, now.light.z);
    fill.color.setHex(now.fill);
    fill.intensity = now.fillPower * (1 - gloom * 0.8);
    renderer.toneMappingExposure = now.exposure;
    if (lampGlow) lampGlow.emissiveIntensity = 0.05 + night * 4.15;
    if (windowGlow) windowGlow.emissiveIntensity = 0.08 + night * 1.62;
    if (curtainGlow) curtainGlow.emissiveIntensity = night * 1.5;
    cartBulbMat.emissiveIntensity = night * 5;
    shopGlass.emissiveIntensity = night * 1.1;
    canopyGlow.emissiveIntensity = night * 1.3;
    poolMat.opacity = night * 0.55;
    ramadanGlow?.(night);
    airport?.night(night);
    (stars.material as THREE.PointsMaterial).opacity = Math.max(0, (night - 0.4) * 1.6);
    stars.visible = now.night > 0.42 && WEATHERS[weatherId].tint < 0.5;
    for (const light of streetLights) light.intensity = night * 8;
    // The button keeps the lamps on by day too, which helps in dust and rain.
    const beam = Math.max(night, dash.lights ? 0.75 : 0, WEATHERS[weatherId].fogScale > 1.5 ? 0.5 : 0, mist * 0.8);
    headlight.intensity = headlight2.intensity = beam * (xenon ? 150 : 76);
    headlight.distance = headlight2.distance = xenon ? 58 : 34;
    lampMat.emissiveIntensity = 0.05 + beam * 4;
    glowMat.opacity = 0.3 + night * 0.65;
  }

  /** How deep under the vault of the tunnel he is, from 0 to 1. */
  let gloom = 0;
  let tunnelShade: ((gloom: number) => void) | null = null;
  function feelVault(s: number | null) {
    const tubes = street?.tubes;
    const next = tubes && s != null ? Math.round(gloomAt(s, tubes, COURSE.length) * 25) / 25 : 0;
    if (next === gloom) return;
    gloom = next;
    weather.cover(gloom > 0.3);
    tunnelShade?.(gloom);
    if (echo) echo.gain.setTargetAtTime(gloom * 0.34, echo.context.currentTime, 0.12);
    applyAtmosphere();
  }

  const lampSpots: Array<{ x: number; z: number }> = [];
  const steam = makeSteam();
  const sparks = makeSparks();
  scene.add(steam.points, sparks.points);
  disposables.push(steam, sparks);
  let skyTick = 0;

  /** Moves the clock, the sun, and the few real lights to where the player is. */
  function updateSky(dt: number, x: number, z: number, yaw: number, running: boolean) {
    if (timeOfDay === "cycle" && running) {
      hour = advanceHour(hour, dt, daySeconds());
      skyTick -= dt;
      if (skyTick <= 0) {
        skyTick = 0.1;
        applyAtmosphere();
      }
    }
    if (street?.tubes || gloom) feelVault(street?.tubes ? nearestCourse(x, z, player?.along).s : null);
    sun.position.set(x + sunFrom.x * 24, sunFrom.y * 24, z + sunFrom.z * 24);
    sun.target.position.set(x, 0, z);
    sun.target.updateMatrixWorld();
    stars.position.copy(camera.position);
    weather.update(dt, camera.position.x, camera.position.z);

    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const lit = player?.root.userData.rig as TukRig | undefined;
    [headlight, headlight2].forEach((light, i) => {
      const out = i ? 0.2 : -0.2;
      if (lit) light.position.copy(lit.lamps[i]!.getWorldPosition(lampSpot));
      else light.position.set(x + fx * 0.9 - fz * out, 1.05, z + fz * 0.9 + fx * out);
      light.target.position.set(x + fx * 11 - fz * out * 5, 0, z + fz * 11 + fx * out * 5);
      light.target.updateMatrixWorld();
    });

    const near = <T extends { x: number; z: number }>(list: T[]) =>
      list
        .map((item) => ({ item, gap: Math.hypot(item.x - x - fx * 6, item.z - z - fz * 6) }))
        .filter((entry) => entry.gap < 46)
        .sort((a, b) => a.gap - b.gap)
        .map((entry) => entry.item);
    const carts = near(hazards.filter((hazard) => isFood(hazard.kind)));
    cartLights.forEach((light, i) => {
      const cart = carts[i];
      light.intensity = cart ? night * 9 : 0;
      if (cart) light.position.set(cart.x, 1.75, cart.z);
    });
    const lamps = night > 0 ? near(lampSpots) : [];
    streetLights.forEach((light, i) => {
      const lamp = lamps[i];
      light.intensity = lamp ? night * 8 : 0;
      if (lamp) light.position.set(lamp.x, 3.12, lamp.z);
    });
    const sources: SteamSource[] = carts.slice(0, 3).map((cart) => {
      // The pot stands 0.42 m from the middle of the cart.
      const turn = cart.mesh.rotation.y;
      const at = sampleAt(cart.s);
      const lean = -Math.sign(cart.side);
      return { dx: at.rx * lean, dz: at.rz * lean, x: cart.x + Math.sin(turn) * 0.42, y: STEAM_FROM[cart.kind as FoodKind], z: cart.z + Math.cos(turn) * 0.42, smoky: cart.kind === "liver" || cart.kind === "fish" };
    });
    // A cooked engine trails white smoke.
    if (playMode === "taxi" && player && phase !== "menu" && !pedals() && oilState(workshop.oil) === "hot") sources.unshift({ x: x - fx * 1.25, y: 0.3, z: z - fz * 1.25, dx: -fx, dz: -fz, smoky: false });
    sparks.update(dt);
    steam.update(performance.now() * 0.001, sources, 1 - night * 0.45);
  }

  // Facade paint is made once and shared by every track.
  function canvasTexture(source: HTMLCanvasElement | null | undefined) {
    if (!source) return null;
    const tex = new THREE.CanvasTexture(source);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    disposables.push(tex);
    return tex;
  }
  const atlas = paintAtlas(quality === "low" ? 0.5 : 1);
  const atlasMap = canvasTexture(atlas?.map);
  const facadeMat = new THREE.MeshStandardMaterial({
    map: atlasMap,
    vertexColors: true,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0,
    envMapIntensity: 0.6,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: canvasTexture(atlas?.glow),
    emissiveIntensity: 0.08,
  });
  windowGlow = facadeMat;
  let atlasFor: Track["theme"] = "hara";
  /** Each street has its own shop signs. The same two textures are painted again when the street changes. */
  function dressAtlas(theme: Track["theme"]) {
    if (theme === atlasFor) return;
    const next = paintAtlas(quality === "low" ? 0.5 : 1, theme);
    if (!next || !facadeMat.map || !facadeMat.emissiveMap) return;
    atlasFor = theme;
    facadeMat.map.image = next.map;
    facadeMat.map.needsUpdate = true;
    facadeMat.emissiveMap.image = next.glow;
    facadeMat.emissiveMap.needsUpdate = true;
  }
  const curtain = paintCurtain(256);
  const curtainMat = new THREE.MeshStandardMaterial({
    map: canvasTexture(curtain?.map),
    vertexColors: true,
    roughness: 0.12,
    metalness: 0.72,
    envMapIntensity: 1.35,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: canvasTexture(curtain?.glow),
    emissiveIntensity: 0,
  });
  for (const map of [curtainMat.map, curtainMat.emissiveMap]) if (map) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  curtainGlow = curtainMat;
  const palmShape = palmTree();
  const ficusShape = ficusTree();
  const willowShape = willowTree();
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  const bakedMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.12 });
  const trainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.3 });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x17181b });
  disposables.push(curtainMat, palmShape, ficusShape, willowShape, leafMat, wireMat, trainMat);
  const wallSize = quality === "low" ? 256 : 512;
  const plasterMat = new THREE.MeshStandardMaterial({ map: canvasTexture(paintPlaster(wallSize)), roughness: 0.95, metalness: 0, envMapIntensity: 0.6 });
  const brickMat = new THREE.MeshStandardMaterial({ map: canvasTexture(paintBrick(wallSize)), roughness: 0.95, metalness: 0, envMapIntensity: 0.6 });
  disposables.push(facadeMat, plasterMat, brickMat);

  function quadMesh(list: Quad[], material: THREE.Material, wholeImage = false) {
    const positions = new Float32Array(list.length * 12);
    const uvs = new Float32Array(list.length * 8);
    const colors = new Float32Array(list.length * 12);
    const indices: number[] = [];
    const tint = new THREE.Color();
    list.forEach((quad, i) => {
      quad.corners.forEach((corner, k) => positions.set(corner, i * 12 + k * 3));
      const [x, y, w, h] = wholeImage ? [0, 0, ATLAS.width, ATLAS.height] : cellRect(quad.cell);
      const pad = wholeImage ? 0 : 1.5;
      const u0 = (x + pad) / ATLAS.width;
      const u1 = (x + w - pad) / ATLAS.width;
      const v0 = 1 - (y + h - pad) / ATLAS.height;
      const v1 = 1 - (y + pad) / ATLAS.height;
      uvs.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8);
      tint.setHex(quad.tint);
      for (let k = 0; k < 4; k++) colors.set([tint.r, tint.g, tint.b], i * 12 + k * 3);
      const at = i * 4;
      indices.push(at, at + 1, at + 2, at, at + 2, at + 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    if (!wholeImage) geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  function glassMesh(list: GlassWall[]) {
    const positions: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const tint = new THREE.Color();
    list.forEach((wall, i) => {
      for (const corner of wall.corners) positions.push(...corner);
      uvs.push(0, 0, wall.u, 0, wall.u, wall.v, 0, wall.v);
      tint.setHex(wall.tint);
      for (let k = 0; k < 4; k++) colors.push(tint.r, tint.g, tint.b);
      indices.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, curtainMat);
  }

  const PLOTTED = new Set(["ring", "country", "ninety", "mehwar", "road9", "shubra", "ezba", "desert", "azhar", "salah", "airport"]);
  /** The long roads, where only what is near is drawn. */
  const outside = () => trackId === "ring" || trackId === "country" || trackId === "ezba" || trackId === "desert";
  /** Roads with one side to stop on. */
  const oneSide = () => trackId === "ring" || trackId === "salah" || trackId === "airport" || trackId === "azhar" || trackId === "ezba" || trackId === "desert";
  /** On the roads with the most on them things are kept in plots, so what is out of view is not drawn. Elsewhere it is all one plot. */
  function plots<T extends { x: number; z: number }>(list: T[], size = outside() ? 170 : 90) {
    if (!PLOTTED.has(trackId)) return [list];
    const found = new Map<string, T[]>();
    for (const item of list) {
      const key = `${Math.round(item.x / size)},${Math.round(item.z / size)}`;
      const plot = found.get(key);
      if (plot) plot.push(item);
      else found.set(key, [item]);
    }
    return [...found.values()];
  }

  function placeFacades(kit: FacadeKit, adMaterials: THREE.Material[]) {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const fill = (geo: THREE.BufferGeometry, all: StreetBox[], material: THREE.Material) => {
      for (const list of plots(all)) fillPlot(geo, list, material);
    };
    const fillPlot = (geo: THREE.BufferGeometry, list: StreetBox[], material: THREE.Material) => {
      if (!list.length) return;
      const mesh = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach((item, index) => {
        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(0, item.yaw, 0);
        dummy.scale.set(item.sx, item.sy, item.sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        mesh.setColorAt(index, color.setHex(item.tint));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = quality !== "low";
      mesh.receiveShadow = true;
      city.add(mesh);
    };
    fill(new THREE.BoxGeometry(1, 1, 1), kit.walls, plasterMat);
    fill(new THREE.BoxGeometry(1, 1, 1), kit.bricks, brickMat);
    fill(new THREE.BoxGeometry(1, 1, 1), kit.boxes, mat(0xffffff, 0.9));
    fill(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), kit.rounds, mat(0xffffff, 0.9));
    if (kit.quads.length) city.add(quadMesh(kit.quads, facadeMat));
    if (kit.glass.length) city.add(glassMesh(kit.glass));
    adMaterials.forEach((material, index) => {
      const list = kit.ads.filter((ad) => ad.ad === index);
      if (list.length) city.add(quadMesh(list, material, true));
    });
  }

  let millBlades: { mesh: THREE.InstancedMesh; spots: NonNullable<StreetPlan["mills"]> } | null = null;
  /** What only the roads outside the city have: reeds in the canal, dunes, and windmills. */
  function dressWild(plan: StreetPlan) {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    millBlades = null;
    if (plan.reeds?.length) {
      // A tuft: thin leaves leaning out of one root, two of them with a brown head.
      const parts: THREE.BufferGeometry[] = [];
      const inkTo = (geo: THREE.BufferGeometry, low: number, high: number) => {
        const plain = geo.toNonIndexed();
        geo.dispose();
        const at = plain.attributes.position!;
        const [a, b] = [new THREE.Color(low), new THREE.Color(high)];
        plain.setAttribute("color", new THREE.BufferAttribute(Float32Array.from(Array.from({ length: at.count }, (_, i) => color.copy(a).lerp(b, clamp(at.getY(i), 0, 1)).toArray() as number[]).flat()), 3));
        parts.push(plain);
      };
      for (let k = 0; k < 7; k++) {
        const high = 0.62 + ((k * 37) % 40) / 100;
        const lean = (geo: THREE.BufferGeometry) => geo.rotateZ(0.06 + (k % 3) * 0.09).rotateY(k * 2.4).translate(Math.cos(k * 2.1) * 0.13, 0, Math.sin(k * 2.1) * 0.13);
        inkTo(lean(new THREE.CylinderGeometry(0.003, 0.018, high, 3, 1, true).translate(0, high / 2, 0)), 0x4c6b2c, 0x9cb35c);
        if (k % 3 === 0) inkTo(lean(new THREE.CylinderGeometry(0.014, 0.022, 0.13, 4).translate(0, high, 0)), 0x6b4526, 0x8a6038);
      }
      const count = parts.reduce((sum, part) => sum + part.attributes.position!.count, 0);
      const shape = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "color"] as const) {
        const all = new Float32Array(count * 3);
        let from = 0;
        for (const part of parts) {
          all.set(part.attributes[name]!.array as Float32Array, from);
          from += part.attributes[name]!.count * 3;
        }
        shape.setAttribute(name, new THREE.BufferAttribute(all, 3));
      }
      for (const part of parts) part.dispose();
      const stalk = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
      disposables.push(stalk);
      for (const plot of plots(plan.reeds.filter((_, i) => i % (quality === "low" ? 5 : quality === "medium" ? 3 : 2) === 0))) {
        const mesh = new THREE.InstancedMesh(shape, stalk, plot.length);
        plot.forEach((reed, i) => {
          dummy.position.set(reed.x, reed.y, reed.z);
          dummy.rotation.set(0, i * 1.3, 0);
          dummy.scale.set(1.5, reed.size, 1.5);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          mesh.setColorAt(i, color.setScalar(0.82 + ((i * 37) % 10) * 0.036));
        });
        city.add(mesh);
      }
    }
    if (plan.mounds?.length) {
      const shape = new THREE.SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2);
      const sand = mat(0xffffff, 0.97);
      for (const plot of plots(plan.mounds, 420)) {
        const mesh = new THREE.InstancedMesh(shape, sand, plot.length);
        plot.forEach((dune, i) => {
          dummy.position.set(dune.x, -0.1, dune.z);
          dummy.rotation.set(0, i * 1.9, 0);
          dummy.scale.set(dune.wide * 1.5, dune.high * 2, dune.wide);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          mesh.setColorAt(i, color.setHex(dune.tint));
        });
        mesh.receiveShadow = true;
        city.add(mesh);
      }
    }
    if (plan.mills?.length) {
      const white = mat(0xf2f4f5, 0.5);
      const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.8, 1, 8).translate(0, 0.5, 0), white, plan.mills.length);
      const wing = new THREE.BoxGeometry(0.7, 13, 0.16).translate(0, 6.6, 0);
      const blades = new THREE.BufferGeometry();
      const parts = [0, 1, 2].map((k) => wing.clone().rotateZ((k * Math.PI * 2) / 3).toNonIndexed());
      for (const name of ["position", "normal"] as const)
        blades.setAttribute(name, new THREE.BufferAttribute(Float32Array.from(parts.flatMap((part) => [...part.attributes[name]!.array])), 3));
      wing.dispose();
      for (const part of parts) part.dispose();
      const mesh = new THREE.InstancedMesh(blades, white, plan.mills.length);
      plan.mills.forEach((mill, i) => {
        dummy.position.set(mill.x, 0, mill.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, mill.high, 1);
        dummy.updateMatrix();
        poles.setMatrixAt(i, dummy.matrix);
      });
      mesh.frustumCulled = false;
      city.add(poles, mesh);
      streetMoving.push(mesh);
      millBlades = { mesh, spots: plan.mills };
      turnMills(0);
    }
  }
  function turnMills(time: number) {
    if (!millBlades) return;
    const { mesh, spots } = millBlades;
    spots.forEach((mill, i) => {
      streetDummy.position.set(mill.x + Math.sin(mill.yaw) * 1.1, mill.high, mill.z + Math.cos(mill.yaw) * 1.1);
      streetDummy.rotation.set(0, mill.yaw, time * (0.9 + (i % 3) * 0.12) + i);
      streetDummy.scale.set(1, 1, 1);
      streetDummy.updateMatrix();
      mesh.setMatrixAt(i, streetDummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  let cityOwned: Array<{ dispose: () => void }> = [];
  type Hazard = {
    kind: "bump" | FoodKind | "cat";
    x: number;
    z: number;
    yaw: number;
    radius: number;
    side: number;
    s: number;
    mesh: THREE.Group;
    hitCd: number;
    flee: number;
  };
  let hazards: Hazard[] = [];
  function spriteMat(map: THREE.Texture | null) {
    const material = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false });
    disposables.push(material);
    if (map) disposables.push(map);
    return material;
  }
  let street: StreetPlan | null = null;
  /** Trains, the cars of the other direction, and parked rides. They stay out of the merged city. */
  let streetMoving: THREE.Object3D[] = [];
  type Train = { cars: THREE.Object3D[]; long: number; offset: number; y: number; speed: number; s: number };
  type Flow = { mesh: THREE.InstancedMesh; offset: number; y: number; speed: number; starts: number[]; bridge?: number };
  let trains: Train[] = [];
  let flows: Flow[] = [];
  let parkedDone = false;
  const rideShapes = new Map<string, THREE.BufferGeometry>();
  disposables.push({ dispose: () => rideShapes.forEach((shape) => shape.dispose()) });
  const streetDummy = new THREE.Object3D();

  /** A whole ride as one plain coloured shape, for the many cars that only stand or pass by. */
  function rideShape(id: string, cell: number) {
    const key = `${id}/${cell}`;
    let shape = rideShapes.get(key);
    if (!shape) {
      const kit = variantById(id);
      const built = buildVehicle(kit.family, "boy", kit, false, true);
      const whole = flatten(built.root);
      releaseRoot(built.root);
      if (!whole) return null;
      shape = thin(whole, cell);
      whole.dispose();
      rideShapes.set(key, shape);
    }
    return shape;
  }

  /** Street boards, wires, trains and advertising panels of the current street. */
  function dressStreet(plan: StreetPlan, adMaterials: THREE.Material[]) {
    streetMoving = [];
    trains = [];
    flows = [];
    parkedDone = false;
    const faces = new Map<string, THREE.MeshStandardMaterial>();
    for (const item of plan.boards) {
      const key = item.lines.join("|") + item.bg;
      let face = faces.get(key);
      if (!face) {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = Math.max(64, Math.round((512 * item.h) / item.w));
        const g = canvas.getContext("2d");
        if (g) {
          const tall = canvas.height;
          g.fillStyle = item.bg;
          g.fillRect(0, 0, 512, tall);
          g.strokeStyle = item.ink;
          g.lineWidth = Math.max(4, tall * 0.035);
          g.strokeRect(g.lineWidth * 1.5, g.lineWidth * 1.5, 512 - g.lineWidth * 3, tall - g.lineWidth * 3);
          g.fillStyle = item.ink;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.direction = "rtl";
          const row = (tall * 0.82) / item.lines.length;
          item.lines.forEach((line, i) => {
            let px = Math.min(row * 0.78, 96);
            do g.font = `800 ${px}px Cairo, Noto Naskh Arabic, sans-serif`;
            while (g.measureText(line).width > 450 && (px -= 3) > 12);
            g.fillText(line, 256, tall * 0.11 + row * (i + 0.5));
          });
        }
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        face = new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: new THREE.Color(0xffffff), emissiveMap: map, emissiveIntensity: 0.16 });
        faces.set(key, face);
        disposables.push(map, face);
      }
      for (const turn of item.twoSided ? [0, Math.PI] : [0]) {
        const board = new THREE.Mesh(new THREE.PlaneGeometry(item.w, item.h), face);
        board.position.set(item.x + Math.sin(item.yaw + turn) * 0.13, item.y, item.z + Math.cos(item.yaw + turn) * 0.13);
        board.rotation.y = item.yaw + turn;
        city.add(board);
      }
      const back = solidBox(item.w + 0.08, item.h + 0.08, 0.1, 0x4a5056, 0.6, 0.3);
      back.position.set(item.x, item.y, item.z);
      back.rotation.y = item.yaw;
      city.add(back);
    }
    plan.billboards.forEach((item, i) => {
      const material = adMaterials[(i * 3 + 1) % Math.max(1, adMaterials.length)];
      if (!material) return;
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(item.w, item.h), material);
      panel.position.set(item.x, item.y, item.z);
      panel.rotation.y = item.yaw;
      city.add(panel);
    });
    if (plan.wires.length) {
      const points = new Float32Array(plan.wires.length * 6);
      plan.wires.forEach((wire, i) => points.set([...wire.a, ...wire.b], i * 6));
      const shape = new THREE.BufferGeometry();
      shape.setAttribute("position", new THREE.BufferAttribute(points, 3));
      const wires = new THREE.LineSegments(shape, wireMat);
      city.add(wires);
      streetMoving.push(wires);
    }
    for (const mover of plan.movers) {
      if (mover.kind !== "monorail" && mover.kind !== "metro") continue;
      const long = TRAIN_CAR[mover.kind];
      const cars = Array.from({ length: mover.count }, (_, i) => {
        const car = new THREE.Mesh(trainCar(mover.kind as "monorail" | "metro", i === 0 ? -1 : i === mover.count - 1 ? 1 : 0), trainMat);
        car.castShadow = quality !== "low";
        city.add(car);
        streetMoving.push(car);
        return car;
      });
      trains.push({ cars, long, offset: mover.offset, y: mover.y, speed: mover.speed, s: mover.speed > 0 ? COURSE.length * 0.1 : COURSE.length * 0.55 });
    }
    fillStreet();
    moveStreet(0);
  }

  /** The cars that need the vehicle files. Runs again when the files arrive. */
  function fillStreet() {
    if (!street || parkedDone || !assets) return;
    parkedDone = true;
    const place = (id: string, spots: Array<{ x: number; y: number; z: number; yaw: number }>, cell: number) => {
      const shape = rideShape(id, cell);
      if (!shape || !spots.length) return null;
      const mesh = new THREE.InstancedMesh(shape, bakedMat, spots.length);
      mesh.userData.keepGeometry = true;
      mesh.castShadow = quality !== "low";
      mesh.receiveShadow = true;
      spots.forEach((spot, i) => {
        streetDummy.position.set(spot.x, spot.y, spot.z);
        streetDummy.rotation.set(0, spot.yaw, 0);
        streetDummy.updateMatrix();
        mesh.setMatrixAt(i, streetDummy.matrix);
      });
      city.add(mesh);
      streetMoving.push(mesh);
      return mesh;
    };
    const ids = [...new Set(street.parked.map((item) => item.id))];
    for (const id of ids) place(id, street.parked.filter((item) => item.id === id).map((item) => ({ ...item, y: 0.1 })), quality === "low" ? 0.12 : 0.07);
    const movers = street.movers.filter((mover) => mover.kind === "cars" || mover.kind === "bridge");
    movers.forEach((mover, i) => {
      const count = quality === "low" ? Math.ceil(mover.count * 0.6) : mover.count;
      const mesh = place(["car-city", "car-taxi", "car-muscle"][i % 3]!, Array.from({ length: count }, () => ({ x: 0, y: -50, z: 0, yaw: 0 })), 0.13);
      if (!mesh) return;
      mesh.frustumCulled = false;
      const span = mover.kind === "bridge" ? 74 : trackId === "ring" ? FLOW_VIEW : COURSE.length;
      flows.push({ mesh, offset: mover.offset, y: mover.y, speed: mover.speed, starts: Array.from({ length: count }, (_, k) => (span * (k + ((k * 7 + i * 3) % 5) * 0.12)) / count), bridge: mover.kind === "bridge" ? mover.s : undefined });
    });
  }

  /** The stretch of the ring road that has cars going the other way. */
  const FLOW_VIEW = 430;
  let streetClock = 0;
  function moveStreet(dt: number) {
    if (dt) turnMills(streetClock);
    streetClock += dt;
    waterMove?.(streetClock, dt);
    for (const train of trains) {
      train.s += train.speed * dt;
      const way = Math.sign(train.speed);
      train.cars.forEach((car, i) => {
        const at = sampleAt(train.s - way * i * train.long);
        car.position.set(at.x + at.rx * train.offset, train.y, at.z + at.rz * train.offset);
        car.rotation.y = at.yaw + (way < 0 ? Math.PI : 0);
      });
    }
    airport?.move(streetClock);
    for (const flow of flows) {
      flow.starts.forEach((start, i) => {
        if (flow.bridge !== undefined) {
          // Across the street, high on the ring road.
          const at = sampleAt(flow.bridge);
          const out = ((((start + streetClock * flow.speed) % 74) + 74) % 74) - 37;
          const lane = i % 2 ? 1.9 : -1.9;
          const way = i % 2 ? 1 : -1;
          const x = flow.offset + out * way;
          streetDummy.position.set(at.x + at.rx * x + at.tx * lane, flow.y, at.z + at.rz * x + at.tz * lane);
          streetDummy.rotation.set(0, at.yaw - (Math.PI / 2) * way, 0);
        } else {
          const gone = start + streetClock * flow.speed * tempoPace() * (1 + (i % 3) * 0.04);
          // Four kilometers would need a hundred cars, so the few there are stay around the player.
          const back = (player?.along ?? 0) - 90;
          const at = sampleAt(trackId === "ring" ? back + ((((gone - back) % FLOW_VIEW) + FLOW_VIEW) % FLOW_VIEW) : gone);
          streetDummy.position.set(at.x + at.rx * flow.offset, flow.y, at.z + at.rz * flow.offset);
          streetDummy.rotation.set(0, at.yaw + (flow.speed < 0 ? Math.PI : 0), 0);
        }
        streetDummy.updateMatrix();
        flow.mesh.setMatrixAt(i, streetDummy.matrix);
      });
      flow.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  const wrapS = (s: number) => ((s % COURSE.length) + COURSE.length) % COURSE.length;
  const zAt = (s: number) => sampleAt(wrapS(s)).z;
  const wetAt = (s: number, margin = 0) => isWet(WATER, zAt(s), margin);
  /** The first dry place from here on, for anyone who has to stand somewhere. */
  const dry = (s: number, margin = 9) => dryFrom(WATER, s, zAt, margin);
  let waterMove: ((time: number, dt: number) => void) | null = null;

  /** On a crossing with lights, or right before it. */
  const atLights = (s: number) => nearSignal(s, street?.signals ?? [], COURSE.length) || nearOpening(wrapS(s), street?.openings ?? [], COURSE.length) || clearTube(s) !== s;
  /** Nobody stops in the tunnel: the first place past it. */
  const clearTube = (s: number) => (street?.tubes ? pastTube(s, street.tubes, COURSE.length) : s);
  const jam = () => RACE_TRACKS.find((track) => track.id === trackId)?.jam ?? 0;
  let lights: ReturnType<typeof buildSignals> | null = null;

  let tunnelView: THREE.Group | null = null;
  let airport: ReturnType<typeof buildAirport> | null = null;
  /** What he has from the gate of the airport, and how far down the arms are. */
  const newKarta = () => ({ card: false, seen: false, wait: 0, said: false, down: [0, 0] });
  let karta = newKarta();
  function buildCity() {
    for (const item of cityOwned) item.dispose();
    cityOwned = [];
    hazards = [];
    mat(0xf0c014, 0.55);
    mat(0x1a1a1a, 0.7);
    mat(0x2f6b3a, 0.72);
    mat(0xc0392b, 0.5);
    mat(0xe07a32, 0.55);
    mat(0xd7a57a, 0.65);
    mat(0xf3c2a5, 0.6);
    mat(0xffffff, 0.9);
    const cityMark = disposables.length;
    city.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !mesh.userData.keepGeometry) mesh.geometry.dispose();
    });
    city.clear();
    persons = [];
    streetLights = [];
    lampSpots.length = 0;
    const theme = RACE_TRACKS.find((track) => track.id === trackId)?.theme ?? "hara";
    dressAtlas(theme);
    street = planStreet(theme, ROAD_HALF, COURSE.length, sampleAt, (s) => onServiceBay(((s % COURSE.length) + COURSE.length) % COURSE.length, COURSE.length, 3) || wetAt(s, 6));
    const plan = street;
    const wetLot = WATER && { x: 0, z: (WATER.from + WATER.to) / 2, rx: 1, rz: 0, w: 4000, d: WATER.to - WATER.from + 8 };
    const seaside = theme === "corniche" || theme === "alex";
    if (trackId === "corniche") {
      groundMat.color.setHex(0x8eae9c);
      roadMat.color.setHex(0xc8c9c4);
      sidewalkMat.color.setHex(0xf4f0e6);
    } else if (trackId === "alleys") {
      groundMat.color.setHex(0x7c6240);
      roadMat.color.setHex(0x5e5a56);
      sidewalkMat.color.setHex(0xc4ae90);
    } else if (theme === "ninety" || theme === "mehwar") {
      groundMat.color.setHex(theme === "ninety" ? 0xc9c6b8 : 0xdcb67a);
      roadMat.color.setHex(theme === "ninety" ? 0x8e98a8 : 0xc2b49e);
      sidewalkMat.color.setHex(theme === "ninety" ? 0xeef1f3 : 0xeacb95);
    } else if (theme === "alex") {
      groundMat.color.setHex(0xe3cf9f);
      roadMat.color.setHex(0xa2a4a6);
      sidewalkMat.color.setHex(0xf1ebdc);
    } else if (theme === "haram") {
      groundMat.color.setHex(0xd9b98a);
      roadMat.color.setHex(0x9c9c9e);
      sidewalkMat.color.setHex(0xe4d3ae);
    } else if (theme === "road9") {
      groundMat.color.setHex(0x8f9a62);
      roadMat.color.setHex(0xa79f96);
      sidewalkMat.color.setHex(0xd9a982);
    } else if (theme === "nile") {
      groundMat.color.setHex(0x8f9a62);
      roadMat.color.setHex(0x97979a);
      sidewalkMat.color.setHex(0xe0d2b4);
    } else if (theme === "sea") {
      groundMat.color.setHex(0xe8d3a0);
      roadMat.color.setHex(0xa6a7a8);
      sidewalkMat.color.setHex(0xf6f0e2);
    } else if (theme === "downtown") {
      groundMat.color.setHex(0xa8a294);
      roadMat.color.setHex(0x86878a);
      sidewalkMat.color.setHex(0xd8d0c0);
    } else if (theme === "country") {
      groundMat.color.setHex(0x6b9a42);
      roadMat.color.setHex(0x8b8b8c);
      sidewalkMat.color.setHex(0xcfb588);
    } else if (theme === "ezba") {
      groundMat.color.setHex(0x6b9a42);
      roadMat.color.setHex(0xf2e2c8);
      sidewalkMat.color.setHex(0x8f8a50);
    } else if (theme === "desert") {
      groundMat.color.setHex(0xd6b985);
      roadMat.color.setHex(0x8f8d8b);
      sidewalkMat.color.setHex(0xcbb083);
    } else if (theme === "airport") {
      groundMat.color.setHex(0x9c9a8e);
      roadMat.color.setHex(0x8a8c90);
      sidewalkMat.color.setHex(0xbdb9ae);
    } else if (theme === "ring") {
      groundMat.color.setHex(0xc9ac78);
      roadMat.color.setHex(0x86878a);
      sidewalkMat.color.setHex(0xcfc7b6);
    } else if (theme === "shubra") {
      groundMat.color.setHex(0x9c8462);
      roadMat.color.setHex(0x8c7a64);
      sidewalkMat.color.setHex(0xa58f72);
    } else {
      groundMat.color.setHex(0xc6a36a);
      roadMat.color.setHex(0xa8a8aa);
      sidewalkMat.color.setHex(0xe6d8c6);
    }
    // The new cities have new asphalt, with no patches in it.
    const fresh = theme === "ninety" || theme === "mehwar";
    if (fresh) freshMap ??= makeAsphaltMap(true);
    if (theme === "ezba") dirtMap ??= makeDirtMap();
    roadMat.map = (theme === "ezba" ? dirtMap : fresh ? freshMap : null) ?? asphaltMap ?? null;
    curtainMat.metalness = fresh ? 0.3 : 0.72;
    dryRoad = roadMat.color.getHex();
    soakRoad();
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const point of COURSE.samples) {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minZ = Math.min(minZ, point.z);
      maxZ = Math.max(maxZ, point.z);
    }
    // Land ends at the shore. Without water it is one piece.
    const lands: Array<[number, number]> = [];
    if (!WATER) lands.push([minZ - 85, maxZ + 85]);
    else {
      if (WATER.from > minZ - 85) lands.push([minZ - 140, WATER.from]);
      if (WATER.to < maxZ + 85) lands.push([WATER.to, maxZ + 140]);
    }
    for (const [from, to] of lands) {
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX + (WATER ? 700 : 170), to - from), groundMat);
      ground.rotation.x = -Math.PI / 2;
      // By the canal the land is laid in strips, and this is only what lies under the water.
      ground.position.set((minX + maxX) / 2, plan.wild ? -0.7 : -0.04, (from + to) / 2);
      ground.receiveShadow = true;
      city.add(ground);
    }
    /** The road follows the slipway down, and is not drawn where it lies on the bottom. */
    const sunk = (i: number, j: number) => roadGone(WATER, COURSE.samples[i]!.z) && roadGone(WATER, COURSE.samples[j]!.z);
    const lift = (z: number) => roadLevel(WATER, z);

    function ribbon(half: number, y: number, colorHex: number, rough = 0.86) {
      const samples = COURSE.samples;
      const count = samples.length;
      const positions = new Float32Array(count * 6);
      const uvs = new Float32Array(count * 4);
      const indices: number[] = [];
      for (let i = 0; i < count; i++) {
        const point = samples[i]!;
        positions.set([point.x - point.rx * half, y + lift(point.z), point.z - point.rz * half], i * 6);
        positions.set([point.x + point.rx * half, y + lift(point.z), point.z + point.rz * half], i * 6 + 3);
        const v = point.s * 0.08;
        uvs.set([0, v], i * 4);
        uvs.set([1, v], i * 4 + 2);
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        if (sunk(i, j)) continue;
        const a = i * 2;
        const b = a + 1;
        const c = j * 2;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, mat(colorHex, rough, 0.05));
      mesh.receiveShadow = true;
      return mesh;
    }
    function band(a: number, b: number, y: number, material: THREE.Material, yTo = y) {
      const samples = COURSE.samples;
      const count = samples.length;
      const positions = new Float32Array(count * 6);
      const indices: number[] = [];
      for (let i = 0; i < count; i++) {
        const point = samples[i]!;
        positions.set([point.x + point.rx * a, y, point.z + point.rz * a], i * 6);
        positions.set([point.x + point.rx * b, yTo, point.z + point.rz * b], i * 6 + 3);
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        const ia = i * 2;
        const ib = ia + 1;
        const ja = j * 2;
        const jb = ja + 1;
        // Sidewalks stop at the shore.
        if (isWet(WATER, samples[i]!.z) || isWet(WATER, samples[j]!.z)) continue;
        if (b < a) indices.push(ia, ja, ib, ib, ja, jb);
        else indices.push(ia, ib, ja, ib, jb, ja);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, material);
      mesh.receiveShadow = true;
      return mesh;
    }
    const shoulder = ribbon(ROAD_HALF + 2.7, 0.0, 0xa8a39b, 0.98);
    const roadMesh = ribbon(ROAD_HALF, 0.055, 0xffffff, 0.94);
    shoulder.material = groundMat;
    (roadMesh as THREE.Mesh).material = roadMat;
    const walkIn = ROAD_HALF + 0.2;
    const walkOut = ROAD_HALF + 2.55;
    if (plan.wild) city.add(roadMesh, band(walkIn, walkOut, 0.1, sidewalkMat), band(0, plan.wild.land, -0.04, groundMat), band(0, -ROAD_HALF - 0.9, 0, groundMat));
    else city.add(shoulder, roadMesh, band(walkIn, walkOut, 0.12, sidewalkMat), band(-walkIn, -walkOut, 0.12, sidewalkMat));
    // Seen from the road, still water would only mirror the white sky, so it keeps some color of its own.
    const canalMat = new THREE.MeshStandardMaterial({ color: 0x2c6a72, roughness: 0.16, metalness: 0.1, envMapIntensity: 0.35, emissive: new THREE.Color(0x12414a), emissiveIntensity: 0.4 });
    disposables.push(canalMat);
    // On the long roads all the dry strips are one mesh with its colors inside, which is one drawing for each piece.
    const inked = outside() ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.03 }) : null;
    if (inked) disposables.push(inked);
    for (const strip of plan.bands) {
      const own = strip.wet || !inked || strip.rough ? null : inked;
      const mesh = band(strip.from, strip.to, strip.y, strip.wet ? canalMat : (own ?? mat(strip.color, strip.rough ?? 0.9, 0.03)), strip.yTo);
      if (own) {
        const ink = new THREE.Color(strip.color);
        const spots = mesh.geometry.attributes.position!.count;
        mesh.geometry.setAttribute("color", new THREE.BufferAttribute(Float32Array.from({ length: spots * 3 }, (_, i) => [ink.r, ink.g, ink.b][i % 3]!), 3));
      }
      city.add(mesh);
    }

    if (seaside) {
      const samples = COURSE.samples;
      let cx = 0;
      let cz = 0;
      for (const point of samples) {
        cx += point.x;
        cz += point.z;
      }
      cx /= samples.length;
      cz /= samples.length;
      const positions = new Float32Array(samples.length * 6);
      for (let i = 0; i < samples.length; i++) {
        const point = samples[i]!;
        const ox = point.x - cx;
        const oz = point.z - cz;
        const len = Math.hypot(ox, oz) || 1;
        const sx = ox / len;
        const sz = oz / len;
        const inner = ROAD_HALF + (theme === "alex" ? 11 : 2.4);
        const outer = ROAD_HALF + (theme === "alex" ? 82 : 26);
        positions.set([point.x + sx * inner, 0.03, point.z + sz * inner], i * 6);
        positions.set([point.x + sx * outer, theme === "alex" ? 0.03 : -0.08, point.z + sz * outer], i * 6 + 3);
      }
      const indices: number[] = [];
      for (let i = 0; i < samples.length; i++) {
        const j = (i + 1) % samples.length;
        const a = i * 2;
        const b = a + 1;
        const c = j * 2;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      if (geo.attributes.normal!.getY(0) < 0) {
        // The strip was wound looking down. Turn it over, or the sea can't be seen from the road.
        geo.setIndex(indices.reverse());
        geo.computeVertexNormals();
      }
      const waterMat = new THREE.MeshStandardMaterial({
        color: theme === "alex" ? 0x1a86bd : 0x1a6f86,
        roughness: 0.18,
        metalness: 0.22,
        emissive: new THREE.Color(0x0c3d4c),
        emissiveIntensity: 0.35,
      });
      disposables.push(geo, waterMat);
      const water = new THREE.Mesh(geo, waterMat);
      water.receiveShadow = true;
      city.add(water);
    }

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    function edgeLine(offset: number, width: number, y: number) {
      const lineSamples = COURSE.samples;
      const count = lineSamples.length;
      const positions = new Float32Array(count * 6);
      const indices: number[] = [];
      for (let i = 0; i < count; i++) {
        const point = lineSamples[i]!;
        const cx = point.x + point.rx * offset;
        const cz = point.z + point.rz * offset;
        const half = width * 0.5;
        positions.set([cx - point.rx * half, y + lift(point.z), cz - point.rz * half], i * 6);
        positions.set([cx + point.rx * half, y + lift(point.z), cz + point.rz * half], i * 6 + 3);
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        if (sunk(i, j)) continue;
        const a = i * 2;
        const b = a + 1;
        const c = j * 2;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, lineMat);
      mesh.receiveShadow = true;
      city.add(mesh);
    }
    if (!plan.wild) {
      edgeLine(ROAD_HALF - 0.32, 0.28, 0.09);
      edgeLine(-(ROAD_HALF - 0.32), 0.28, 0.09);
    }

    const dashes: Array<{ x: number; z: number; yaw: number }> = [];
    function paintDashes(offset: number, stride: number, phase: number, width: number, length: number) {
      const lineSamples = COURSE.samples;
      if (PLOTTED.has(trackId)) {
        // One mesh for all the lines of a plot, made when the last line is known.
        for (let i = phase; i < lineSamples.length; i += stride) {
          const point = lineSamples[i]!;
          dashes.push({ x: point.x + point.rx * offset, z: point.z + point.rz * offset, yaw: point.yaw });
        }
        return;
      }
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(width, 0.02, length), lineMat, Math.ceil(lineSamples.length / stride) + 1);
      let n = 0;
      for (let i = phase; i < lineSamples.length; i += stride) {
        const point = lineSamples[i]!;
        if (isWet(WATER, point.z, 1)) continue;
        dummy.position.set(point.x + point.rx * offset, 0.1, point.z + point.rz * offset);
        dummy.rotation.set(0, point.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(n, dummy.matrix);
        n++;
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      city.add(mesh);
    }
    // One lane after another, from curb to curb.
    const lanes = Math.round((ROAD_HALF * 2) / LANE);
    if (!plan.wild) for (let lane = 1; lane < lanes; lane++) paintDashes(-ROAD_HALF + (lane * ROAD_HALF * 2) / lanes, 2, lane % 2, 0.16, 2.2);
    for (const offset of plan.dashes) paintDashes(offset, 2, 1, 0.16, 2.2);
    if (dashes.length) {
      // Flat, since nobody sees the sides of a line.
      const shape = new THREE.PlaneGeometry(0.16, 2.2).rotateX(-Math.PI / 2);
      for (const plot of plots(dashes)) {
        const mesh = new THREE.InstancedMesh(shape, lineMat, plot.length);
        plot.forEach((dash, i) => {
          dummy.position.set(dash.x, 0.11, dash.z);
          dummy.rotation.set(0, dash.yaw, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        });
        city.add(mesh);
      }
    }

    const zebraAt = sampleAt(1.5);
    const stripes = Math.max(8, Math.floor((ROAD_HALF - 0.5) / 0.55));
    if (!plan.wild) for (let lane = -stripes; lane <= stripes; lane++) {
      const stripe = solidBox(0.42, 0.02, 1.15, lane % 2 === 0 ? 0xf7f7f8 : 0x2a2624, 0.45);
      stripe.position.set(zebraAt.x + zebraAt.rx * lane * 0.55, 0.06, zebraAt.z + zebraAt.rz * lane * 0.55);
      stripe.rotation.y = zebraAt.yaw;
      city.add(stripe);
    }

    persons = [];
    const samples = COURSE.samples;
    const adMaterials = ADS.map((ad) => {
      const tex = makeAdTexture(ad);
      const material = new THREE.MeshStandardMaterial({
        map: tex ?? undefined,
        color: tex ? 0xffffff : 0xf2c14e,
        roughness: 0.42,
        metalness: 0.04,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: tex ?? null,
        emissiveIntensity: 0.22,
      });
      disposables.push(material);
      return material;
    });
    const kit: FacadeKit = buildFacades(
      samples,
      ROAD_HALF,
      theme,
      adMaterials.length,
      quality === "low",
      wetLot ? { ...plan, avoid: [...plan.avoid, wetLot] } : plan,
    );
    if (WATER) kit.people = kit.people.filter((person) => !isWet(WATER, person.z, 5));
    kit.boxes.push(...plan.boxes);
    kit.rounds.push(...plan.rounds);
    placeFacades(kit, adMaterials);
    const room = quality === "low" ? 20 : 40;
    for (const person of kit.people) {
      if (persons.length >= room) break;
      persons.push(person);
    }

    const lively = (s: number) => !plan.busy || plan.busy.some((part) => s > part.from && s < part.to);
    const crowdCap = Math.min(plan.crowd.cap, quality === "low" ? 72 : quality === "high" ? 180 : 120);
    const crowdStep = quality === "low" ? 6 : 3;
    for (let i = 0; i < samples.length && persons.length < crowdCap; i += crowdStep) {
      const point = samples[i]!;
      if (isWet(WATER, point.z, 5) || !lively(point.s)) continue;
      for (const side of plan.crowd.left ? ([-1, 1] as const) : ([1] as const)) {
      if (persons.length >= crowdCap) break;
        const along = (rand() - 0.5) * 1.4;
        const out = ROAD_HALF + 1.25 + rand() * 0.7;
        const scale = 1.05 + rand() * 0.22;
          persons.push({
            x: point.x + point.rx * side * out + point.tx * along,
            y: 0.06 + 0.31 * scale,
            z: point.z + point.rz * side * out + point.tz * along,
            phase: rand() * 6.28,
            yaw: Math.atan2(side * point.rx, side * point.rz),
            spot: "street",
            scale,
            ...(persons.length % 3 === 0 && !WATER
              ? { walk: { s: point.s, out: side * (ROAD_HALF + 0.85 + rand() * 0.35), speed: (rand() > 0.5 ? 1 : -1) * (0.7 + rand() * 0.55) } }
              : {}),
          });
      }
    }

    const clothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0 });
    disposables.push(clothMat);
    bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16, 0.36, 2, 6), clothMat, persons.length);
    heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.145, 8, 5), mat(0xf0c2a2, 0.62), persons.length);
    bodies.castShadow = true;
    heads.castShadow = true;
    const shirtColors = [0x2457a6, 0xc23b5a, 0x2f6b3a, 0xf2c14e, 0x6b3f8c, 0xe07a32];
    const armGeo = new THREE.CapsuleGeometry(0.045, 0.18, 1, 4);
    armsL = new THREE.InstancedMesh(armGeo, clothMat, persons.length);
    armsR = new THREE.InstancedMesh(armGeo, clothMat, persons.length);
    pants = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.15, 0.2, 1, 5), clothMat, persons.length);
    hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.135, 6, 4), clothMat, persons.length);
    armsL.castShadow = true;
    armsR.castShadow = true;
    pants.castShadow = true;
    const pantsColors = [0x243044, 0x3a2a22, 0x1e3a5f, 0x2a2d33, 0x4a3428];
    const hairColors = [0x1a120d, 0x2b2118, 0x3a2414, 0x111111, 0x5a3a28];
    persons.forEach((_, i) => {
      color.setHex(shirtColors[i % shirtColors.length]!);
      bodies.setColorAt(i, color);
      color.setHex(i % 3 === 0 ? 0xd7a57a : 0xf3c2a5);
      heads.setColorAt(i, color);
      armsL.setColorAt(i, color);
      armsR.setColorAt(i, color);
      color.setHex(pantsColors[i % pantsColors.length]!);
      pants.setColorAt(i, color);
      color.setHex(hairColors[i % hairColors.length]!);
      hair.setColorAt(i, color);
    });
    if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
    if (heads.instanceColor) heads.instanceColor.needsUpdate = true;
    if (armsL.instanceColor) armsL.instanceColor.needsUpdate = true;
    if (armsR.instanceColor) armsR.instanceColor.needsUpdate = true;
    if (pants.instanceColor) pants.instanceColor.needsUpdate = true;
    if (hair.instanceColor) hair.instanceColor.needsUpdate = true;
    city.add(bodies, heads, armsL, armsR, pants, hair);

    const palmSpots = kit.gaps.map((gap) => ({ x: gap.x, z: gap.z }));
    if (seaside) {
      const samples = COURSE.samples;
      let cx = 0;
      let cz = 0;
      for (const point of samples) {
        cx += point.x;
        cz += point.z;
      }
      cx /= samples.length;
      cz /= samples.length;
      for (let i = 0; i < samples.length && palmSpots.length < 80; i += 7) {
        const point = samples[i]!;
        const ox = point.x - cx;
        const oz = point.z - cz;
        const len = Math.hypot(ox, oz) || 1;
        palmSpots.push({ x: point.x + (ox / len) * (ROAD_HALF + 3.6), z: point.z + (oz / len) * (ROAD_HALF + 3.6) });
      }
    }
    // Weak phones get half of the trees.
    const trees: StreetPlan["trees"] = [...plan.trees.filter((_, i) => quality !== "low" || i % 2 === 0), ...palmSpots.map((spot, i) => ({ ...spot, kind: seaside ? ("palm" as const) : ("ficus" as const), size: 0.72 + (i % 3) * 0.08 }))];
    for (const [kind, shape] of [["palm", palmShape], ["ficus", ficusShape], ["willow", willowShape]] as const) {
      // On the long country road each stretch has its own trees, so the far ones are not drawn.
      const plots = new Map<string, StreetPlan["trees"]>();
      for (const tree of trees) {
        if (tree.kind !== kind) continue;
        const key = outside() ? `${Math.round(tree.x / 150)},${Math.round(tree.z / 110)}` : "";
        const list = plots.get(key);
        if (list) list.push(tree);
        else plots.set(key, [tree]);
      }
      for (const list of plots.values()) {
        const mesh = new THREE.InstancedMesh(shape, leafMat, list.length);
        mesh.userData.keepGeometry = true;
        list.forEach((tree, i) => {
          dummy.position.set(tree.x, 0, tree.z);
          dummy.rotation.set(0, i * 2.4, 0);
          dummy.scale.setScalar(tree.size);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          const shade = 0.86 + ((i * 37) % 10) * 0.024;
          mesh.setColorAt(i, color.setRGB(shade, shade, shade * 0.96));
        });
        mesh.castShadow = quality !== "low";
        mesh.receiveShadow = true;
        city.add(mesh);
      }
    }
    dressStreet(plan, adMaterials);

    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff1cc,
      emissive: new THREE.Color(0xffc56a),
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    lampGlow = lampMat;
    disposables.push(lampMat);
    dressWild(plan);
    const lampHigh = plan.lampTall ? 6.6 : 3.3;
    const lampReach = plan.lampTall ? 1.3 : 0.35;
    // Light on the ground: bright under the lamp, nothing at the edge.
    const poolShape = new THREE.CircleGeometry(plan.lampTall ? 4.6 : 3, 20);
    const fade = new Float32Array(poolShape.attributes.position!.count * 3);
    fade.fill(1, 0, 3);
    poolShape.setAttribute("color", new THREE.BufferAttribute(fade, 3));
    const pools = new THREE.InstancedMesh(poolShape, poolMat, 24);
    const poleMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(plan.lampTall ? 0.07 : 0.05, plan.lampTall ? 0.12 : 0.07, lampHigh, 6), mat(plan.lampTall ? 0x9aa1a7 : 0x2a2420, 0.6, 0.3), theme === "ring" ? 96 : 48);
    const bulbMesh = new THREE.InstancedMesh(plan.lampTall ? new THREE.BoxGeometry(0.34, 0.12, 0.7) : new THREE.SphereGeometry(0.12, 6, 5), lampMat, theme === "ring" ? 96 : 48);
    const lampMax = theme === "ring" ? 96 : 48;
    let lampCount = 0;
    for (let i = 0; i < COURSE.samples.length && lampCount < lampMax && !plan.wild; i += theme === "ring" ? (quality === "low" ? 20 : 14) : quality === "low" ? 16 : 10) {
      const point = COURSE.samples[i]!;
      if (isWet(WATER, point.z, 3) || (plan.tubes && gloomAt(point.s, plan.tubes, COURSE.length) > 0)) continue;
      // The ring road has them on the outside only.
      const side = theme === "ring" ? 1 : i % 20 === 0 ? -1 : 1;
      if (theme === "ring" && atLights(point.s)) continue;
      const out = ROAD_HALF + 0.15;
      dummy.position.set(point.x + point.rx * side * out, lampHigh / 2, point.z + point.rz * side * out);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleMesh.setMatrixAt(lampCount, dummy.matrix);
      const bx = point.x + point.rx * side * (out - lampReach);
      const bz = point.z + point.rz * side * (out - lampReach);
      dummy.position.set(bx, lampHigh - 0.18, bz);
      dummy.updateMatrix();
      bulbMesh.setMatrixAt(lampCount, dummy.matrix);
      if (lampCount < 24) {
        dummy.position.set(bx, 0.08, bz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        pools.setMatrixAt(lampCount, dummy.matrix);
      }
      lampSpots.push({ x: bx, z: bz });
      if (streetLights.length < 2) {
        const lamp = new THREE.PointLight(0xffc57a, 0, 14, 2);
        lamp.position.set(bx, Math.min(4.6, lampHigh - 0.18), bz);
        city.add(lamp);
        streetLights.push(lamp);
      }
      lampCount++;
    }
    poleMesh.count = lampCount;
    bulbMesh.count = lampCount;
    pools.count = Math.min(lampCount, 24);
    poleMesh.instanceMatrix.needsUpdate = true;
    bulbMesh.instanceMatrix.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    city.add(poleMesh, bulbMesh, pools);
    tunnelView = tunnelShade = null;
    if (plan.tubes) {
      const made = buildTunnel(plan.tubes, ROAD_HALF, sampleAt);
      disposables.push(...made.owned);
      lampSpots.push(...made.lamps);
      tunnelView = made.group;
      tunnelShade = made.darken;
      tunnelShade(gloom);
    }


    const bannerTex = makeSignTexture("النهاية", "#12141a", "#f2c14e");
    const bannerMat = new THREE.MeshStandardMaterial({
      map: bannerTex ?? undefined,
      color: bannerTex ? 0xffffff : 0xf2c14e,
      roughness: 0.55,
    });
    disposables.push(bannerMat);
    const gate = sampleAt(0);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_HALF * 1.7, 1.15), bannerMat);
    banner.position.set(gate.x, 3.2, gate.z);
    banner.rotation.y = gate.yaw;
    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), mat(0xf2c14e, 0.4, 0.35));
    poleL.position.set(gate.x - gate.rx * (ROAD_HALF - 0.4), 2.1, gate.z - gate.rz * (ROAD_HALF - 0.4));
    const poleR = poleL.clone();
    poleR.position.set(gate.x + gate.rx * (ROAD_HALF - 0.4), 2.1, gate.z + gate.rz * (ROAD_HALF - 0.4));
    const bar = solidBox(ROAD_HALF * 2.1, 0.16, 0.16, 0xf2c14e, 0.4, 0.35);
    bar.position.set(gate.x, 4.15, gate.z);
    bar.rotation.y = gate.yaw;
    raceGate = new THREE.Group();
    raceGate.add(banner, poleL, poleR, bar);
    raceGate.visible = playMode === "race";
    city.add(raceGate);

    const kinds = ["bump", "cat"] as const;
    let hazardNo = 0;
    for (let s = 42; s < COURSE.length - 28; s += 70) {
      // Nobody puts a bump on the ring road.
      if (atLights(s) || theme === "ring" || theme === "desert" || theme === "salah" || theme === "airport" || plan.tubes || (plan.wild && hazardNo++ % 2 === 0)) continue;
      const kind = plan.wild ? "cat" : kinds[hazardNo % 2]!;
      hazardNo++;
      const point = sampleAt(s);
      if (isWet(WATER, point.z, 6)) continue;
      const side = ((hazardNo % 5) - 2) * ROAD_HALF * 0.22;
      const group = new THREE.Group();
      if (kind === "bump") {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.55), mat(0xf0c014, 0.55));
        stripe.position.y = 0.07;
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.16), mat(0x1a1a1a, 0.7));
        band.position.y = 0.1;
        group.add(stripe, band);
      } else {
        const fur = mat(0xd7a57a, 0.65);
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 3, 6), fur);
        body.rotation.z = Math.PI / 2;
        body.position.y = 0.16;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(0xf3c2a5, 0.6));
        head.position.set(0.22, 0.22, 0);
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 4), fur);
        tail.position.set(-0.3, 0.24, 0);
        tail.rotation.z = 0.6;
        group.add(body, head, tail);
      }
      const x = point.x + point.rx * side;
      const z = point.z + point.rz * side;
      group.position.set(x, 0, z);
      group.rotation.y = point.yaw;
      city.add(group);
      hazards.push({
        kind,
        x,
        z,
        yaw: point.yaw,
        radius: kind === "cat" ? 0.42 : 0.85,
        side,
        s,
        mesh: group,
        hitCd: 0,
        flee: 0,
      });
    }

    const cartIcons = { foul: spriteMat(iconTexture("foul")), liver: spriteMat(iconTexture("liver")), koshary: spriteMat(iconTexture("koshary")), fish: spriteMat(iconTexture("fish")), iftar: spriteMat(iconTexture("iftar")), cafe: spriteMat(iconTexture("cafe")) };
    const nameBoard = kosharySign();
    const nameMat = new THREE.MeshStandardMaterial({ map: nameBoard, roughness: 0.5, emissive: new THREE.Color(0xffffff), emissiveMap: nameBoard, emissiveIntensity: 0.22 });
    disposables.push(nameMat);
    if (nameBoard) disposables.push(nameBoard);
    const fishBoard = fishSign();
    const fishMat = new THREE.MeshStandardMaterial({ map: fishBoard, roughness: 0.5, emissive: new THREE.Color(0xffffff), emissiveMap: fishBoard, emissiveIntensity: 0.25 });
    disposables.push(fishMat);
    const tentMap = ramadan ? tentCloth() : null;
    const tentMat = new THREE.MeshStandardMaterial({ map: tentMap, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color(0xffffff), emissiveMap: tentMap, emissiveIntensity: 0.14 });
    disposables.push(tentMat);
    if (tentMap) disposables.push(tentMap);
    const placeFood = (kind: FoodKind, cartS: number, sideSign: number) => {
      // Food stands clear of the service bays, of the water, and of the food before it.
      if (!lively(cartS) || plan.wild) return;
      const room = kind === "fish" || kind === "iftar" || kind === "cafe" ? 9 : 6;
      if (hazards.some((other) => isFood(other.kind) && Math.sign(other.side) === sideSign && Math.abs(loopGap(other.s, cartS, COURSE.length)) < room)) return;
      if (onServiceBay(cartS, COURSE.length) || onServiceBay(cartS - FOOD_BAY_BACK, COURSE.length) || wetAt(cartS, 8) || wetAt(cartS - FOOD_BAY_BACK, 8) || atLights(cartS)) return;
      const point = sampleAt(cartS);
      const side = sideSign * (ROAD_HALF + (kind === "fish" ? 1.78 : 1.72));
      const group = kind === "iftar" ? iftarTable(mat, cartBulbMat, tentMat) : buildFoodCart(kind, mat, cartBulbMat, kind === "fish" ? fishMat : nameMat);
      if (group.userData.shiny) bakeColors(group, bakedMat, group.userData.shiny as THREE.Object3D[]);
      const sign = new THREE.Sprite(cartIcons[kind]);
      sign.position.set(0, kind === "fish" ? 3.5 : kind === "cafe" ? 3.2 : kind === "iftar" ? 2.95 : kind === "koshary" ? 2.86 : 2.62, 0);
      sign.scale.setScalar(0.62);
      group.add(sign);
      const x = point.x + point.rx * side;
      const z = point.z + point.rz * side;
      group.position.set(x, 0.12, z);
      // The fish restaurant opens toward the road. A cart is the same from both sides.
      group.rotation.y = point.yaw + ((kind === "fish" || kind === "cafe") && sideSign < 0 ? Math.PI : 0);
      city.add(group);
      hazards.push({
        kind,
        x,
        z,
        yaw: point.yaw,
        radius: 1,
        side,
        s: point.s,
        mesh: group,
        hitCd: 0,
        flee: 0,
      });
    };
    // Fish is dear, so there are only a few of them: each takes the first free place along its stretch.
    const fishCount = Math.max(1, Math.round(COURSE.length / 330));
    for (let i = 0; i < fishCount; i++) {
      const before = hazards.length;
      const home = ((i + 0.28) * COURSE.length) / fishCount;
      for (let step = 0; step < COURSE.length / fishCount / 4 && hazards.length === before; step++) placeFood("fish", wrapS(home + step * 4), i % 2 ? -1 : 1);
    }
    if (ramadan) {
      const tables = Math.max(2, Math.round(COURSE.length / 150));
      for (let i = 0; i < tables; i++) {
        const before = hazards.length;
        const home = ((i + 0.6) * COURSE.length) / tables;
        for (let step = 0; step < 10 && hazards.length === before; step++) placeFood("iftar", wrapS(home + step * 4), i % 2 ? 1 : -1);
      }
    }
    // The café waits a quarter of a kilometer after the start, and another one half way back.
    if (theme === "country") for (const home of [232, COURSE.length * 0.6]) {
      const before = hazards.length;
      for (let step = 0; step < 14 && hazards.length === before; step++) placeFood("cafe", wrapS(home + step * 3), 1);
    }
    // On the ring road there is one before each station, and one past each exit.
    if (theme === "ring") stationMarks(COURSE.length).forEach((mark, i) => {
      placeFood((["koshary", "foul", "liver"] as const)[i % 3]!, mark + 32, -1);
      placeFood((["foul", "liver", "koshary"] as const)[i % 3]!, mark + 104, 1);
    });
    else for (let s = 30; s < COURSE.length - 18; s += plan.cartGap) {
      placeFood("foul", s, -1);
      placeFood("liver", s + (plan.cartGap > 60 ? 56 : 24), 1);
    }
    // Koshary stands between them, on the left, in the longest free stretch after every second foul cart.
    const kosharyGap = plan.cartGap > 60 ? plan.cartGap : plan.cartGap * 2;
    if (theme !== "ring") for (let s = 30 + plan.cartGap * 0.62; s < COURSE.length - 18; s += kosharyGap) placeFood("koshary", s, -1);
    // Whoever stood there steps aside, to the edge of the sidewalk or along it.
    const seated = new Set<Person>();
    for (const table of hazards) {
      if (table.kind !== "iftar") continue;
      // The neighbours take a seat, on both benches.
      const near = persons.filter((person) => person.spot === "street" && !seated.has(person) && Math.hypot(person.x - table.x, person.z - table.z) < 45).sort((a, b) => Math.hypot(a.x - table.x, a.z - table.z) - Math.hypot(b.x - table.x, b.z - table.z));
      near.slice(0, 5).forEach((person, i) => {
        const at = sampleAt(table.s + (i - 2) * 0.72);
        const away = Math.sign(table.side);
        const bench = i % 2 ? -1 : 1;
        const out = table.side + away * bench * 0.68;
        seated.add(person);
        delete person.walk;
        person.x = at.x + at.rx * out;
        person.z = at.z + at.rz * out;
        person.yaw = Math.atan2(away * bench * at.rx, away * bench * at.rz);
      });
    }
    for (const person of persons) {
      if (person.walk || seated.has(person)) continue;
      const stall = hazards.find((item) => isFood(item.kind) && Math.hypot(item.x - person.x, item.z - person.z) < (item.kind === "fish" || item.kind === "iftar" || item.kind === "cafe" ? 2.6 : 1.5));
      if (!stall) continue;
      const at = sampleAt(stall.s + (stall.kind === "fish" || stall.kind === "iftar" || stall.kind === "cafe" ? 2.9 : 1.9));
      const out = Math.sign(stall.side) * (ROAD_HALF + 0.8 + rand() * 0.9);
      person.x = at.x + at.rx * out;
      person.z = at.z + at.rz * out;
    }

    mergeStatic(city, [...streetMoving, ...hazards.filter((hazard) => !isFood(hazard.kind)).map((hazard) => hazard.mesh)]);
    // The long road is cut into pieces of a hundred meters, and only what is near and in view is drawn.
    if (outside()) chunkMeshes(city, trackId === "ezba" || trackId === "desert" ? 160 : 100, [...streetMoving, ...hazards.map((hazard) => hazard.mesh)]);

    // Added after the rest was joined: its light is painted on, and its pieces are culled one by one.
    if (tunnelView) city.add(tunnelView);
    airport = null;
    karta = newKarta();
    if (plan.gates) {
      airport = buildAirport(plan.gates, ROAD_HALF, sampleAt);
      airport.lower(0, 0);
      airport.lower(1, 0);
      city.add(airport.group);
      disposables.push(...airport.owned);
    }
    if (street.citadel) {
      const made = buildCitadel();
      made.mesh.position.set(street.citadel.x, 0, street.citadel.z);
      // It lies along the road and shows its gate to it.
      made.mesh.rotation.y = street.citadel.yaw + Math.PI / 2;
      city.add(made.mesh);
      disposables.push(...made.owned);
    }

    lights = null;
    if (street.signals.length) {
      lights = buildSignals(street.signals, ROAD_HALF, LINE_BACK, sampleAt, mat);
      mergeStatic(lights.still);
      city.add(lights.group, lights.still);
      disposables.push(...lights.owned);
    }
    ramadanGlow = null;
    if (pickups) {
      scene.remove(pickups.group);
      pickups.dispose();
      pickups = null;
    }
    if (ramadan) {
      const made = buildRamadan(COURSE.length, ROAD_HALF, sampleAt, (s) => wetAt(s, 2));
      city.add(made.group);
      disposables.push(...made.owned);
      ramadanGlow = made.glow;
      pickups = makePickups(clamp(Math.round(COURSE.length / 90), 6, 24));
      pickups.group.visible = false;
      scene.add(pickups.group);
    }

    // The pyramids are seen from the far end of their street.
    viewFar = theme === "haram" ? 560 : WATER || theme === "airport" ? 420 : theme === "desert" ? 460 : plan.tubes || theme === "salah" ? 340 : theme === "ring" ? 360 : 240;
    setView();
    waterMove = null;
    if (WATER) {
      const zone = WATER;
      const all = COURSE.samples;
      const crossings = all.flatMap((point, i) => {
        const next = all[(i + 1) % all.length]!;
        return isWet(zone, point.z) !== isWet(zone, next.z) ? [{ x: (point.x + next.x) / 2, z: Math.abs(point.z - zone.to) < Math.abs(point.z - zone.from) ? zone.to : zone.from }] : [];
      });
      const buoys = all.flatMap((point, i) => (i % 5 === 0 && isWet(zone, point.z, -12) ? ([-1, 1] as const).map((side) => ({ x: point.x + point.rx * side * (ROAD_HALF + 0.3), z: point.z + point.rz * side * (ROAD_HALF + 0.3), side })) : []));
      const made = buildWater(zone, crossings, ROAD_HALF, buoys, mat);
      mergeStatic(made.still);
      city.add(made.group);
      disposables.push(...made.owned);
      waterMove = made.move;
    }
    if (theme === "haram") {
      const gate = sampleAt(COURSE.length * GATE_SHARE);
      const giza = buildGiza(gate, Math.atan2(gate.rx, gate.rz), ROAD_HALF);
      city.add(giza.group);
      disposables.push(...giza.owned);
    }

    cityOwned = disposables.splice(cityMark);
    applyAtmosphere();
  }
  buildCity();
  weather.set(weatherId, quality === "low");

  let cheer = 0;
  let lastWalk = 0;
  const crowdFocus = { x: 0, z: 0, active: false };
  const rig = new THREE.Group();
  const pose = new THREE.Group();
  const bodyP = new THREE.Group();
  const headP = new THREE.Group();
  const armLP = new THREE.Group();
  const armRP = new THREE.Group();
  const armLTip = new THREE.Object3D();
  const armRTip = new THREE.Object3D();
  const pantsP = new THREE.Object3D();
  const hairP = new THREE.Object3D();
  armLTip.position.y = -0.13;
  armRTip.position.y = -0.13;
  pantsP.position.y = -0.16;
  hairP.position.set(0, 0.6, 0.02);
  armLP.add(armLTip);
  armRP.add(armRTip);
  pose.add(bodyP, headP, armLP, armRP, pantsP, hairP);
  rig.add(pose);

  function layoutPeople() {
    const t = performance.now() * 0.001;
    const excited = cheer > 0;
    const walked = Math.min(0.1, Math.max(0, t - lastWalk));
    lastWalk = t;
    for (let i = 0; i < persons.length; i++) {
      const p = persons[i]!;
      const away = cast?.shown.has(`street${i}`) ? 0.0001 : 1;
      let stride = 0;
      if (p.walk) {
        const far = crowdFocus.active && Math.hypot(p.x - crowdFocus.x, p.z - crowdFocus.z) > 90;
        p.walk.s += p.walk.speed * walked;
        if (!far) {
          const at = sampleAt(((p.walk.s % COURSE.length) + COURSE.length) % COURSE.length);
          p.x = at.x + at.rx * p.walk.out;
          p.z = at.z + at.rz * p.walk.out;
          p.yaw = Math.atan2(at.tx * p.walk.speed, at.tz * p.walk.speed);
        }
        stride = Math.sin(t * 7.5 * Math.abs(p.walk.speed) + p.phase);
      }
      const step = Math.sin(t * (excited ? 7 : 1.7) + p.phase);
      let bob = 0;
      let lean = 0;
      let sway = 0;
      let swingL = 0;
      let swingR = 0;
      let liftL = 0.12;
      let liftR = -0.12;
      if (p.spot === "balcony") {
        lean = -0.22 - (excited ? 0.16 : 0);
        const flap = Math.sin(t * (excited ? 9 : 2.2) + p.phase);
        liftL = -1.15 - (excited ? 0.35 : 0.2) * flap;
        liftR = excited ? 1.05 + 0.3 * Math.sin(t * 9 + p.phase + 1.2) : 0.25;
        swingL = flap * (excited ? 0.45 : 0.12);
        swingR = excited ? -flap * 0.35 : 0.05;
        bob = excited ? Math.abs(flap) * 0.05 : 0;
      } else {
        bob = Math.abs(step) * (excited ? 0.07 : 0.02);
        sway = step * (excited ? 0.07 : 0.025);
        swingL = step * (excited ? 0.85 : 0.25);
        swingR = -swingL;
        if (p.walk) {
          bob = Math.abs(stride) * 0.045;
          sway = stride * 0.05;
          swingL = stride * 0.8;
          swingR = -swingL;
        }
        if (crowdFocus.active) {
          const watch = Math.hypot(p.x - crowdFocus.x, p.z - crowdFocus.z);
          if (watch < 16) {
            lean = 0.16;
            liftL = p.phase > 3 ? -1.25 : -0.35;
            liftR = p.phase > 2 ? 1.2 : 0.2;
            bob += 0.03;
          }
        }
        if (excited) {
          liftL = -1.25 - step * 0.25;
          liftR = 1.25 + step * 0.25;
        }
        if (crowdFocus.active) {
          const dx = p.x - crowdFocus.x;
          const dz = p.z - crowdFocus.z;
          const near = Math.hypot(dx, dz);
          if (near < 3.6) {
            const push = (3.6 - near) / 3.6;
            bob += push * 0.12;
            sway += push * 0.12;
            liftL = -1.15 - push;
            liftR = 1.15 + push;
            rig.position.set(p.x + (dx / (near || 1)) * push * 0.9, p.y + bob, p.z + (dz / (near || 1)) * push * 0.35);
            rig.scale.setScalar(p.scale * away);
            rig.rotation.set(0, p.yaw, sway);
            pose.rotation.x = lean;
            bodyP.position.set(0, 0, 0);
            bodyP.rotation.set(0, 0, 0);
            headP.position.set(0, 0.48, 0.02);
            headP.rotation.set(Math.sin(t * 1.3 + p.phase) * 0.08, Math.sin(t * 0.6 + p.phase) * 0.25, 0);
            armLP.position.set(-0.18, 0.4, 0);
            armRP.position.set(0.18, 0.4, 0);
            armLP.rotation.set(swingL, 0, liftL);
            armRP.rotation.set(swingR, 0, liftR);
            rig.updateMatrixWorld(true);
            bodies.setMatrixAt(i, bodyP.matrixWorld);
            heads.setMatrixAt(i, headP.matrixWorld);
            armsL.setMatrixAt(i, armLTip.matrixWorld);
            armsR.setMatrixAt(i, armRTip.matrixWorld);
            pants.setMatrixAt(i, pantsP.matrixWorld);
            hair.setMatrixAt(i, hairP.matrixWorld);
            continue;
          }
        }
      }
      pantsP.rotation.x = stride * 0.42;
      rig.position.set(p.x, p.y + bob, p.z);
      rig.scale.setScalar(p.scale * away);
      rig.rotation.set(0, p.yaw, sway);
      pose.rotation.x = lean;
      bodyP.position.set(0, 0, 0);
      bodyP.rotation.set(0, 0, 0);
      headP.position.set(0, 0.48, 0.02);
      headP.rotation.set(Math.sin(t * 1.3 + p.phase) * 0.08 + lean * 0.15, Math.sin(t * 0.6 + p.phase) * 0.18, 0);
      armLP.position.set(-0.18, 0.4, 0);
      armRP.position.set(0.18, 0.4, 0);
      armLP.rotation.set(swingL, 0, liftL);
      armRP.rotation.set(swingR, 0, liftR);
      rig.updateMatrixWorld(true);
      bodies.setMatrixAt(i, bodyP.matrixWorld);
      heads.setMatrixAt(i, headP.matrixWorld);
      armsL.setMatrixAt(i, armLTip.matrixWorld);
      armsR.setMatrixAt(i, armRTip.matrixWorld);
      pants.setMatrixAt(i, pantsP.matrixWorld);
      hair.setMatrixAt(i, hairP.matrixWorld);
    }
    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    armsL.instanceMatrix.needsUpdate = true;
    armsR.instanceMatrix.needsUpdate = true;
    pants.instanceMatrix.needsUpdate = true;
    hair.instanceMatrix.needsUpdate = true;
  }
  layoutPeople();

  const rivals: Actor[] = [];
  let player: Actor | null = null;
  type TrafficCar = {
    root: THREE.Object3D;
    wheels: Wheel[];
    along: number;
    lane: number;
    home: number;
    speed: number;
    cruise: number;
    halfLong: number;
    halfWide: number;
    closeCd: number;
    hitCd: number;
    brushed: boolean;
    /** One of a wedding. It is not replaced, and does not come back. */
    party?: boolean;
    /** Seconds left of making room after a horn. */
    /** Seconds before it may change its lane again. */
    swap?: number;
    yieldFor: number;
    /** The name of your driver, when this tuk is yours. */
    ours: string;
  };
  const traffic: TrafficCar[] = [];
  // Shared by all street traffic. Its colors are on the vertices.
  disposables.push(bakedMat);
  let poacher: Actor | null = null;
  let poachCd = 0;
  let poacherHitCd = 0;
  /** Riders who told the rival no. */
  const loyal = new Set<LiveOffer>();
  let poacherTalk = 0;
  let poacherPrey: LiveOffer | null = null;
  let poacherHonk = 3;
  const TRAFFIC_IDS = ["car-city", "car-taxi", "moto-work"];
  const trafficIds = () => RACE_TRACKS.find((track) => track.id === trackId)?.traffic ?? TRAFFIC_IDS;
  let showcase: { root: THREE.Group; wheels: Wheel[]; live?: CharacterAnimator; kind: VehicleId; who: RiderId; variant: string } | null = null;

  function dropShowcase() {
    if (!showcase) return;
    const shared = new Set(mats.values());
    showcase.root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (child instanceof THREE.SkinnedMesh) child.skeleton.dispose();
      if (!mesh.userData.keepGeometry) mesh.geometry?.dispose();
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        if (!material || shared.has(material as THREE.MeshStandardMaterial)) continue;
        const mapped = material as THREE.MeshStandardMaterial;
        mapped.map?.dispose();
        material.dispose();
      }
    });
    scene.remove(showcase.root);
    showcase = null;
  }

  /** Where the vehicle stands in the picture, out of the way of the keys: shares of the screen, minus is to the right and down. */
  const lookAside = (page: string) => (viewH > viewW ? { x: 0, y: 0.05 } : page === "home" ? { x: -0.16, y: 0.06 } : page === "ride" ? { x: -0.13, y: 0.25 } : page === "road" ? { x: 0.1, y: 0.25 } : { x: 0, y: 0 });
  let asideX = -0.16;
  let asideY = 0.06;

  function parkShowcase() {
    const working = playMode === "taxi";
    const kit = playMode === "taxi" ? taxiKit() : variantById(variantId);
    const look = `${kit.id}/${driverNow().id}/${driverNow().shirt}/${inTale() ? 0 : rankNow().level}/${kit.box ?? ""}/${working ? `${workshop.paint}/${workshop.sticker}/${workshop.parts.speaker}/${workshop.parts.lights}/${JSON.stringify(profile.accounts[job].upgrades)}` : ""}`;
    if (!showcase || showcase.kind !== kit.family || showcase.who !== rider || showcase.variant !== look) {
      dropShowcase();
      const built = buildVehicle(kit.family, rider, kit, true);
      if (working) dressRide(built);
      scene.add(built.root);
      showcase = { root: built.root, wheels: built.wheels, live: built.rider.live, kind: kit.family, who: rider, variant: look };
    }
    const ahead = new THREE.Vector3();
    camera.getWorldDirection(ahead);
    ahead.y = 0;
    if (ahead.lengthSq() < 1e-6) ahead.set(0, 0, -1);
    ahead.normalize();
    const dist = (viewH > viewW ? 7.4 : 4.3) + (kit.family === "bus" ? 3.2 : kit.family === "car" ? 0.8 : 0);
    showcase.root.position.copy(camera.position).addScaledVector(ahead, dist);
    showcase.root.position.y = 0;
    const face = Math.atan2(ahead.x, ahead.z);
    showcase.root.rotation.set(0, face + 0.85 + Math.sin(previewT * 0.35) * 0.5, 0);
    for (const wheel of showcase.wheels) wheel.pivot.rotation.x = previewT * 1.2 * (wheel.roll ?? 1);
  }

  let bloom: ReturnType<typeof makeBloom> | null = null;
  // What the tyres, the pipe and the metal leave behind.
  const skids = makeSkids();
  const puffs = makePuffs();
  scene.add(skids.mesh, puffs.points);
  disposables.push(skids, puffs);
  let tailLamps: ReturnType<typeof rearLamps> | null = null;
  let slipNow = 0;
  let smokeDue = 0;
  let pipeDue = 0;
  let dustDue = 0;
  let scrapeCd = 0;

  /** Metal on stone or on metal. */
  function scrapeAt(x: number, z: number) {
    if (scrapeCd > 0) return;
    scrapeCd = 0.28;
    sparks.burst(x, 0.42, z);
  }

  function driveEffects(me: Actor, dt: number, gas: boolean, braked: boolean, drifting: boolean) {
    scrapeCd = Math.max(0, scrapeCd - dt);
    const [wide, long] = HULL[me.kind];
    const fx = -Math.sin(me.yaw);
    const fz = -Math.cos(me.yaw);
    const twoWheels = me.kind === "scooter" || me.kind === "bicycle";
    const dry = swimNow < 0.3;
    const depth = dry ? skidDepth(me.speed, me.lat, braked, drifting) * (weatherId === "rainy" ? 0.35 : 1) : 0;
    const back = long * 0.62;
    const sides = twoWheels ? [0] : [-1, 1];
    smokeDue = depth > 0.45 ? smokeDue + dt * 15 : 0;
    const smoke = smokeDue >= 1;
    if (smoke) smokeDue -= 1;
    sides.forEach((side, i) => {
      const x = me.x - fx * back - fz * side * wide * 0.78;
      const z = me.z - fz * back + fx * side * wide * 0.78;
      skids.mark(i, x, z, depth, me.kind === "bus" ? 0.24 : twoWheels ? 0.08 : 0.13);
      if (smoke) puffs.add(x, 0.16, z, trackId === "ezba" ? "soil" : "tyre", depth, fx * me.speed * 0.12, fz * me.speed * 0.12);
    });
    skids.update(dt);
    if (dry && me.kind !== "bicycle") {
      pipeDue += dt * exhaustRate(gas, me.speed, boosting);
      if (pipeDue >= 1) {
        pipeDue %= 1;
        const side = wide * 0.5;
        puffs.add(me.x - fx * (long + 0.05) - fz * side, me.kind === "bus" ? 0.42 : 0.3, me.z - fz * (long + 0.05) + fx * side, "pipe", gas || boosting ? 1 : 0.6, fx * (me.speed * 0.45 - 0.5), fz * (me.speed * 0.45 - 0.5));
      }
    }
    // A little dust behind the wheels, never on a wet road.
    if (dry && weatherId !== "rainy" && Math.abs(me.speed) > 6) {
      dustDue += dt * (trackId === "ezba" ? 11 : 5);
      if (dustDue >= 1) {
        dustDue %= 1;
        const side = (Math.random() * 2 - 1) * wide;
        puffs.add(me.x - fx * long - fz * side, 0.18, me.z - fz * long + fx * side, trackId === "ezba" ? "soil" : "dust", 1, fx * me.speed * 0.2, fz * me.speed * 0.2);
      }
    }
    puffs.update(dt, renderer.domElement.height, 1 - night * 0.55);
  }

  function spawnActor(variant: Variant, who: RiderId, x: number, z: number, cruise: number, isPlayer = false): Actor {
    const built = buildVehicle(variant.family, who, variant, isPlayer);
    for (const wheel of built.wheels) mergeStatic(wheel.pivot, [], true);
    if (!built.root.userData.rig && (variant.family === "tuktuk" || variant.family === "moto" || variant.family === "bus")) built.visual.add(addTailLights(built.root, isPlayer ? tailMat : rearGlowMat));
    scene.add(built.root);
    return {
      kind: variant.family,
      radius: variant.stats.radius,
      x,
      z,
      yaw: 0,
      speed: 0,
      lat: 0,
      root: built.root,
      visual: built.visual,
      wheels: built.wheels,
      rider: built.rider,
      spin: 0,
      baseX: x,
      phase: rand() * Math.PI * 2,
      cruise,
      stats: variant.stats,
      along: 0,
      done: false,
      hit: false,
      stuck: 0,
      hop: 0,
      name: "",
      persona: personaAt(0),
    };
  }

  const foam = makeFoam();
  scene.add(foam.mesh);
  disposables.push(foam);

  /** Puts a vehicle on the slipway or on the water, with its floats out. */
  function floatOn(root: THREE.Object3D, kind: VehicleId, yaw: number, phase: number) {
    let floats = root.userData.floats as THREE.Group | undefined;
    const swim = swimShare(WATER, root.position.z);
    if (floats) floats.visible = swim > 0.02;
    if (!WATER) return;
    const long = HULL[kind][1];
    const front = rideLevel(WATER, root.position.z - Math.cos(yaw) * long);
    const back = rideLevel(WATER, root.position.z + Math.cos(yaw) * long);
    const wave = swim * (WATER.kind === "sea" ? 1 : 0.45);
    const clock = streetClock * 1.7 + phase;
    root.position.y += (front + back) / 2 + wave * Math.sin(clock) * 0.06;
    root.rotation.order = "YXZ";
    root.rotation.set(Math.atan2(front - back, long * 2) + wave * Math.sin(clock * 0.83) * 0.045, yaw, wave * Math.cos(clock * 0.71) * 0.05);
    if (swim <= 0.02) return;
    if (!floats) {
      floats = buildFloats(HULL[kind], mat);
      root.userData.floats = floats;
      root.add(floats);
    }
    floats.visible = true;
    floats.scale.set(0.4 + swim * 0.6, 0.2 + swim * 0.8, 0.4 + swim * 0.6);
  }

  let swimNow = 0;
  let foamCd = 0;
  let waterTalkCd = 0;
  let waterTurn = 0;

  /** The moment of going in or out, and the white trail between them. */
  function swimAlong(me: Actor, dt: number) {
    const before = swimNow;
    swimNow = swimShare(WATER, me.z);
    foam.step(dt);
    waterTalkCd = Math.max(0, waterTalkCd - dt);
    if (!WATER) return;
    const fx = -Math.sin(me.yaw);
    const fz = -Math.cos(me.yaw);
    const into = before < 0.5 && swimNow >= 0.5;
    const outOf = before >= 0.5 && swimNow < 0.5;
    if (into || outOf) {
      const [wide, long] = HULL[me.kind];
      foam.splash(me.x + fx * long, me.z + fz * long, 0.6 + Math.min(1, Math.abs(me.speed) / 14));
      foam.splash(me.x + fx * long * 0.4, me.z + fz * long * 0.4, 0.5 + wide * 0.4);
      noiseBurst(0.5, 0.12, 900);
      noiseBurst(0.7, 0.07, 420, 0.12);
      if (into) shout("بتعوم! كمّل بنزين عادي", 1.4);
      const rider = aboard()[0] ?? (passenger?.phase === "sit" && passenger.voice !== "crate" ? { woman: passenger.voice === "woman" } : null);
      const stranger = !!guest();
      if (waterTalkCd <= 0 && bubbleLeft <= 0) {
        waterTalkCd = 26;
        waterTurn += 1;
        const voice: RiderVoice = rider?.woman ? "woman" : "man";
        const answer = WATER_LINES.driver[waterTurn % WATER_LINES.driver.length]!;
        if (rider && !stranger) {
          const list = into ? WATER_LINES.in[voice] : WATER_LINES.out[voice];
          const words = list[waterTurn % list.length]!;
          speakPassenger(words, voice, talkHold(words), into ? "mad" : "glad");
          if (into) reply = { said: answer, left: talkHold(words) };
        } else if (into) say(answer);
      }
    }
    foamCd -= dt;
    if (swimNow > 0.5 && Math.abs(me.speed) > 1 && foamCd <= 0) {
      foamCd = 0.085;
      const [wide, long] = HULL[me.kind];
      const way = Math.sign(me.speed);
      for (const side of [-1, 1]) foam.trail(me.x - fx * long * way - fz * side * wide, me.z - fz * long * way + fx * side * wide, -fz * side * 0.7, fx * side * 0.7, 0.5 + wide * 0.5);
    }
  }

  /** The springs of each vehicle, and where its last bump was. */
  const weights = new WeakMap<Actor, { pitch: Spring; roll: Spring; bumpAt: number; level: number[] }>();
  const weightOf = (actor: Actor) => {
    let weight = weights.get(actor);
    if (!weight) weights.set(actor, (weight = { pitch: newSpring(), roll: newSpring(), bumpAt: -99, level: actor.wheels.map((wheel) => wheel.pivot.position.y) }));
    return weight;
  };

  function syncActor(actor: Actor, dt: number, steerVisual: number, boosted = false, sliding = false) {
    actor.root.position.set(actor.x, actor.hop, actor.z);
    actor.hop = Math.max(0, actor.hop - dt * 1.6);
    actor.root.rotation.set(0, actor.yaw, 0);
    floatOn(actor.root, actor.kind, actor.yaw, actor.phase);
    const rigged = actor.root.userData.rig as TukRig | undefined;
    // A two-wheeler leans into the bend as a whole. On the rest only the body leans, so the wheels stay on the road.
    const twoWheels = actor.kind === "scooter" || actor.kind === "bicycle";
    const weight = weightOf(actor);
    const accel = clamp((actor.speed - (actor.lastSpeed ?? actor.speed)) / Math.max(dt, 0.001), -22, 22);
    actor.lastSpeed = actor.speed;
    const { stiff, damp } = SPRINGS[actor.kind];
    const dip = stepSpring(weight.pitch, leanForward(actor.kind, accel, boosted), stiff, damp, dt);
    const sway = stepSpring(weight.roll, leanOut(actor.kind, steerVisual, actor.speed, sliding), stiff * 0.6, damp, dt);
    const tilt = !rigged ? -sway : twoWheels ? clamp(steerVisual, -1.2, 1.2) * 0.32 * Math.min(1, Math.abs(actor.speed) / 7) : 0;
    actor.visual.rotation.z = THREE.MathUtils.damp(actor.visual.rotation.z, tilt, 5, dt);
    actor.spin -= (actor.speed / 0.36) * dt;
    const way = -actor.spin * 0.36;
    actor.wheels.forEach((w, i) => {
      w.pivot.rotation.x = w.roll ? -actor.spin * (0.36 / w.radius) * w.roll : actor.spin;
      // The front wheel meets the bump first, and the back one a moment later.
      const since = way - weight.bumpAt - (/Back/.test(w.pivot.name) ? 1.9 : 0);
      w.pivot.position.y = weight.level[i]! + wheelLift(way, i, since / 0.9) * (rigged ? 1 : 0.5);
    });
    if (!rigged) actor.visual.rotation.x = -dip;
    if (rigged) {
      const side = rigged.facesPlusZ ? 1 : -1;
      for (const part of rigged.steer) part.rotation.y = THREE.MathUtils.damp(part.rotation.y, steerVisual * (twoWheels ? 0.3 : actor.kind === "moto" ? 0.36 : 0.5), 9, dt);
      rigged.body.rotation.x = dip * side;
      rigged.body.rotation.z = sway * side;
      const crank = actor.root.userData.crank as THREE.Object3D | undefined;
      if (crank) {
        // One turn of the pedals for every four and a half meters, and the feet stay on them.
        const turns = (-actor.spin * 0.36) / 4.5;
        crank.rotation.x = turns * Math.PI * 2 * side;
        for (const pedal of crank.children) if (pedal.name.startsWith("Pedal")) pedal.rotation.x = -crank.rotation.x;
        actor.rider.live?.scrub(turns);
      }
    }
    const ride = actor.rider;
    const moving = Math.min(1, Math.abs(actor.speed) / 4);
    const pedal = actor.spin;
    ride.root.position.y = ride.baseY + Math.sin(pedal * 2) * 0.025 * moving;
    ride.head.rotation.y = THREE.MathUtils.damp(ride.head.rotation.y, -steerVisual * 0.35, 8, dt);
    ride.head.rotation.x = Math.sin(performance.now() * 0.003 + actor.phase) * 0.06;
    if (actor.kind === "bicycle") {
      ride.legL.rotation.x = Math.sin(pedal) * 0.85;
      ride.legR.rotation.x = Math.sin(pedal + Math.PI) * 0.85;
      ride.armL.rotation.x = -0.7;
      ride.armR.rotation.x = -0.7;
      ride.armL.rotation.z = 0.35;
      ride.armR.rotation.z = -0.35;
    } else if (actor.kind === "scooter" || actor.kind === "moto") {
      ride.armL.rotation.x = -0.9;
      ride.armR.rotation.x = -0.9;
      ride.armL.rotation.z = 0.42 + steerVisual * 0.12;
      ride.armR.rotation.z = -0.42 + steerVisual * 0.12;
      ride.legL.rotation.x = 0.6 + Math.sin(pedal) * 0.1 * moving;
      ride.legR.rotation.x = 0.25;
    } else {
      ride.armL.rotation.x = -0.45 + steerVisual * 0.25;
      ride.armR.rotation.x = -0.45 - steerVisual * 0.25;
      ride.armL.rotation.z = 0.5;
      ride.armR.rotation.z = -0.5;
      ride.legL.rotation.x = 1.15;
      ride.legR.rotation.x = 1.15;
    }
  }

  function pressed(code: string) {
    if (probeKeys) return probeKeys.includes(code);
    return keys.has(code);
  }

  function say(text: string, hold = 1.35) {
    if (sayCd > 0) return;
    sayCd = 1.7;
    const voice = driverVoice();
    // What people say is heard and never written. Only news with a name or a place in it has no recording.
    if (!CLIPS.has(clipName(voice, text))) shout(text, hold);
    // The driver never talks over the rider.
    else if (bubbleLeft <= 0) speak(text, voice, "talk", "driver");
  }

  const driverVoice = (): RiderVoice => (driverNow().gender === "girl" ? "woman" : "man");

  /** Every person has a voice of their own, and whoever talks to the driver never sounds like the driver. */
  function voiceOf(voice: RiderVoice, who: string) {
    const own = driverNow().voice;
    if (who === "driver") return own;
    // A little girl, whoever is at the wheel.
    if (who === CAST.bisan.name) return { pitch: 1.3, pace: 1.06 };
    // These guests were recorded by other people, so they already sound like nobody else.
    if (riderFrom(who) === "foreign" || (riderFrom(who) === "gulf" && voice === "man")) return { pitch: who.length % 2 ? 1 : 1.05, pace: 1 };
    return { pitch: personPitch(who, voice === driverVoice() ? own.pitch : null), pace: 1 };
  }

  /** A recorded line when there is one. Otherwise the phone reads it, spelled the way Cairo says it. */
  function speak(text: string, voice: RiderVoice, mood: "talk" | "mad" | "glad" | "rush", who: "driver" | "other" | (string & {}) = "other") {
    if (voice === "crate") return;
    const clip = clipName(voice, text);
    try {
      if (CLIPS.has(clip)) {
        void playClip(clip, voiceOf(voice, who), who !== "driver");
        return;
      }
      if (muted || typeof speechSynthesis === "undefined") return;
      const woman = voice === "woman";
      const english = /^[^\u0600-\u06ff]+$/.test(text);
      const voices = speechSynthesis.getVoices();
      const picked = english ? voices.find((item) => item.lang.startsWith("en")) : chooseVoice(voices, woman);
      if (!picked) return;
      // Only Egyptian gets the Egyptian spelling.
      const plain = english || riderFrom(who) !== "egypt";
      const uttered = new SpeechSynthesisUtterance(plain ? text : masri(text));
      uttered.voice = picked;
      uttered.lang = picked.lang;
      uttered.pitch = clamp((woman ? 1.16 : 0.9) * voiceOf(voice, who).pitch + (mood === "mad" ? 0.06 : 0), 0.3, 1.9);
      uttered.rate = mood === "rush" || mood === "mad" ? 1.15 : 1.04;
      speechSynthesis.cancel();
      speechSynthesis.speak(uttered);
    } catch {
      /* no voice on this device */
    }
  }

  const clipSounds = makeClipCache<Promise<AudioBuffer | null>>();
  const myVoices = openVoices();
  const OWN = { pitch: 1, pace: 1 };
  let clipNow: AudioBufferSourceNode | null = null;
  let clipTurn = 0;
  /** When the line being said is over. */
  let clipEnds = 0;

  function loadClip(ctx: AudioContext, name: string) {
    let sound = clipSounds.get(name);
    if (!sound) {
      sound = fetch(`/voices/${name}.mp3`)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => {
          clipSounds.drop(name);
          return null;
        });
      clipSounds.set(name, sound);
    }
    return sound;
  }

  /** The player's own take of a line, when there is one. */
  function loadMine(ctx: AudioContext, name: string) {
    const key = `mine ${name}`;
    let sound = clipSounds.get(key);
    if (!sound) {
      sound = myVoices.get(name).then((take) => {
        if (!take) return null;
        const buffer = ctx.createBuffer(1, take.pcm.length, take.rate);
        buffer.getChannelData(0).set(Float32Array.from(take.pcm, (one) => one / 32768));
        return buffer;
      });
      clipSounds.set(key, sound);
    }
    return sound;
  }

  async function playClip(name: string, person: { pitch: number; pace: number }, rider = true) {
    ensureAudio();
    const ctx = audioCtx;
    if (!ctx) return;
    const turn = ++clipTurn;
    const mine = rider && myVoices.has(name) ? await loadMine(ctx, name) : null;
    const buffer = mine ?? (await loadClip(ctx, name));
    // His own voice is left as it is.
    if (mine) person = OWN;
    // A newer line, or a slow connection, makes this one pointless.
    if (!buffer || turn !== clipTurn || ctx.state === "closed") return;
    try {
      clipNow?.stop();
    } catch {
      /* already over */
    }
    const source = ctx.createBufferSource();
    const spoken = stretchVoice(buffer.getChannelData(0), buffer.sampleRate, person.pitch / person.pace);
    const shaped = ctx.createBuffer(1, spoken.length, buffer.sampleRate);
    shaped.getChannelData(0).set(spoken);
    source.buffer = shaped;
    source.playbackRate.value = person.pitch;
    const gain = ctx.createGain();
    gain.gain.value = 1.1;
    source.connect(gain);
    gain.connect(gateOf(ctx));
    source.start();
    clipNow = source;
    clipEnds = ctx.currentTime + shaped.duration / person.pitch;
  }

  /** A short notice on the screen. Spoken lines do not go here. */
  function shout(text: string, hold = 1.35) {
    phrase.classList.remove("count");
    phrase.textContent = text;
    phrase.classList.add("show");
    phraseTimer = hold;
  }

  /** How long the line being spoken still has to run. */
  let bubbleLeft = 0;
  let commentCd = 0;
  let mood = MOOD_START;
  let sense = newSense();
  const overTuk = new THREE.Vector3();

  function hush() {
    bubbleLeft = 0;
  }

  /** Times the talk, and keeps the mood face on the tuk as it moves across the screen. */
  function placeTalk(dt: number) {
    commentCd = Math.max(0, commentCd - dt);
    if (bubbleLeft > 0) {
      bubbleLeft -= dt;
      if (bubbleLeft <= 0) hush();
    }
    const riding = playMode === "taxi" && ((taxiStep === "drop" && passenger?.phase === "sit" && passenger.voice !== "crate") || aboard().length > 0);
    face.classList.toggle("is-hidden", !riding);
    if (!player || !riding) return;
    camera.updateMatrixWorld();
    if (dash.camera === "hood" || dash.camera === "cabin") {
      // The vehicle is behind this camera, so the face stays in the middle of the screen.
      const icon = moodFace(mood);
      if (face.textContent !== icon) face.textContent = icon;
      face.style.transform = `translate(${Math.round(viewW / 2 + 70)}px, ${Math.round(viewH * 0.5)}px)`;
      return;
    }
    overTuk.set(player.x, lineJob() && playMode === "taxi" ? 2.9 : 2.15, player.z).project(camera);
    const x = (overTuk.x * 0.5 + 0.5) * viewW;
    const y = (0.5 - overTuk.y * 0.5) * viewH;
    const icon = moodFace(mood);
    if (face.textContent !== icon) face.textContent = icon;
    face.style.transform = `translate(${Math.round(x + 48)}px, ${Math.round(y + 26)}px)`;
  }

  /** A hard brake or a bump: everyone grabs on once, then sits back. */
  function startle(crash = false) {
    const rider = skin?.actor;
    if (rider?.playing === "sit") rider.play("react", 0.25, true, () => rider.play("sit"));
    // The driver keeps the handlebar unless it was a real crash.
    const driver = player?.rider.live;
    if (crash && driver?.playing === "sit_drive" && player?.kind !== "bus") driver.play("react", 0.25, true, () => driver.play("sit_drive"));
    castJolt = 0.9;
  }

  /** Mood always reacts. Words wait for the last comment to settle. */
  function feelRide(event: RideEvent) {
    const crowd = aboard();
    const onLine = crowd.length > 0 ? crowd : null;
    if (!onLine && (!active || !passenger || passenger.phase !== "sit")) return;
    const type = onLine || !active ? "normal" : riderType(active.name, active.perk);
    const voice = onLine ? (onLine[Math.floor(Math.random() * onLine.length)]!.woman ? "woman" : "man") : (passenger?.voice ?? "man");
    const jolt = event === "brake" || event === "hit" || event === "bump";
    if (jolt || event === "turn") startle(event === "hit");
    const after = shiftMood(mood, type, event);
    mood += (after - mood) * (jolt ? joltShare(workshop.parts) : 1);
    if (event === "slow" || event === "wait" || event === "bump" || commentCd > 0) return;
    if (event === "smooth" && mood < 62) return;
    const visitor = guest();
    if (visitor) {
      const happy = event === "smooth" || (event === "nitro" && type === "hurry");
      banter(visitor.name, happy ? "thrill" : "scare", voice, happy ? "glad" : "mad");
      return;
    }
    const words = rideLine(voice, event, type === "hurry", Math.floor(Math.random() * 60), job);
    if (!words) return;
    const glad = event === "smooth" || (event === "nitro" && type === "hurry");
    speakPassenger(words, voice, COMMENT_HOLD, glad ? "glad" : "mad");
    if (!glad && Math.random() < 0.6) answer("sorry", voice);
  }

  function speakPassenger(text: string, voice: RiderVoice, hold = 1.7, mood: "talk" | "mad" | "glad" | "rush" = "talk") {
    reply = null;
    bubbleLeft = Math.max(hold, COMMENT_HOLD);
    commentCd = COMMENT_GAP;
    if (voice === "crate") {
      tone(mood === "mad" ? 140 : 220, 0.12, "square", 0.04);
      return;
    }
    speak(text, voice, mood, taxiStep === "line" ? `${voice}${offerSeed + taxiDrops}` : (active?.name ?? voice));
  }

  /** What was already said on this trip, and whose turn it is among the jokes. */
  const heard = new Set<string>();
  let banterTurn = Math.floor(Math.random() * 60);
  let banterCd = 0;

  /** One joke or question with its answer. False when this rider has nothing new to say about it. */
  function banter(name: string, when: TalkTime, voice: RiderVoice, mood: "talk" | "mad" | "glad" = "talk") {
    if (voice === "crate") return false;
    const talk = pickBanter(name, when, banterTurn, heard, driverVoice(), voice, { giza: taxiStep === "drop" && !!active?.giza, cairo: inCairo(trackId), ride: job });
    if (!talk) return false;
    banterTurn += 1;
    heard.add(talk.key);
    banterCd = 13;
    const hold = talkHold(talk.rider);
    speakPassenger(talk.rider, voice, hold, mood);
    reply = { said: talk.driver, left: hold };
    return true;
  }
  /** The guest on board, who does not speak Egyptian. */
  const guest = () => (taxiStep !== "line" && active && !active.haul && riderFrom(active.name) !== "egypt" ? active : null);

  /** The rider speaks first, and the driver answers when that line is over. */
  function chat(kind: TalkKind, voice: RiderVoice) {
    const visitor = guest();
    if (visitor) {
      banter(visitor.name, kind === "thrill" ? "thrill" : kind === "fear" ? "scare" : "ride", voice, kind === "thrill" ? "glad" : "mad");
      return;
    }
    const talk = pickDialogue(kind, Math.floor(Math.random() * 60), driverVoice(), voice, job === "scooter");
    if (talk.rider) speakPassenger(talk.rider, voice, COMMENT_HOLD, kind === "thrill" ? "glad" : "mad");
    reply = { said: talk.driver, left: talk.rider ? COMMENT_HOLD + 0.1 : 0.1 };
  }

  /** The driver answers what the rider has just said. */
  function answer(kind: TalkKind, voice: RiderVoice, wait = COMMENT_HOLD + 0.1) {
    if (voice === "crate") return;
    reply = { said: pickDialogue(kind, Math.floor(Math.random() * 60), driverVoice(), voice).driver, left: wait };
  }

  function runReply(dt: number) {
    if (!reply) return;
    reply.left -= dt;
    // Nobody is cut off in the middle of a sentence.
    if (reply.left > 0 || (audioCtx?.state === "running" && audioCtx.currentTime < clipEnds)) return;
    const { said } = reply;
    reply = null;
    bubbleLeft = talkHold(said);
    commentCd = Math.max(commentCd, COMMENT_HOLD + 1);
    speak(said, driverVoice(), "talk", "driver");
  }

  /** Quick left and right. Some riders laugh and pay for more, others hold on and pray. */
  function feelSwerve() {
    if (swerveRest > 0) return;
    const crowd = aboard();
    const onLine = crowd.length > 0 ? crowd : null;
    if (!onLine && (!active || passenger?.phase !== "sit" || passenger.voice === "crate")) return;
    swerveRest = 4;
    const type = onLine || !active ? "normal" : riderType(active.name, active.perk);
    const kind = swerveMood(type, mood);
    const voice: RiderVoice = onLine ? (onLine[0]!.woman ? "woman" : "man") : passenger!.voice;
    startle();
    if (kind === "thrill") {
      mood = Math.min(100, mood + 7);
      if (!onLine) thrillTips = Math.min(THRILL_TIP_MAX, thrillTips + THRILL_TIP);
      combo = bumpCombo(combo);
      bestCombo = Math.max(bestCombo, combo);
      mission("swerve");
    } else mood += (shiftMood(mood, "calm", "turn") - mood) * joltShare(workshop.parts);
    // The same turn is not also an ordinary complaint.
    sense.quietFor.turn = 3;
    if (bubbleLeft <= 0) chat(kind, voice);
  }

  let audioCtx: AudioContext | null = null;
  let engineOsc: OscillatorNode | null = null;
  let engineOsc2: OscillatorNode | null = null;
  let engineFilter: BiquadFilterNode | null = null;
  let engineGain: GainNode | null = null;
  let windGain: GainNode | null = null;
  let skidGain: GainNode | null = null;
  let crowdGain: GainNode | null = null;
  let sayCd = 0;
  let nitro = 1;
  /** Seconds left of a fish meal. */
  let steady = 0;
  let boosting = false;
  let lastPlace = 8;
  let boostFlame: THREE.Mesh | null = null;
  let crowdEnergy = 0;
  /** How hard the engine turns, from idle at 0. */
  let revs = 0;

  function tone(freq: number, dur: number, type: OscillatorType, volume: number, wait = 0) {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    const now = audioCtx.currentTime + wait;
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g);
    g.connect(gateOf(audioCtx));
    o.start(now);
    o.stop(now + dur + 0.02);
  }

  function noiseBurst(dur: number, volume: number, freq: number, wait = 0) {
    if (!audioCtx) return;
    const length = Math.floor(audioCtx.sampleRate * dur);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = 0.7;
    const g = audioCtx.createGain();
    const now = audioCtx.currentTime + wait;
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(gateOf(audioCtx));
    src.start(now);
    src.stop(now + dur);
  }

  /** Everything that makes a sound goes through one gate, so one switch silences the whole game. */
  let gate: GainNode | null = null;
  let muted = false;
  try {
    muted = localStorage.getItem("hara-sound") === "off";
  } catch {
    /* sound stays on */
  }

  let echo: GainNode | null = null;
  function gateOf(ctx: AudioContext) {
    if (!gate || gate.context !== ctx) {
      gate = ctx.createGain();
      gate.gain.value = muted ? 0 : 1;
      gate.connect(ctx.destination);
      // What the walls of the tunnel give back. Silent everywhere else.
      echo = ctx.createGain();
      echo.gain.value = gloom * 0.34;
      const late = ctx.createDelay(0.5);
      late.delayTime.value = 0.13;
      const again = ctx.createGain();
      again.gain.value = 0.42;
      const dull = ctx.createBiquadFilter();
      dull.type = "lowpass";
      dull.frequency.value = 1700;
      gate.connect(late);
      late.connect(dull).connect(again).connect(late);
      dull.connect(echo).connect(ctx.destination);
    }
    return gate;
  }

  function paintSound() {
    for (const button of host.querySelectorAll<HTMLElement>("[data-sound]")) {
      const icon = muted ? "🔇" : "🔊";
      button.textContent = button.dataset.words == null ? icon : muted ? `${icon} الصوت مقفول` : `${icon} الصوت شغال`;
      button.setAttribute("aria-label", muted ? "شغّل الصوت" : "اقفل الصوت");
      button.setAttribute("aria-pressed", String(muted));
    }
  }

  function setMuted(off: boolean) {
    muted = off;
    if (gate && audioCtx) gate.gain.setTargetAtTime(off ? 0 : 1, audioCtx.currentTime, 0.02);
    if (off && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    try {
      localStorage.setItem("hara-sound", off ? "off" : "on");
    } catch {
      /* ignore quota */
    }
    paintSound();
  }
  for (const button of host.querySelectorAll<HTMLButtonElement>("[data-sound]"))
    button.addEventListener("click", () => {
      button.blur();
      setMuted(!muted);
    });
  paintSound();

  function ensureAudio() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) {
      audioCtx = new AC();
      engineOsc = audioCtx.createOscillator();
      engineOsc2 = audioCtx.createOscillator();
      engineFilter = audioCtx.createBiquadFilter();
      engineGain = audioCtx.createGain();
      engineOsc.type = "sawtooth";
      engineOsc2.type = "triangle";
      engineOsc.frequency.value = 55;
      engineOsc2.frequency.value = 110;
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 280;
      engineGain.gain.value = 0.0001;
      engineOsc.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(gateOf(audioCtx));
      engineOsc.start();
      engineOsc2.start();

      const seconds = 2;
      const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * seconds, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.98 + white * 0.02;
        data[i] = last * 4;
      }
      const wind = audioCtx.createBufferSource();
      wind.buffer = buffer;
      wind.loop = true;
      const windFilter = audioCtx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 500;
      windGain = audioCtx.createGain();
      windGain.gain.value = 0.0001;
      wind.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(gateOf(audioCtx));
      wind.start();

      const skid = audioCtx.createBufferSource();
      skid.buffer = buffer;
      skid.loop = true;
      const skidFilter = audioCtx.createBiquadFilter();
      skidFilter.type = "bandpass";
      skidFilter.frequency.value = 900;
      skidFilter.Q.value = 0.8;
      skidGain = audioCtx.createGain();
      skidGain.gain.value = 0.0001;
      skid.connect(skidFilter);
      skidFilter.connect(skidGain);
      skidGain.connect(gateOf(audioCtx));
      skid.start();

      const murmur = audioCtx.createBufferSource();
      murmur.buffer = buffer;
      murmur.loop = true;
      const murmurFilter = audioCtx.createBiquadFilter();
      murmurFilter.type = "bandpass";
      murmurFilter.frequency.value = 1400;
      murmurFilter.Q.value = 0.6;
      crowdGain = audioCtx.createGain();
      crowdGain.gain.value = 0.0001;
      murmur.connect(murmurFilter);
      murmurFilter.connect(crowdGain);
      crowdGain.connect(gateOf(audioCtx));
      murmur.start();
    }
    if (audioCtx.state === "suspended") void audioCtx.resume();
  }

  /** The nodes of the player's own horn, so a new press cuts the old one. */
  let hornNow: AudioBufferSourceNode | null = null;

  /** A real recorded horn. Someone else's is quieter with distance. */
  async function playHorn(id: HornId, volume = 0.85, mine = true) {
    ensureAudio();
    const ctx = audioCtx;
    if (!ctx) return;
    const buffer = await loadClip(ctx, hornFile(id));
    if (!buffer || ctx.state !== "running") return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(gateOf(ctx));
    if (mine) {
      try {
        hornNow?.stop();
      } catch {
        /* already over */
      }
      hornNow = source;
      hornCd = Math.max(hornCd, buffer.duration * 0.9);
    }
    source.start();
  }

  function hornSound() {
    const ride = { tuktuk: "tuk", moto: "cargo", bus: "bus", car: "car", scooter: "scooter", bicycle: "bicycle" } as const;
    void playHorn(hornFor(ride[player?.kind ?? "tuktuk"], playMode === "taxi" ? workshop.horn : ""));
    crowdEnergy = Math.max(crowdEnergy, 1.15);
  }

  function serviceSound(kind: BayKind) {
    ensureAudio();
    if (kind === "gas") {
      for (let i = 0; i < 6; i++) noiseBurst(0.16, 0.05, 420 + i * 90, i * 0.13);
      tone(96, 0.8, "sine", 0.05);
      tone(1174, 0.12, "sine", 0.05, 0.85);
    } else if (kind === "food") {
      for (let i = 0; i < 4; i++) noiseBurst(0.07, 0.09, 1700 + (i % 2) * 900, i * 0.19);
      tone(523, 0.2, "sine", 0.04, 0.8);
    } else if (kind === "fix") {
      for (let i = 0; i < 5; i++) {
        tone(i % 2 ? 2100 : 1650, 0.07, "square", 0.025, i * 0.14);
        noiseBurst(0.05, 0.05, 3600, i * 0.14);
      }
      tone(784, 0.2, "triangle", 0.05, 0.8);
    } else {
      tone(988, 0.08, "square", 0.03);
      tone(1319, 0.22, "square", 0.03, 0.08);
    }
  }

  function thud() {
    tone(78, 0.22, "sine", 0.07);
    noiseBurst(0.16, 0.05, 180);
    crowdEnergy = Math.max(crowdEnergy, 0.55);
  }

  function finishCheer() {
    tone(523, 0.18, "triangle", 0.04);
    tone(659, 0.26, "triangle", 0.04);
    tone(784, 0.42, "triangle", 0.045);
    crowdEnergy = 1.4;
  }

  host.addEventListener("pointerdown", () => ensureAudio());

  const radio = mountRadio(host, {
    context: () => audioCtx,
    out: gateOf,
    place: () => ({ road: trackId, hour: cityHour, salute: inTale() ? undefined : SALUTES[rankNow().rank.id]?.[driverNow().gender === "girl" ? 1 : 0] }),
    talking: () => bubbleLeft > 0 || (!!audioCtx && audioCtx.currentTime < clipEnds),
    hidden: () => false,
  });

  function returnToMenu() {
    endWork();
    phase = "menu";
    menu.querySelector("[data-act='camera']")!.textContent = `الكاميرا: ${CAMERA_NAMES[dash.camera]}`;
    endCoach(false);
    if (story) unpackStory(story);
    if (legend) unpackLegend(legend);
    saveRig();
    reply = null;
    pauseSheet.classList.add("is-hidden");
    sheet.classList.add("is-hidden");
    hud.classList.add("is-hidden");
    hud.classList.remove("is-taxi");
    touch.classList.add("is-hidden");
    gearBox.classList.add("is-hidden");
    menu.classList.remove("is-hidden");
    showPage("home");
    paintRadioChip();
    document.body.classList.remove("is-driving");
    hideTaxi();
    goalPin.hide();
    goalMark.visible = goalPath.visible = false;
    hush();
    phrase.classList.remove("show", "count");
    clearActors();
    showBest();
    paintGarage();
    paintPlayer();
    playTale();
    offerGift();
  }

  let pausedFrom: "grid" | "race" = "race";

  function togglePause() {
    if (phase === "paused") {
      phase = pausedFrom;
      pauseSheet.classList.add("is-hidden");
      return;
    }
    if (phase !== "race" && phase !== "grid") return;
    pausedFrom = phase;
    phase = "paused";
    stopHint.classList.add("is-hidden");
    pauseSheet.querySelector("[data-act='end-shift']")?.classList.toggle("is-hidden", playMode !== "taxi" || phase !== "paused" || pausedFrom !== "race");
    pauseSheet.classList.remove("is-hidden");
    if (engineGain) engineGain.gain.value = 0.0001;
    if (windGain) windGain.gain.value = 0.0001;
    if (skidGain) skidGain.gain.value = 0.0001;
  }

  /** A call, the home button or another app: the shift stops and so does every sound. */
  function onHide() {
    if (document.hidden) {
      if (phase === "race" || phase === "grid") togglePause();
      saveRig();
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
      void audioCtx?.suspend();
    } else void audioCtx?.resume();
  }
  document.addEventListener("visibilitychange", onHide);
  // A phone may close the game without a word, so a running shift is also saved every few seconds.
  const keepSafe = () => {
    if ((phase === "race" || phase === "paused") && playMode === "taxi" && !inTale()) saveRig();
  };
  const safeTimer = window.setInterval(keepSafe, 8000);
  window.addEventListener("pagehide", keepSafe);
  disposables.push({
    dispose: () => {
      window.clearInterval(safeTimer);
      window.removeEventListener("pagehide", keepSafe);
    },
  });
  disposables.push({ dispose: () => document.removeEventListener("visibilitychange", onHide) });

  function bestKey() {
    return bestStorageKey(trackId, laps, variantId);
  }

  function readBest() {
    try {
      const n = Number(localStorage.getItem(bestKey()));
      return Number.isFinite(n) && n > 0 ? n : null;
    } catch {
      return null;
    }
  }

  function showBest() {
    const best = readBest();
    bestEl.textContent = best ? `أفضل زمن: ${best.toFixed(2)} ث` : "";
  }
  showBest();

  function releaseRoot(root: THREE.Object3D) {
    const shared = new Set(mats.values());
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (child instanceof THREE.SkinnedMesh) child.skeleton.dispose();
      if (!mesh.userData.keepGeometry) mesh.geometry?.dispose();
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        if (!material || shared.has(material as THREE.MeshStandardMaterial)) continue;
        material.dispose();
      }
    });
    scene.remove(root);
  }

  function clearActors() {
    crowdIn.group.removeFromParent();
    parkPassenger();
    clearDelivery();
    if (player) cast?.leave(player.root);
    if (player) releaseRoot(player.root);
    for (const rival of rivals) releaseRoot(rival.root);
    rivals.length = 0;
    player = null;
    clearTraffic();
    clearPoacher();
  }

  function clearTraffic() {
    clearComers();
    clearHappening();
    for (const car of traffic) releaseRoot(car.root);
    traffic.length = 0;
    clearCrossers();
  }

  function clearPoacher() {
    loyal.clear();
    poacherPrey = null;
    if (!poacher) return;
    releaseRoot(poacher.root);
    poacher = null;
  }

  /** The radio tells what is special today. It holds for two days of the city. */
  function newDay() {
    todayLeft = 2;
    if (inTale() || learning()) {
      today = null;
      return;
    }
    today = rollDay(lastNews, isFeast());
    lastNews = today?.id ?? "";
    store = { ...store, tyreUp: today?.tyres ?? 1 };
    lives.forEach((offer, index) => paintSign(index, offer));
    if (!today) return;
    shout(`${today.icon} ${today.title}`, 3);
    radio.announce(today.said);
    if (dash.radio === "off" && !radioOff) {
      dash.radio = "host";
      dashboard.paint();
    }
  }

  /** Fares double in the rush hour. Signs change at once, and a rider keeps the price he got in at. */
  function updateRush(dt: number) {
    const before = cityHour;
    cityHour = advanceHour(cityHour, dt, daySeconds());
    if (dawned(before, cityHour) && --todayLeft <= 0) newDay();
    if (!mistSaid && timeOfDay === "cycle" && mistAt(cityHour, trackId) > 0.3) {
      mistSaid = true;
      shout(workshop.parts.lights > 0 ? "🌫️ شبورة! الزينون بيخترقها" : "🌫️ شبورة! هدّي السرعة", 2);
      radio.announce(MIST_SAID);
    }
    const fired = ramadan && cannonFires(before, cityHour);
    const now = isRush(cityHour);
    if (now === rushNow) return;
    rushNow = now;
    lives.forEach((offer, index) => paintSign(index, offer));
    if (fired) {
      fireCannon();
      return;
    }
    if (now && ramadan && isHurry(cityHour)) {
      shout("الناس مروّحة تفطر! الأجرة ×٢ ووصّل قبل المدفع", 2.2);
      tone(1318, 0.25, "triangle", 0.05);
      return;
    }
    shout(now ? "ساعة الذروة! الأجرة ×٢" : "الذروة خلصت، الأجرة رجعت عادي", now ? 2 : 1.2);
    if (now) tone(1318, 0.25, "triangle", 0.05);
  }

  /** Sunset: the cannon, and the street empties while everyone eats. */
  function fireCannon() {
    fedToday = new Set();
    refillLanterns();
    tone(46, 1.1, "sine", 0.3);
    tone(70, 0.5, "triangle", 0.16);
    noiseBurst(0.7, 0.3, 120);
    noiseBurst(1.6, 0.08, 420, 0.12);
    shake = Math.max(shake, 0.5);
    if (player) for (const side of [-1, 1]) sparks.burst(player.x - Math.sin(player.yaw) * 9 + side * 2.5, 3.4, player.z - Math.cos(player.yaw) * 9);
    shout("مدفع الإفطار! 🌙 موائد الإفطار فتحت ببلاش", 2.6);
    if (bubbleLeft > 0) return;
    if (taxiStep === "drop" && active && !active.haul && !guest() && passenger) {
      const who = passenger.voice === "woman" ? "woman" : "man";
      speakPassenger(ramadanSays("cannon", who, 0), who, 2.2, "glad");
    } else speak(DRIVER_IFTAR, driverVoice(), "glad", "driver");
  }

  function refillLanterns() {
    if (!pickups) return;
    const gap = COURSE.length / pickups.items.length;
    pickups.items.forEach((item, i) => {
      item.s = wrapS((i + 0.3 + Math.random() * 0.4) * gap);
      item.side = (Math.random() * 2 - 1) * (ROAD_HALF - 2.4);
      const at = sampleAt(item.s);
      item.x = at.x + at.rx * item.side;
      item.z = at.z + at.rz * item.side;
      item.root.position.set(item.x, 0, item.z);
      item.taken = false;
    });
  }

  function updateLanterns() {
    if (!pickups || !player) return;
    pickups.move(raceTime);
    for (const item of pickups.items) {
      if (item.taken || Math.hypot(item.x - player.x, item.z - player.z) > 1.7) continue;
      item.taken = true;
      const got = takeLantern(lanterns);
      lanterns = got.state;
      wallet += got.cash;
      saveRig();
      try {
        localStorage.setItem("hara-lanterns", JSON.stringify(lanterns));
      } catch {
        /* counted for this visit only */
      }
      sparks.burst(item.x, 1.6, item.z);
      tone(1046, 0.1, "triangle", 0.05);
      tone(1568, 0.22, "triangle", 0.05, 0.09);
      const next = nextPrize(lanterns.count);
      if (got.prize) {
        finishCheer();
        shout(`🏮 ${arabic(lanterns.count)} فانوس! جايزة ${arabic(got.prize)} ج`, 2.4);
      } else shout(`🏮 ${arabic(lanterns.count)}${next ? ` من ${arabic(next.at)}` : ""} · +${arabic(got.cash)} ج`, 1);
    }
  }

  /** A free plate for whoever is still on the road. */
  function sitAtTable(bay: Bay) {
    usedBay = bay.id;
    if (!tablesOpen(cityHour)) {
      shout("المائدة بتفتح بعد المدفع", 1.2);
      return;
    }
    if (fedToday.has(bay.id)) {
      shout("فطرت هنا خلاص، بالهنا والشفا", 1.2);
      return;
    }
    fedToday.add(bay.id);
    food = 100;
    nitro = Math.max(nitro, 1);
    steady = Math.max(steady, 60);
    serviceSound("food");
    speak(TABLE_HOST, "man", "glad", "صاحب المائدة");
    shout("إفطار على حسابنا 🌙 شبع ونيترو كاملين", 2);
  }

  const fareOnSign = (offer: LiveOffer) => Math.round(tripFare(offer) * fareScale() * (offer.vip ? VIP_FARE : guestPays(offer)) * (rushNow ? RUSH_FARE : 1) * dayFare(offer) * (offer.work ? WORK_FARE : 1));
  /** What the news of the day and a friend's special order add to the fare. */
  const dayFare = (offer: LiveOffer) => fareToday(today, { road: trackId, meters: offer.meters }) * (offer.special ? SPECIAL_FARE : 1);

  function paintSign(index: number, offer: LiveOffer) {
    const stand = stands[index];
    if (!stand) return;
    const ctx = stand.board.getContext("2d");
    if (!ctx) return;
    const party = offer.party ?? 1;
    const fare = fareOnSign(offer);
    stand.label = `${offer.name} ${offer.meters}م ${fare}ج ${perkMark(offer.perk)}`;
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = rushNow ? "rgba(122,24,14,0.95)" : offer.vip ? "rgba(74,48,6,0.95)" : "rgba(18,16,14,0.92)";
    ctx.fillRect(8, 8, 496, 240);
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.fillStyle = "#f2c14e";
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.font = "700 78px Cairo, Noto Naskh Arabic, sans-serif";
    ctx.fillText(offer.work ? `📄 ${contractOf(offer.work)?.short ?? ""}` : `${offer.vip ? "VIP " : ""}${riderFrom(offer.name) === "egypt" ? "" : "🧳 "}${offer.name}`, 230, 108, 330);
    ctx.fillStyle = "#f7f1e6";
    ctx.font = "700 52px Cairo, Noto Naskh Arabic, sans-serif";
    ctx.fillText(`${arabic(offer.meters)} م   ${arabic(fare)} ج${rushNow ? " 🔥" : ""}`, 230, 190, 400);
    ctx.fillStyle = "#" + offer.color.toString(16).padStart(6, "0");
    ctx.beginPath();
    ctx.arc(430, 78, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#12100e";
    ctx.font = "700 54px Cairo, sans-serif";
    ctx.fillText(perkMark(offer.perk), 430, 96);
    if (!offer.haul) {
      ctx.fillStyle = "#f7f1e6";
      for (let k = 0; k < party; k++) {
        const x = 430 + (k - (party - 1) / 2) * 36;
        ctx.beginPath();
        ctx.arc(x, 162, 11, 0, Math.PI * 2);
        ctx.arc(x, 200, 16, Math.PI, 0);
        ctx.rect(x - 16, 199, 32, 14);
        ctx.fill();
      }
    }
    stand.signMap.needsUpdate = true;
  }

  function tintGroup(group: THREE.Object3D, hex: number) {
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      const material = mesh.material as THREE.MeshBasicMaterial | undefined;
      if (mesh.isMesh && material && !Array.isArray(material) && material.color) material.color.setHex(hex);
    });
  }

  function makeBeacon() {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 22),
      new THREE.MeshBasicMaterial({ color: 0xf2c14e, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.1;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 3.6, 6),
      new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.9 }),
    );
    pole.position.y = 1.9;
    group.add(ring, pole);
    group.visible = false;
    scene.add(group);
    return group;
  }

  const pickPad = makeBeacon();
  const dropPad = makeBeacon();
  /** Where the passenger gets off, in meters along this road. */
  let dropAt = 0;
  const shopPad = makeBeacon();
  const gasPad = makeBeacon();
  // The goal shows from far away: a tall column of light, and arrows on the asphalt that run to it.
  const goalBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 30, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, fog: false, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
  goalBeam.position.y = 15;
  const goalDisc = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  goalDisc.rotation.x = -Math.PI / 2;
  goalDisc.position.y = 0.12;
  const goalMark = new THREE.Group();
  goalMark.add(goalBeam, goalDisc);
  goalMark.visible = false;
  const chevron = new THREE.Shape([[-1, -0.55], [0, 0.35], [1, -0.55], [1, -0.05], [0, 0.85], [-1, -0.05]].map(([x, y]) => new THREE.Vector2(x, y)));
  const CHEVRONS = 8;
  const goalPath = new THREE.InstancedMesh(new THREE.ShapeGeometry(chevron).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }), CHEVRONS);
  goalPath.frustumCulled = false;
  goalPath.visible = false;
  scene.add(goalMark, goalPath);
  const goalPin = mountGoalPin(hud);
  const goalAim = new THREE.Vector3();
  const goalTint = new THREE.Color();
  const goalStep = new THREE.Object3D();

  /** Where the driver has to stop now, whatever he drives. */
  function goalNow(): Goal | null {
    if (playMode !== "taxi" || phase !== "race" || learning()) return null;
    if (taxiStep === "shop") return { x: servicePoint.x, z: servicePoint.z, icon: "🔧", text: "الصيانة", color: 0xc45512 };
    if (taxiStep === "gas") return { x: servicePoint.x, z: servicePoint.z, icon: "⛽", text: "البنزينة", color: 0x2f7d3f };
    if (taxiStep === "choose" && trackId === "airport" && lives[0]?.via && player && lives[0].pickS - player.along > 40) {
      const hall = sampleAt(wrapS(lives[0].pickS));
      return { x: hall.x + hall.rx * (ROAD_HALF - 2), z: hall.z + hall.rz * (ROAD_HALF - 2), icon: "🧳", text: "صالة الوصول", color: 0x0f7d84 };
    }
    if (taxiStep === "drop" && active && wish && !handling) {
      const stop = STOPS[wish.kind];
      return { x: shopPad.position.x, z: shopPad.position.z, icon: stop.icon, text: `اقف هنا +${arabic(stop.pays)} ج`, color: 0x8a3fb0 };
    }
    if (taxiStep === "drop" && active && !handling) {
      const at = dropPad.position;
      if (active.via) return { x: at.x, z: at.z, icon: "↪", text: `لف على ${ROAD_NAMES[active.via.way[0]!]}`, color: 0x1c5fb8 };
      return { x: at.x, z: at.z, icon: "🏁", text: active.haul ? "سلّم هنا" : "نزّل هنا", color: 0xd8321c };
    }
    if (micro && player) {
      const goal = microGoal(micro, player.along);
      if (!goal) return null;
      const spot = curbSpot(goal.s);
      return { x: spot.x, z: spot.z, icon: goal.way === "off" ? "🏁" : "🙋", text: goal.way === "off" ? "نزّل هنا" : "حمّل من هنا", color: goal.way === "off" ? 0xd8321c : 0x2f7d3f };
    }
    if (line && player) {
      const at = nextStop(line, player.along);
      const stop = lineStops[at];
      return stop ? { x: stop.x, z: stop.z, icon: "🚏", text: line.stops[at]!.name, color: 0x1c5fb8 } : null;
    }
    return null;
  }

  /** Draws the goal on the screen, in the air and on the road. Runs after the camera has moved. */
  function drawGoal() {
    const goal = goalNow();
    goalMark.visible = goalPath.visible = !!goal;
    if (!goal || !player) {
      goalPin.hide();
      return;
    }
    const mark = nearestCourse(goal.x, goal.z);
    const road = loopGap(player.along, mark.s, COURSE.length);
    const ahead = road < -45 ? road + COURSE.length : road;
    const meters = Math.round(Math.max(Math.abs(ahead), Math.hypot(goal.x - player.x, goal.z - player.z)));
    goalMark.position.set(goal.x, 0, goal.z);
    const beat = 1 + Math.sin(raceTime * 5) * 0.12;
    goalDisc.scale.setScalar(beat);
    (goalBeam.material as THREE.MeshBasicMaterial).color.setHex(goal.color).lerp(goalTint.setHex(0xffffff), 0.12);
    (goalBeam.material as THREE.MeshBasicMaterial).opacity = meters < 14 ? 0.14 : 0.45 + night * 0.1;
    (goalDisc.material as THREE.MeshBasicMaterial).color.setHex(goal.color).lerp(goalTint.setHex(0xffffff), 0.15);
    // The arrows slide from the lanes to the curb where the stop is.
    goalPath.visible = ahead > 4 && ahead < 90 && swimNow < 0.5;
    if (goalPath.visible)
      for (let i = 0; i < CHEVRONS; i++) {
        const back = 4 + i * 5.5;
        const at = sampleAt(wrapS(mark.s - back));
        const side = mark.side * Math.max(0, 1 - back / 42);
        goalStep.position.set(at.x + at.rx * side, 0.13, at.z + at.rz * side);
        goalStep.rotation.set(0, at.yaw, 0);
        goalStep.scale.setScalar(back > ahead - 2 ? 0 : 1.25);
        goalStep.updateMatrix();
        goalPath.setMatrixAt(i, goalStep.matrix);
        const run = (((raceTime * 1.6 + i / CHEVRONS) % 1) + 1) % 1;
        goalPath.setColorAt(i, goalTint.setHex(goal.color).lerp(airMix.setHex(0xffffff), run > 0.72 ? 0.9 : 0));
      }
    if (goalPath.visible) {
      goalPath.instanceMatrix.needsUpdate = true;
      if (goalPath.instanceColor) goalPath.instanceColor.needsUpdate = true;
    }
    camera.updateMatrixWorld();
    const aim = (x: number, y: number, z: number) => {
      goalAim.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      const behind = goalAim.z > -0.5;
      goalAim.applyMatrix4(camera.projectionMatrix);
      return placePin(goalAim.x, goalAim.y, behind);
    };
    let spot = aim(goal.x, 3.4, goal.z);
    // Round a bend the way to the goal is the road itself, so the pin waits over the road ahead.
    if (spot.edge && ahead > 55) {
      const next = sampleAt(wrapS(player.along + 48));
      spot = aim(next.x, 3.4, next.z);
      spot = { ...spot, edge: null };
    }
    goalPin.show(goal, spot, meters, viewW, viewH);
  }

  const taxiArrow = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.95, 4), new THREE.MeshBasicMaterial({ color: 0xf2c14e }));
  taxiArrow.visible = false;
  scene.add(taxiArrow);
  const hungerSign = new THREE.Sprite(spriteMat(iconTexture("fork")));
  hungerSign.scale.setScalar(0.5);
  hungerSign.visible = false;
  scene.add(hungerSign);
  const customer = new THREE.Group();
  const customerBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.42, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.6 }),
  );
  customerBody.position.y = 0.72;
  const customerHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf3c2a5, roughness: 0.55 }));
  customerHead.position.y = 1.28;
  const customerArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 3, 4), customerBody.material);
  customerArm.position.set(0.24, 0.95, 0);
  const customerHair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0x1a120d, roughness: 0.85 }));
  customerHair.position.set(0, 1.38, 0.02);
  const customerSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.26, 0.32, 8),
    new THREE.MeshStandardMaterial({ color: 0xc23b5a, roughness: 0.7 }),
  );
  customerSkirt.position.y = 0.46;
  customerSkirt.visible = false;
  const customerCrate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.62), mat(0xc9845a, 0.7).clone());
  customerCrate.position.y = 0.36;
  customerCrate.visible = false;
  customer.add(customerBody, customerHead, customerArm, customerHair, customerSkirt, customerCrate);
  customer.visible = false;
  scene.add(customer);
  type PassengerRide = { phase: "board" | "sit" | "exit"; t: number; voice: RiderVoice; nag: number; nagN: number };
  let passenger: PassengerRide | null = null;
  /** The animated person playing the rider on board, one for each kind, made when first needed. */
  const skins = new Map<PersonKind, ReturnType<typeof newPerson>>();
  let skin: ReturnType<typeof newPerson> | null = null;
  const seatSpotNow = new THREE.Vector3();

  function kindFor(name: string, woman: boolean): PersonKind {
    if (woman) return "woman1";
    return /الحاج|عبده|كريم|بو فهد/.test(name) ? "man2" : "man1";
  }

  function rigNow() {
    return player?.root.userData.rig as TukRig | undefined;
  }

  /** Takes the animated rider off whatever carries them, back under the walking group. */
  function standUp() {
    if (!skin) return;
    if (skin.actor.mesh.parent !== customer) customer.add(skin.actor.mesh);
    skin.actor.mesh.position.set(0, 0, 0);
    skin.actor.mesh.rotation.set(0, 0, 0);
    skin.actor.mesh.scale.setScalar(0.94);
  }

  /** Puts them in the seat: on the bench point of the tuk, or in the car's back seat. */
  function sitDown() {
    if (!skin) return;
    const { mesh } = skin.actor;
    const rig = rigNow();
    if (rig && pillion()) {
      rig.driverSeat.add(mesh);
      mesh.position.set(0, PILLION.up, PILLION.back);
      mesh.rotation.set(0, 0, 0);
      mesh.scale.setScalar(0.96);
    } else if (rig) {
      rig.seat.add(mesh);
      mesh.position.set(benchPlace(0, 1 + (company?.extra ?? 0)), 0, 0);
      mesh.rotation.set(0, 0, 0);
      mesh.scale.setScalar(1);
    } else {
      customer.add(mesh);
      mesh.position.set(0, -0.12, -0.2);
      mesh.rotation.set(0, Math.PI, 0);
      mesh.scale.setScalar(0.94);
    }
  }
  let rideSpeed = 0;
  let steerNow = 0;
  let hitRest = 0;
  let alightNext: "offers" | "shop" | "done" = "offers";
  const passengerFrom = new THREE.Vector3();
  const passengerDoor = new THREE.Vector3();

  /** Whoever came along with the rider on board. */
  let company: { extra: number; color: number } | null = null;

  function parkPassenger() {
    company = null;
    if (skin) {
      standUp();
      skin.actor.mesh.visible = false;
      skin = null;
    }
    if (customer.parent && customer.parent !== scene) scene.attach(customer);
    customer.visible = false;
    customer.scale.setScalar(1);
    passenger = null;
  }

  const PILLION = { up: 0.05, back: -0.36 };

  function seatLocal(out: THREE.Vector3) {
    const kind = player?.kind;
    if (passenger?.voice === "crate") out.set(0, kind === "moto" ? BED_TOP - 0.1 : 0.68, kind === "moto" ? BED_MIDDLE : 0.64);
    else if (rigNow() && player) {
      player.visual.updateWorldMatrix(true, true);
      if (pillion()) rigNow()!.driverSeat.localToWorld(out.set(0, PILLION.up, PILLION.back));
      else rigNow()!.seat.getWorldPosition(out);
      player.visual.worldToLocal(out);
    } else if (kind === "car") out.set(0.42, 0.72, 0.22);
    else if (kind === "bicycle" || kind === "scooter") out.set(0.22, 0.78, 0.36);
    else out.set(0.46, 1.05, 0.42);
    return out;
  }

  function dressPassenger(offer: LiveOffer) {
    const voice = riderVoice(offer.name, !!offer.haul);
    const woman = voice === "woman";
    const person = voice !== "crate";
    customerBody.visible = person;
    customerHead.visible = person;
    customerArm.visible = person;
    customerHair.visible = person;
    customerSkirt.visible = woman;
    customerCrate.visible = !person;
    if (skin) {
      standUp();
      skin.actor.mesh.visible = false;
      skin = null;
    }
    const kind = kindFor(offer.name, woman);
    const file = person ? (assets?.people.get(kind) ?? null) : null;
    if (file) {
      skin = skins.get(kind) ?? newPerson(file);
      skins.set(kind, skin);
      skin.shirt?.color.setHex(offer.color);
      skin.actor.mesh.visible = true;
      standUp();
      skin.actor.play("wave", 0);
      for (const part of [customerBody, customerHead, customerArm, customerHair, customerSkirt]) part.visible = false;
    }
    if (person) {
      customerBody.material.color.setHex(offer.color);
      customerHair.scale.set(1, woman ? 0.9 : 0.42, woman ? 1.05 : 0.8);
      customerHair.position.y = woman ? 1.36 : 1.44;
      if (woman) customerSkirt.material.color.setHex(offer.color);
    } else {
      customerCrate.material.color.setHex(offer.color);
    }
    return voice;
  }

  /** How far the camera has swung out to watch the loading, 0 to 1. */
  let serveView = 0;
  /** The shops, restaurants and doors of the delivery jobs. The last one is where the goods go. */
  const fronts = Array.from({ length: 11 }, () => new Front(scene));
  const goal = fronts[10]!;
  const porters = new Map<string, Porter>();
  /** Someone is loading or unloading, so the vehicle waits. */
  let handling: { porter: Porter; own: boolean } | null = null;
  const loaded = Array.from({ length: PIECES }, () => {
    const mesh = new THREE.Mesh(undefined, goodsLook());
    mesh.castShadow = true;
    mesh.visible = false;
    return mesh;
  });
  /** Real people do the work when their files are there. */
  const realDelivery = () => haulJob() && !!assets?.people.size;
  const curbOff = () => ROAD_HALF - (ROAD_HALF > 5 ? 1.7 : 1.35);

  /** The next stretch of the right curb with no pump, workshop, market or food cart on it. */
  function freeCurb(from: number) {
    const len = Math.max(1, COURSE.length);
    let s = clearTube(from);
    const over = street?.bridge;
    if (over && wrapS(s) > over.from - 8 && wrapS(s) < over.to + 8) s += over.to + 8 - wrapS(s);
    for (let guard = 0; guard < (WATER ? 160 : 14); guard++) {
      const here = ((s % len) + len) % len;
      const busy = wetAt(here, 9) || bays.some((bay) => nearestCourse(bay.x, bay.z, bay.s).side > 0 && Math.abs(loopGap(here, bay.s, len)) < 6.5);
      if (!busy && !onServiceBay(here, len) && !atLights(here)) break;
      s = clearTube(s + 4);
    }
    return s;
  }

  function placeFront(front: Front, offer: LiveOffer, s: number, end: boolean) {
    const point = sampleAt(s);
    const off = ROAD_HALF + 1.75;
    const kind = end ? dropFrontOf(offer) : pickFront(offer);
    const woman = end ? !!offer.client && riderVoice(offer.client) === "woman" : kind === "kitchen" && offer.name.length % 2 === 0;
    const title = end ? (kind === "door" ? `${offer.dest} · ${offer.client}` : `استلام ${offer.name}`) : (offer.shop ?? offer.name);
    front.set(kind, offer.name, title, offer.color, woman, { x: point.x + point.rx * off, z: point.z + point.rz * off, yaw: Math.atan2(-point.rx, -point.rz) }, !end);
  }

  function porterOf(kind: PersonKind, twin = "") {
    const file = assets?.people.get(kind);
    if (!file) return null;
    const made = porters.get(kind + twin) ?? new Porter(file, scene);
    porters.set(kind + twin, made);
    return made;
  }

  /** A point beside or behind the vehicle, on the ground. */
  function nearRide(x: number, z: number): Spot {
    const at = player!.visual.localToWorld(new THREE.Vector3(x, 0, z));
    return { x: at.x, z: at.z };
  }

  function showLoad(offer: LiveOffer, count: number) {
    const bike = job === "bicycle";
    loaded.forEach((mesh, i) => {
      if (mesh.parent !== player!.visual) player!.visual.add(mesh);
      mesh.geometry = goodShape(offer.name, offer.color);
      const [x, y, z] = bike ? [0, 0.78, 0.62] : [0, BED_TOP, BED_MIDDLE + (i ? 0.34 : -0.3)];
      mesh.position.set(x!, y!, z!);
      mesh.visible = i < count;
    });
  }

  function dropLoad() {
    for (const mesh of loaded) {
      mesh.visible = false;
      mesh.removeFromParent();
    }
  }

  function endHandling() {
    if (!handling) return;
    if (handling.own) {
      if (player?.rider.live) player.rider.live.mesh.visible = true;
      handling.porter.stop();
    }
    handling = null;
  }

  const said = (id: keyof typeof DELIVERY_LINES, woman: boolean, mood: "talk" | "mad" | "glad", who: string) => speak(DELIVERY_LINES[id][woman ? "woman" : "man"], woman ? "woman" : "man", mood, who);

  /** Moves the goods between the front and the vehicle. False when nobody can be drawn, and then the old way is used. */
  function handOver(offer: LiveOffer, front: Front, loading: boolean, done: () => void) {
    if (!player || !realDelivery()) return false;
    const me = player;
    me.speed = 0;
    me.visual.updateWorldMatrix(true, true);
    const good = goodShape(offer.name, offer.color);
    const bike = job === "bicycle";
    const total = bike ? 1 : PIECES;
    let moved = 0;
    showLoad(offer, loading ? 0 : total);
    // On foot people stay on the side of the front.
    const side = Math.sign((front.group.position.x - me.x) * Math.cos(me.yaw) - (front.group.position.z - me.z) * Math.sin(me.yaw)) || 1;
    const act = (what: "take" | "put" | "free") => {
      if (what === "take") {
        if (loading) front.pieces[moved]!.visible = false;
        else loaded[total - 1 - moved]!.visible = false;
        tone(330, 0.06, "triangle", 0.03);
      } else if (what === "put") {
        if (loading) loaded[moved]!.visible = true;
        else front.pieces[moved]!.visible = true;
        moved += 1;
        tone(196, 0.08, "triangle", 0.05);
      } else {
        endHandling();
        done();
      }
    };
    if (bike) {
      const porter = porterOf(front.woman ? "woman1" : "man1");
      if (!porter) return false;
      const home = front.staff();
      if (loading) front.pieces[0]!.visible = false;
      porter.start(home, front.color, good, handPlan(home, nearRide(side * 0.75, 0.55), loading), act);
      handling = { porter, own: false };
      return true;
    }
    const driver = driverNow();
    const porter = porterOf(driver.person);
    if (!porter) return false;
    const seat = nearRide(side * 0.95, -0.2);
    const bed = [nearRide(side * 1.15, 1.75), nearRide(side * 0.25, 2.15)];
    const shelf = front.point(0, 0.95);
    const counter = [{ x: shelf.x, z: shelf.z }];
    porter.start(seat, driver.shirt, good, loading ? carryPlan(seat, counter, bed) : carryPlan(seat, bed, counter), act);
    if (me.rider.live) me.rider.live.mesh.visible = false;
    handling = { porter, own: true };
    return true;
  }

  function movePorters(dt: number) {
    if (!player) return;
    const quick = handling && !film && (touchState.throttle > 0 || pressed("KeyW") || pressed("ArrowUp")) ? HURRY : 1;
    // Inside the shop they look at the counter, and on the street at the vehicle.
    for (const porter of porters.values()) porter.update(dt * quick, film ? (porter === handling?.porter ? goal.staff() : goal.point(0.95, -1)) : halting ? goal.group.position : player);
  }

  function clearDelivery() {
    clearStop();
    endHandling();
    dropLoad();
    for (const porter of porters.values()) porter.stop();
    for (const front of fronts) front.group.visible = false;
  }

  function updatePassenger(dt: number) {
    if (!passenger || !player || handling) return;
    if (passenger.phase === "board") {
      passenger.t += dt / 1.15;
      const u = Math.min(1, passenger.t);
      seatLocal(passengerDoor);
      player.visual.localToWorld(passengerDoor);
      if (skin) {
        // On foot to the open side, then one step up onto the seat while the walk fades into sitting.
        const rig = rigNow();
        const near = Math.sign((passengerFrom.x - player.x) * Math.cos(player.yaw) - (passengerFrom.z - player.z) * Math.sin(player.yaw)) || 1;
        const door = seatSpotNow.set(player.x + Math.cos(player.yaw) * near * 0.95, 0, player.z - Math.sin(player.yaw) * near * 0.95);
        const walk = 0.62;
        if (u < walk) {
          customer.position.lerpVectors(passengerFrom, door, u / walk);
          customer.rotation.set(0, Math.atan2(door.x - passengerFrom.x, door.z - passengerFrom.z), 0);
          skin.actor.play("walk");
          skin.actor.pace(1.3);
        } else {
          const step = (u - walk) / (1 - walk);
          const ease = step * step * (3 - 2 * step);
          customer.position.lerpVectors(door, passengerDoor, ease);
          const inward = Math.atan2(player.x - door.x, player.z - door.z);
          const ahead = player.yaw + Math.PI;
          customer.rotation.set(0, inward + Math.atan2(Math.sin(ahead - inward), Math.cos(ahead - inward)) * ease, 0);
          skin.actor.play(pillion() && skin.actor.has("scoot") ? "scoot" : "sit", 0.35);
        }
        customer.scale.setScalar(1.08 + ((rig ? 0.75 : 0.8) - 1.08) * u);
        if (u < 1) return;
      } else {
        customer.position.lerpVectors(passengerFrom, passengerDoor, u);
        customer.position.y += Math.sin(u * Math.PI) * 0.55;
        customer.rotation.set(0, player.yaw + Math.sin(u * 8) * 0.25, 0);
        customer.scale.setScalar(1.08 + (0.8 - 1.08) * u);
      }
      customerArm.rotation.z = Math.sin(raceTime * 14) * 0.95;
      customerArm.rotation.x = -0.4;
      if (u < 1) return;
      player.visual.attach(customer);
      customer.position.copy(seatLocal(passengerDoor));
      customer.rotation.set(0, 0, 0);
      customer.scale.setScalar(0.8);
      sitDown();
      passenger.phase = "sit";
      passenger.t = 0;
      return;
    }
    if (passenger.phase === "sit") {
      const seat = seatLocal(passengerDoor);
      const bob = Math.sin(raceTime * 8) * 0.025 * Math.min(1, Math.abs(player.speed) / 5);
      customer.position.set(seat.x, seat.y + bob, seat.z);
      // The body keeps going the way it was going: back on nitro, forward on the brakes, outward in a turn.
      const push = clamp((player.speed - rideSpeed) / Math.max(dt, 0.001), -16, 16);
      rideSpeed = player.speed;
      const pull = boosting ? 0.42 : clamp(push * 0.034, -0.5, 0.2);
      const lean = clamp(-steerNow * Math.abs(player.speed) * 0.045, -0.48, 0.48);
      customer.rotation.x = THREE.MathUtils.damp(customer.rotation.x, pull, 7, dt);
      customer.rotation.z = THREE.MathUtils.damp(customer.rotation.z, lean, 7, dt);
      customer.rotation.y = 0;
      customer.scale.setScalar(0.8);
      const nagging = !!active && tripShouldNag(fareAge, active.clock);
      const holding = boosting || Math.abs(lean) > 0.26 || push < -9;
      customerArm.rotation.x = holding ? -0.2 : nagging ? -1.05 : -0.25;
      customerArm.rotation.z = holding ? 2.75 : nagging ? 0.2 + Math.sin(raceTime * 12) * 0.75 : 0.35;
      customerHead.rotation.y = nagging ? Math.sin(raceTime * 7) * 0.45 : Math.sin(raceTime * 2) * 0.08;
      return;
    }
    passenger.t += dt / 1.25;
    const u = Math.min(1, passenger.t);
    const curb = nearestCourse(player.x, player.z, player.along);
    const side = curb.side >= 0 ? 2.35 : -2.35;
    passengerDoor.set(curb.x + curb.rx * side, 0, curb.z + curb.rz * side);
    customer.position.lerpVectors(passengerFrom, passengerDoor, u);
    if (skin) {
      standUp();
      skin.actor.play("walk", 0.35);
      skin.actor.pace(1.4);
    } else customer.position.y += Math.sin(u * Math.PI) * 0.28;
    customer.rotation.set(0, Math.atan2(passengerDoor.x - passengerFrom.x, passengerDoor.z - passengerFrom.z), 0);
    customer.scale.setScalar(0.8 + 0.28 * u);
    customerArm.rotation.z = passenger.voice === "woman" ? Math.sin(u * 10) * 0.4 : Math.sin(raceTime * 16) * 0.8;
  }
  const pinMap = iconTexture("pin");
  if (pinMap) disposables.push(pinMap);
  function makeStand() {
    const pad = makeBeacon();
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 0.42, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.6 }),
    );
    body.position.y = 0.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf3c2a5, roughness: 0.55 }));
    head.position.y = 1.28;
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 3, 4), body.material);
    arm.position.set(0.24, 0.95, 0);
    const crateMat = mat(0xc9845a, 0.7).clone();
    disposables.push(crateMat);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.52, 0.74), crateMat);
    crate.position.y = 0.4;
    crate.visible = false;
    const board = document.createElement("canvas");
    board.width = 512;
    board.height = 256;
    const signMap = new THREE.CanvasTexture(board);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signMap, transparent: true, depthWrite: false }));
    sign.position.set(0, 2.5, 0);
    sign.scale.set(3.2, 1.6, 1);
    // Far away a rider is one small colored pin. The full board opens on approach.
    const pinMat = new THREE.SpriteMaterial({ map: pinMap, transparent: true, depthWrite: false });
    disposables.push(pinMat);
    const pin = new THREE.Sprite(pinMat);
    pin.position.y = 1.95;
    group.add(body, head, arm, crate, sign, pin);
    group.visible = false;
    scene.add(group);
    return { pad, group, body, head, arm, crate, board, signMap, sign, pin, label: "", cheer: 0 };
  }
  const stands = Array.from({ length: 10 }, () => makeStand());
  const arrowDir = new THREE.Vector3();
  const arrowUp = new THREE.Vector3(0, 1, 0);
  const gasAim = new THREE.Vector3();

  // --- A stop on the way, when the rider wants something.
  let wanting: StopKind | null = null;
  let wantIn = 0;
  let wish: { kind: StopKind; s: number } | null = null;
  /** What the stops of this trip put on the fare. */
  let halted = 0;
  let halting: StopKind | null = null;
  let film: { t: number; said: number } | null = null;
  const filmBars = document.createElement("div");
  filmBars.className = "film is-hidden";
  filmBars.innerHTML = `<i></i><button type="button">تخطي</button><i></i>`;
  filmBars.querySelector("button")!.addEventListener("click", () => {
    if (film) film.t = FILM.long;
  });
  host.append(filmBars);
  disposables.push({ dispose: () => filmBars.remove() });
  const abroad = () => !!active && riderFrom(active.name) === "foreign";

  function dropWish() {
    wish = null;
    shopPad.visible = false;
  }
  function clearStop() {
    wanting = null;
    dropWish();
    endFilm();
    halting = null;
    if (!haulJob()) goal.group.visible = false;
  }
  function endFilm() {
    if (!film) return;
    film = null;
    filmBars.classList.add("is-hidden");
    document.body.classList.remove("is-filming");
    if (player) camera.position.set(player.x + Math.sin(player.yaw) * 5.2, 2.5, player.z + Math.cos(player.yaw) * 5.2);
  }

  /** Decides once what this rider wants, asks when the way is clear, and watches for the stop. True when he pulled in. */
  function updateWish(dt: number) {
    const me = player!;
    if (!active || passenger?.phase !== "sit" || turning || entering) return false;
    if (!wish) {
      if (!wanting || !shopsOn(trackId)) return false;
      wantIn -= dt;
      // He lets the talk finish, but not for ever.
      if (wantIn > 0 || (wantIn > -7 && (bubbleLeft > 0 || reply))) return false;
      const s = freeCurb(me.along + STOP_AHEAD);
      if (!roomForStop(me.along, dropAt) || !stopFits(s, dropAt) || s > me.along + 130) {
        // On this road there is no room for it. On the next one there may be.
        if (!active.via) wanting = null;
        wantIn = 2;
        return false;
      }
      const stop = STOPS[wanting];
      const point = sampleAt(s);
      const off = ROAD_HALF + 1.75;
      goal.set(stop.front, stop.good, stop.title, stop.color, false, { x: point.x + point.rx * off, z: point.z + point.rz * off, yaw: Math.atan2(-point.rx, -point.rz) }, true);
      parkFare(shopPad, s, curbOff());
      tintGroup(shopPad, 0x8a3fb0);
      shopPad.visible = true;
      wish = { kind: wanting, s };
      wanting = null;
      // The stop is on the rider, and so is the time for it.
      active.clock += STOP_TIME;
      taxiClock += STOP_TIME;
      const words = stopSays(wish.kind, passenger.voice, abroad());
      speakPassenger(words, passenger.voice, talkHold(words), "talk");
      shout(`${stop.icon} ${stop.title} | +${arabic(stop.pays)} ج`, 2);
      return false;
    }
    if (me.along > wish.s + MISSED) {
      dropWish();
      mood -= 6;
      const words = stopSays("missed", passenger.voice, abroad());
      speakPassenger(words, passenger.voice, talkHold(words), "mad");
      return false;
    }
    if (Math.hypot(me.x - shopPad.position.x, me.z - shopPad.position.z) > RIDER_REACH || Math.abs(me.speed) > STILL) return false;
    return startStop(wish.kind);
  }

  function startStop(kind: StopKind) {
    const me = player;
    if (!me || !active || !passenger) return false;
    const stop = STOPS[kind];
    const voice = passenger.voice;
    dropWish();
    const finish = () => {
      endHandling();
      endFilm();
      halting = null;
      customer.visible = true;
      halted += stop.pays;
      mood += 10;
      tone(784, 0.1, "triangle", 0.05);
      tone(1175, 0.16, "triangle", 0.05, 0.1);
      shout(`${stop.icon} الأجرة زادت ${arabic(stop.pays)} ج`, 1.6);
      const words = stopSays("thanks", voice, abroad());
      speakPassenger(words, voice, talkHold(words), "glad");
    };
    const driver = driverNow();
    const first = porterOf(driver.person);
    const second = porterOf(kindFor(active.name, voice === "woman"), "+");
    me.speed = me.lat = 0;
    if (!first || !second) {
      // No people to draw on this phone: the stop is still paid.
      finish();
      return true;
    }
    me.visual.updateWorldMatrix(true, true);
    const good = goodShape(stop.good, stop.color);
    const near = Math.sign((goal.group.position.x - me.x) * Math.cos(me.yaw) - (goal.group.position.z - me.z) * Math.sin(me.yaw)) || 1;
    const seat = nearRide(near * 0.95, -0.2);
    const door = nearRide(near * 1.05, 0.7);
    const spot = (x: number, z: number): Spot => {
      const at = goal.point(x, z);
      return { x: at.x, z: at.z };
    };
    const walked = (from: Spot, to: Spot) => Math.hypot(from.x - to.x, from.z - to.z) / WALK_SPEED;
    const act = (what: "take" | "put" | "free") => {
      if (what === "take") {
        goal.pieces[0]!.visible = false;
        tone(330, 0.06, "triangle", 0.03);
      } else if (what === "free" && !film) finish();
    };
    halting = kind;
    if (stop.goes === "driver") {
      const shelf = spot(0, 0.95);
      first.start(seat, driver.shirt, good, [{ to: shelf, hold: false }, { wait: 1, hold: false, then: "take" }, { to: seat, hold: true }, { wait: 0.3, hold: true, then: "free" }], act);
      if (me.rider.live) me.rider.live.mesh.visible = false;
      handling = { porter: first, own: true };
      return true;
    }
    customer.visible = false;
    if (stop.goes === "rider") {
      const shelf = spot(0, 0.95);
      second.start(door, active.color, good, [{ to: shelf, hold: false }, { wait: 1.5, hold: false, then: "take" }, { to: door, hold: true }, { wait: 0.15, hold: true, then: "free" }], act);
      handling = { porter: second, own: false };
      return true;
    }
    // Both go in: eight seconds with a camera of their own.
    const hello = spot(-0.6, 1.1);
    const table = spot(0.95, 1);
    first.start(seat, driver.shirt, good, [{ to: hello, hold: false }, { wait: FILM.choose - walked(seat, hello), hold: false, wave: true }, { wait: FILM.leave - FILM.choose, hold: false }, { to: seat, hold: false }, { wait: 9, hold: false }], act);
    second.start(door, active.color, good, [{ to: table, hold: false }, { wait: FILM.leave - 0.9 - walked(door, table), hold: false, then: "take" }, { wait: 0.9, hold: true }, { to: door, hold: true }, { wait: 9, hold: true }], act);
    if (me.rider.live) me.rider.live.mesh.visible = false;
    handling = { porter: first, own: true };
    film = { t: 0, said: 0 };
    filmDone = finish;
    hush();
    filmBars.classList.remove("is-hidden");
    document.body.classList.add("is-filming");
    return true;
  }
  let filmDone = () => {};

  function runFilm(dt: number) {
    if (!film) return;
    film.t += dt;
    const talk: Array<[number, () => void]> = [
      [0.3, () => speak(BAZAAR_TALK.driver[driverVoice() === "woman" ? "woman" : "man"], driverVoice(), "glad", "driver")],
      [2.5, () => speak(BAZAAR_TALK.owner, "man", "glad", "صاحب البازار")],
      [5.5, () => speak(BAZAAR_TALK.bye, "man", "glad", "صاحب البازار")],
    ];
    const next = talk[film.said];
    if (next && film.t >= next[0]) {
      film.said += 1;
      next[1]();
    }
    if (film.t >= FILM.long) {
      for (const porter of porters.values()) porter.stop();
      filmDone();
    }
  }

  const filmEye = new THREE.Vector3();
  const filmLook = new THREE.Vector3();
  /** Four short shots, each with a slow move. */
  function aimFilm() {
    if (!film) return;
    const t = film.t;
    const shot = shotAt(t);
    const slide = { walk: t, greet: t - FILM.greet, choose: t - FILM.choose, leave: t - FILM.leave }[shot];
    const [eye, see] = {
      walk: [[5.4 - slide * 0.5, 2.3, 5.2], [0, 1.15, 1.2]],
      greet: [[-1.3 + slide * 0.14, 1.5, 2.75], [-1.12, 1.2, 1]],
      choose: [[2.65 - slide * 0.12, 1.65, 2.05], [0.75, 1, 0.45]],
      leave: [[-4.6 - slide * 0.5, 2.2, 4.4 + slide * 0.3], [0.2, 1.1, 1.9]],
    }[shot] as [number[], number[]];
    goal.point(eye[0]!, eye[2]!, filmEye);
    goal.point(see[0]!, see[2]!, filmLook);
    camera.position.set(filmEye.x, eye[1]!, filmEye.z);
    camera.up.set(0, 1, 0);
    camera.lookAt(filmLook.x, see[1]!, filmLook.z);
    camera.fov = camera.aspect < 0.8 ? 72 : shot === "greet" ? 60 : shot === "choose" ? 54 : 46;
  }

  function hideTaxi() {
    closeHaggle();
    riderHint = false;
    taxiArrow.visible = false;
    hungerSign.visible = false;
    pickPad.visible = false;
    dropPad.visible = false;
    shopPad.visible = false;
    gasPad.visible = false;
    parkPassenger();
    clearDelivery();
    for (const stand of stands) {
      stand.pad.visible = false;
      stand.group.visible = false;
    }
    fareChip.classList.add("is-hidden");
    taxiBars.classList.add("is-hidden");
    closeService();
    stopHint.classList.add("is-hidden");
    hush();
    face.classList.add("is-hidden");
    clearStations();
    clearLine();
  }

  function saveRig() {
    if (frozen) return;
    if (inTale()) {
      // A day in the story counts only when it is over. Leaving in the middle starts the same day again.
      if (phase === "menu") {
        keepStory();
        keepLegend();
      }
      return;
    }
    try {
      localStorage.setItem("hara-fuel", String(Math.round(fuel)));
      localStorage.setItem("hara-body", String(Math.round(condition)));
      profile.accounts[job] = { ...profile.accounts[job], wallet, earned, level: stageFor(earned).level };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem("hara-career-v1", JSON.stringify(career));
      localStorage.setItem("hara-life-v2", JSON.stringify(life));
      localStorage.setItem("hara-rival", dash.rival ? "on" : "off");
      localStorage.setItem("hara-workshop", JSON.stringify(workshop));
      localStorage.setItem("hara-fleet", JSON.stringify(fleet));
      localStorage.setItem(SOCIAL_KEY, JSON.stringify(social));
      localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
      localStorage.setItem("hara-store", JSON.stringify(store));
      localStorage.setItem("hara-ratings", JSON.stringify(ratings));
      localStorage.setItem("hara-regulars", JSON.stringify(bonds));
    } catch {
      /* ignore quota */
    }
  }

  /** Puts this ride's money away and opens the purse of another one. */
  function useRide(next: RideAccountKey) {
    saveRig();
    job = next;
    ({ wallet, earned } = profile.accounts[job]);
  }

  /** The road he works on gets to know him, or thinks less of him. */
  function knownBy(by: number) {
    if (inTale() || learning()) return;
    const next = earnHood(social.hoods, trackId, by);
    social = { ...social, hoods: next.hoods };
    if (next.risen) shout(`📍 بقيت ${next.risen} على ${roadName(trackId)}!`, 2.4);
  }
  const roadName = (id: string) => RACE_TRACKS.find((track) => track.id === id)?.name ?? "";
  /** One trip of a contract is over. */
  function countWork(id: string, trip: Parameters<typeof deliver>[2]) {
    const known = contractOf(id);
    if (!known) return;
    const done = deliver(social, id, trip);
    social = done.social;
    if (done.bonus) {
      wallet += done.bonus;
      earned += done.bonus;
      taxiMoney += done.bonus;
      finishCheer();
      haptics.bump();
      popGoal(host, `خلّصت عقد ${known.title}`, done.bonus, "عقد خلص على خير");
      speak(WORK_SAID.done, "man", "glad", known.title);
    } else if (done.counted && (known.trips < 10 || done.trips % 6 === 0)) shout(`📄 ${known.title}: ${arabic(done.trips)} من ${arabic(known.trips)}`, 1.8);
    else if (!done.counted && known.trips < 10) shout(`📄 الرحلة دي ماتحسبتش: ${known.note}`, 2.2);
    saveRig();
  }
  /** The contracts whose customers he has taken in this shift. */
  let working = new Set<string>();
  let shiftOpen = false;
  /** Deliveries that an earlier end of this shift has already counted. */
  let closedAt = 0;
  let planNote = "";
  function beginWork(id: string) {
    if (working.has(id)) return;
    working.add(id);
    social = startWork(social, id);
    saveRig();
  }
  /** The shift is over, whichever way it ended. */
  function endWork() {
    if (!shiftOpen || inTale() || (!working.size && taxiDrops <= closedAt)) return;
    shiftOpen = false;
    planNote = "";
    if (fleet.plans.length && taxiDrops > closedAt) {
      const paid = payPlans(fleet, wallet);
      fleet = paid.fleet;
      wallet = paid.wallet;
      const left = fleet.plans.reduce((sum, plan) => sum + plan.left, 0);
      planNote = `القسط: اتدفع ${arabic(paid.paid)} ج${paid.short ? `، و${arabic(paid.short)} ج مستنيين الوردية الجاية` : ""}. ${left ? `باقي ${arabic(left)} ج.` : "خلّصت الأقساط كلها، مبروك!"} `;
    }
    closedAt = taxiDrops;
    working = new Set();
    const over = closeShift(social);
    social = over.social;
    saveRig();
    if (over.lost.length) shout(`عقد ${over.lost[0]!.title} خلص وقته`, 2.4);
  }

  const RIDE_WORDS: Record<RideAccountKey, string> = { tuk: "توك توك", cargo: "تروسيكل", bus: "أتوبيس", micro: "ميكروباص", car: "تاكسي", suv: "جيب", bicycle: "عجلة", scooter: "سكوتر" };

  /** Counts toward the driver's own journey, and celebrates a goal at the moment it is reached. */
  function journey(kind: GoalKind, by: number | string = 1) {
    if (inTale() || learning()) return;
    const goal = countLife(life, profile.driverId, kind, by);
    if (!goal) return;
    wallet += goal.reward;
    saveRig();
    popGoal(host, goalText(goal), goal.reward);
    finishCheer();
    haptics.bump();
    if (bubbleLeft <= 0) speak(LIFE_CHEER.goal, driverVoice(), "glad", "driver");
  }

  function mission(id: MissionId, amount = 1) {
    if (id === "swerve") journey("stitch");
    if (inTale()) {
      if (id !== "drops" && id !== "money" && id !== "clean" && id !== "tip") return;
      tally[id] += amount;
      const { goal } = legend ? legendPlan(legend) : dayPlan(story!);
      if (goalShown || tally[goal.kind] < goal.amount) return;
      goalShown = true;
      shout("هدف اليوم اتحقق!", 2);
      return;
    }
    const done = career.missions.find((item) => item.id === id);
    const reward = advanceMission(career, id, amount);
    if (!reward) return;
    knownBy(MISSION_WORTH);
    wallet += reward;
    saveRig();
    shout(`مهمة خلصت: ${done!.title} · +${arabic(reward)} ج`, 2.4);
    if (bubbleLeft <= 0) speak("مبروك! خلّصت المهمة", driverVoice(), "glad", "driver");
  }

  /** After every payment: the 70 percent bonus and whatever the missions count. */
  function countMoney(money: number, tip: number, trip: { clean: boolean; far: boolean; vip: boolean; stars?: number; guest?: boolean }) {
    if (!inTale()) {
      career.totalDrops += 1;
      life[profile.driverId]!.drops += 1;
      career.reputation += trip.vip ? 5 : 1;
    }
    if (!inTale() && !learning()) {
      const today = countDaily(daily, { road: trackId, ride: job, ...trip });
      daily = today.state;
      if (today.cash) {
        wallet += today.cash;
        earned += today.cash;
        career.reputation += today.fame;
        finishCheer();
        haptics.bump();
        popGoal(host, "خلّصت تحدي النهارده", today.cash, "تحدي جديد كل يوم");
      } else if (today.moved) shout(`🔥 تحدي النهارده: ${arabic(daily.progress)} من ${arabic(dailyOf(daily.day).goal)}`, 1.6);
    }
    if (trip.clean) journey("clean");
    if (trip.far) journey("far");
    if (trip.stars === 5) journey("five");
    if (trip.guest) journey("guest");
    if (night > 0.5) journey("night");
    journey("tip", tip);
    journey("earn", money);
    journey("roads", trackId);
    mission("drops");
    mission("money", money);
    mission("tip", tip);
    if (trip.clean) mission("clean");
    if (trip.far) mission("far");
    if (trip.vip) mission("vip");
    const check = checkTargetBonus(taxiMoney, shiftTarget, bonusPaid);
    if (!check.triggered) return;
    bonusPaid = true;
    bonusMoney = check.bonus;
    wallet += check.bonus;
    earned += check.bonus;
    saveRig();
    mission("target");
    shout(`بونص الهدف! +${arabic(check.bonus)} ج`, 2.4);
    tone(988, 0.12, "square", 0.05);
    tone(1318, 0.24, "triangle", 0.05);
    if (bubbleLeft <= 0) speak("بونص الهدف يا معلم! مبروك", driverVoice(), "glad", "driver");
  }

  function startTarget() {
    // A day of the stories has a goal of its own, so a slower one is longer.
    shiftLeft = profile.shiftMinutes === 0 ? Infinity : inTale() ? clockAt(profile.shiftMinutes * 60, tempoPace()) : profile.shiftMinutes * 60;
    shiftTarget = targetAt(shiftTargetFor(profile.shiftMinutes, job, stageFor(earned).level), tempoPace());
    bonusPaid = false;
    bonusMoney = 0;
    working = new Set();
    shiftOpen = true;
    closedAt = 0;
    planNote = "";
    reply = null;
    career = readCareer(JSON.stringify(career), dayKey());
  }

  function scratch(amount: number, bump = false) {
    if (playMode !== "taxi") return;
    condition = Math.max(0, condition - amount * (1 - gains().armor));
    if (bump || amount < 4) haptics.bump();
    else {
      haptics.crash();
      if (stitch.count > 1) shout("الغرز راحت!", 0.9);
      stitch = newStitch();
    }
    if (taxiStep === "drop" || taxiStep === "choose" || taxiStep === "line") {
      tripHits += 1;
      combo = breakCombo();
      if (hitRest <= 0) {
        hitRest = 1;
        feelRide(bump ? "bump" : "hit");
      }
    }
  }

  function parkFare(group: THREE.Object3D, s: number, side: number) {
    const point = sampleAt(s);
    group.position.set(point.x + point.rx * side, 0, point.z + point.rz * side);
    group.rotation.y = point.yaw;
  }

  function showOffers() {
    pickPad.visible = false;
    dropPad.visible = false;
    parkPassenger();
    taxiArrow.visible = false;
    // One lane out from the curb, clear of the parking boxes.
    const side = Math.max(2.2, ROAD_HALF - 3.3);
    const real = realDelivery();
    dropLoad();
    for (const front of fronts.slice(0, 10)) front.group.visible = false;
    lives.forEach((offer, index) => {
      const stand = stands[index];
      if (!stand) return;
      stand.body.material.color.setHex(offer.color);
      tintGroup(stand.pad, offer.color);
      // Shops are on the right, at the curb.
      const place = offer.haul && real ? curbOff() : (index % 2 === 0 || oneSide() ? 1 : -1) * side;
      parkFare(stand.pad, offer.pickS, place);
      parkFare(stand.group, offer.pickS, place);
      offer.side = place;
      if (offer.haul && real) placeFront(fronts[index]!, offer, offer.pickS, false);
      const haul = !!offer.haul;
      stand.body.visible = !haul;
      stand.head.visible = !haul;
      stand.arm.visible = !haul;
      stand.crate.visible = haul && !real;
      if (haul) stand.crate.material.color.setHex(offer.color);
      paintSign(index, offer);
      stand.pad.visible = true;
      stand.group.visible = true;
    });
    for (let index = lives.length; index < stands.length; index++) {
      const stand = stands[index];
      if (!stand) continue;
      stand.pad.visible = false;
      stand.group.visible = false;
      stand.label = "";
    }
    fareWho.textContent = job === "bicycle" ? "اختار طلب" : job === "cargo" ? "اختار نقلة" : "اختار زبون";
    fareWhere.textContent = `${arabic(lives.length)} ${job === "bicycle" ? "مطاعم" : job === "cargo" ? "محلات" : "زباين"} على الطريق`;
    fareChip.classList.remove("is-hidden");
    farePop = 1.5;
  }

  function board(offer: LiveOffer) {
    active = offer;
    active.rush = rushNow;
    active.iftar = ramadan && !learning() && isHurry(cityHour) && !offer.haul && riderFrom(offer.name) === "egypt";
    taxiStep = "drop";
    if (offer.work) beginWork(offer.work);
    tripHits = 0;
    tripDrifts = 0;
    tripHorned = false;
    thrillTips = 0;
    stitch = { ...stitch, bonus: 0 };
    fareAge = 0;
    taxiClock = offer.clock + patience;
    patience = 0;
    clearStop();
    halted = 0;
    wantIn = 3.5;
    if (!learning() && !inTale() && !active.iftar && offer.perk !== "hurry" && !lineJob()) wanting = wishOf({ meters: offer.meters, haul: offer.haul, visitor: riderFrom(offer.name) !== "egypt" }, Math.random(), Math.random());
    const index = lives.indexOf(offer);
    const from = stands[index]?.group.position.clone() ?? player?.root.position.clone() ?? new THREE.Vector3();
    for (const stand of stands) {
      stand.pad.visible = false;
      stand.group.visible = false;
    }
    tintGroup(dropPad, offer.color);
    (taxiArrow.material as THREE.MeshBasicMaterial).color.setHex(offer.color);
    // The gate is on the left, so that is where they get off.
    const haulNow = !!offer.haul && realDelivery();
    const square = offer.via ? openingTo(street?.openings ?? [], offer.via.way[0]!) : null;
    const dropS = offer.via ? offer.pickS + wrapS((square?.s ?? 0) - offer.pickS) : haulNow ? freeCurb(offer.pickS + offer.meters) : offer.pickS + offer.meters;
    if (haulNow) {
      placeFront(goal, offer, dropS, true);
    }
    if (offer.meters > RADIO_TRIP && dash.radio === "off" && !radioOff) {
      // A long road wants company.
      dash.radio = "host";
      dashboard.paint();
    }
    dropAt = dropS;
    parkFare(dropPad, dropS, offer.via ? (square?.side === "left" ? -1 : 1) * (ROAD_HALF + 5) : oneSide() && !haulNow ? Math.abs(offer.side) : haulNow ? curbOff() : offer.giza ? -Math.abs(offer.side) : offerSeed % 2 ? offer.side : -offer.side);
    dropPad.visible = true;
    taxiArrow.visible = true;
    fareWho.textContent = offer.vip ? `⭐ VIP · ${offer.name}` : `${riderFrom(offer.name) === "egypt" ? "" : "🧳 "}${offer.name}`;
    const party = offer.party ?? 1;
    company = offer.haul ? null : { extra: party - 1, color: offer.color };
    if (offer.client) fareWho.textContent = `${offer.name} · لـ${offer.client}`;
    fareWhere.textContent = party > 1 && !offer.haul ? `${arabic(party)} أنفار · ${offer.ask}` : offer.ask;
    if (offer.work) fareWhere.textContent = `📄 ${contractOf(offer.work)?.title ?? ""} | ${offer.ask}`;
    if (offer.iftar) fareWhere.textContent = `🌙 بقشيش قبل المدفع · ${offer.ask}`;
    else if (offer.rush) fareWhere.textContent = `🔥 ذروة ×${arabic(RUSH_FARE)} · ${fareWhere.textContent}`;
    fareChip.classList.remove("is-hidden");
    farePop = 2.2;
    const voice = dressPassenger(offer);
    const late = pickupIsLate(shiftElapsed - offer.born, offer.passed);
    if (customer.parent && customer.parent !== scene) scene.attach(customer);
    customer.visible = true;
    customer.position.copy(from);
    customer.scale.setScalar(1.08);
    customer.rotation.y = player?.yaw ?? 0;
    passengerFrom.copy(from);
    passenger = { phase: "board", t: 0, voice, nag: 2.8, nagN: 0 };
    mood = MOOD_START + (offer.end ? DEAL_MOOD[offer.end] : 0);
    sense = newSense();
    const loud = Math.random() < 0.6 && job === "tuk" && workshop.parts.speaker > 0 && voice !== "crate" && riderType(offer.name, offer.perk) === "calm";
    if (loud) mood -= 14;
    heard.clear();
    banterCd = 4;
    const known = regularOf(offer.name);
    if (known && voice !== "crate") {
      const words = greeting(known, bonds[known.id] ?? 0);
      speakPassenger(words, voice, talkHold(words), (bonds[known.id] ?? 0) < 0 ? "mad" : "glad");
    } else if (offer.end) {
      // The bargain is closed with their own words, and that is the greeting.
      const words = riderSays(offer.end, voice, offerSeed);
      speakPassenger(words, voice, talkHold(words), offer.end === "full" ? "talk" : "glad");
    } else if (guest()) {
      banter(offer.name, late ? "late" : "board", voice, late ? "mad" : "glad");
    } else if (!late && !loud && ramadan && voice !== "crate" && (offer.iftar || offerSeed % 3 === 0)) {
      speakPassenger(ramadanSays(offer.iftar ? "hurry" : "greet", voice, offerSeed), voice, 2.1, offer.iftar ? "rush" : "glad");
    } else if (!inTale() && !learning() && !late && !loud && voice !== "crate" && offerSeed % 4 === 3 && hoodOf(standingIn(social.hoods, trackId)).index > 0) {
      const said = HOOD_SAID[hoodOf(standingIn(social.hoods, trackId)).index - 1]![voice];
      speakPassenger(said, voice, talkHold(said), "glad");
      answer("welcome", voice, 2);
    } else if (!inTale() && !learning() && rankNow().level > 1 && !late && !loud && voice !== "crate" && offerSeed % 4 === 1) {
      // The street knows who he is by now.
      const said = RANK_SAID[rankNow().rank.id as keyof typeof RANK_SAID][voice];
      speakPassenger(said, voice, talkHold(said), "glad");
      answer("welcome", voice, 2);
    } else if (job === "suv" && !late && !loud && voice !== "crate" && offerSeed % 3 === 0) {
      const lines = SIGNAL_LINES.suv[voice];
      const words = lines[Math.floor(Math.random() * lines.length)]!;
      speakPassenger(words, voice, talkHold(words), "glad");
    } else {
      speakPassenger(loud ? linesFor(`loud-${voice}`)[0]! : boardLine(voice, late, offerSeed + Math.round(shiftElapsed)), voice, 1.9, late || loud ? "mad" : "glad");
      answer(late || loud ? "sorry" : "welcome", voice, 2);
    }
    if (offer.vip) shout("زبون VIP · الأجرة ×٢٫٥", 1.8);
    if (haulNow && index >= 0) {
      const front = fronts[index]!;
      const ready = handOver(offer, front, true, () => {
        if (passenger) passenger.phase = "sit";
        if (offer.light) said("hot", front.woman, "talk", offer.shop ?? "");
      });
      if (ready) {
        customer.visible = false;
        if (offer.light) said("ready", front.woman, "glad", offer.shop ?? "");
        else said(offerSeed % 2 ? "goods" : "easy", false, "glad", offer.shop ?? "");
      }
    }
  }

  /** The talk about the fare, at the curb. Nothing else moves on until it is over. */
  let haggle: { offer: LiveOffer; temper: Temper; ask: number; out: Outcome | null; left: number } | null = null;

  function openHaggle(offer: LiveOffer) {
    const temper = offer.temper!;
    const ask = fareOnSign(offer);
    const { bid, middle } = haggleOver(ask, temper);
    haggle = { offer, temper, ask, out: null, left: 0 };
    dropKeys();
    const voice = riderVoice(offer.name);
    const words = riderSays(temper, voice, offerSeed);
    reply = null;
    bubbleLeft = talkHold(words);
    speak(words, voice, temper === "proud" ? "mad" : "talk", offer.name);
    haggleCard.innerHTML =
      `<div class="haggle-head"><i aria-hidden="true">${TEMPERS[temper].face}</i><div><b>${offer.name}</b><small>${{ soft: "رايق وبيهزر", tight: "حريص على فلوسه", proud: "على آخره، وممكن يمشي" }[temper]}</small></div><p><small>سعرك</small><s>${arabic(ask)} ج</s></p><p><small>عارض</small><b>${arabic(bid)} ج</b></p></div>` +
      `<div class="haggle-moves"><button type="button" data-move="agree"><b>موافق</b><small>${arabic(bid)} ج</small></button><button type="button" data-move="middle"><b>نص نص</b><small>${arabic(middle)} ج</small></button><button type="button" data-move="firm"><b>متمسك</b><small>${arabic(ask)} ج</small></button></div>`;
    haggleCard.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((button) => button.addEventListener("click", () => answerHaggle(button.dataset.move as Move)));
    haggleCard.classList.remove("is-hidden");
    touch.classList.add("is-talking");
  }

  function answerHaggle(move: Move) {
    if (!haggle || haggle.out || phase !== "race") return;
    haggle.out = settleHaggle(haggle.ask, haggle.temper, move, Math.random());
    const words = driverSays(move, offerSeed + taxiDrops);
    haggle.left = muted ? 0.4 : 1.3;
    bubbleLeft = talkHold(words);
    speak(words, driverVoice(), "talk", "driver");
    haggleCard.classList.add("is-hidden");
  }

  function closeHaggle() {
    haggle = null;
    haggleCard.classList.add("is-hidden");
    touch.classList.remove("is-talking");
  }

  function updateHaggle(dt: number) {
    if (!haggle?.out) return;
    haggle.left -= dt;
    // The rider answers when the driver has finished, and a sound that hangs never holds up the shift.
    if (haggle.left > 0 || (haggle.left > -5 && audioCtx?.state === "running" && audioCtx.currentTime < clipEnds)) return;
    const { offer, ask, out } = haggle;
    closeHaggle();
    if (out.end !== "walk") {
      offer.deal = out.price / ask;
      offer.end = out.end;
      shout(`اتفقنا على ${arabic(out.price)} ج`, 1.5);
      board(offer);
      return;
    }
    const voice = riderVoice(offer.name);
    const words = riderSays("walk", voice, offerSeed);
    bubbleLeft = talkHold(words);
    speak(words, voice, "mad", offer.name);
    shout(`${offer.name} ${voice === "woman" ? "مشيت" : "مشي"} · شوف غيره`, 1.6);
    const index = lives.indexOf(offer);
    if (index >= 0) lives.splice(index, 1);
    if (!lives.length) rollOffers();
    else showOffers();
  }

  function payAndLeave(forcedLate: boolean) {
    if (!active || !player || taxiStep === "alight") return;
    const offer = active;
    const late = forcedLate || tripIsLate(fareAge, offer.clock);
    const voice = passenger?.voice ?? riderVoice(offer.name, !!offer.haul);
    const line = dropLine(voice, { late, hits: tripHits, horned: tripHorned, drifts: tripDrifts }, offerSeed + taxiDrops, job);
    if (tripHits === 0 && !late) combo = bumpCombo(combo);
    else if (late || tripHits > 0) combo = breakCombo();
    bestCombo = Math.max(bestCombo, combo);
    // A rider who gave up before the destination pays nothing.
    const base = forcedLate ? 0 : settleFare(offer, { seconds: fareAge, hits: tripHits, drifts: tripDrifts, horned: tripHorned }, combo);
    const sewn = forcedLate ? 0 : stitch.bonus;
    const pay = Math.round(fareWith(base, workshop, night) * fareScale() * (offer.vip ? VIP_FARE : guestPays(offer)) * (offer.rush ? RUSH_FARE : 1) * (offer.deal ?? 1) * dayFare(offer) * (offer.work ? WORK_FARE : 1)) + sewn + (forcedLate ? 0 : halted);
    stitch = { ...stitch, bonus: 0 };
    const given = forcedLate ? 1 : tripStars({ late, over: fareAge > offer.clock, hits: tripHits, mood: voice === "crate" ? 80 : mood });
    let opened = false;
    if (!inTale() && !learning()) {
      const before = opensVip(ratings);
      ratings = addRating(ratings, given);
      opened = !before && opensVip(ratings);
      const friend = regularOf(offer.name);
      if (friend) bonds = afterRide(bonds, friend.id, given);
      const seen: HoodTrip = { clean: tripHits === 0, stars: given, regular: !!friend, lost: forcedLate };
      knownBy(worthOf(seen));
    }
    const before = earned;
    const person = voice !== "crate";
    const inTime = !!offer.iftar && !forcedLate && isHurry(cityHour);
    const cash = person ? Math.round(tipFor(pay, mood, fresh > 0) * (today?.tips ?? 1)) : 0;
    const tip = Math.round(tipWith(cash, workshop, riderType(offer.name, offer.perk)) * driverNow().tipBonus * (1 + gains().tip)) + (person && !forcedLate ? thrillTips : 0) + (inTime ? Math.round(pay * IN_TIME_TIP) : 0);
    if (!pedals()) workshop.oil += 1;
    const goods = errand && person && !forcedLate ? ERRAND_PAYS : 0;
    if (person && fresh > 0) fresh -= 1;
    if (goods) errand = false;
    earned += pay + tip;
    wallet += pay + tip + goods;
    taxiMoney += pay + tip;
    taxiDrops += 1;
    reply = null;
    if (offer.work) countWork(offer.work, { hits: tripHits, late: forcedLate || fareAge > offer.clock, stars: given, meters: offer.meters, pay });
    saveRig();
    tone(late ? 196 : 880, 0.1, "square", 0.05);
    tone(late ? 146 : 1174, 0.18, "triangle", 0.04);
    let extra = "";
    if (crossedStage(before, earned)) {
      const reward = stageReward(stageFor(before).level);
      wallet += reward;
      saveRig();
      extra = ` · جائزة ${arabic(reward)}`;
    }
    alightNext = shiftLeft <= 0 ? "done" : extra ? "shop" : "offers";
    fareWho.textContent = offer.name;
    const far = !forcedLate && earnsLong(offer, tripHits) ? " · طريق طويل +٣٠٪" : "";
    const stars = `${"★".repeat(given)}${"☆".repeat(5 - given)} · `;
    fareWhere.textContent = forcedLate ? (offer.haul ? "الطلب اتلغى · من غير أجرة" : "نزل قبل ما يوصل · من غير أجرة") : `${stars}+${arabic(pay)} ج${tip ? ` · بقشيش ${arabic(tip)}` : ""}${halted ? ` · وقفة +${arabic(halted)}` : ""}${sewn ? ` · غرز +${arabic(sewn)}` : ""}${far}${goods ? ` · طلبات ${arabic(goods)}` : ""}${extra}${pedals() || oilState(workshop.oil) === "ok" ? "" : workshop.oil < OIL_DUE + 4 ? " · غيّر زيت" : " · المكنة سخنت"}`;
    fareChip.classList.remove("is-hidden");
    farePop = 2.6;
    if (opened) shout("⭐ تقييمك بقى ٤٫٨! زباين VIP بيطلبوك", 2.6);
    else if (offer.giza && !forcedLate) shout("وصلت الأهرامات! 🐫", 2);
    if (inTime && voice !== "crate") speakPassenger(ramadanSays("onTime", voice, offerSeed), voice, 2.3, "glad");
    else if (!guest() || !banter(offer.name, late ? "dropLate" : "drop", voice, late ? "mad" : "glad")) speakPassenger(line, voice, 2.3, late ? "mad" : "glad");
    if (!forcedLate) countMoney(pay + tip, tip, { clean: tripHits === 0, far: offer.meters >= 200, vip: !!offer.vip, stars: given, guest: !offer.haul && riderFrom(offer.name) !== "egypt" });
    if (!passenger) dressPassenger(offer);
    if (customer.parent !== scene) scene.attach(customer);
    customer.visible = !(offer.haul && realDelivery());
    dropLoad();
    passengerFrom.copy(customer.position);
    passenger = { phase: "exit", t: 0, voice, nag: 0, nagN: 0 };
    wanting = null;
    dropWish();
    active = null;
    taxiStep = "alight";
  }

  type PitPad = { kind: "gas" | "market" | "fix"; s: number; x: number; z: number };
  let pitPads: PitPad[] = [];
  let bays: Bay[] = [];
  let bayPaint: ReturnType<typeof buildBayPaint> | null = null;
  /** The bay that already served this stop. It serves again after the player leaves it. */
  let usedBay = "";
  let stopHeld = 0;
  let poacherYield = 0;
  let openBay: Bay | null = null;
  let pitRoot: THREE.Group | null = null;
  const servicePoint = new THREE.Vector3();
  let serviceS = 0;
  /** The workshop comes right after this fuel stop. */
  let repairNext = false;
  const careSaid = { fuel: true, body: true };
  let fuelWarned = false;
  const pitSignMats = new Map<string, THREE.SpriteMaterial>();

  function pitSign(text: string, ink: string) {
    let material = pitSignMats.get(text);
    if (!material) {
      const board = document.createElement("canvas");
      board.width = 256;
      board.height = 128;
      const ctx = board.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#12100e";
        ctx.fillRect(0, 0, 256, 128);
        ctx.fillStyle = ink;
        ctx.textAlign = "center";
        ctx.direction = "rtl";
        ctx.font = "700 64px Cairo, Noto Naskh Arabic, sans-serif";
        ctx.fillText(text, 128, 84);
      }
      const map = new THREE.CanvasTexture(board);
      disposables.push(map);
      material = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false });
      disposables.push(material);
      pitSignMats.set(text, material);
    }
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.6, 1.3, 1);
    return sprite;
  }

  function clearStations() {
    if (pitRoot) {
      scene.remove(pitRoot);
      pitRoot.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) mesh.geometry?.dispose();
      });
      pitRoot = null;
    }
    pitPads = [];
    bays = [];
    if (bayPaint) {
      scene.remove(bayPaint.group);
      bayPaint.dispose();
      bayPaint = null;
    }
    usedBay = "";
  }

  function buildStations() {
    clearStations();
    if (playMode !== "taxi") return;
    pitRoot = new THREE.Group();
    scene.add(pitRoot);
    const shops = [
      { kind: "gas" as const, title: "بنزينة", color: 0x2f6b3a, ink: "#b7e3c0", at: BAY_OFFSETS[0] },
      { kind: "market" as const, title: "سوبر", color: 0x1d4e89, ink: "#f2c14e", at: BAY_OFFSETS[1] },
      { kind: "fix" as const, title: "صيانة", color: 0xc45512, ink: "#f7f1e6", at: BAY_OFFSETS[2] },
    ];
    for (const mark of stationMarks(COURSE.length)) {
      if (BAY_OFFSETS.some((off) => wetAt(mark + off, 5))) continue;
      for (const bay of shops) {
        const point = sampleAt(mark + bay.at);
        const padSide = Math.max(1.6, ROAD_HALF - 2.05);
        const shedSide = ROAD_HALF + 1.55;
        const group = new THREE.Group();
        const ox = point.rx * (shedSide - padSide);
        const oz = point.rz * (shedSide - padSide);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 3.4), mat(0x2a2622, 0.9));
        slab.position.set(ox, 0.04, oz);
        group.add(slab);
        if (bay.kind === "gas") {
          const pump = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.38), mat(0xf4f6f8, 0.35, 0.4));
          pump.position.set(ox, 0.75, oz - 0.2);
          const screen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.04), mat(0x16351f, 0.3));
          screen.position.set(ox, 1.15, oz + 0.02);
          const hose = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 10, Math.PI), mat(0x1a1a1a, 0.6));
          hose.position.set(ox + 0.34, 0.7, oz);
          for (const px of [-1.5, 1.5]) {
            for (const pz of [-1.15, 1.15]) {
              const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 6), mat(0xf2c14e, 0.4, 0.35));
              post.position.set(ox + px, 1.25, oz + pz);
              group.add(post);
            }
          }
          const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 3.2), mat(0x1f6b3a, 0.45));
          canopy.position.set(ox, 2.55, oz);
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.35), canopyGlow);
          stripe.position.set(ox, 2.46, oz);
          const totem = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.9), mat(0xf2c14e, 0.4));
          totem.position.set(ox + 1.7, 1.15, oz);
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 8), mat(0x1d4e89, 0.5));
          barrel.position.set(ox - 1.3, 0.32, oz + 0.8);
          group.add(pump, screen, hose, canopy, stripe, totem, barrel);
        } else if (bay.kind === "market") {
          const shop = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.15, 2.4), mat(0xf4efe4, 0.8));
          shop.position.set(ox, 1.1, oz);
          const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 0.08), shopGlass);
          glass.position.set(ox, 1.15, oz + 1.22);
          const awningA = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 1.3), mat(0xf2c14e, 0.5));
          const awningB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 1.3), mat(0xc0392b, 0.5));
          awningA.position.set(ox - 0.7, 2.15, oz + 1.35);
          awningB.position.set(ox + 0.15, 2.15, oz + 1.35);
          const awningC = awningA.clone();
          awningC.position.x = ox + 1;
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.55), mat(0xc45512, 0.7));
          crate.position.set(ox - 1.15, 0.28, oz + 1.35);
          const tomatoes = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0xc0392b, 0.45));
          tomatoes.position.set(ox - 1.15, 0.55, oz + 1.35);
          const bread = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.4), mat(0xe7c98a, 0.7));
          bread.position.set(ox + 1.15, 0.22, oz + 1.2);
          const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.55), mat(0xd8e8ef, 0.3, 0.3));
          cooler.position.set(ox + 0.4, 0.48, oz + 0.3);
          group.add(shop, glass, awningA, awningB, awningC, crate, tomatoes, bread, cooler);
        } else {
          const bayBox = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 2.6), mat(0x3a342c, 0.75));
          bayBox.position.set(ox, 1.15, oz);
          const opening = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 0.08), mat(0x14110e, 0.9));
          opening.position.set(ox, 0.9, oz + 1.28);
          const liftL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 0.12), mat(0xf2c14e, 0.4, 0.45));
          const liftR = liftL.clone();
          liftL.position.set(ox - 0.7, 0.9, oz + 0.7);
          liftR.position.set(ox + 0.7, 0.9, oz + 0.7);
          const beam = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.14), mat(0xf2c14e, 0.4, 0.45));
          beam.position.set(ox, 1.7, oz + 0.7);
          const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 14), mat(0x1a1a1a, 0.7));
          tire.position.set(ox - 1.35, 0.32, oz + 1.1);
          const tire2 = tire.clone();
          tire2.position.y = 0.78;
          const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.4), mat(0xc45512, 0.55));
          cabinet.position.set(ox + 1.35, 0.5, oz + 0.4);
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0xffe1a8, 0.3));
          lamp.position.set(ox, 2.15, oz + 0.4);
          group.add(bayBox, opening, liftL, liftR, beam, tire, tire2, cabinet, lamp);
        }
        const sign = pitSign(trackId === "ezba" ? { gas: "جركن بنزين", market: "كشك العزبة", fix: "تصليح" }[bay.kind] : trackId === "desert" && bay.kind === "market" ? "رست هاوس" : bay.title, bay.ink);
        sign.position.set(ox, 3.35, oz);
        group.add(sign);
        group.position.set(point.x + point.rx * padSide, 0, point.z + point.rz * padSide);
        pitRoot.add(group);
        pitPads.push({ kind: bay.kind, s: mark + bay.at, x: group.position.x, z: group.position.z });
        bays.push({ id: `${bay.kind}@${mark}`, kind: bay.kind, x: group.position.x, z: group.position.z, rx: point.rx, rz: point.rz, tx: point.tx, tz: point.tz, s: mark + bay.at });
      }
    }
    mergeStatic(pitRoot);
    for (const cart of hazards) {
      if (!isFood(cart.kind)) continue;
      const at = sampleAt(cart.s - FOOD_BAY_BACK);
      const out = Math.sign(cart.side) * (ROAD_HALF - 1.45);
      bays.push({ id: `food@${Math.round(cart.s)}`, kind: "food", x: at.x + at.rx * out, z: at.z + at.rz * out, rx: at.rx, rz: at.rz, tx: at.tx, tz: at.tz, s: cart.s - FOOD_BAY_BACK, cart: cart.kind });
    }
    bayPaint = buildBayPaint(bays, BAY_HALF);
    scene.add(bayPaint.group);
  }

  function kitNow(): Kit {
    return { wallet, fuel, condition, food, nitro, steady, patience, fresh, errand, tyres: workshop.tyres, oil: workshop.oil };
  }

  function bayHere() {
    const me = player;
    return me ? (bays.find((bay) => insideBay(bay, me.x, me.z)) ?? null) : null;
  }

  const BAY_NAME: Record<BayKind, string> = { gas: "البنزينة", market: "السوبر ماركت", fix: "مركز الصيانة", food: "فول وكبدة" };

  function openService(bay: Bay) {
    if (bay.cart === "iftar") {
      sitAtTable(bay);
      return;
    }
    const friend = bay.kind === "gas" || bay.kind === "fix" ? standingIn(social.hoods, trackId) : 0;
    const deals = priceToday(today, bay.kind, dealsFor(bay.kind, kitNow(), workshop.parts, bay.cart)).map((deal) => ({ ...deal, price: inTale() ? deal.price : friendPrice(deal.price, friend) }));
    const title = bay.cart === "cafe" ? "قهوة الطريق" : bay.cart === "fish" ? "مطعم السمك" : bay.cart === "koshary" ? "كشري الأسطى" : BAY_NAME[bay.kind];
    usedBay = bay.id;
    if (!deals.length) {
      shout(bay.kind === "gas" ? "التانك مليان" : bay.kind === "fix" ? "المكنة سليمة" : "الشبع كامل", 0.9);
      leaveService();
      return;
    }
    openBay = bay;
    if (bay.cart === "koshary") speak("اتفضل يا أسطى، أحلى كشري في مصر", "man", "glad");
    if (bay.cart === "fish") speak(FISH_WELCOME, "man", "glad", "السمّاك");
    if (player) player.speed = 0;
    dropKeys();
    stopHint.classList.add("is-hidden");
    const first = deals.find((deal) => deal.price <= wallet);
    let chosen = first?.id ?? "";
    serviceSheet.innerHTML =
      `<div class="service-card"><header><b>${title}</b><span>رصيدك <strong>${arabic(wallet)} ج</strong></span></header>` +
      `<div class="service-list" role="radiogroup" aria-label="${title}">` +
      deals
        .map(
          (deal) =>
            `<button type="button" role="radio" data-deal="${deal.id}"${deal.price > wallet ? " disabled" : ""}>` +
            `<i aria-hidden="true">${deal.icon}</i><span><b>${deal.name}</b><small>${deal.price > wallet ? `ناقصك ${arabic(deal.price - wallet)} ج يا معلم` : deal.note}</small></span><em>${arabic(deal.price)} ج</em></button>`,
        )
        .join("") +
      `</div><footer><button type="button" class="pay" data-act="pay"></button><button type="button" data-act="cancel">إلغاء</button></footer></div>`;
    const pay = serviceSheet.querySelector<HTMLButtonElement>("[data-act='pay']")!;
    const cancel = serviceSheet.querySelector<HTMLButtonElement>("[data-act='cancel']")!;
    const picks = [...serviceSheet.querySelectorAll<HTMLButtonElement>("[data-deal]")];
    const paint = () => {
      const deal = deals.find((item) => item.id === chosen);
      pay.disabled = !deal;
      pay.textContent = deal ? `موافق · ادفع ${arabic(deal.price)} ج` : "جيبك فاضي يا معلم · لف لك لفة وارجع";
      for (const pick of picks) pick.setAttribute("aria-checked", String(pick.dataset.deal === chosen));
    };
    for (const pick of picks) {
      pick.addEventListener("click", () => {
        chosen = pick.dataset.deal ?? "";
        paint();
      });
    }
    pay.addEventListener("click", () => {
      const deal = deals.find((item) => item.id === chosen);
      const next = deal && buyDeal(kitNow(), deal);
      if (!deal || !next) return;
      ({ wallet, fuel, condition, food, nitro, steady, patience, fresh, errand } = next);
      workshop.tyres = next.tyres;
      workshop.oil = next.oil;
      if (taxiStep === "drop" && patience > 0) {
        taxiClock += patience;
        patience = 0;
      }
      saveRig();
      serviceSound(bay.kind);
      if (bay.kind === "fix" && player) sparks.burst(player.x, 0.7, player.z);
      shout(`${deal.name} · ${arabic(deal.price)} ج`, 1.2);
      closeService();
      // The workshop can do more than one job in a single stop.
      if (bay.kind === "fix" && dealsFor("fix", kitNow(), workshop.parts).some((item) => item.price <= wallet)) openService(bay);
      else leaveService();
    });
    cancel.addEventListener("click", () => {
      closeService();
      leaveService();
    });
    paint();
    serviceSheet.classList.remove("is-hidden");
    (first ? pay : cancel).focus({ preventScroll: true });
  }

  function closeService() {
    openBay = null;
    stopHeld = 0;
    serviceSheet.classList.add("is-hidden");
    serviceSheet.innerHTML = "";
  }

  /** Paid or not, a workshop or fuel errand ends here and the shift goes on. */
  function leaveService() {
    const fixed = taxiStep === "shop" && usedBay.startsWith("fix@");
    const fuelled = taxiStep === "gas" && usedBay.startsWith("gas@");
    if (fuelled && repairNext) {
      repairNext = false;
      showService("shop");
    } else if (fixed && fuel < 18 && wallet > 0 && !pedals()) showService("gas");
    else if (fixed || fuelled) resumeShift();
  }

  function watchBays(dt: number) {
    if (!player) return;
    const bay = bayHere();
    if (usedBay && bay?.id !== usedBay) usedBay = "";
    const ready = bay && bay.id !== usedBay ? bay : null;
    bayPaint?.update(ready?.id ?? "", raceTime);
    stopHeld = holdStop(stopHeld, !!ready, player.speed, dt);
    const atStop = !ready && !!line && stopHere() >= 0 && busyStop(line, stopHere());
    const atRider = !ready && !atStop && riderHint;
    const hint = handling?.own ? "دوس بنزين عشان تخلّص أسرع" : wish && atRider ? "فرمل تماماً قدام المحل" : atStop ? "فرمل تماماً عند المحطة" : atRider ? (micro ? (wantOff(micro).length ? "اقف تماماً عشان ينزل" : "اقف تماماً عشان يركب") : taxiStep === "drop" ? (haulJob() ? "اقف تماماً عشان التسليم" : "اقف تماماً عشان ينزل") : haulJob() ? "اقف تماماً عشان الاستلام" : "اقف تماماً عشان يركب") : "فرمل تماماً للخدمة";
    if (stopHint.textContent !== hint) stopHint.textContent = hint;
    stopHint.classList.toggle("is-hidden", learning() || (!handling?.own && ((!ready && !atStop && !atRider) || Math.abs(player.speed) * 3.6 < STOP_KMH)));
    if (ready && stopHeld >= STOP_HOLD) openService(ready);
  }

  // --- The roads that lead to each other, through the square and by the ring road.
  // --- Help on the road.
  const towKey = document.createElement("button");
  towKey.type = "button";
  towKey.className = "tow-key is-hidden";
  const towFilm = document.createElement("div");
  towFilm.className = "tow-film is-hidden";
  towFilm.setAttribute("role", "status");
  host.append(towKey, towFilm);
  /** Nothing moves while the truck is on its way. */
  let towing = false;

  /** Seconds since the vehicle went into the canal. Zero on dry land. */
  let sunk = 0;
  let plankCd = 0;
  /** Loose boards under the wheels. */
  function rattle(dt: number) {
    plankCd -= dt;
    if (plankCd > 0) return;
    plankCd = 0.11;
    noiseBurst(0.05, 0.05, 260 + Math.random() * 240);
    tone(120 + Math.random() * 50, 0.05, "triangle", 0.05);
    haptics.bump();
  }
  function fallIn(me: Actor) {
    sunk = 0.001;
    speedEl.textContent = "٠";
    dropKeys();
    me.speed = me.lat = 0;
    foam.splash(me.x, me.z, 1.7);
    foam.splash(me.x + Math.sin(me.yaw), me.z + Math.cos(me.yaw), 1.3);
    noiseBurst(0.7, 0.16, 800);
    noiseBurst(0.9, 0.09, 380, 0.14);
    scratch(CANAL_BODY);
    shake = Math.max(shake, 0.4);
    shout("وقعت في الترعة! اطلب ونش الحارة", 2.4);
    if (passenger?.phase === "sit" && passenger.voice !== "crate" && !guest()) {
      const voice: RiderVoice = passenger.voice === "woman" ? "woman" : "man";
      speakPassenger(WATER_LINES.in[voice][1]!, voice, talkHold(WATER_LINES.in[voice][1]!), "mad");
    }
  }
  /** Half under, leaning, until the truck comes. */
  function lieInWater(me: Actor, dt: number) {
    sunk += dt;
    const deep = Math.min(1, sunk / 0.7);
    const at = nearestCourse(me.x, me.z, me.along);
    me.root.position.set(me.x - at.rx * deep * 1.5, -0.72 * deep + Math.sin(sunk * 1.6) * 0.03 * deep, me.z - at.rz * deep * 1.5);
    me.root.rotation.set(0, me.yaw, 0.2 * deep + Math.sin(sunk * 1.3) * 0.02);
    foam.step(dt);
    if (engineGain) engineGain.gain.value = 0.0001;
    if (skidGain) skidGain.gain.value = 0.0001;
    updateSky(dt, me.x, me.z, me.yaw, false);
    layoutPeople();
    watchTow();
  }

  /** What is wrong, and where the truck would take it. Null while the vehicle still goes, or its hands are full. */
  function towNeeds() {
    const me = player;
    if (!me || phase !== "race" || playMode !== "taxi" || learning() || openBay || handling || turning || entering || swimNow > 0.1) return null;
    if (sunk) return { want: "canal" as const, bay: null, gap: 0, price: towPays(CANAL_TOW, wallet) };
    if (taxiStep === "alight" || passenger?.phase === "board") return null;
    const want = stranded(fuel, condition, pedals());
    if (!want) return null;
    const stations = bays.filter((bay) => bay.kind === want);
    const wrap = (s: number) => ((s % COURSE.length) + COURSE.length) % COURSE.length;
    const stop = taxiStep === "drop" && dropPad.visible ? wrap(nearestCourse(dropPad.position.x, dropPad.position.z).s - me.along) : Infinity;
    // A bus keeps its line, so its petrol comes to it.
    const at = taxiStep === "line" ? null : nearestBay(wrap(me.along), stations.map((bay) => bay.s), COURSE.length, stop);
    return { want, bay: at ? stations[at.index]! : null, gap: at?.gap ?? 0, price: towPays(towPrice(at?.gap ?? 60), wallet) };
  }

  function watchTow() {
    const needs = towNeeds();
    towKey.classList.toggle("is-hidden", !needs);
    if (!needs) return;
    const words = `🛻 ${needs.want === "canal" ? "ونش الحارة" : "اطلب ونش"} | ${needs.price ? `${arabic(needs.price)} ج` : "على حساب الجدعنة"}`;
    if (towKey.textContent !== words) towKey.textContent = words;
  }

  function callTow() {
    const needs = towNeeds();
    const me = player;
    if (!needs || !me || towing) return;
    towing = true;
    dropKeys();
    me.speed = 0;
    towKey.classList.add("is-hidden");
    const ride = job === "suv" ? "suv" : job;
    towFilm.innerHTML = `<div><i class="tow-truck"><img src="${menuPicture(`ride-${ride}`)}" alt=""><b></b><u></u><s></s><s></s></i><p>${needs.want === "canal" ? "الونش بيطلّعك على المدق" : needs.bay ? "الونش واخدك لأقرب محطة" : "المساعدة وصلت ومعاها اللي ناقصك"}</p></div>`;
    towFilm.classList.remove("is-hidden");
    speak(TOW_SAID, "man", "glad", "الونش");
    setTimeout(() => {
      towing = false;
      towFilm.classList.add("is-hidden");
      towFilm.innerHTML = "";
      if (!running || player !== me || phase === "menu" || phase === "done") return;
      wallet -= needs.price;
      if (needs.want === "canal") {
        // Back on the track, facing down the road, away from the water.
        const at = sampleAt(me.along);
        sunk = 0;
        me.x = at.x + at.rx;
        me.z = at.z + at.rz;
        me.yaw = at.yaw;
        me.lat = 0;
        me.root.position.set(me.x, 0, me.z);
        me.root.rotation.set(0, me.yaw, 0);
        camera.position.set(me.x - at.tx * 6, 3, me.z - at.tz * 6);
      } else ({ fuel, condition } = afterTow(fuel, condition));
      if (Number.isFinite(shiftLeft)) shiftLeft = Math.max(1, shiftLeft - TOW_TIME);
      shiftElapsed += TOW_TIME;
      if (taxiStep === "drop") fareAge += TOW_TIME;
      if (needs.bay) {
        const { bay } = needs;
        clearTraffic();
        skids.clear();
        me.x = bay.x;
        me.z = bay.z;
        me.along += needs.gap;
        me.yaw = sampleAt(bay.s).yaw;
        me.lat = 0;
        me.root.position.set(me.x, 0, me.z);
        me.root.rotation.y = me.yaw;
        camera.position.set(me.x - bay.tx * 6, 3, me.z - bay.tz * 6);
        usedBay = "";
        stopHeld = 0;
      }
      saveRig();
    }, 2600);
  }
  towKey.addEventListener("click", callTow);
  disposables.push({ dispose: () => (towKey.remove(), towFilm.remove()) });

  let gateFrom = NaN;
  /** The gates and the cameras of the desert road. In the stories nobody asks for a card. */
  function passGates(me: Actor) {
    const from = gateFrom;
    gateFrom = trackId === "desert" && !inTale() ? me.along : NaN;
    if (Number.isNaN(from) || Number.isNaN(gateFrom)) return;
    const pay = (price: number, words: string) => {
      const paid = Math.min(price, Math.max(0, Math.floor(wallet)));
      wallet -= paid;
      shout(`${words} | ${arabic(paid)} ج`, 1.8);
      saveRig();
    };
    if (passedMark(from, me.along, TOLLS, COURSE.length) >= 0) {
      tone(988, 0.1, "triangle", 0.05);
      tone(1319, 0.14, "triangle", 0.05, 0.1);
      pay(TOLL_CARD, "🎫 كارت الطريق");
    } else if (passedMark(from + 100, me.along + 100, RADARS, COURSE.length) >= 0 && caught(feltSpeed(me.speed))) {
      shout(`📸 رادار قدامك | هدّي لـ ${arabic(RADAR_LIMIT)}`, 2.4);
    } else if (passedMark(from, me.along, RADARS, COURSE.length) >= 0 && caught(feltSpeed(me.speed))) {
      tone(1800, 0.05, "square", 0.05);
      noiseBurst(0.06, 0.08, 3000);
      pay(RADAR_FINE, "📸 الرادار صوّرك");
    }
  }

  const ticket = document.createElement("div");
  ticket.className = "karta is-hidden";
  ticket.setAttribute("role", "status");
  host.append(ticket);
  disposables.push({ dispose: () => ticket.remove() });
  let ticketLeft = 0;
  /** A card on the way in, and a look at it on the way out. Buses have a pass, and in the stories the arms stay up. */
  function watchKarta(me: Actor, dt: number) {
    if (ticketLeft > 0 && (ticketLeft -= dt) <= 0) ticket.classList.add("is-hidden");
    const gates = street?.gates;
    if (!airport || !gates) return;
    const free = inTale() || learning() || lineJob();
    gates.forEach((s, gate) => {
      const gap = loopGap(me.along, s, COURSE.length);
      const shut = !free && (gate ? karta.card && !karta.seen : !karta.card);
      karta.down[gate] = THREE.MathUtils.damp(karta.down[gate]!, shut && gap > 0 && gap < 60 ? 1 : 0, 5, dt);
      airport!.lower(gate, karta.down[gate]!);
      if (gate && gap < 0 && gap > -40 && karta.card) Object.assign(karta, { card: false, seen: false });
      if (!shut || gap < 0 || gap > 30) return;
      me.speed = Math.min(me.speed, gatePace(gap));
      if (gap > ARM_GAP + 0.5) return;
      karta.wait += dt;
      if (!karta.said && karta.wait > 0.2) {
        karta.said = true;
        speak(gate ? AIRPORT_LINES.out : AIRPORT_LINES.card, "man", "glad", "موظف البوابة");
      }
      if (karta.wait < (gate ? WINDOW.out : WINDOW.in)) return;
      karta.wait = 0;
      karta.said = false;
      tone(988, 0.1, "triangle", 0.05);
      tone(1319, 0.14, "triangle", 0.05, 0.1);
      if (gate) {
        karta.seen = true;
        shout("الكارت تمام | رحلة سعيدة", 1.6);
        return;
      }
      karta.card = true;
      const paid = Math.min(KARTA, Math.max(0, Math.floor(wallet)));
      wallet -= paid;
      saveRig();
      ticket.innerHTML = `<b>🎫 كارت دخول</b><span>مطار القاهرة</span><em>${arabic(paid)} ج</em>`;
      ticket.classList.remove("is-hidden");
      ticketLeft = 2.6;
    });
  }

  const veil = document.createElement("div");
  veil.className = "road-veil";
  veil.setAttribute("aria-hidden", "true");
  host.append(veil);
  /** The road being entered. Nothing moves until it stands. */
  let entering: LinkedRoad | null = null;
  let turning = false;
  let squareSaid = false;
  let closedCd = 0;

  /** Where this side leads, or null when the driver has to stay on this road for now. */
  function roadBeyond(at: Opening, side: number): LinkedRoad | null {
    if (playMode !== "taxi" || learning() || lineJob() || openBay || handling) return null;
    const way = side > 0 ? "right" : "left";
    const to = at[way] ?? null;
    if (to && !fitsRoad(to, job)) return null;
    if (taxiStep === "drop") return active?.via?.way[0] === to ? to : null;
    return taxiStep === "alight" ? null : to;
  }

  /** True while the vehicle is out in a side road of the square, where the curb does not count. */
  function passSquare(me: Actor) {
    closedCd = Math.max(0, closedCd - STEP);
    const openings = street?.openings ?? [];
    if (!openings.length || phase !== "race") return false;
    const at = openings.reduce((near, item) => (Math.abs(loopGap(me.along, item.s, COURSE.length)) < Math.abs(loopGap(me.along, near.s, COURSE.length)) ? item : near));
    const spot = sampleAt(at.s);
    const dx = me.x - spot.x;
    const dz = me.z - spot.z;
    const gap = dx * spot.tx + dz * spot.tz;
    const side = dx * spot.rx + dz * spot.rz;
    if (Math.abs(gap) > 60 || Math.abs(side) > ROAD_HALF + 40) {
      turning = squareSaid = false;
      return false;
    }
    if (!squareSaid && gap > -48 && gap < -20) {
      squareSaid = true;
      const [left, right] = [roadBeyond(at, -1), roadBeyond(at, 1)];
      if (taxiStep === "drop" && (left || right)) shout(`لف ${right ? "يمين" : "شمال"} على ${ROAD_NAMES[(right ?? left)!]}`, 2.2);
      else if (left && right) shout(`شمال: ${ROAD_NAMES[left]} · يمين: ${ROAD_NAMES[right]}`, 2);
      else if (right) shout(`يمين: ${ROAD_NAMES[right]}`, 1.6);
    }
    if (Math.abs(side) <= ROAD_HALF - 0.55) {
      turning = false;
      return false;
    }
    const to = roadBeyond(at, side);
    if (!to) {
      // On the ring road the lane at the curb passes right by, so only a real turn is answered.
      if (at[side > 0 ? "right" : "left"] && inMouth(gap) && closedCd <= 0 && !learning()) {
        closedCd = 6;
        shout(lineJob() ? "الخط ماشي على طول" : !fitsRoad(at[side > 0 ? "right" : "left"]!, job) ? (at[side > 0 ? "right" : "left"] === "azhar" ? "النفق ممنوع على مركبتك" : "المدق ضيق على مركبتك") : "وصّل الزبون الأول", 1);
      }
      return false;
    }
    if (!turning && !inMouth(gap)) return false;
    turning = true;
    // The walls of the side road.
    const room = MOUTH - 0.9;
    const over = gap > room ? gap - room : gap < -room ? gap + room : 0;
    me.x -= spot.tx * over;
    me.z -= spot.tz * over;
    if (wayOut(gap - over, side, ROAD_HALF)) enterRoad(to);
    return true;
  }

  /** From here on, the first place to get off that is no pump and no side road. */
  function clearOf(from: number) {
    let s = clearTube(from);
    for (let guard = 0; guard < 12 && (onServiceBay(wrapS(s), COURSE.length) || atLights(s) || wetAt(s, 9) || (trackId === "ezba" && onPlanks(s, COURSE.length, 4))); guard++) s = clearTube(s + 7);
    return s;
  }

  /** The ring road runs one way, so whoever passes an exit takes the next one instead of a whole lap. */
  function missedExit(me: Actor) {
    if (trackId !== "ring" || !active || handling || turning || entering) return;
    const past = -loopGap(me.along, dropAt, COURSE.length);
    if (past < 26 || past > 500) return;
    if (active.haul) {
      // Goods have an address of their own, so the next free place will do.
      const real = realDelivery();
      dropAt = real ? freeCurb(me.along + 130) : clearOf(me.along + 130);
      if (real) placeFront(goal, active, dropAt, true);
      parkFare(dropPad, dropAt, real ? curbOff() : Math.max(2.2, ROAD_HALF - 3.3));
      shout("عدّيت العنوان، في مكان تاني قدام", 2);
      return;
    }
    const via = !!active.via;
    const places = via ? (street?.openings ?? []).map((item) => item.s) : stationMarks(COURSE.length).map((mark) => mark + SET_DOWN);
    const gaps = places.map((s) => wrapS(s - me.along)).map((gap) => (gap < 60 ? gap + COURSE.length : gap));
    const exit = gaps.indexOf(Math.min(...gaps));
    const name = ROAD_NAMES[EXITS[exit]!];
    dropAt = me.along + gaps[exit]!;
    if (via) active.via = { way: [EXITS[exit]!], rest: restOn(EXITS[exit]!, offerSeed) };
    parkFare(dropPad, dropAt, via ? ROAD_HALF + 5 : Math.max(2.2, ROAD_HALF - 3.3));
    active.dest = name;
    fareWhere.textContent = active.ask = `فاتتك النزلة، خليها نزلة ${name}`;
    fareChip.classList.remove("is-hidden");
    farePop = 3;
    shout(`فاتتك النزلة! اللي بعدها: ${name}`, 2.4);
  }

  /** How far into a road its customers go. */
  const restOn = (road: LinkedRoad, turn: number) => (road === "haram" ? 430 : road === "country" || road === "desert" ? 320 + (turn % 4) * 45 : road === "ezba" ? 210 + (turn % 4) * 50 : road === "azhar" ? 420 : road === "airport" ? 190 + (turn % 4) * 34 : road === "hara" ? 150 : 150 + (turn % 4) * 40);
  const roadLengths = new Map<string, number>();
  /** Meters of one lap of a road that is not built now. */
  function lengthOf(road: LinkedRoad) {
    const known = roadLengths.get(road);
    if (known) return known;
    const { length } = buildCourse(RACE_TRACKS.find((track) => track.id === road)!.knots);
    roadLengths.set(road, length);
    return length;
  }
  /** From the curb here to the door on the last road of the way. */
  const wayMeters = (from: number, way: LinkedRoad[], turn: number) => wrapS(openingTo(street?.openings ?? [], way[0]!)!.s - from) + between(trackId as LinkedRoad, way, lengthOf) + restOn(way[way.length - 1]!, turn);
  /** Every road the vehicle can reach from the airport in what is left of the shift, in a new order each time. */
  function flightsOut(from: number) {
    const roads = (Object.keys(ROAD_NAMES) as LinkedRoad[]).filter((road) => road !== "airport");
    return roads
      .map((_, i) => roads[(i * 4 + offerSeed) % roads.length]!)
      .map((road) => route("airport", road) ?? [])
      .filter((way) => way.length && wayFits(way, job))
      .filter((way) => {
        const meters = wayMeters(from, way, offerSeed);
        return meters <= FLIGHT_FAR && inTimeFor(meters);
      });
  }
  /** Nobody is offered a trip that the shift, at the pace of this vehicle, has no time for. */
  const inTimeFor = (meters: number) => meters / (taxiKit().stats.max * 0.8) < shiftLeft;

  /** Builds the next road behind a short blink, and the same shift goes on there. */
  function enterRoad(to: LinkedRoad) {
    if (entering) return;
    entering = to;
    veil.textContent = ROAD_NAMES[to];
    veil.classList.add("is-on");
    setTimeout(() => {
      const me = player;
      if (!running || !me || phase === "menu") {
        entering = null;
        veil.classList.remove("is-on");
        return;
      }
      const from = trackId;
      closeService();
      clearTraffic();
      clearPoacher();
      skids.clear();
      for (const stand of stands) stand.pad.visible = stand.group.visible = false;
      lives = [];
      loadRoad(to, weatherId);
      paintChoices();
      if (pickups) pickups.group.visible = true;
      refillLanterns();
      const back = openingTo(street?.openings ?? [], from);
      const s = (back?.s ?? 0) + 9;
      const spot = sampleAt(s);
      // Out of the side road and into the lanes on that hand.
      const side = (back?.side === "left" ? -1 : 1) * Math.min(ROAD_HALF - LANE, to === "ring" ? LANE * 2 : LANE);
      me.x = spot.x + spot.rx * side;
      me.z = spot.z + spot.rz * side;
      me.yaw = spot.yaw;
      me.along = s;
      me.lat = 0;
      me.speed = clamp(Math.abs(me.speed), 4, 12);
      me.root.position.set(me.x, 0, me.z);
      me.root.rotation.y = me.yaw;
      camera.position.set(me.x - spot.tx * 7, 3, me.z - spot.tz * 7);
      usedBay = "";
      turning = false;
      squareSaid = true;
      buildStations();
      // The shop he was asked to stop at stayed on the other road.
      if (wish) {
        wanting = wish.kind;
        wantIn = 4;
      }
      dropWish();
      goal.group.visible = false;
      const offer = active;
      if (taxiStep === "drop" && offer?.via) {
        offer.via.way.shift();
        const next = offer.via.way[0];
        const rest = to === "haram" ? (gateTrip(s, COURSE.length) ?? offer.via.rest) : to === "airport" ? departure(s, COURSE.length, offerSeed) - s : offer.via.rest;
        offer.giza = !next && to === "haram";
        if (next) {
          // Still on the way: the mark goes to the exit he leaves by.
          const exit = openingTo(street?.openings ?? [], next);
          dropAt = s + wrapS((exit?.s ?? 0) - s);
          parkFare(dropPad, dropAt, (exit?.side === "left" ? -1 : 1) * (ROAD_HALF + 5));
        } else {
          offer.via = undefined;
          dropAt = offer.giza ? s + rest : clearOf(s + rest);
        }
        if (!next) parkFare(dropPad, dropAt, offer.giza ? -Math.max(2.2, ROAD_HALF - 3.3) : Math.max(2.2, ROAD_HALF - 3.3));
        dropPad.visible = taxiArrow.visible = true;
      } else {
        active = null;
        openPit(false);
      }
      entering = null;
      shout(`أهلاً بيك في ${ROAD_NAMES[to]}`, 1.6);
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove("is-on")));
    }, 240);
  }

  function resumeShift() {
    if (taxiStep === "drop" && active) {
      dropPad.visible = true;
      taxiArrow.visible = true;
      return;
    }
    if (lives.length) {
      taxiStep = "choose";
      showOffers();
      return;
    }
    rollOffers();
  }

  function showService(kind: "shop" | "gas") {
    taxiStep = kind;
    const want = kind === "shop" ? "fix" : "gas";
    // Parked here already? The bay must count again now that it is the goal.
    if (usedBay.startsWith(`${want}@`)) usedBay = "";
    const bays = pitPads.filter((pad) => pad.kind === want);
    const next = bays[nextBay(player?.along ?? 0, bays.map((pad) => pad.s), COURSE.length)];
    if (next) {
      servicePoint.set(next.x, 0, next.z);
      serviceS = next.s;
    } else if (player) servicePoint.set(player.x, 0, player.z);
    pickPad.visible = false;
    dropPad.visible = false;
    parkPassenger();
    for (const stand of stands) {
      stand.pad.visible = false;
      stand.group.visible = false;
    }
    const color = kind === "shop" ? 0xc45512 : 0x2f6b3a;
    (taxiArrow.material as THREE.MeshBasicMaterial).color.setHex(color);
    taxiArrow.visible = true;
    fareWho.textContent = kind === "shop" ? "مركز الصيانة" : "البنزينة";
    fareWhere.textContent = kind === "shop" ? `صيّن · ${Math.round(repairCost(condition) * (today?.repairs ?? 1))} جنيه` : `فولّي · ${Math.round(fuelCost(fuel) * (today?.gas ?? 1))} جنيه`;
    fareChip.classList.remove("is-hidden");
    farePop = 1.2;
  }

  function openPit(force: boolean) {
    if (!pitPads.length) buildStations();
    const repair = force || condition < BODY_LOW;
    // Fuel first when both are due: an empty tank would crawl all the way from the workshop.
    if (fuel < FUEL_LOW + 8 && !pedals() && wallet > 0) {
      repairNext = repair;
      showService("gas");
      return;
    }
    if (repair) {
      showService("shop");
      return;
    }
    rollOffers();
  }

  function rollOffers() {
    if (job === "bus") {
      startLine();
      return;
    }
    if (job === "micro") {
      startMicro();
      return;
    }
    offerSeed += 1;
    let dealt = (job === "cargo" ? dealCargo(offerSeed) : haulJob() ? dealDelivery(offerSeed) : pillion() ? dealScooter(offerSeed, rider === "girl", trackId === "haram") : dealOffers(offerSeed, trackId === "haram"));
    dealt = placeOffers(dealt, trackId, offerSeed);
    // The first customer of all is alone in the street, close by, and going nowhere far.
    if (learning()) dealt.splice(0, dealt.length, { ...dealt.reduce((near, offer) => (offer.meters < near.meters ? offer : near)), party: 1 });
    // Fame brings one important customer into the mix.
    else {
      if (!haulJob() && !inTale()) dealt = sendRegular(dealt, bonds, offerSeed, pillion() ? rider === "girl" : undefined, sightOn(trackId, offerSeed));
      // In the free game the important customers come to drivers with a good name only.
      const at = [0, 1, 2, 3].map((i) => (offerSeed + i) % 4).find((i) => dealt[i] && !regularOf(dealt[i]!.name)) ?? 0;
      if (inTale() ? rollVipChance(career.reputation) : (opensVip(ratings) || rankNow().level > 2) && rollVipChance(career.reputation + 250 + rankNow().rank.vip * 1000))
        dealt[at] = { ...dealt[at]!, vip: true, color: VIP_COLOR, ...(haulJob() || inTale() ? {} : vipTrip(trackId, offerSeed)) };
    }
    const base = player?.along ?? 10;
    const len = Math.max(1, COURSE.length);
    let lastS = -Infinity;
    const onRing = trackId === "ring";
    // On the ring road they wait where a car may stop: past the station, and past the exit. Shops need twice the room.
    const apart = haulJob() ? 2 : 1;
    // At the airport they come out of the arrivals hall, the visitors first.
    const landed = trackId === "airport" && !haulJob() && !learning();
    if (landed) dealt = [...dealt].sort((a, b) => Number(riderFrom(a.name) === "egypt") - Number(riderFrom(b.name) === "egypt")).slice(0, ARRIVING);
    const halls = landed ? arrivals(base, len, dealt.length) : [];
    const spots = onRing ? waiting(base, len, dealt.length * apart).filter((_, i) => i % apart === 0) : [];
    lives = dealt.map((offer, index) => {
      if (onRing) {
        const spot = spots[index]!;
        const real = !!offer.haul && realDelivery();
        const at = { pickS: real ? freeCurb(spot.s) : spot.s, side: 1, born: shiftElapsed, passed: false };
        if (learning()) return { ...offer, ...at };
        if (offer.haul) {
          // Delivered where the next orders are picked up.
          const end = waiting(at.pickS + 90, len, 1)[0]!.s;
          const meters = Math.round((real ? freeCurb(end) : end) - at.pickS);
          return { ...offer, ...at, meters, clock: Math.round((offer.clock * Math.max(meters, offer.meters)) / offer.meters) };
        }
        let trip = ringTrip(spot.exit, offerSeed + index);
        const metersTo = () => (trip.road ? wrapS(openingTo(street?.openings ?? [], trip.road)!.s - spot.s) + restOn(trip.road, offerSeed + index) : wrapS(stationMarks(len)[trip.exit]! + SET_DOWN - spot.s));
        if (!inTimeFor(metersTo())) trip = { exit: spot.exit, road: EXITS[spot.exit]! };
        return { ...sendOnRing(offer, trip, metersTo(), trip.road ? restOn(trip.road, offerSeed + index) : 0, offerSeed + index), ...at };
      }
      if (landed) return { ...offer, pickS: halls[index]!, side: 1, born: shiftElapsed, passed: false };
      if (offer.haul && realDelivery()) {
        // Shops need room between them.
        const pickS = freeCurb(Math.max(base + 18 + index * 14, lastS + 9));
        lastS = pickS;
        return { ...offer, pickS, side: 1, born: shiftElapsed, passed: false };
      }
      // Nobody likes to wait in the rain, so they stand closer together.
      let pickS = base + (learning() ? 42 : 18) + index * (weatherId === "rainy" ? 9 : 14);
      if (street?.tubes) pickS = clearTube(Math.max(pickS, lastS + 11));
      let guard = 0;
      while ((onServiceBay(((pickS % len) + len) % len, len) || atLights(pickS) || (trackId === "ezba" && onPlanks(pickS, len, 4))) && guard < 8) {
        pickS = clearTube(pickS + 7);
        guard += 1;
      }
      lastS = pickS;
      return { ...(trackId === "haram" ? sendToGiza(offer, gateTrip(pickS, len)) : offer), pickS, side: index % 2 === 0 || oneSide() ? 1 : -1, born: shiftElapsed, passed: false };
    });
    if (landed) {
      const ways = flightsOut(halls[0] ?? base);
      lives = lives.map((offer, index) => {
        const near = ways.filter((way) => wayMeters(offer.pickS, way, offerSeed) <= FLIGHT_TRIP);
        const far = ways.filter((way) => !near.includes(way));
        const way = index === lives.length - 1 && far.length ? far[offerSeed % far.length] : near[index % Math.max(1, near.length)];
        // Too late in the shift for a real trip: only to the hotel next door.
        if (!way) return { ...offer, meters: 120, clock: 45, dest: "فندق المطار", ask: "🧳 على فندق المطار", vip: undefined };
        return { ...offer, ...sendFromAirport(offer, [...way], wayMeters(offer.pickS, way, offerSeed + index), restOn(way[way.length - 1]!, offerSeed + index), offerSeed + index), vip: undefined };
      });
    } else if (isLinked(trackId) && !onRing && !learning()) {
      if (trackId === "country" || trackId === "desert") lives = lives.map((offer, index) => ({ ...sendFar(offer, offerSeed + index, trackId), pickS: offer.pickS, side: offer.side, born: offer.born, passed: false }));
      const openings = street?.openings ?? [];
      const here = trackId;
      // Two of the long trips leave this road and end on another: the next one, or one behind the ring road.
      const ways = openings.flatMap(({ left, right }) => [left, right]).flatMap((road): LinkedRoad[][] => {
        if (!road) return [];
        const far = road === "ring" ? beyond(here, offerSeed) : null;
        return road === "ring" ? (far ? [["ring", far]] : []) : wayFits([road], job) ? [[road]] : [];
      });
      // Somebody in the east of the city always has a plane to catch.
      const flight = ["ninety", "azhar", "downtown"].includes(here) ? route(here, "airport") : null;
      if (flight && wayFits(flight, job)) ways.push(flight);
      if (ways.length && !haulJob()) {
        let sent = 0;
        lives = lives.map((offer, index) => {
          let way = ways[(offerSeed + sent) % ways.length]!;
          const ahead = wrapS(openingTo(openings, way[0]!)!.s - offer.pickS);
          // On the two long quiet roads somebody always wants to go all the way to the other end.
          const through = (trackId === "ezba" || trackId === "desert" || trackId === "azhar") && sent < (trackId === "azhar" ? 2 : 1);
          if (sent >= 2 || (!through && offer.meters < 290) || offer.giza || offer.vip || ahead < 45 || ahead > (through || way[way.length - 1] === "airport" ? 1000 : 520)) return offer;
          const flying = way[way.length - 1] === "airport";
          const whole = () => ahead + between(here, way, lengthOf) + restOn(way[way.length - 1]!, offerSeed + index);
          // A trip by the ring road that got too long ends one exit earlier.
          if (way.length > 1 && !flying && whole() > LONGEST) way = [way[0]!, beyond(here, 0)!];
          const meters = whole();
          const rest = restOn(way[way.length - 1]!, offerSeed + index);
          if (meters > (flying ? FLIGHT_TRIP : LONGEST) || !inTimeFor(meters)) return offer;
          sent++;
          return { ...offer, ...sendAcross(offer, [...way], meters, rest, offerSeed + index) };
        });
      }
    }
    for (const offer of lives) offer.clock = clockAt(offer.clock * (jam() ? JAM_CLOCK : 1), tempoPace());
    if (street?.tubes)
      for (const offer of lives) if (!offer.via && !offer.haul) offer.meters = Math.round(clearOf(offer.pickS + offer.meters) - offer.pickS);
    if (WATER) {
      let last = -Infinity;
      for (const offer of lives) {
        if (offer.via) {
          offer.pickS = last = dry(Math.max(offer.pickS, last + 11));
          continue;
        }
        let s = dry(Math.max(offer.pickS, last + 11));
        while (onServiceBay(wrapS(s), len)) s = dry(s + 5);
        offer.pickS = last = s;
        const end = dry(s + offer.meters);
        const meters = Math.round(end - s);
        let swims = false;
        for (let at = s; at < end && !swims; at += 6) swims = wetAt(at);
        // A swim takes longer than the same road, and nobody is dropped off in the middle of it.
        if (swims) offer.clock = Math.round(((offer.clock * meters) / offer.meters) * 1.3) + 5;
        offer.meters = meters;
      }
    }
    if (haggling && !learning())
      for (const offer of lives) {
        const temper = !offer.haul && !offer.vip && !regularOf(offer.name) && riderFrom(offer.name) === "egypt" ? pickTemper(Math.random(), Math.random()) : null;
        if (temper) offer.temper = temper;
      }
    if (!inTale() && !learning())
      for (const contract of workHere(social, trackId, job)) {
        // Two of the next customers are the company's.
        let sent = 0;
        for (const offer of lives) {
          if (sent > 1 || offer.work || offer.vip || offer.via || regularOf(offer.name) || !suits(contract, { meters: offer.meters, guest: !offer.haul && riderFrom(offer.name) !== "egypt" })) continue;
          offer.work = contract.id;
          offer.temper = undefined;
          sent += 1;
        }
      }
    loyal.clear();
    poacherPrey = null;
    poacherTalk = 0;
    poachCd = 1.6;
    parkPoacherBehind();
    active = null;
    taxiStep = "choose";
    fareAge = 0;
    showOffers();
  }

  function ownedTuks() {
    try {
      const raw = localStorage.getItem("hara-tuks");
      const list = raw ? raw.split(",").filter(Boolean) : ["tuk-balad"];
      return list.includes("tuk-balad") ? list : ["tuk-balad", ...list];
    } catch {
      return ["tuk-balad"];
    }
  }

  function taxiKit() {
    return taxiKitFor(job);
  }

  function taxiKitFor(work: typeof job) {
    const fixed = { tuk: "", car: inTale() ? STORY_CAR : "car-taxi", suv: suvId, cargo: "moto-heavy", bus: "bus-line", micro: MICRO_KIT, bicycle: "bike-drop", scooter: "scoot-pink" }[work];
    const speed = upgradeMultipliers(work, profile.accounts[work].upgrades).speed + ownGains().speed;
    const tuned = (stats: Variant["stats"]) => {
      const next = tuneStats(stats, workshop.parts);
      return { ...next, max: next.max * speed * tempoPace(), accel: next.accel * speed * tempoPace() };
    };
    if (fixed) {
      const kit = variantById(fixed);
      return { ...kit, stats: tuned(kit.stats), ...(work === "cargo" && !inTale() ? { box: picks.box } : {}) };
    }
    const current = variantById(variantId);
    const id = current.family === "tuktuk" && ownedTuks().includes(current.id) ? current.id : "tuk-balad";
    const kit = variantById(id);
    const paint = PAINTS.find((item) => item.id === workshop.paint && item.id);
    return { ...kit, paint: paint ? paint.color : kit.paint, stats: tuned(kit.stats) };
  }

  const stickerMats = new Map<string, THREE.MeshStandardMaterial>();

  /** Bolts the bought extras onto the tuk: the line on its back, big speakers, and the light under it. */
  function dressTuk(built: { root: THREE.Group; visual: THREE.Group }) {
    const size = new THREE.Box3();
    built.root.updateWorldMatrix(true, true);
    built.root.traverse((node) => {
      if (node instanceof THREE.Mesh && node.castShadow) size.expandByObject(node);
    });
    const extras = new THREE.Group();
    extras.scale.set(1 / built.visual.scale.x, 1 / built.visual.scale.y, 1 / built.visual.scale.z);
    const tall = size.max.y - size.min.y;
    const words = backWords(workshop);
    if (words) {
      let material = stickerMats.get(words);
      if (!material) {
        material = new THREE.MeshStandardMaterial({ map: makeStripTexture(words), roughness: 0.5 });
        stickerMats.set(words, material);
        disposables.push(material);
      }
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.155), material);
      const fit = built.root.userData.fit as number | undefined;
      // On the real tuk the words go on the canopy above the back window.
      if (fit) {
        plate.position.set(0, 1.625 * fit, 1.222 * fit);
        plate.scale.set(1.25, 0.72, 1);
      } else plate.position.set(0, size.min.y + tall * 0.27, size.max.z + 0.012);
      extras.add(plate);
    }
    if (workshop.parts.speaker > 0) {
      const boxes = new THREE.Group();
      for (const x of [-0.17, 0.17]) {
        const cab = solidBox(0.29, 0.2, 0.2, 0x17181b, 0.6);
        cab.position.set(x, size.max.y + 0.08, size.max.z - 0.42);
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14), mat(0x8d9298, 0.35, 0.6));
        cone.rotation.x = Math.PI / 2;
        cone.position.set(x, size.max.y + 0.08, size.max.z - 0.315);
        boxes.add(cab, cone);
      }
      mergeStatic(boxes);
      extras.add(boxes);
    }
    if (workshop.parts.lights > 1) {
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(size.max.x - size.min.x + 1.7, size.max.z - size.min.z + 1.5), glowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.13;
      extras.add(glow);
    }
    extras.userData.bolted = true;
    built.visual.add(extras);
  }

  const glowPaints = new Map<number, THREE.MeshStandardMaterial>();
  function glowPaint(hex: number) {
    let material = glowPaints.get(hex);
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.1, roughness: 0.4 });
      glowPaints.set(hex, material);
      disposables.push(material);
    }
    return material;
  }

  /** From the second rank on, a little flag of its color at the back corner. */
  function flyRank(built: { root: THREE.Group; visual: THREE.Group }) {
    const { level, rank } = rankNow();
    if (level < 2) return;
    const { position, rotation } = built.root;
    const [x, y, z, yaw] = [position.x, position.y, position.z, rotation.y];
    position.set(0, 0, 0);
    rotation.y = 0;
    built.root.updateWorldMatrix(true, true);
    const size = new THREE.Box3();
    const person = built.root.userData.rig as TukRig | undefined;
    built.root.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || node instanceof THREE.SkinnedMesh || !node.castShadow) return;
      for (let up: THREE.Object3D | null = node; up; up = up.parent) if (up === person?.driverSeat || up.userData.bolted) return;
      size.expandByObject(node);
    });
    const low = size.min.y + (size.max.y - size.min.y) * 0.42;
    const top = size.max.y + 0.34;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, top - low, 6), mat(0xd9dde0, 0.4, 0.5));
    pole.position.set(size.min.x + 0.07, (top + low) / 2, size.max.z - 0.03);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.24, 0, 0.42, -0.12, 0.05, 0, 0, 0, 0.42, -0.12, 0.05, 0, -0.24, 0], 3));
    shape.computeVertexNormals();
    const cloth = new THREE.Mesh(shape, mat(rank.color, 0.7));
    cloth.position.set(size.min.x + 0.08, top - 0.02, size.max.z - 0.03);
    const flag = new THREE.Group();
    flag.add(pole, cloth);
    flag.userData.bolted = true;
    flag.scale.set(1 / built.visual.scale.x, 1 / built.visual.scale.y, 1 / built.visual.scale.z);
    built.visual.add(flag);
    position.set(x, y, z);
    rotation.y = yaw;
  }

  /** Everything bought for this vehicle, on the vehicle. */
  function dressRide(built: { root: THREE.Group; visual: THREE.Group; wheels: Wheel[] }) {
    if (job === "tuk") dressTuk(built);
    if (!inTale()) flyRank(built);
    const owned = profile.accounts[job].upgrades;
    if (!shownParts(job, owned).length) return;
    // Measured where it was built, away from the street.
    const { position, rotation } = built.root;
    const [x, y, z, yaw] = [position.x, position.y, position.z, rotation.y];
    position.set(0, 0, 0);
    rotation.y = 0;
    built.root.updateWorldMatrix(true, true);
    const size = new THREE.Box3();
    const person = built.root.userData.rig as TukRig | undefined;
    built.root.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || node instanceof THREE.SkinnedMesh || !node.castShadow) return;
      for (let up: THREE.Object3D | null = node; up; up = up.parent) if (up === person?.driverSeat || up.userData.bolted) return;
      size.expandByObject(node);
    });
    const spot = new THREE.Vector3();
    const wheels = built.wheels.map((wheel) => {
      wheel.pivot.getWorldPosition(spot);
      return { x: spot.x, y: spot.y, z: spot.z, r: wheel.radius };
    });
    const parts = upgradeParts(job, owned, size, mat, glowPaint, wheels);
    mergeStatic(parts);
    parts.scale.set(1 / built.visual.scale.x, 1 / built.visual.scale.y, 1 / built.visual.scale.z);
    built.visual.add(parts);
    position.set(x, y, z);
    rotation.y = yaw;
  }

  let garageStrip: THREE.MeshStandardMaterial | null = null;
  function garagePlate(root: THREE.Group, visual: THREE.Group) {
    if (!garageStrip) {
      garageStrip = new THREE.MeshStandardMaterial({ map: makeStripTexture("جراج المعلم"), roughness: 0.5 });
      disposables.push(garageStrip);
    }
    const size = new THREE.Box3();
    root.updateWorldMatrix(true, true);
    root.traverse((node) => {
      if (node instanceof THREE.Mesh && node.castShadow) size.expandByObject(node);
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.155), garageStrip);
    plate.position.set(0, (size.min.y + (size.max.y - size.min.y) * 0.27) / visual.scale.y, (size.max.z + 0.012) / visual.scale.z);
    plate.scale.set(1 / visual.scale.x, 1 / visual.scale.y, 1);
    return plate;
  }

  function makeStripTexture(text: string) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "#12100e";
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = "#f2c14e";
    g.lineWidth = 8;
    g.strokeRect(8, 8, 496, 112);
    g.fillStyle = "#fff4d6";
    g.font = "800 62px Cairo, 'Noto Naskh Arabic', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.direction = "rtl";
    g.fillText(text, 256, 68, 460);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(tex);
    return tex;
  }

  function dropGarageRide() {
    if (!garageRide) return;
    releaseRoot(garageRide.root);
    garageRide = null;
  }

  function parkGarageRide() {
    dropGarageRide();
    const kit = taxiKit();
    const built = buildVehicle(kit.family, rider, kit, true);
    dressRide(built);
    const spot = sampleAt(phase === "done" && player ? player.along : 12);
    built.root.position.set(spot.x, 0, spot.z);
    built.root.rotation.y = spot.yaw;
    scene.add(built.root);
    garageRide = { root: built.root, wheels: built.wheels, live: built.rider.live };
  }

  function openGarage() {
    storySheet.classList.add("is-hidden");
    garageSheet.classList.toggle("is-story", inTale());
    if (inTale() && (garageTab === "fleet" || garageTab === "store")) garageTab = "ride";
    garageOpen = true;
    dropShowcase();
    if (player) player.root.visible = false;
    menu.classList.add("is-hidden");
    sheet.classList.add("is-hidden");
    document.body.classList.add("is-driving");
    garageSheet.classList.remove("is-hidden");
    hud.classList.add("is-hidden");
    phrase.classList.remove("show");
    parkGarageRide();
    paintGaragePanel();
  }

  // --- The camera of the street.
  let photo: { angle: AngleId; turn: number; size: Size; time: TimeChoice } | null = null;
  const photoBox = mountPhoto(host, {
    look: (angle, mood) => {
      if (!photo) return;
      if (photo.angle !== angle) photo.turn = 0;
      photo.angle = angle;
      timeOfDay = MOODS.find((item) => item.id === mood)!.time;
      photoMood = mood;
      applyAtmosphere();
      // A still of a dark street is taken with a longer exposure.
      if (mood === "night") renderer.toneMappingExposure *= 1.7;
    },
    turn: (by) => photo && (photo.turn += by),
    shoot,
    close: closePhoto,
  });
  let photoMood: MoodId = "gold";

  function openPhoto() {
    dropShowcase();
    parkGarageRide();
    const ride = garageRide!.root;
    // A clear piece of street, on the right hand lane.
    let s = 30;
    while (s < COURSE.length * 0.9 && (atLights(s) || onServiceBay(s, COURSE.length, 12) || wetAt(s, 12) || hazards.some((hazard) => Math.hypot(hazard.x - sampleAt(s).x, hazard.z - sampleAt(s).z) < 9))) s += 6;
    const street = sampleAt(s);
    ride.position.set(street.x + street.rx * LANE * 0.5, 0, street.z + street.rz * LANE * 0.5);
    ride.rotation.y = street.yaw;
    const { x, y, z } = ride.rotation;
    ride.rotation.set(0, 0, 0);
    ride.updateWorldMatrix(true, true);
    const size = new THREE.Box3();
    ride.traverse((node) => {
      if (node instanceof THREE.Mesh && !(node instanceof THREE.SkinnedMesh) && node.castShadow) size.expandByObject(node);
    });
    ride.rotation.set(x, y, z);
    const at = size.getSize(new THREE.Vector3());
    photo = { angle: "hero", turn: 0, size: { wide: at.x, tall: Math.max(at.y, job === "bicycle" || job === "scooter" ? 2.05 : job === "cargo" ? 1.75 : 0), long: at.z }, time: timeOfDay };
    menu.classList.add("is-hidden");
    document.body.classList.add("is-photo");
    photoBox.open();
  }

  function closePhoto() {
    if (!photo) return;
    timeOfDay = photo.time;
    photo = null;
    dropGarageRide();
    camera.clearViewOffset();
    camera.fov = 62;
    camera.updateProjectionMatrix();
    applyAtmosphere();
    document.body.classList.remove("is-photo");
    menu.classList.remove("is-hidden");
  }

  /** Puts the camera where the picked angle wants it. */
  function aimPhoto() {
    const shotAt = ANGLES.find((item) => item.id === photo!.angle)!;
    const spot = garageRide!.root.position;
    const { size } = photo!;
    const turn = shotAt.turn + photo!.turn;
    // It stands on the right hand lane, so there is more street on its left.
    const { far, fov } = standIn(size, turn, shotAt.fov, shotAt.near, ROAD_HALF + 1.2 + Math.sign(Math.sin(turn)) * LANE * 0.5);
    const way = garageRide!.root.rotation.y + turn;
    camera.up.set(0, 1, 0);
    camera.position.set(spot.x - Math.sin(way) * far, shotAt.eye * Math.max(1, size.tall / 2), spot.z - Math.cos(way) * far);
    // Low enough in the picture to leave the foot of it for the words.
    camera.lookAt(spot.x, size.tall * 0.48 - far * Math.tan((fov * Math.PI) / 360) * 0.13, spot.z);
    return fov;
  }

  function photoView(dt: number) {
    if (!photo || !garageRide) return;
    const fov = aimPhoto();
    const frame = frameOn(viewW, viewH);
    camera.fov = screenFov(fov, viewH, frame.h);
    camera.setViewOffset(viewW, viewH, viewW / 2 - frame.x - frame.w / 2, viewH / 2 - frame.y - frame.h / 2, viewW, viewH);
    const { x, z } = garageRide.root.position;
    updateSky(dt, x, z, garageRide.root.rotation.y, true);
    layoutPeople();
  }

  /** One still, drawn large and then made small, which also smooths its edges. */
  async function shoot(): Promise<Blob | null> {
    if (!photo || !garageRide) return null;
    await Promise.all([document.fonts.load("400 122px 'Kafa7ty Title'", "الكفاحتي"), document.fonts.load("800 54px 'Kafa7ty Text'", "الكفاحتي")]).catch(() => undefined);
    if (!photo) return null;
    const card = document.createElement("canvas");
    card.width = SHOT.w;
    card.height = SHOT.h;
    const g = card.getContext("2d");
    if (!g) return null;
    const scale = quality === "low" ? 1 : 1.5;
    try {
      camera.fov = aimPhoto();
      camera.clearViewOffset();
      camera.aspect = SHOT.w / SHOT.h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(1);
      renderer.setSize(SHOT.w * scale, SHOT.h * scale, false);
      renderer.render(scene, camera);
      paintCard(g, renderer.domElement, photoMood, { who: profile.customName || driverNow().name, rank: rankTitle(), words: job === "tuk" ? backWords(workshop) : "" });
    } finally {
      renderer.setPixelRatio(drawRatio());
      resize();
    }
    return new Promise((done) => card.toBlob(done, "image/jpeg", 0.9));
  }

  function closeGarage() {
    garageOpen = false;
    dropGarageRide();
    camera.clearViewOffset();
    garageSheet.classList.add("is-hidden");
    garageSheet.innerHTML = "";
    if (player) player.root.visible = true;
    if (phase === "done") {
      sheet.classList.remove("is-hidden");
      hud.classList.remove("is-hidden");
    } else {
      menu.classList.remove("is-hidden");
      document.body.classList.remove("is-driving");
    }
    paintGarage();
    playTale();
  }

  function paintGaragePanel() {
    drawGarage(garageSheet, garageTab, workshop, fleet, store, wallet, postings(social).map((id) => ({ id, name: roadName(id), standing: standingIn(social.hoods, id) })), rankNow().level, { ride: job, owned: profile.accounts[job].upgrades, gains: gains(), top: taxiKit().stats.max, base: taxiKit().stats.max / (1 + gains().speed) }, (event) => {
      if ("close" in event) {
        closeGarage();
        return;
      }
      if ("tab" in event) garageTab = event.tab;
      else if ("mod" in event) {
        const done = buyUpgrade(job, event.mod, profile.accounts[job].upgrades, wallet);
        if (!done) return;
        wallet = done.wallet;
        profile.accounts[job].upgrades = done.owned;
        saveRig();
        serviceSound("fix");
        parkGarageRide();
        if (garageRide) sparks.burst(garageRide.root.position.x, 0.7, garageRide.root.position.z);
      }
      else if ("buy" in event) {
        const done = buyGood(store, event.buy, wallet, fleet.garage);
        if (!done) return;
        store = done.store;
        wallet = done.wallet;
        saveRig();
        serviceSound("market");
      } else if ("sell" in event) {
        const done = answerAsk(store, event.sell, event.price, wallet);
        if (!done) return;
        store = done.store;
        wallet = done.wallet;
        saveRig();
        if (done.sold) serviceSound("market");
        shout(done.sold ? "اتباعت · الزبون مبسوط" : "الزبون شافه غالي ومشي", 1.3);
        speak(done.sold ? "تسلم إيدك يا معلم" : "غالي أوي يا معلم!", "man", done.sold ? "glad" : "mad");
      } else if ("part4" in event) {
        const tuk = fleet.tuks[event.part4];
        const left = tuk && usePart(store, tuk.health);
        if (!tuk || !left) return;
        store = left;
        fleet = { ...fleet, tuks: fleet.tuks.map((item) => (item === tuk ? { ...item, health: 100 } : item)) };
        saveRig();
        serviceSound("fix");
      } else if ("post" in event) {
        fleet = postTo(fleet, event.post, event.hood);
        saveRig();
      } else if ("planHire" in event || "planGarage" in event || "settle" in event) {
        const { stars } = tukRating(workshop);
        const done = "settle" in event ? settle(fleet, event.settle, wallet) : onPlan(fleet, "planHire" in event ? { hire: event.planHire } : "garage", wallet, stars, rankNow().level);
        if (!done) return;
        fleet = done.fleet;
        wallet = done.wallet;
        if ("planHire" in event && store.day === 0) store = openDay(store, fleet.garage).store;
        saveRig();
        serviceSound("market");
        if ("planHire" in event) speak("تحت أمرك يا معلم!", "man", "glad");
        if ("planGarage" in event) speak("مبروك الجراج يا معلم!", "man", "glad");
      } else if ("hire" in event || "fix" in event || "grow" in event || "collect" in event) {
        const stars = tukRating(workshop).stars;
        const done =
          "hire" in event ? hire(fleet, event.hire, wallet, stars) : "fix" in event ? fixTuk(fleet, event.fix, wallet) : "grow" in event ? growGarage(fleet, wallet) : collect(fleet, wallet);
        if (!done) return;
        fleet = done.fleet;
        wallet = done.wallet;
        saveRig();
        serviceSound("fix" in event ? "fix" : "market");
        // The store opens with the first hired driver, and its first customers are already there.
        if ("hire" in event && store.day === 0) store = openDay(store, fleet.garage).store;
        saveRig();
        if ("hire" in event) speak("تحت أمرك يا معلم!", "man", "glad");
        if ("grow" in event) speak("مبروك الجراج يا معلم!", "man", "glad");
      } else {
        const done =
          "words" in event ? { shop: { ...workshop, words: cleanWords(event.words), sticker: "own" }, wallet } : "part" in event ? buyPart(workshop, event.part, wallet) : "paint" in event ? wearLook(workshop, "paint", event.paint, wallet) : "horn" in event ? wearLook(workshop, "horn", event.horn, wallet) : wearLook(workshop, "sticker", event.sticker, wallet);
        if (!done) return;
        if ("horn" in event) void playHorn(hornFor(job, event.horn));
        workshop = done.shop;
        wallet = done.wallet;
        saveRig();
        serviceSound("part" in event ? "fix" : "market");
        parkGarageRide();
        if (garageRide && "part" in event) sparks.burst(garageRide.root.position.x, 0.7, garageRide.root.position.z);
      }
      paintGaragePanel();
    }, today ? `${today.icon} ${today.title}` : "");
  }

  /** Walks the camera around the tuk, in the part of the screen the panel leaves free. */
  function garageView(dt: number) {
    if (!garageRide) return;
    garageTurn += dt * 0.45;
    const spot = garageRide.root.position;
    const upright = viewH > viewW;
    const far = (upright ? 5.4 : 4.6) + (lineJob() ? 3.4 : job === "suv" ? 1.5 : job === "car" ? 1 : 0);
    camera.up.set(0, 1, 0);
    camera.position.set(spot.x + Math.sin(garageTurn) * far, lineJob() ? 2.9 : 1.9, spot.z + Math.cos(garageTurn) * far);
    camera.lookAt(spot.x, lineJob() ? 1.3 : 0.8, spot.z);
    if (upright) camera.setViewOffset(viewW, viewH, 0, viewH * 0.29, viewW, viewH);
    else camera.setViewOffset(viewW, viewH, viewW * 0.22, 0, viewW, viewH);
    updateSky(dt, spot.x, spot.z, garageRide.root.rotation.y, true);
    headlight.intensity = headlight2.intensity = 0;
    layoutPeople();
  }

  function paintGarage() {
    const owned = ownedTuks();
    const html = TUK_LADDER.map((tuk) => {
      const have = owned.includes(tuk.id);
      const on = have && variantId === tuk.id ? " selected" : "";
      const note = have ? (variantId === tuk.id ? "بتسوقه" : "معاك") : wallet >= tuk.price ? `${arabic(tuk.price)} جنيه` : `محتاج ${arabic(tuk.price)}`;
      return `<button type="button" class="choice${on}" data-tuk="${tuk.id}"><b>${tuk.name}</b><small>${note}</small></button>`;
    }).join("");
    menu.querySelector("#tuk-shop")?.classList.toggle("is-hidden", job !== "tuk");
    sheet.querySelector("#finish-garage")?.classList.toggle("is-hidden", job !== "tuk");
    const boxes = [menu.querySelector("#garage-list"), sheet.querySelector("#finish-garage")];
    for (const box of boxes) {
      if (!box) continue;
      box.innerHTML = html;
      box.querySelectorAll<HTMLButtonElement>("[data-tuk]").forEach((button) => {
        button.addEventListener("click", () => buyTuk(button.dataset.tuk || ""));
      });
    }
  }

  function buyTuk(id: string) {
    const tuk = TUK_LADDER.find((item) => item.id === id);
    if (!tuk) return;
    const owned = ownedTuks();
    if (!owned.includes(tuk.id)) {
      if (wallet < tuk.price) {
        shout(`فاضل ${tuk.price - wallet} جنيه`, 0.8);
        return;
      }
      wallet -= tuk.price;
      try {
        localStorage.setItem("hara-tuks", [...owned, tuk.id].join(","));
      } catch {
        /* ignore quota */
      }
      saveRig();
    }
    variantId = tuk.id;
    vehicle = "tuktuk";
    paintChoices();
    paintGarage();
  }

  function finishTaxi() {
    if (!player || finishedOnce) return;
    finishedOnce = true;
    endWork();
    phase = "done";
    endCoach(false);
    hideTaxi();
    if (inTale()) {
      const shift = { wallet, earned, made: taxiMoney, drops: taxiDrops, fuel: Math.round(fuel), body: Math.round(condition), tally };
      if (legend) legend = driveDay(legend, shift);
      else story = endDay(story!, shift);
      // The street is still moving in this frame, so it is cleared right after it.
      queueMicrotask(() => {
        if (!inTale() || phase !== "done") return;
        returnToMenu();
        finishCheer();
      });
      return;
    }
    // Stars compare shifts of any length by what ten minutes of them would be.
    const share = 600 / tempoPace() / Math.max(120, profile.shiftMinutes ? profile.shiftMinutes * 60 : shiftElapsed);
    const stars = taxiDrops <= 0 ? 0 : shiftStars(taxiMoney * share, taxiDrops * share, bestCombo);
    const bestKeyName = `hara-taxi-best-${trackId}${profile.shiftMinutes === 10 ? "" : `-m${profile.shiftMinutes}`}`;
    let best = 0;
    let bestNote = "";
    if (taxiDrops > 0) {
      try {
        best = Number(localStorage.getItem(bestKeyName)) || 0;
        if (taxiMoney > best) {
          localStorage.setItem(bestKeyName, String(taxiMoney));
          bestNote = "رقم جديد. ";
        } else bestNote = `أحسن رقم ${arabic(best)}. `;
      } catch {
        /* ignore quota */
      }
    }
    finishPlace.textContent = `${starText(stars)}  الرصيد ${arabic(wallet)} جنيه`;
    finishTime.textContent = `مكسب الوردية ${arabic(taxiMoney)} جنيه من هدف ${arabic(shiftTarget)}. ${bonusPaid ? `بونص ${arabic(bonusMoney)} جنيه. ` : ""}${planNote}${bestNote}الزباين ${arabic(taxiDrops)}. ${lineJob() ? `أكبر حمولة ${arabic(lineMost)} ركاب` : `أعلى كومبو x${bestCombo}`}.${crewMoney ? ` السواقين جابوا ${arabic(crewMoney)} جنيه${inSafe(fleet) ? "، حصّلهم من الجراج" : ""}.` : ""}`;
    const retry = sheet.querySelector<HTMLButtonElement>("[data-act='retry']");
    if (retry) retry.textContent = "وردية تانية";
    for (const act of ["garage", "life"]) sheet.querySelector(`[data-act='${act}']`)?.classList.remove("is-hidden");
    reply = null;
    hush();
    saveRig();
    paintCareer();
    sheet.classList.remove("is-hidden");
    touch.classList.add("is-hidden");
    gearBox.classList.add("is-hidden");
    paintGarage();
    sayCd = 0;
    shout("الوردية خلصت", 0.8);
    if (engineGain) engineGain.gain.value = 0.0001;
    finishCheer();
  }

  /** Swaps in the tuk as the garage left it, at the same place on the road. */
  function refitPlayer() {
    const old = player;
    if (!old) return;
    const next = spawnActor(taxiKit(), rider, old.x, old.z, 0, true);
    dressRide(next);
    next.yaw = old.yaw;
    next.along = old.along;
    next.baseX = old.baseX;
    if (boostFlame) next.root.add(boostFlame);
    crowdIn.group.removeFromParent();
    cast?.leave(old.root);
    releaseRoot(old.root);
    player = next;
  }

  function continueShift() {
    if (playMode !== "taxi" || !player) {
      begin();
      return;
    }
    shiftOpen = true;
    refitPlayer();
    finishedOnce = false;
    phase = "race";
    taxiDrops = 0;
    taxiMoney = 0;
    combo = 1;
    bestCombo = 1;
    startTarget();
    lastCall = false;
    shiftElapsed = 0;
    crewMoney = 0;
    hungerNag = 0;
    hungerSign.visible = false;
    sheet.classList.add("is-hidden");
    touch.classList.remove("is-hidden");
    hud.classList.remove("is-hidden");
    hud.classList.add("is-taxi");
    taxiBars.classList.remove("is-hidden");
    if (!pitPads.length) buildStations();
    rollOffers();
    shiftEl.textContent = "٠ زبون";
    shout(profile.shiftMinutes ? `وردية جديدة · ${arabic(profile.shiftMinutes)} دقايق` : "وردية مفتوحة", 1.4);
  }

  function pointArrow(target: THREE.Vector3, color?: number) {
    if (!player) return;
    if (color != null) (taxiArrow.material as THREE.MeshBasicMaterial).color.setHex(color);
    arrowDir.set(target.x - player.x, 0, target.z - player.z);
    if (arrowDir.lengthSq() < 0.04) return;
    arrowDir.normalize();
    taxiArrow.visible = true;
    taxiArrow.position.set(player.x, player.root.position.y + (lineJob() ? 3.75 : 2.95) + Math.sin(raceTime * 6) * 0.12, player.z);
    taxiArrow.quaternion.setFromUnitVectors(arrowUp, arrowDir);
  }

  /** One more car on the road, outside the usual count. */
  function addTraffic(id: string, lane: number, along: number, speed: number, lead: boolean) {
    const kit = variantById(id);
    const built = buildVehicle(kit.family, "boy", kit, false, true);
    built.root.userData.family = kit.family;
    dressWedding(built.visual, lead, mat);
    for (const wheel of built.wheels) bakeColors(wheel.pivot, bakedMat);
    const spinning = built.wheels.map((wheel) => wheel.pivot);
    bakeColors(built.root, bakedMat, spinning);
    mergeStatic(built.root, spinning, true);
    scene.add(built.root);
    traffic.push({ root: built.root, wheels: built.wheels, along, lane, home: lane, speed: speed * tempoPace(), cruise: speed * tempoPace(), halfLong: isSuv(id) ? 1.9 : 1.55, halfWide: isSuv(id) ? 0.78 : 0.72, closeCd: 0, hitCd: 0, brushed: false, yieldFor: 0, ours: "", party: true });
  }

  /** On the dirt track a tractor and a cart come the other way, by the water. */
  type Comer = { root: THREE.Object3D; wheels: Actor["wheels"]; along: number; speed: number; long: number; wide: number; hitCd: number; lane: number };
  let comers: Comer[] = [];
  function clearComers() {
    for (const comer of comers) releaseRoot(comer.root);
    comers = [];
  }
  function updateComers(dt: number) {
    const me = player;
    if (trackId !== "ezba" || learning() || !me) {
      if (comers.length) clearComers();
      return;
    }
    if (!comers.length)
      comers = (["cart", "tractor"] as const).map((id, i) => {
        const built = buildCountryRide(id, mat);
        for (const wheel of built.wheels) bakeColors(wheel.pivot, bakedMat);
        const spinning = built.wheels.map((wheel) => wheel.pivot);
        bakeColors(built.root, bakedMat, spinning);
        mergeStatic(built.root, spinning, true);
        scene.add(built.root);
        const own = COUNTRY_PACE[id]!;
        return { root: built.root, wheels: built.wheels, along: me.along + 95 + i * 130, speed: own.speed * 1.5 * tempoPace(), long: own.long, wide: own.wide, hitCd: 0, lane: -1.9 };
      });
    const [meWide, meLong] = job === "suv" ? [0.78, 1.9] : HULL[me.kind];
    comers.forEach((comer, i) => {
      comer.hitCd = Math.max(0, comer.hitCd - dt);
      const gap = comer.along - me.along;
      if (gap < -24 || gap > 420) comer.along = me.along + 150 + i * 90 + Math.random() * 60;
      const point = sampleAt(comer.along);
      const lane = comer.lane;
      const x = point.x + point.rx * lane;
      const z = point.z + point.rz * lane;
      const long = (me.x - x) * point.tx + (me.z - z) * point.tz;
      const side = (me.x - x) * point.rx + (me.z - z) * point.rz;
      const push = boxPush(long, side, comer.long + meLong, comer.wide + meWide);
      // He stops for whoever stands in front of him, and pulls over to the water to let him by.
      const near = long < comer.long && long > -(comer.long + meLong + 1.6);
      const blocked = near && long < 0 && Math.abs(side) < comer.wide + meWide;
      // Whoever is at the water himself gets the other side.
      const mine = side + lane;
      const aside = mine < -2.3 ? Math.min(1.4, mine + comer.wide + meWide + 0.4) : -3.25;
      comer.lane += clamp((blocked || (near && Math.abs(comer.lane + 1.9) > 0.1) ? aside : -1.9) - comer.lane, -1.3 * dt, 1.3 * dt);
      if (!blocked) {
        comer.along -= comer.speed * dt;
        for (const wheel of comer.wheels) wheel.pivot.rotation.x += (comer.speed * dt) / Math.max(0.18, wheel.radius);
      }
      comer.root.position.set(x, 0, z);
      comer.root.rotation.set(0, point.yaw + Math.PI, 0);
      if (!push) return;
      me.x += point.tx * push.along + point.rx * push.side;
      me.z += point.tz * push.along + point.rz * push.side;
      const hard = push.along < 0 && me.speed > 1.5;
      me.speed = push.along < 0 ? Math.min(me.speed, 0.5) : me.speed * (1 - Math.min(0.5, 1.6 * dt));
      if (comer.hitCd > 0) return;
      comer.hitCd = 1.4;
      scratch(hard ? 7 : 4);
      shake = Math.max(shake, 0.32);
      thud();
      shout(i ? "خبطت الجرار!" : "خبطت الكارو!", 0.8);
    });
  }

  function ensureTraffic() {
    if (!player || playMode !== "taxi") return;
    const crowd = jam();
    // A crowded street is full, as far as the phone can carry it.
    const ring = trackId === "ring";
    const want = learning() ? 0 : trackId === "ezba" ? 2 : ring ? (quality === "low" || (!pickedQuality && detail.level < 2) ? RING_CARS.light : RING_CARS.full) : crowd ? Math.round(crowd * (quality === "low" || (!pickedQuality && detail.level < 2) ? 0.65 : 1)) : trafficForStage(stageFor(earned).level);
    while (traffic.filter((car) => !car.party).length < want) {
      // Your own drivers work the same streets.
      const ours = traffic.length === 1 || traffic.length === 4 ? fleet.tuks[traffic.length === 1 ? 0 : 1] : undefined;
      const id = trafficIds()[traffic.length % trafficIds().length]!;
      const kit = ours ? taxiKitFor("tuk") : variantById(isCountryRide(id) ? "car-city" : id);
      const built = isCountryRide(id) ? buildCountryRide(id, mat) : buildVehicle(kit.family, "boy", kit, false, true);
      const own = ours ? undefined : isCountryRide(id) ? COUNTRY_PACE[id] : undefined;
      built.root.userData.family = kit.family;
      if (ours) built.visual.add(garagePlate(built.root, built.visual));
      for (const wheel of built.wheels) bakeColors(wheel.pivot, bakedMat);
      const spinning = built.wheels.map((wheel) => wheel.pivot);
      bakeColors(built.root, bakedMat, spinning);
      mergeStatic(built.root, spinning, true);
      scene.add(built.root);
      // The middle lanes are for passing through. The ones by the curbs are left for riders and bays.
      const inner = Math.round((ROAD_HALF * 2) / LANE) - 2;
      const wide = inner * LANE;
      // The tractor keeps to the left, and the fast ones go down the middle.
      const lane = trackId === "ezba" ? 1.5 : -wide / 2 + LANE * ((id === "tractor" && !ours ? 0 : id === "truck" && !ours ? inner - 1 : traffic.length % inner) + 0.5);
      const along = player.along + 26 + traffic.length * (trackId === "ezba" ? 48 : crowd ? 6.5 : ring ? 11 : 14);
      const pace = tempoPace() * (ring ? ringPace(Math.round((lane + wide / 2) / LANE - 0.5), traffic.length) : (own?.speed ?? (trackId === "azhar" || trackId === "salah" || trackId === "airport" ? 5.6 : 3.4) + (traffic.length % 5) * (crowd ? 0.7 : 1.15)));
      const point = sampleAt(along);
      built.root.position.set(point.x + point.rx * lane, 0, point.z + point.rz * lane);
      built.root.rotation.y = point.yaw;
      traffic.push({
        root: built.root,
        wheels: built.wheels,
        along,
        lane,
        home: lane,
        speed: pace,
        cruise: pace,
        halfLong: own ? own.long : isSuv(kit.id) ? 1.9 : kit.family === "car" ? 1.55 : 0.9,
        halfWide: own ? own.wide : isSuv(kit.id) ? 0.78 : kit.family === "car" ? 0.72 : 0.36,
        closeCd: 0,
        hitCd: 0,
        brushed: false,
        yieldFor: 0,
        ours: ours?.name ?? "",
      });
    }
  }

  /** Waiting riders jump and wave, and whoever is ahead moves over for a moment. */
  function answerHorn(me: Actor) {
    for (const stand of stands) {
      if (stand.group.visible && Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z) < hornReach(workshop.horn)) stand.cheer = 1.6;
    }
    for (const car of traffic) {
      const ahead = car.along - me.along;
      if (ahead > 0 && ahead < hornReach(workshop.horn)) {
        car.yieldFor = 3;
        if (car.ours && bubbleLeft <= 0 && sayCd <= 0) {
          sayCd = 4;
          speak("تحت أمرك يا معلم!", "man", "glad");
        }
      }
    }
    if (poacher && Math.hypot(poacher.x - me.x, poacher.z - me.z) < 14) poacherYield = 3;
  }

  function updateTraffic(dt: number) {
    if (!player || playMode !== "taxi") return;
    ensureTraffic();
    updateComers(dt);
    const me = player;
    const meLong = me.kind === "bus" ? BUS_SIZE.long : job === "suv" ? 1.9 : me.kind === "car" ? 1.55 : me.kind === "tuktuk" ? 1.05 : 0.9;
    const meWide = me.kind === "bus" ? BUS_SIZE.wide : job === "suv" ? 0.78 : me.kind === "car" ? 0.72 : me.kind === "tuktuk" ? 0.58 : 0.4;
    const quiet = ramadan && isQuiet(cityHour);
    const ring = trackId === "ring";
    for (const car of traffic) {
      // Everyone is at the table. Cars out of sight stay out until the street wakes up.
      const gapTo = car.along - me.along;
      if (quiet && (gapTo > 55 || gapTo < -14)) {
        car.along = me.along + 400;
        car.root.visible = false;
        continue;
      }
      car.root.visible = true;
      if (gapTo > 300) car.along = me.along + 75 + Math.random() * 60;
      car.closeCd = Math.max(0, car.closeCd - dt);
      car.hitCd = Math.max(0, car.hitCd - dt);
      const reachLong = car.halfLong + meLong;
      const reachWide = car.halfWide + meWide;
      const mySide = nearestCourse(me.x, me.z, me.along).side;

      // Keep a gap to whoever is ahead in the same lane.
      let pace = car.cruise;
      let lane = car.home;
      for (const other of traffic) {
        if (other === car) continue;
        const ahead = other.along - car.along;
        if (ahead > 0 && ahead < (ring ? 13 : 6) && Math.abs(other.lane - car.lane) < 1.2) pace = Math.min(pace, other.speed * 0.9);
      }
      const toMe = me.along - car.along;
      // On the ring road whoever is held up takes the lane beside him, when it is free.
      if (ring) {
        car.swap = Math.max(0, (car.swap ?? 0) - dt);
        const held = pace < car.cruise * 0.85 || (toMe > 0 && toMe < 24 && Math.abs(mySide - car.lane) < reachWide + 0.4 && me.speed < car.cruise);
        if (held && car.swap <= 0) {
          const most = ROAD_HALF - LANE * 1.5;
          const free = [car.home - LANE, car.home + LANE].find((next) => Math.abs(next) <= most + 0.1 && (Math.abs(mySide - next) > reachWide + 0.4 || toMe < -8 || toMe > 26) && !traffic.some((other) => other !== car && Math.abs(other.home - next) < 1.5 && other.along - car.along > -8 && other.along - car.along < 12));
          if (free !== undefined) {
            car.home = lane = free;
            car.swap = 3;
          }
        }
      }
      if (toMe > 0 && toMe < reachLong + (ring ? 12 : 5) && Math.abs(mySide - car.lane) < reachWide + 0.2) {
        pace = Math.min(pace, Math.max(0, me.speed));
        lane = mySide > 0 ? mySide - reachWide - 0.6 : mySide + reachWide + 0.6;
      }
      if (car.yieldFor > 0) {
        car.yieldFor -= dt;
        lane = car.lane >= mySide ? mySide + reachWide + 0.9 : mySide - reachWide - 0.9;
      }
      if (street?.signals.length) {
        const light = street.signals.findIndex((s) => {
          const gap = loopGap(car.along, s - LINE_BACK, COURSE.length);
          return gap > -1 && gap < 30;
        });
        if (light >= 0) pace = paceToLine(loopGap(car.along, street.signals[light]! - LINE_BACK, COURSE.length) - car.halfLong, lightAt(light, shiftElapsed).light, pace);
      }
      // While the arm is down for the player, nobody drives through it.
      street?.gates?.forEach((s, gate) => {
        const gap = loopGap(car.along, s, COURSE.length) - car.halfLong;
        if (karta.down[gate]! > 0.1 && gap > 0 && gap < 18) pace = Math.min(pace, Math.max(0, (gap - 1) * 1.2));
      });
      // Everyone slows down and goes through the middle of a checkpoint.
      if (check) {
        const gate = loopGap(car.along, check.s, COURSE.length);
        if (gate > -5 && gate < 24) {
          lane = clamp(lane, 1.1 - GATE, GATE - 1.1);
          pace = Math.min(pace, CHECK_PACE - 2);
        }
      }
      const edge = ROAD_HALF - 1;
      const slide = (car.yieldFor > 0 ? 2.6 : ring ? 2 : 1.4) * dt;
      car.lane += clamp(clamp(lane, -edge, edge) - car.lane, -slide, slide);
      car.speed = THREE.MathUtils.damp(car.speed, pace, 4, dt);
      car.along += car.speed * dt;
      if (!car.party && jam() && Math.abs(me.speed) < 1.6 && car.along - me.along > 55 && Math.abs(car.home - mySide) > reachWide + 0.5) {
        // You stopped, and the street did not: the far cars come up from behind and fill the lanes beside you.
        const tail = traffic.reduce((back, other) => (other !== car && other.home === car.home && other.along < me.along ? Math.min(back, other.along - 7) : back), me.along - 15);
        if (me.along - tail < 27) {
          car.along = tail;
          car.lane = car.home;
          car.speed = car.cruise + 1.5;
          car.brushed = false;
        }
      }
      // Whoever is faster and gone comes up from behind again.
      if (car.cruise > (ring ? 0 : 10 * tempoPace()) && car.along - me.along > (ring ? 170 : 110)) {
        car.along = ring ? traffic.reduce((back, other) => (other !== car && other.home === car.home ? Math.min(back, other.along - 14) : back), me.along - 46) : me.along - 26;
        car.lane = car.home;
        car.brushed = false;
      }
      if (!car.party && me.along - car.along > (ring ? 110 : 28)) {
        const front = traffic.reduce((far, other) => Math.max(far, other.along), me.along + 14);
        // In a crowd each car joins the back of its own lane, so the street stays full and nobody lands on anybody.
        car.along = jam()
          ? traffic.reduce((far, other) => (other !== car && other.home === car.home ? Math.max(far, other.along + 7) : far), me.along + 58 + Math.random() * 34)
          : Math.min(front, me.along + (ring ? 150 : 90)) + 9 + Math.random() * 14;
        car.lane = car.home;
        car.speed = car.cruise;
        car.brushed = false;
      }

      const point = sampleAt(car.along);
      const x = point.x + point.rx * car.lane;
      const z = point.z + point.rz * car.lane;
      car.root.position.set(x, 0, z);
      car.root.rotation.set(0, point.yaw, 0);
      floatOn(car.root, car.root.userData.family as VehicleId, point.yaw, car.halfLong * 3 + car.home);
      for (const wheel of car.wheels) wheel.pivot.rotation.x += (car.speed * dt) / Math.max(0.18, wheel.radius);

      const fx = -Math.sin(point.yaw);
      const fz = -Math.cos(point.yaw);
      const long = (me.x - x) * fx + (me.z - z) * fz;
      const side = (me.x - x) * point.rx + (me.z - z) * point.rz;
      const push = boxPush(long, side, reachLong, reachWide);
      if (push) {
        me.x += fx * push.along + point.rx * push.side;
        me.z += fz * push.along + point.rz * push.side;
        car.brushed = false;
        car.closeCd = 2.4;
        const closing = me.speed - car.speed;
        if (push.along < 0) me.speed = Math.min(me.speed, car.speed * 0.7);
        else if (push.side !== 0) me.speed *= 1 - Math.min(0.5, 1.6 * dt);
        if (car.hitCd <= 0 && (closing > 1.2 || push.side !== 0)) {
          car.hitCd = 1.4;
          if (push.side !== 0) me.speed *= 0.82;
          scratch(jam() ? 4 : 6);
          shake = Math.max(shake, 0.32);
          scrapeAt((me.x + x) / 2, (me.z + z) / 2);
          thud();
          shout("خبطت العربية!", 0.7);
        }
        continue;
      }

      // Money only for a clean pass, paid once the car is behind.
      if (car.closeCd <= 0 && closePassPay(boxGap(long, side, reachLong, reachWide), feltSpeed(me.speed)) > 0 && Math.abs(long) < reachLong) {
        car.brushed = true;
      }
      if (car.brushed && long > reachLong + 0.4) {
        car.brushed = false;
        car.closeCd = 2.4;
        const sewn = passClose(stitch);
        stitch = sewn.state;
        // With a rider on board it waits for the end of the trip, and a crash takes it away.
        if (taxiStep !== "drop") {
          wallet += sewn.pay;
          earned += sewn.pay;
          taxiMoney += sewn.pay;
          stitch = { ...stitch, bonus: 0 };
          saveRig();
        }
        tone(620 + sewn.times * 90, 0.08, "triangle", 0.05);
        shout(`غرزة ×${arabic(sewn.times)}! +${arabic(sewn.pay)} ج`, 0.9);
      }
    }
  }

  // --- Traffic lights: who crosses, who pays, and who waited.
  const crossing = makePeople(14, 1.05, true);
  crossing.group.visible = false;
  scene.add(crossing.group);
  disposables.push(crossing);
  const SHIRTS = [0xc8402f, 0x2a6aa3, 0xe0a81c, 0x2f7d4b, 0x7a4a9a, 0xf1ede4, 0x3a4048];
  let crossers: Array<{ root: THREE.Object3D; hitCd: number }> = [];
  let waitedAt = -1;
  let redTalkCd = 0;
  let stillFor = 0;

  function clearCrossers() {
    for (const car of crossers) releaseRoot(car.root);
    crossers = [];
    crossing.group.visible = false;
    waitedAt = -1;
    redTalkCd = 8;
  }

  function updateSignals(dt: number) {
    const me = player;
    const signals = street?.signals ?? [];
    if (!me || !lights || !signals.length) return;
    redTalkCd = Math.max(0, redTalkCd - dt);
    const gaps = signals.map((s) => loopGap(me.along, s - LINE_BACK, COURSE.length));
    let near = -1;
    gaps.forEach((gap, i) => {
      if (gap > -24 && gap < 95 && (near < 0 || gap < gaps[near]!)) near = i;
    });
    lights.update(shiftElapsed, near);
    crossing.group.visible = near >= 0;
    if (near < 0) {
      for (const car of crossers) car.root.visible = false;
      return;
    }
    const { light, left } = lightAt(near, shiftElapsed);
    const gap = gaps[near]!;
    const step = me.speed * dt;
    const rider = passenger?.phase === "sit" && passenger.voice !== "crate" && !guest() ? passenger.voice : null;
    if (!learning()) {
      if (light === "stop" && gap > -0.5 && gap < 13 && Math.abs(me.speed) < 0.6) waitedAt = near;
      // Over the line this moment.
      if (step > 0 && gap <= 0 && gap > -step - 0.05) {
        if (light === "stop") {
          const fine = Math.min(wallet, RED_FINE);
          wallet -= fine;
          fleet = addFine(fleet, fine);
          saveRig();
          for (let k = 0; k < 3; k++) tone(2350 + (k % 2) * 260, 0.13, "square", 0.035, k * 0.15);
          shout(`🚨 كسرت الإشارة · مخالفة ${arabic(fine)} ج`, 2);
          if (bubbleLeft <= 0) speak(OFFICER, "man", "mad", "الظابط");
        } else if (waitedAt === near) {
          wallet += CLEAN_STOP;
          earned += CLEAN_STOP;
          taxiMoney += CLEAN_STOP;
          mood = Math.min(100, mood + 4);
          saveRig();
          shout(`ملتزم بالإشارة 🟢 +${arabic(CLEAN_STOP)} ج`, 1.1);
        }
        waitedAt = -1;
      }
      if (rider && bubbleLeft <= 0 && redTalkCd <= 0) {
        stillFor = Math.abs(me.speed) < 2.2 ? stillFor + dt : 0;
        const warn = light === "stop" && gap > 5 && gap < 17 && feltSpeed(me.speed) > 7;
        if (warn || stillFor > 5) {
          const lines = SIGNAL_LINES[warn ? "red" : "jam"][rider];
          const words = lines[Math.floor(Math.random() * lines.length)]!;
          speakPassenger(words, rider, talkHold(words), warn ? "mad" : "talk");
          redTalkCd = 26;
          stillFor = 0;
        }
      }
    }
    // People cross on the stripes while the street waits, and stand at the curb otherwise.
    const spot = sampleAt(signals[near]! - 2.4);
    const wide = ROAD_HALF + 1.1;
    const gone = light === "stop" ? STOP - left : -1;
    crossing.draw(
      Array.from({ length: 12 }, (_, i) => {
        const way = i % 2 ? 1 : -1;
        const u = gone < 0 ? 0 : clamp((gone - 0.4 - (i % 4) * 0.45) / 6.2, 0, 1);
        const across = (u * 2 - 1) * wide * way;
        const slide = ((i * 7) % 5) * 0.42 - 0.9;
        let x = spot.x + spot.rx * across + spot.tx * slide;
        let z = spot.z + spot.rz * across + spot.tz * slide;
        // Nobody stands still in front of a driver who does not stop.
        const dx = x - me.x;
        const dz = z - me.z;
        const close = Math.hypot(dx, dz);
        if (close < 2.1) {
          x += (dx / (close || 1)) * (2.1 - close);
          z += (dz / (close || 1)) * (2.1 - close);
        }
        const walking = u > 0 && u < 1;
        return { x, y: 0.06 + (walking ? Math.abs(Math.sin(raceTime * 7 + i)) * 0.05 : 0.06), z, yaw: Math.atan2(spot.rx * way, spot.rz * way), tiltX: walking ? 0.06 : 0, tiltZ: walking ? Math.sin(raceTime * 7 + i) * 0.05 : 0, color: SHIRTS[i % SHIRTS.length]! };
      }),
    );
    // Two cars come out of the side street.
    if (!crossers.length && assets) {
      crossers = ["car-taxi", "suv-red"].map((id) => {
        const kit = variantById(id);
        const built = buildVehicle(kit.family, "boy", kit, false, true);
        bakeColors(built.root, bakedMat);
        mergeStatic(built.root, [], true);
        scene.add(built.root);
        return { root: built.root, hitCd: 0 };
      });
    }
    crossers.forEach((car, k) => {
      car.hitCd = Math.max(0, car.hitCd - dt);
      const way = k ? -1 : 1;
      const from = ROAD_HALF + 9;
      const across = -from + (gone - 1 - k * 1.5) * 9.5;
      car.root.visible = gone > 0 && across > -from && across < ROAD_HALF + 16;
      if (!car.root.visible) return;
      const at = sampleAt(signals[near]! + (k ? 7.2 : 3.8));
      car.root.position.set(at.x + at.rx * across * way, 0, at.z + at.rz * across * way);
      car.root.rotation.set(0, at.yaw - (way * Math.PI) / 2, 0);
      if (car.hitCd > 0 || Math.hypot(car.root.position.x - me.x, car.root.position.z - me.z) > 2.1) return;
      car.hitCd = 2;
      me.speed *= 0.3;
      scratch(12);
      shake = Math.max(shake, 0.5);
      scrapeAt((me.x + car.root.position.x) / 2, (me.z + car.root.position.z) / 2);
      thud();
      shout("خبطت عربية معدية!", 1);
    });
  }

  // --- What happens on the road: a checkpoint, or a wedding going the same way.
  let happenIn = nextIn();
  let lastHappening: Happening | "" = "";
  let check: { s: number; x: number; z: number; done: boolean; scene: ReturnType<typeof buildCheckpoint>; people: ReturnType<typeof makePeople> } | null = null;
  let wedding: { left: number; cheers: number; paid: boolean; met: boolean } | null = null;

  function clearHappening() {
    if (check) {
      scene.remove(check.scene.group, check.people.group);
      check.scene.dispose();
      check.people.dispose();
      check = null;
    }
    wedding = null;
    for (const car of traffic) if (car.party) releaseRoot(car.root);
    for (let i = traffic.length - 1; i >= 0; i--) if (traffic[i]!.party) traffic.splice(i, 1);
  }

  /** Sets the next one up, if the road ahead is straight, dry and free. */
  function startHappening() {
    const me = player!;
    const kind = followed(lastHappening);
    if (kind === "check") {
      const s = wrapS(me.along + AHEAD);
      const yaws = [-12, 0, 12].map((d) => sampleAt(wrapS(s + d)).yaw);
      const bend = Math.max(...yaws.map((yaw) => Math.abs(Math.atan2(Math.sin(yaw - yaws[1]!), Math.cos(yaw - yaws[1]!)))));
      const near = (at: number, room: number) => Math.abs(loopGap(s, at, COURSE.length)) < room;
      const goal = taxiStep === "drop" ? nearestCourse(dropPad.position.x, dropPad.position.z).s : null;
      if (bend > 0.08 || wetAt(s, 16) || onServiceBay(s, COURSE.length, 12) || atLights(s) || lives.some((offer) => near(offer.pickS, 15)) || (goal !== null && near(goal, 26)) || hazards.some((hazard) => hazard.kind === "bump" && near(hazard.s, 6))) return false;
      const at = sampleAt(s);
      const built = buildCheckpoint(ROAD_HALF, mat);
      built.group.position.set(at.x, 0, at.z);
      built.group.rotation.y = at.yaw;
      mergeStatic(built.group, [], true);
      const people = makePeople(2, 1.1, true);
      people.draw(built.officers.map((spot, i) => ({ x: at.x + at.rx * spot.x - at.tx * spot.z, y: 0.1, z: at.z + at.rz * spot.x - at.tz * spot.z, yaw: at.yaw + Math.PI + (i ? 0.4 : -0.4), tiltX: 0, tiltZ: 0, color: 0xf2f4f6 })));
      scene.add(built.group, people.group);
      check = { s, x: at.x, z: at.z, done: false, scene: built, people };
    } else {
      if (!assets || wetAt(wrapS(me.along + 40), 30)) return false;
      wedding = { left: WEDDING_TIME, cheers: 0, paid: false, met: false };
      const lane = Math.round((ROAD_HALF * 2) / LANE) % 2 ? 0 : -LANE / 2;
      for (let i = 0; i < CONVOY; i++) addTraffic(i === 0 ? "car-muscle" : i === 1 ? "suv-white" : "car-city", lane, me.along + 52 + (CONVOY - i) * 7.5, WEDDING_PACE, i === 0);
    }
    lastHappening = kind;
    return true;
  }

  function updateHappening(dt: number) {
    const me = player;
    if (!me || learning() || inTale()) return;
    if (!check && !wedding) {
      happenIn -= dt;
      if (happenIn <= 0) happenIn = startHappening() ? nextIn() : 2;
      return;
    }
    if (check) {
      check.scene.blink(raceTime);
      const gap = loopGap(me.along, check.s, COURSE.length);
      if (!check.done && gap < 62 && gap > 60) shout("🚓 لجنة مرور قدامك · هدّي لـ ٢٥", 2);
      if (!check.done && gap <= 0.9) {
        check.done = true;
        const side = nearestCourse(me.x, me.z, me.along).side;
        const verdict = judgeCheck(Math.abs(me.speed), side);
        if (verdict === "clean") {
          wallet += CHECK_PAY;
          earned += CHECK_PAY;
          taxiMoney += CHECK_PAY;
          career.reputation += 2;
          shout(`👮 رخصك سليمة · +${arabic(CHECK_PAY)} ج`, 1.6);
        } else {
          const fine = Math.min(wallet, CHECK_FINE);
          wallet -= fine;
          fleet = addFine(fleet, fine);
          for (let k = 0; k < 3; k++) tone(2350 + (k % 2) * 260, 0.13, "square", 0.035, k * 0.15);
          if (verdict === "crash") {
            me.speed *= 0.3;
            scratch(8);
            shake = Math.max(shake, 0.5);
            scrapeAt(me.x, me.z);
            thud();
          }
          shout(`🚨 ${verdict === "fast" ? "سرعة زيادة" : "كسرت الحاجز"} · مخالفة ${arabic(fine)} ج`, 2);
        }
        saveRig();
        if (bubbleLeft <= 0) speak(ROAD_SAID[verdict === "clean" ? "papers" : verdict], "man", verdict === "clean" ? "glad" : "mad", "الظابط");
      }
      if (gap < -45 || gap > AHEAD + 60) clearHappening();
      return;
    }
    if (!wedding) return;
    wedding.left -= dt;
    const cars = traffic.filter((car) => car.party);
    const close = cars.some((car) => Math.abs(car.along - me.along) < 30);
    if (close && !wedding.met) {
      wedding.met = true;
      shout("👰 زفة! زمّر ٣ مرات معاهم وخد النقوط", 2.4);
      if (bubbleLeft <= 0) speak(ROAD_SAID.wedding, "woman", "glad", "زفة");
      void playHorn("zaffa", 0.5, false);
    }
    if (!cars.length || (wedding.left <= 0 && !close)) clearHappening();
  }

  /** The driver's horn joins the wedding. */
  function cheerWedding(me: Actor) {
    if (!wedding || wedding.paid || !traffic.some((car) => car.party && Math.abs(car.along - me.along) < 30)) return;
    wedding.cheers += 1;
    if (wedding.cheers < CHEERS) {
      shout(`🎉 ${arabic(wedding.cheers)} من ${arabic(CHEERS)}`, 0.8);
      return;
    }
    wedding.paid = true;
    wallet += WEDDING_PAY;
    earned += WEDDING_PAY;
    taxiMoney += WEDDING_PAY;
    mood = Math.min(100, mood + 10);
    cheer = Math.max(cheer, 3);
    saveRig();
    finishCheer();
    void playHorn("zaffa", 0.6, false);
    shout(`🎊 نقوط الفرح +${arabic(WEDDING_PAY)} ج`, 2);
    if (bubbleLeft <= 0) speak(ROAD_SAID.thanks, "man", "glad", "أبو العروسة");
  }

  function parkPoacherBehind() {
    if (!poacher || !player) return;
    const along = player.along - 14;
    const point = sampleAt(along);
    poacher.along = along;
    poacher.x = point.x + point.rx * poacher.baseX;
    poacher.z = point.z + point.rz * poacher.baseX;
    poacher.yaw = point.yaw;
    poacher.root.position.set(poacher.x, 0, poacher.z);
  }

  function ensurePoacher() {
    if (poacher || !player || playMode !== "taxi" || !dash.rival || lineJob()) return;
    const kit = job === "suv" ? variantById(suvId === "suv-white" ? "suv-red" : "suv-white") : job === "car" ? variantById("car-city") : job === "cargo" ? variantById("moto-work") : haulJob() || pillion() ? variantById("scoot-night") : variantById("tuk-night");
    const along = player.along - 14;
    const side = Math.min(ROAD_HALF - 1.1, 1.5);
    const point = sampleAt(along);
    const pace = rivalPace(taxiKit().stats.max);
    poacher = spawnActor(kit, "boy", point.x + point.rx * side, point.z + point.rz * side, pace);
    poacher.along = along;
    poacher.yaw = point.yaw;
    poacher.speed = pace;
    poacher.baseX = side;
    const sign = pitSign(inTale() ? "حمو" : "المنافس", "#d4251c");
    sign.scale.set(1.7, 0.85, 1);
    sign.position.y = job === "car" ? 2.5 : job === "suv" ? 2.65 : 2.75;
    sign.name = "rival-sign";
    poacher.root.add(sign);
    shout("المنافس الشرس نزل الشارع!", 1.4);
    if (bubbleLeft <= 0) speak(RIVAL_LINES.start, "man", "mad", "المنافس");
  }

  /** The rival tuk blocks the player like any other vehicle, but never shoves a player who is ahead of it. */
  function bumpPoacher(dt: number) {
    if (!poacher || !player) return;
    poacherHitCd = Math.max(0, poacherHitCd - dt);
    const me = player;
    const reachLong = (me.kind === "car" ? 1.55 : 1.05) + (poacher.kind === "car" ? 1.55 : 1.05);
    const reachWide = (me.kind === "car" ? 0.72 : 0.58) + (poacher.kind === "car" ? 0.72 : 0.58);
    const fx = -Math.sin(poacher.yaw);
    const fz = -Math.cos(poacher.yaw);
    const rx = Math.cos(poacher.yaw);
    const rz = -Math.sin(poacher.yaw);
    const long = (me.x - poacher.x) * fx + (me.z - poacher.z) * fz;
    const side = (me.x - poacher.x) * rx + (me.z - poacher.z) * rz;
    const push = boxPush(long, side, reachLong, reachWide);
    if (!push) return;
    me.x += fx * push.along + rx * push.side;
    me.z += fz * push.along + rz * push.side;
    if (poacherHitCd > 0) return;
    poacherHitCd = 1.4;
    if (Math.abs(me.speed) < 1.5) return;
    me.speed *= 0.6;
    scratch(6);
    shake = Math.max(shake, 0.32);
    scrapeAt((me.x + poacher.x) / 2, (me.z + poacher.z) / 2);
    thud();
    shout("خبطت المنافس!", 0.7);
  }

  /** The fierce rival races for the riders ahead of the player. Half of those he reaches go with him. */
  function updatePoacher(dt: number) {
    if (playMode !== "taxi" || lineJob() || !dash.rival || learning()) return;
    if (taxiStep === "choose" && !lives.length) return;
    ensurePoacher();
    if (!poacher || !player) return;
    const me = player;
    const foe = poacher;
    const len = Math.max(1, COURSE.length);
    const ahead = (s: number) => ((((s - me.along) % len) + len * 1.5) % len) - len * 0.5;
    const lead = ahead(foe.along);
    poachCd = Math.max(0, poachCd - dt);
    const top = rivalPace(taxiKit().stats.max);
    let goal: number;
    let index = -1;
    if (taxiStep === "choose") {
      if (poacherPrey && !lives.includes(poacherPrey)) poacherPrey = null;
      if (!poacherPrey && poachCd <= 0) {
        poacherPrey = lives[pickPrey(lives.map((offer) => ahead(offer.pickS)), lives.map((offer) => loyal.has(offer)))] ?? null;
        poacherTalk = 0;
      }
      index = poacherPrey ? lives.indexOf(poacherPrey) : -1;
      goal = index >= 0 ? ahead(poacherPrey!.pickS) : 22;
    } else {
      poacherPrey = null;
      // With a rider on board he only shows off in front of the player.
      goal = 20;
    }
    const left = goal - lead;
    let want = index >= 0 ? Math.min(top, Math.max(0, left * 2.2)) : clamp(Math.max(0, me.speed) + left * 0.5, 0, top);
    // Too far behind to matter: he comes round the corner again.
    if (lead < -40 || lead > 150) {
      parkPoacherBehind();
      return;
    }
    const mySide = nearestCourse(me.x, me.z, me.along).side;
    const room = (me.kind === "car" ? 0.72 : 0.58) + (foe.kind === "car" ? 0.72 : 0.58) + 0.35;
    const homeSide = index >= 0 && left < 26 ? poacherPrey!.side - Math.sign(poacherPrey!.side) * 1.6 : Math.sin(raceTime * 0.9) * Math.min(ROAD_HALF - 1.3, 1.5);
    let aimSide = homeSide;
    if (poacherYield > 0) {
      poacherYield -= dt;
      aimSide = foe.baseX >= mySide ? mySide + room + 0.8 : mySide - room - 0.8;
    } else if (lead < 2.6 && lead > -9 && Math.abs(mySide - homeSide) < room) aimSide = mySide > 0 ? mySide - room : mySide + room;
    aimSide = clamp(aimSide, 1.1 - ROAD_HALF, ROAD_HALF - 1.1);
    foe.baseX += clamp(aimSide - foe.baseX, -3.4 * dt, 3.4 * dt);
    if (lead < 0 && lead > -3.2 && Math.abs(mySide - foe.baseX) < room - 0.2) want = Math.min(want, Math.max(0, me.speed));
    foe.speed = THREE.MathUtils.damp(foe.speed, want, want < foe.speed ? 5 : 2.2, dt);
    foe.along += foe.speed * dt;
    const point = sampleAt(foe.along);
    foe.x = point.x + point.rx * foe.baseX;
    foe.z = point.z + point.rz * foe.baseX;
    foe.yaw = point.yaw;
    foe.root.position.set(foe.x, 0, foe.z);
    syncActor(foe, dt, 0);
    const near = Math.hypot(foe.x - me.x, foe.z - me.z);
    poacherHonk -= dt;
    if (poacherHonk <= 0) {
      poacherHonk = 7 + Math.random() * 6;
      if (near < 26) void playHorn("double", 0.5 * (1 - near / 30), false);
    }
    const stand = stands[index];
    const offer = lives[index];
    if (index < 0 || !stand || !offer || left > 2.4) return;
    // The player got here first.
    if (Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z) < 3.2 && Math.abs(me.speed) < 3) {
      loyal.add(offer);
      poacherPrey = null;
      poachCd = 2.5;
      wallet += BEAT_PAY;
      saveRig();
      shout(`سبقت المنافس! +${arabic(BEAT_PAY)} ج`, 1.1);
      if (bubbleLeft <= 0) speak(DRIVER_LINES.beat, driverVoice(), "glad", "driver");
      return;
    }
    stand.cheer = Math.max(stand.cheer, 0.2);
    poacherTalk += dt;
    if (poacherTalk < TALK_TIME) return;
    poacherPrey = null;
    poacherTalk = 0;
    if (!rivalWins()) {
      loyal.add(offer);
      poachCd = 2.2;
      if (offer.haul) shout("صاحب الطلب رفض المنافس!", 1.1);
      else {
        const voice = riderVoice(offer.name) === "woman" ? "woman" : "man";
        shout(`${offer.name} ${voice === "woman" ? "رفضت" : "رفض"} المنافس!`, 1.1);
        if (bubbleLeft <= 0) speak(LOYAL[voice], voice, "glad", offer.name);
      }
      return;
    }
    poachCd = 5;
    shout(offer.haul ? "المنافس خطف الطلب!" : `المنافس خطف ${offer.name}!`, 1.1);
    if (bubbleLeft <= 0) speak(RIVAL_LINES.steal, "man", "glad", "المنافس");
    lives.splice(index, 1);
    if (!lives.length) rollOffers();
    else showOffers();
  }

  /** The next food cart in the driving direction, so the arrow never asks for a turn back. */
  /** The next pump when fuel is low, or the next workshop when a repair is due. */
  function careStop(along: number) {
    const want = fuel < FUEL_LOW ? "gas" : condition < BODY_LOW ? "fix" : "";
    const pads = want ? pitPads.filter((pad) => pad.kind === want) : [];
    return pads[nextBay(along, pads.map((pad) => pad.s), COURSE.length)];
  }

  function nearestFood() {
    if (!player) return null;
    const open = ramadan && tablesOpen(cityHour);
    const carts = bays.filter((bay) => bay.kind === "food" && (bay.cart !== "iftar" || (open && !fedToday.has(bay.id))));
    return carts[nextBay(player.along, carts.map((bay) => bay.s), COURSE.length)] ?? null;
  }

  // The bus line: coloured stops, ten seats, and a door that opens at a full stop.
  const crowdOut = makePeople(56, 1.05, true);
  const crowdIn = makePeople(MICRO_SEATS + 1, 0.88);
  crowdOut.group.visible = false;
  scene.add(crowdOut.group);
  disposables.push(crowdOut, crowdIn);
  const busSeats = hud.querySelector<HTMLElement>("[data-k='bus-seats']")!;
  const busCount = hud.querySelector<HTMLElement>("[data-k='bus-count']")!;
  const busNext = hud.querySelector<HTMLElement>("[data-k='bus-next']")!;
  const seatDots = busSeats.querySelector("i")!;
  const seatCount = (many: number) => {
    if (seatDots.children.length !== many) seatDots.innerHTML = "<u></u>".repeat(many);
  };
  type LineStop = { id: string; s: number; x: number; z: number; rx: number; rz: number; tx: number; tz: number; yaw: number; color: number };
  type DoorLeaf = { leaf: THREE.Object3D; shut: number; way: number; x?: number; slide?: number };
  type Walker = { no: number; woman: boolean; id: number; from: THREE.Vector3; to: THREE.Vector3; t: number; time: number; color: number; yaw: number };
  let line: BusLine | null = null;
  let micro: Micro | null = null;
  /** Everyone on board, whichever line it is. */
  const aboard = (): ReadonlyArray<{ woman: boolean }> => (taxiStep === "line" ? (line?.riders ?? micro?.riders ?? []) : []);
  let lineStops: LineStop[] = [];
  let lineRoot: THREE.Group | null = null;
  let linePaint: ReturnType<typeof buildBayPaint> | null = null;
  let walkers: Walker[] = [];
  let walkerNo = 1;
  let doorOpen = 0;
  let doorWait = 0;
  let stopTime = 0;
  let movedHere = 0;
  let stopCash = 0;
  let lineMost = 0;
  let lineText = "";
  /** The stop somebody already called out for. */
  let called = -1;
  const doorSpot = new THREE.Vector3();
  const css = (hex: number) => `#${hex.toString(16).padStart(6, "0")}`;

  function clearLine() {
    crowdOut.group.visible = false;
    crowdIn.group.visible = false;
    busSeats.classList.add("is-hidden");
    hud.classList.remove("is-bus");
    line = null;
    micro = null;
    lineStops = [];
    walkers = [];
    if (lineRoot) {
      scene.remove(lineRoot);
      lineRoot.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry.dispose();
      });
      lineRoot = null;
    }
    if (linePaint) {
      scene.remove(linePaint.group);
      linePaint.dispose();
      linePaint = null;
    }
  }

  function startLine() {
    clearLine();
    if (!pitPads.length) buildStations();
    const len = COURSE.length;
    const near = (a: number, b: number) => Math.abs(loopGap(a, b, len));
    const taken = (s: number) =>
      wetAt(s, 8) ||
      atLights(s) ||
      bays.some((bay) => near(bay.s, s) < BAY_HALF.long + STOP_HALF.long + 1) ||
      hazards.some((item) => item.side > 0 && item.kind !== "cat" && near(item.s, s) < STOP_HALF.long + 2.6);
    line = newLine(layStops(len, taken), len, Math.random, RACE_TRACKS.find((track) => track.id === trackId)?.stops);
    const padSide = Math.max(1.6, ROAD_HALF - 2.05);
    lineRoot = new THREE.Group();
    const poles = new THREE.Group();
    const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, into: THREE.Object3D) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, 0.5, 0.2));
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      into.add(mesh);
    };
    lineStops = line.stops.map((stop, i) => {
      const at = sampleAt(stop.s);
      const shelter = new THREE.Group();
      for (const z of [-1.5, 1.5]) box(0.07, 2.3, 0.07, 0x3a3f46, 0.95, 1.15, z, shelter);
      box(1.1, 0.09, 3.4, stop.color, 0.6, 2.32, 0, shelter);
      box(0.34, 0.07, 2.2, 0x8a5a34, 0.85, 0.48, 0, shelter);
      box(0.05, 0.45, 0.05, 0x3a3f46, 0.85, 0.24, 0.9, shelter);
      box(0.05, 0.45, 0.05, 0x3a3f46, 0.85, 0.24, -0.9, shelter);
      shelter.position.set(at.x + at.rx * ROAD_HALF, 0, at.z + at.rz * ROAD_HALF);
      shelter.rotation.y = at.yaw;
      poles.add(shelter);
      const sign = pitSign(stop.name, css(stop.color));
      sign.scale.set(1.9, 0.95, 1);
      sign.position.set(at.x + at.rx * (ROAD_HALF + 0.5), 2.95, at.z + at.rz * (ROAD_HALF + 0.5));
      lineRoot!.add(sign);
      return { id: `stop${i}`, s: stop.s, x: at.x + at.rx * padSide, z: at.z + at.rz * padSide, rx: at.rx, rz: at.rz, tx: at.tx, tz: at.tz, yaw: at.yaw, color: stop.color };
    });
    mergeStatic(poles);
    lineRoot.add(poles);
    scene.add(lineRoot);
    seatCount(SEATS);
    linePaint = buildBayPaint(lineStops, STOP_HALF);
    scene.add(linePaint.group);
    active = null;
    lives = [];
    taxiStep = "line";
    mood = MOOD_START;
    sense = newSense();
    called = -1;
    doorOpen = doorWait = stopTime = movedHere = stopCash = lineMost = 0;
    crowdOut.group.visible = true;
    crowdIn.group.visible = true;
    busSeats.classList.remove("is-hidden");
    hud.classList.add("is-bus");
    showSeats();
  }

  /** The stop the bus stands in, or -1. `more` widens the box along the road. */
  function stopHere(more = 0) {
    const me = player;
    if (!me || !line) return -1;
    return lineStops.findIndex((stop) => {
      const dx = me.x - stop.x;
      const dz = me.z - stop.z;
      return Math.abs(dx * stop.tx + dz * stop.tz) <= STOP_HALF.long + more && Math.abs(dx * stop.rx + dz * stop.rz) <= STOP_HALF.wide;
    });
  }

  function showSeats() {
    if (!line) return;
    const count = `${arabic(line.riders.length)}/${arabic(SEATS)} ركاب`;
    if (busCount.textContent !== count) busCount.textContent = count;
    const seats = new Map(line.riders.map((person) => [person.seat, line!.stops[person.to]!.color]));
    [...seatDots.children].forEach((dot, i) => {
      const color = seats.get(i);
      (dot as HTMLElement).style.background = color === undefined ? "" : css(color);
    });
  }

  let busHits = 0;
  function takeFare(fare: number) {
    const before = earned;
    const pay = Math.round(fareWith(fare, workshop, night) * fareScale() * (rushNow ? RUSH_FARE : 1));
    const tip = Math.round(tipWith(tipFor(pay, mood, fresh > 0), workshop, "normal") * driverNow().tipBonus * (1 + gains().tip));
    let total = pay + tip;
    earned += total;
    taxiMoney += total;
    if (errand) {
      errand = false;
      total += ERRAND_PAYS;
    }
    wallet += total;
    taxiDrops += 1;
    workshop.oil += 0.25;
    stopCash += total;
    if (crossedStage(before, earned)) {
      const reward = stageReward(stageFor(before).level);
      wallet += reward;
      shout(`جائزة ${arabic(reward)} ج`, 1.6);
    }
    const smooth = busHits === tripHits;
    knownBy(worthOf({ clean: smooth, stars: 0, regular: false, lost: false, line: true }));
    // On a line every passenger who gets off is one for the school.
    const school = workHere(social, trackId, job)[0];
    if (school && !inTale()) {
      beginWork(school.id);
      const more = Math.round(pay * (WORK_FARE - 1));
      wallet += more;
      earned += more;
      taxiMoney += more;
      stopCash += more;
      countWork(school.id, { hits: smooth ? 0 : 1, late: false, stars: 5, meters: 0, pay: pay + more });
    }
    countMoney(pay + tip, tip, { clean: smooth, far: false, vip: false });
    busHits = tripHits;
  }

  /** The shift is over: last stop, everyone pays and gets off. */
  function emptyBus() {
    if (micro) {
      stopCash = 0;
      for (const rider of micro.riders) takeFare(rider.fare);
      micro.riders = [];
      saveRig();
    }
    if (!line) return;
    stopCash = 0;
    for (const person of line.riders) takeFare(person.fare);
    line.riders = [];
    saveRig();
  }

  function moveOne(at: number) {
    if (!line || !player) return;
    const stop = lineStops[at]!;
    const move = throughDoor(line, at);
    if (!move) {
      if (movedHere > 0) {
        if (stopCash > 0) {
          saveRig();
          if (fresh > 0) fresh -= 1;
        }
        if (line.riders.length >= SEATS) shout("كامل العدد", 1.2);
        if (bubbleLeft <= 0) speak(line.riders.length >= SEATS ? "كامل العدد يا أسطى" : "اطلع يا أسطى", "man", "talk");
      }
      movedHere = 0;
      return;
    }
    doorWait = STEP_TIME;
    movedHere += 1;
    player.visual.localToWorld(doorSpot.set(...DOOR));
    const spread = (Math.random() - 0.5) * 5;
    const curb = new THREE.Vector3(stop.x + stop.rx * 2.6 + stop.tx * spread, 0, stop.z + stop.rz * 2.6 + stop.tz * spread);
    const color = line.stops[move.person.to]!.color;
    if (move.way === "off") {
      takeFare(move.person.fare);
      fareWho.textContent = `نزل ${line.stops[at]!.name}`;
      fareWhere.textContent = `+${arabic(stopCash)} ج`;
      fareChip.classList.remove("is-hidden");
      farePop = 2.4;
      tone(880, 0.08, "square", 0.045);
      tone(1174, 0.14, "triangle", 0.04);
      walkers.push({ no: walkerNo++, woman: move.person.woman, id: -1, from: doorSpot.clone(), to: curb, t: 0, time: 1.5, color, yaw: stop.yaw - Math.PI / 2 });
    } else {
      const from = waitSpot(stop, line.stops[at]!.waiting.length);
      walkers.push({ no: walkerNo++, woman: move.person.woman, id: move.person.id, from, to: doorSpot.clone(), t: 0, time: 0.75, color, yaw: stop.yaw + Math.PI / 2 });
      // New faces take the edge off a rough ride.
      mood += (MOOD_START - mood) * 0.1;
      tone(520, 0.05, "sine", 0.03);
    }
    lineMost = Math.max(lineMost, line.riders.length);
    if (line.riders.length >= 8) bestCombo = Math.max(bestCombo, 1.5);
    showSeats();
  }

  function waitSpot(stop: LineStop, place: number) {
    const along = 1.5 - place * 0.8;
    const out = ROAD_HALF - Math.max(1.6, ROAD_HALF - 2.05) + 0.42;
    return new THREE.Vector3(stop.x + stop.rx * out + stop.tx * along, 0, stop.z + stop.rz * out + stop.tz * along);
  }

  /** Moves everyone between the curb and the door, and tells who is still on the way in. */
  function stepWalkers(dt: number, people: Parameters<typeof crowdOut.draw>[0]) {
    const boarding = new Set<number>();
    walkers = walkers.filter((walker) => {
      walker.t += dt / walker.time;
      if (walker.t >= 1) return false;
      if (walker.id > 0) boarding.add(walker.id);
      if (cast?.shown.has(`go${walker.no}`)) return true;
      const pos = walker.from.clone().lerp(walker.to, walker.t);
      people.push({ x: pos.x, y: Math.max(0, pos.y) + Math.abs(Math.sin(walker.t * 12)) * 0.05, z: pos.z, yaw: walker.yaw, tiltX: 0, tiltZ: Math.sin(walker.t * 12) * 0.07, color: walker.color });
      return true;
    });
    return boarding;
  }

  function slideDoors(me: Actor) {
    const ease = doorOpen * doorOpen * (3 - 2 * doorOpen);
    for (const door of (me.root.userData.doors ?? []) as DoorLeaf[]) {
      door.leaf.position.z = door.shut + door.way * ease * (door.slide ?? 0.4);
      door.leaf.position.x = (0.86 + Math.min(1, ease * 3) * 0.06) * (door.x ?? 1);
    }
  }

  // --- The microbus: people anywhere along the curb, and a caller hanging at the door.
  let microAlong = 0;
  /** Metres to the next place worth stopping at. */
  let microNear = Infinity;
  let callerCd = 0;
  let microTurn = 0;
  const CALLER = "التبّاع";
  const microFree = (s: number) => {
    const len = COURSE.length;
    const near = (a: number) => Math.abs(loopGap(a, s, len));
    return !wetAt(s, 8) && !bays.some((bay) => near(bay.s) < BAY_HALF.long + 5) && !hazards.some((item) => item.side > 0 && item.kind !== "cat" && near(item.s) < 4);
  };
  const curbSpot = (s: number) => {
    const at = sampleAt(((s % COURSE.length) + COURSE.length) % COURSE.length);
    return { x: at.x + at.rx * (ROAD_HALF + 0.3), z: at.z + at.rz * (ROAD_HALF + 0.3), yaw: at.yaw, at };
  };

  function startMicro() {
    clearLine();
    if (!pitPads.length) buildStations();
    microAlong = player?.along ?? 0;
    micro = newMicro(COURSE.length, microAlong, microFree);
    active = null;
    lives = [];
    taxiStep = "line";
    mood = MOOD_START;
    sense = newSense();
    doorOpen = doorWait = stopTime = movedHere = stopCash = lineMost = 0;
    callerCd = 2.5;
    crowdOut.group.visible = true;
    crowdIn.group.visible = true;
    busSeats.classList.remove("is-hidden");
    hud.classList.add("is-bus");
    seatCount(MICRO_SEATS);
    delete busNext.dataset.at;
    showMicroSeats();
  }

  function showMicroSeats() {
    if (!micro) return;
    busCount.textContent = `${arabic(micro.riders.length)}/${arabic(MICRO_SEATS)} ركاب`;
    const seats = new Map(micro.riders.map((rider) => [rider.seat, rider.color]));
    [...seatDots.children].forEach((dot, i) => {
      const color = seats.get(i);
      (dot as HTMLElement).style.background = color === undefined ? "" : css(color);
    });
  }

  function callerTalks(what: Parameters<typeof callerSays>[0]) {
    if (bubbleLeft > 0) return;
    const words = callerSays(what, microTurn++);
    bubbleLeft = talkHold(words);
    speak(words, "man", "talk", CALLER);
  }

  function microMove(me: Actor) {
    if (!micro) return;
    const move = microDoor(micro, me.along);
    if (!move) {
      if (movedHere > 0) {
        if (stopCash > 0) saveRig();
        if (stopCash > 0 && fresh > 0) fresh -= 1;
        const full = micro.riders.length >= MICRO_SEATS;
        if (full) shout("كامل العدد", 1.2);
        callerTalks(full ? "full" : stopCash > 0 && microTurn % 3 === 0 ? "money" : "go");
      }
      movedHere = 0;
      return;
    }
    doorWait = STEP_TIME;
    movedHere += 1;
    me.visual.localToWorld(doorSpot.set(...MICRO_DOOR));
    const { rider } = move;
    const voice: RiderVoice = rider.woman ? "woman" : "man";
    if (move.way === "off") {
      takeFare(move.pay);
      const out = curbSpot(me.along + (Math.random() - 0.5) * 4);
      fareWho.textContent = rider.missed ? "عدّيت مكانه · نص أجرة" : "نزل في مكانه";
      fareWhere.textContent = `+${arabic(stopCash)} ج`;
      fareChip.classList.remove("is-hidden");
      farePop = 2.4;
      tone(880, 0.08, "square", 0.045);
      tone(1174, 0.14, "triangle", 0.04);
      walkers.push({ no: walkerNo++, woman: rider.woman, id: -1, from: doorSpot.clone(), to: new THREE.Vector3(out.x + out.at.rx, 0, out.z + out.at.rz), t: 0, time: 1.4, color: rider.color, yaw: out.yaw - Math.PI / 2 });
      if (!rider.missed && movedHere === 1 && microTurn % 2 === 0 && bubbleLeft <= 0) speakPassenger(microSays("thanks", rider.woman, 0), voice, 1.5, "glad");
    } else {
      if (WATER) {
        rider.left = dry(me.along + rider.left, 12) - me.along;
        rider.fare = microFare(rider.left);
      }
      const from = curbSpot(move.from.s);
      walkers.push({ no: walkerNo++, woman: rider.woman, id: rider.id, from: new THREE.Vector3(from.x, 0, from.z), to: doorSpot.clone(), t: 0, time: 0.8, color: rider.color, yaw: from.yaw + Math.PI / 2 });
      mood += (MOOD_START - mood) * 0.1;
      tone(520, 0.05, "sine", 0.03);
      if (bubbleLeft <= 0 && rider.id % 3 === 0) speakPassenger(microSays("board", rider.woman, microTurn++), voice, 1.6);
    }
    lineMost = Math.max(lineMost, micro.riders.length);
    if (micro.riders.length >= MICRO_SEATS - 2) bestCombo = Math.max(bestCombo, 1.5);
    showMicroSeats();
  }

  // --- The view from the driver's seat
  let cabin: (ReturnType<typeof buildCabin> & { key: string }) | null = null;
  const cabinEye = new THREE.Vector3();
  const cabinKind = (): CabinKind => (playMode === "taxi" ? job : ({ tuktuk: "tuk", moto: "cargo", bus: "bus", car: "car", scooter: "scooter", bicycle: "bicycle" } as const)[player?.kind ?? "tuktuk"]);

  /** The vehicle's own body is put away while the driver looks out of it, and a cabin made for the eye takes its place. */
  function seatCabin(me: Actor, inside: boolean, steer: number, dt: number) {
    me.visual.visible = !inside;
    if (!inside) {
      if (cabin) cabin.group.visible = false;
      return;
    }
    const kind = cabinKind();
    const coat = taxiKit().paint;
    const key = `${kind} ${coat} ${driverNow().shirt}`;
    if (cabin?.key !== key) {
      cabin?.group.removeFromParent();
      cabin?.group.traverse((node) => {
        if (node instanceof THREE.Mesh) node.geometry.dispose();
      });
      cabin = { ...buildCabin(kind, coat, driverNow().shirt, mat, glowPaint), key };
    }
    if (cabin.group.parent !== me.root) me.root.add(cabin.group);
    cabin.group.visible = true;
    cabin.move(steer, Math.abs(me.speed), raceTime, dt);
  }

  function updateMicro(dt: number) {
    const me = player;
    if (!micro || !me) return;
    const len = COURSE.length;
    waitForMicro(micro, dt, me.along, microFree);
    const rolled = loopGap(microAlong, me.along, len);
    microAlong = me.along;
    // A jump means the vehicle was put somewhere else, not driven there.
    const { calls, missed } = rollOn(micro, Math.abs(rolled) < 6 ? rolled : 0);
    for (const rider of missed) {
      mood = Math.max(0, mood - 9);
      if (bubbleLeft <= 0) speakPassenger(microSays("missed", rider.woman, microTurn++), rider.woman ? "woman" : "man", 1.7, "mad");
    }
    const [caller] = calls;
    if (caller) speakPassenger(microSays("call", caller.woman, microTurn++), caller.woman ? "woman" : "man", 1.8);

    // People get on and off at the right, by the curb.
    const byCurb = nearestCourse(me.x, me.z, me.along).side > -0.4;
    const off = wantOff(micro).length;
    const on = wantOn(micro, me.along);
    const useful = off > 0 || !!on;
    riderHint = useful && byCurb;
    stopTime = holdStop(stopTime, useful && byCurb, me.speed, dt);
    const serving = (useful && byCurb && stopTime >= STOP_HOLD) || ((doorWait > 0 || movedHere > 0) && Math.abs(me.speed) < STILL);
    doorOpen = clamp(doorOpen + (serving ? dt : -dt) * 3.2, 0, 1);
    doorWait = Math.max(0, doorWait - dt);
    if (!serving) movedHere = stopCash = 0;
    else if (doorOpen >= 1 && doorWait <= 0) microMove(me);
    slideDoors(me);

    callerCd -= dt;
    const goal = microGoal(micro, me.along);
    if (callerCd <= 0 && goal?.way === "on" && Math.abs(me.speed) > 2) {
      callerCd = 9 + Math.random() * 6;
      callerTalks("shout");
    }

    const people: Parameters<typeof crowdOut.draw>[0] = [];
    for (const hail of micro.hails) {
      const spot = curbSpot(hail.s);
      const gap = Math.hypot(spot.x - me.x, spot.z - me.z);
      if (gap > 75 || cast?.shown.has(`bus${hail.id}`)) continue;
      people.push({ x: spot.x, y: gap < 34 ? Math.abs(Math.sin(raceTime * 8 + hail.id)) * 0.16 : 0, z: spot.z, yaw: spot.yaw + Math.PI / 2, tiltX: 0, tiltZ: Math.sin(raceTime * 2.2 + hail.id) * 0.05, color: hail.color });
    }
    const boarding = stepWalkers(dt, people);
    crowdOut.draw(people);
    if (crowdIn.group.parent !== me.visual) me.visual.add(crowdIn.group);
    const lean = clamp(-steerNow * Math.abs(me.speed) * 0.02, -0.2, 0.2);
    const inside = micro.riders
      .filter((rider) => !boarding.has(rider.id) && !cast?.shown.has(`bus${rider.id}`))
      .map((rider) => {
        const [x, y, z] = microSeat(rider.seat);
        return { x, y: y - 0.02, z, yaw: 0, tiltX: 0, tiltZ: lean, color: rider.color };
      });
    if (!cast?.shown.has("caller")) inside.push({ x: CALLER_SPOT[0], y: CALLER_SPOT[1] + 0.35, z: CALLER_SPOT[2], yaw: Math.PI / 2, tiltX: 0, tiltZ: 0.12 + lean, color: 0xff8a2b });
    crowdIn.draw(inside);

    let hint = "لف شوية، الناس جاية";
    lineText = "—";
    microNear = Infinity;
    dropPad.visible = false;
    if (goal) {
      const spot = curbSpot(goal.s);
      microNear = Math.hypot(spot.x - me.x, spot.z - me.z);
      const late = micro.riders.some((rider) => rider.missed);
      hint = goal.way === "off" ? (late ? "عدّيت مكانه، اقف على اليمين" : "على جنب! اقف عند العلامة") : "فيه حد بيشاور، حمّله";
      lineText = `${arabic(Math.round(microNear))} م`;
      gasAim.set(spot.x, 0, spot.z);
      busNext.style.color = css(goal.color);
      if (goal.way === "off") {
        tintGroup(dropPad, goal.color);
        parkFare(dropPad, goal.s, Math.max(1.2, ROAD_HALF - 1.7));
        dropPad.visible = true;
      }
    }
    if (busNext.textContent !== hint) busNext.textContent = hint;
    const pump = careStop(me.along);
    const cart = hungry ? nearestFood() : null;
    if (pump) pointArrow(gasAim.set(pump.x, 0, pump.z), pump.kind === "fix" ? 0xc45512 : 0x2f6b3a);
    else if (cart && Math.hypot(me.x - cart.x, me.z - cart.z) < 30) pointArrow(gasAim.set(cart.x, 0, cart.z), 0x9c2f2a);
    else if (goal && microNear > 4) pointArrow(gasAim, goal.color);
    else taxiArrow.visible = false;
  }

  function updateLine(dt: number) {
    if (micro) {
      updateMicro(dt);
      return;
    }
    const me = player;
    if (!line || !me) return;
    passTime(line, dt);
    const at = stopHere();
    stopTime = holdStop(stopTime, at >= 0, me.speed, dt);
    const serving = at >= 0 && stopTime >= STOP_HOLD;
    const wanted = serving && (busyStop(line, at) || doorWait > 0 || movedHere > 0);
    doorOpen = clamp(doorOpen + (wanted ? dt : -dt) * 3.2, 0, 1);
    doorWait = Math.max(0, doorWait - dt);
    if (!serving) {
      movedHere = 0;
      stopCash = 0;
    } else if (doorOpen >= 1 && doorWait <= 0) moveOne(at);
    slideDoors(me);
    linePaint?.update(at >= 0 ? lineStops[at]!.id : "", raceTime);

    const people: Parameters<typeof crowdOut.draw>[0] = [];
    line.stops.forEach((stop, i) => {
      const spot = lineStops[i]!;
      const gap = Math.hypot(spot.x - me.x, spot.z - me.z);
      if (gap > 75) return;
      stop.waiting.forEach((person, place) => {
        if (cast?.shown.has(`bus${person.id}`)) return;
        const where = waitSpot(spot, place);
        const hail = gap < 32 && place === 0 ? Math.abs(Math.sin(raceTime * 8 + i)) * 0.16 : 0;
        people.push({ x: where.x, y: hail, z: where.z, yaw: spot.yaw + Math.PI / 2, tiltX: 0, tiltZ: Math.sin(raceTime * 2.2 + person.id) * 0.05, color: line!.stops[person.to]!.color });
      });
    });
    const boarding = stepWalkers(dt, people);
    crowdOut.draw(people);
    if (crowdIn.group.parent !== me.visual) me.visual.add(crowdIn.group);
    const lean = clamp(-steerNow * Math.abs(me.speed) * 0.02, -0.2, 0.2);
    crowdIn.draw(
      line.riders
        .filter((person) => !boarding.has(person.id) && !cast?.shown.has(`bus${person.id}`))
        .map((person) => {
          const [x, y, z] = seatSpot(person.seat ?? 0);
          return { x, y: y - 0.02 + Math.sin(raceTime * 9 + person.id) * 0.008 * Math.min(1, Math.abs(me.speed) / 5), z, yaw: 0, tiltX: 0, tiltZ: lean, color: line!.stops[person.to]!.color };
        }),
    );

    const next = nextStop(line, me.along);
    const goal = lineStops[next];
    let hintText = "لف شوية، الناس جاية";
    lineText = "—";
    if (goal && line.stops[next]) {
      const off = leavingAt(line, next);
      const wait = line.stops[next].waiting.length;
      hintText = [`${line.stops[next].name}`, off ? `${arabic(off)} نازل` : "", wait && line.riders.length < SEATS ? `${arabic(wait)} مستني` : ""].filter(Boolean).join(" · ");
      lineText = `${arabic(Math.round(Math.hypot(goal.x - me.x, goal.z - me.z)))} م`;
      if (busNext.dataset.at !== String(next)) {
        busNext.dataset.at = String(next);
        busNext.style.color = css(goal.color);
      }
    }
    if (goal && next !== called && Math.hypot(goal.x - me.x, goal.z - me.z) < 42) {
      called = next;
      const leaver = line.riders.find((person) => person.to === next);
      if (leaver && bubbleLeft <= 0) speakPassenger(leaver.woman ? "على جنب لو سمحت يا أسطى" : "على جنب يا أسطى", leaver.woman ? "woman" : "man", 1.8);
    }
    if (busNext.textContent !== hintText) busNext.textContent = hintText;
    const pump = careStop(me.along);
    const cart = hungry ? nearestFood() : null;
    if (pump) pointArrow(gasAim.set(pump.x, 0, pump.z), pump.kind === "fix" ? 0xc45512 : 0x2f6b3a);
    else if (cart && Math.hypot(me.x - cart.x, me.z - cart.z) < 30) pointArrow(gasAim.set(cart.x, 0, cart.z), 0x9c2f2a);
    else if (goal && at !== next) pointArrow(gasAim.set(goal.x, 0, goal.z), goal.color);
    else taxiArrow.visible = false;
  }

  /** Friends and children who came with a rider, standing beside them and then sitting beside them. */
  function drawParty() {
    const me = player;
    if (!me) return;
    const out: Parameters<typeof crowdOut.draw>[0] = [];
    const inside: Parameters<typeof crowdIn.draw>[0] = [];
    if (taxiStep === "choose") {
      lives.forEach((offer, i) => {
        const stand = stands[i];
        const extra = offer.haul ? 0 : (offer.party ?? 1) - 1;
        if (!extra || !stand?.group.visible) return;
        if (cast?.shown.has(`stand${i}+1`)) return;
        const { x, y, z } = stand.group.position;
        const yaw = stand.group.rotation.y;
        for (let k = 0; k < extra; k++) {
          const off = k ? -0.55 : 0.55;
          out.push({ x: x + Math.cos(yaw) * off, y, z: z - Math.sin(yaw) * off, yaw, tiltX: 0, tiltZ: Math.sin(raceTime * 2 + i + k) * 0.05, color: offer.color });
        }
      });
    } else if (company && company.extra > 0 && passenger) {
      for (let k = 0; k < company.extra; k++) {
        if (cast?.shown.has(`with${k}`)) continue;
        if (passenger.phase === "sit") {
          const at = me.kind === "car" ? [k ? 0 : -0.42, 0.5, k ? 0.6 : 0.22] : [k ? 0 : -0.44, 0.72, k ? 0.55 : 0.44];
          inside.push({ x: at[0]!, y: at[1]!, z: at[2]!, yaw: 0, tiltX: customer.rotation.x * 0.8, tiltZ: customer.rotation.z * 0.8, color: company.color });
        } else {
          const { x, y, z } = customer.position;
          const yaw = me.yaw;
          out.push({ x: x + Math.sin(yaw) * (k + 1) * 0.55, y: Math.max(0, y - 0.1), z: z + Math.cos(yaw) * (k + 1) * 0.55, yaw, tiltX: 0, tiltZ: Math.sin(raceTime * 9 + k) * 0.06, color: company.color });
        }
      }
    }
    if (crowdIn.group.parent !== me.visual) me.visual.add(crowdIn.group);
    crowdOut.group.visible = out.length > 0;
    crowdIn.group.visible = inside.length > 0;
    crowdOut.draw(out);
    crowdIn.draw(inside);
  }

  /** Seconds left of the last jolt. Everyone seated reacts while it runs. */
  let castJolt = 0;
  const roomFor = () => (pickedQuality ? { low: 8, medium: 12, high: 14 }[quality] : DETAIL[detail.level]!.people);
  let castRoom = roomFor();
  let slowFor = 0;

  /** Gathers everyone near the player and gives the closest ones a real body. Runs once for each drawn frame. */
  function animatePeople(dt: number) {
    showcase?.live?.update(dt);
    garageRide?.live?.update(dt);
    player?.rider.live?.update(dt);
    for (const rival of rivals) rival.rider.live?.update(dt);
    poacher?.rider.live?.update(dt);
    if (phase === "paused") return;
    skin?.actor.update(dt);
    castJolt = Math.max(0, castJolt - dt);
    if (!cast) return;
    // A phone that struggles gets fewer full people, never fewer than eight.
    if (pickedQuality && phase === "race" && castRoom > 8) {
      slowFor = fps < 45 ? slowFor + dt : Math.max(0, slowFor - dt);
      if (slowFor > 3) {
        castRoom -= 2;
        slowFor = 0;
      }
    }
    const me = player;
    const eye = me ?? camera.position;
    const far = (x: number, z: number) => Math.hypot(x - eye.x, z - eye.z);
    const wants: Want[] = [];
    const kindOf = (id: number): PersonKind => (id % 3 === 0 ? "man1" : id % 3 === 1 ? "woman1" : "man2");
    const facing = (x: number, z: number) => Math.atan2(eye.x - x, eye.z - z);

    if (me && playMode === "taxi" && taxiStep === "choose") {
      lives.forEach((offer, i) => {
        const stand = stands[i];
        if (!stand?.group.visible || offer.haul) return;
        const { x, z } = stand.group.position;
        const gap = far(x, z);
        if (gap > 48) return;
        const woman = riderVoice(offer.name) === "woman";
        const yaw = facing(x, z);
        wants.push({ key: `stand${i}`, kind: kindFor(offer.name, woman), x, y: 0, z, yaw, clip: gap < 34 ? "wave" : "idle", color: offer.color, size: 1, rank: gap - 12 });
        for (let k = 1; k < (offer.party ?? 1); k++) {
          const side = k === 1 ? 0.62 : -0.62;
          wants.push({ key: `stand${i}+${k}`, kind: kindOf(i + k), x: x + Math.cos(yaw) * side, y: 0, z: z - Math.sin(yaw) * side, yaw, clip: "idle", color: offer.color, size: 0.95, rank: gap - 8 + k * 0.1 });
        }
      });
    }
    if (me && playMode === "taxi" && realDelivery()) {
      const staff = (front: Front, key: string, hands: boolean) => {
        if (!front.group.visible) return;
        const { x, z } = front.staff();
        const gap = far(x, z);
        if (gap > 42) return;
        wants.push({ key, kind: front.woman ? "woman1" : front.kind === "shop" ? "man2" : "man1", x, y: 0.08, z, yaw: facing(x, z), clip: hands && gap < 30 && gap > 5 ? "wave" : "idle", color: front.color, size: 1, rank: gap - 14 });
      };
      // The one who is walking to the bicycle is not also standing at the counter.
      const out = job === "bicycle" && [...porters.values()].some((porter) => porter.busy);
      lives.forEach((offer, i) => {
        if (!(out && offer === active)) staff(fronts[i]!, `front${i}`, taxiStep === "choose");
      });
      if (!(out && (handling ? fareAge > 0 : taxiStep !== "drop"))) staff(goal, "goal", taxiStep === "drop");
    }
    if (me && !haulJob() && goal.group.visible && (wish || halting)) {
      const { x, z } = goal.staff();
      const gap = far(x, z);
      const host = goal.kind === "bazaar";
      // In the film he turns to the driver, and then to the buyer.
      const yaw = host && film ? goal.group.rotation.y + Math.PI / 2 : facing(x, z);
      if (gap < 46) wants.push({ key: "shopman", kind: "man2", x, y: 0.08, z, yaw, clip: film ? (film.t > 1.2 && film.t < FILM.choose + 0.4 ? "wave" : film.t > FILM.leave - 0.6 ? "wave" : "idle") : gap < 30 ? "wave" : "idle", color: host ? 0x8a1f2b : goal.color, size: 1, rank: -80 });
    }
    const seated = (): Clip => (castJolt > 0 ? "react" : "sit");
    if (me && company?.extra && passenger) {
      const rig = rigNow();
      for (let k = 0; k < company.extra; k++) {
        const base = { key: `with${k}`, kind: kindOf(offerSeed + k), color: company.color, rank: -50 };
        if (passenger.phase === "sit" || (passenger.phase === "board" && passenger.t > 0.8)) {
          if (rig) wants.push({ ...base, seat: rig.seat, x: benchPlace(k + 1, company.extra + 1), y: 0, z: 0, yaw: 0, clip: seated(), size: 0.95 });
          else wants.push({ ...base, seat: me.visual, x: k ? 0 : -0.42, y: 0.62, z: 0.02, yaw: Math.PI, clip: seated(), size: 0.75 });
        } else {
          const back = (k + 1) * 0.6;
          const yaw = customer.rotation.y;
          wants.push({ ...base, x: customer.position.x - Math.sin(yaw) * back, y: 0, z: customer.position.z - Math.cos(yaw) * back, yaw, clip: "walk", size: 0.95, pace: 1.3 });
        }
      }
    }
    if (me && micro && taxiStep === "line") {
      const onFoot = new Set(walkers.map((walker) => walker.id));
      const [cx, cy, cz] = CALLER_SPOT;
      wants.push({ key: "caller", kind: "man2", seat: me.visual, x: cx, y: cy, z: cz, yaw: -Math.PI / 2, clip: microNear < 34 || Math.abs(me.speed) < 1 ? "wave" : "idle", color: 0xff8a2b, size: 0.84, rank: -60 });
      for (const rider of micro.riders) {
        if (onFoot.has(rider.id)) continue;
        const [x, y, z] = microSeat(rider.seat);
        wants.push({ key: `bus${rider.id}`, kind: rider.woman ? "woman1" : kindOf(rider.id * 3 + (rider.id % 2 ? 2 : 0)), seat: me.visual, x, y: y - 0.3, z: z - 0.17, yaw: Math.PI, clip: seated(), color: rider.color, size: 0.8, rank: -20 - z });
      }
      for (const hail of micro.hails) {
        const spot = curbSpot(hail.s);
        const gap = far(spot.x, spot.z);
        if (gap > 46) continue;
        wants.push({ key: `bus${hail.id}`, kind: hail.woman ? "woman1" : kindOf(hail.id * 3 + (hail.id % 2 ? 2 : 0)), x: spot.x, y: 0, z: spot.z, yaw: facing(spot.x, spot.z), clip: gap > 5 ? "wave" : "idle", color: hail.color, size: 1, rank: gap - 25 });
      }
    }
    if (me && taxiStep === "line")
      for (const walker of walkers) {
        const t = Math.min(1, walker.t);
        const x = walker.from.x + (walker.to.x - walker.from.x) * t;
        const z = walker.from.z + (walker.to.z - walker.from.z) * t;
        wants.push({ key: `go${walker.no}`, kind: walker.woman ? "woman1" : "man1", x, y: Math.max(0, walker.from.y + (walker.to.y - walker.from.y) * t), z, yaw: Math.atan2(walker.to.x - walker.from.x, walker.to.z - walker.from.z), clip: "walk", color: walker.color, size: 0.98, rank: -40, pace: 1.3 });
      }
    if (me && line && taxiStep === "line") {
      const current = line;
      const onFoot = new Set(walkers.map((walker) => walker.id));
      for (const person of current.riders) {
        if (onFoot.has(person.id)) continue;
        const [x, y, z] = seatSpot(person.seat ?? 0);
        wants.push({ key: `bus${person.id}`, kind: person.woman ? "woman1" : kindOf(person.id * 3 + (person.id % 2 ? 2 : 0)), seat: me.visual, x, y: y - 0.3, z: z - 0.17, yaw: Math.PI, clip: seated(), color: current.stops[person.to]!.color, size: 0.84, rank: -20 - z });
      }
      current.stops.forEach((stop, i) => {
        const spot = lineStops[i]!;
        const gap = far(spot.x, spot.z);
        if (gap > 42) return;
        stop.waiting.forEach((person, place) => {
          const at = waitSpot(spot, place);
          wants.push({ key: `bus${person.id}`, kind: person.woman ? "woman1" : kindOf(person.id * 3 + (person.id % 2 ? 2 : 0)), x: at.x, y: 0, z: at.z, yaw: facing(at.x, at.z), clip: place === 0 && gap > 5 ? "wave" : "idle", color: current.stops[person.to]!.color, size: 1, rank: gap - 25 + place * 0.1 });
        });
      });
    }
    const colors = [0x3d7a4a, 0x8c5a3c, 0x2f5d8a, 0xb7a27e, 0x7c4f9b, 0xa33a3a];
    persons.forEach((person, i) => {
      if (person.spot === "balcony") return;
      const gap = far(person.x, person.z);
      if (gap > 40) return;
      wants.push({
        key: `street${i}`,
        kind: kindOf(i),
        x: person.x,
        y: 0.06,
        z: person.z,
        yaw: person.walk ? person.yaw : person.yaw + Math.PI,
        clip: person.walk ? "walk" : cheer > 0 ? "wave" : "idle",
        color: colors[i % colors.length]!,
        size: 0.94 + (i % 5) * 0.025,
        rank: gap,
        pace: person.walk ? Math.abs(person.walk.speed) / 1.15 : 1,
      });
    });
    cast.update(wants, castRoom, dt);
    stands.forEach((stand, i) => {
      if (!stand.group.visible || !lives[i] || lives[i]!.haul) return;
      const real = cast!.shown.has(`stand${i}`);
      stand.body.visible = stand.head.visible = stand.arm.visible = !real;
    });
  }

  let coach: CoachStep = "done";
  let coachHeld = 0;
  let coachSteered = 0;
  const learning = () => coach !== "done" && coachHoldsClock(coach);
  const finger = window.matchMedia("(pointer: coarse)").matches;

  function coachKnown() {
    try {
      return localStorage.getItem(COACH_KEY) === "done";
    } catch {
      return true;
    }
  }

  function endCoach(known = true) {
    coach = "done";
    coachCard.classList.add("is-hidden");
    hud.classList.remove("is-coached");
    delete touch.dataset.press;
    if (!known) return;
    try {
      localStorage.setItem(COACH_KEY, "done");
    } catch {
      /* ignore quota */
    }
  }

  function showLesson() {
    if (coach === "done") return;
    const lesson = LESSONS[coach];
    coachCard.querySelector("i")!.textContent = lesson.icon;
    coachCard.querySelector("b")!.textContent = lesson.title;
    coachCard.querySelector("p")!.textContent = finger ? lesson.touch : lesson.keys;
    coachCard.querySelector<HTMLElement>("s")!.style.width = `${Math.round(coachShare(coach) * 100)}%`;
    coachCard.classList.remove("is-hidden");
    coachCard.classList.toggle("is-glad", coach === "paid");
    hud.classList.toggle("is-coached", learning());
    touch.dataset.press = lesson.press;
  }

  function startCoach() {
    coach = "gas";
    coachHeld = 0;
    coachSteered = 0;
    showLesson();
  }

  function updateCoach(dt: number) {
    if (coach === "done" || !player) return;
    const me = player;
    coachHeld += dt;
    if (touchState.left || touchState.right || pressed("KeyA") || pressed("KeyD") || pressed("ArrowLeft") || pressed("ArrowRight")) coachSteered += dt;
    const riding = taxiStep === "drop";
    const goalAt = riding ? dropPad.position : stands[0]?.group.position;
    // The faster they come, the earlier they hear about the brake.
    const reach = RIDER_REACH + 3 + (me.speed * me.speed) / 14;
    const near = !!goalAt && (riding || (taxiStep === "choose" && me.along < (lives[0]?.pickS ?? -Infinity) + RIDER_REACH)) && Math.hypot(me.x - goalAt.x, me.z - goalAt.z) < reach;
    const next = coachStep(coach, { speed: Math.abs(me.speed), steered: coachSteered, near, riding, boarding: riding && passenger?.phase === "board", drops: taxiDrops, held: coachHeld });
    if (next === coach) return;
    coach = next;
    coachHeld = 0;
    if (next === "done") endCoach();
    else {
      showLesson();
      tone(next === "paid" ? 988 : 740, 0.12, "triangle", 0.04);
    }
  }
  coachCard.querySelector("button")!.addEventListener("click", () => endCoach());

  function updateTaxi(dt: number) {
    if (!player || phase !== "race") return;
    if (haggle) {
      updateHaggle(dt);
      updateTraffic(dt);
      return;
    }
    updateCoach(dt);
    const lesson = learning();
    shiftElapsed += dt;
    const day = workOn(fleet, dt, (road) => standingIn(social.hoods, road));
    fleet = day.fleet;
    if (day.news) {
      crewMoney += day.news.earned;
      const market = openDay(store, fleet.garage);
      store = market.store;
      const [guest] = market.came;
      saveRig();
      const [broken] = day.news.broke;
      if (broken) {
        shout(`توك ${broken} عطل · صلّحه من الجراج`, 1.8);
        if (bubbleLeft <= 0) speak("التوك عطلان يا معلم!", "man", "mad");
      } else {
        const money = day.news.earned > 0 ? `اليومية +${arabic(day.news.earned)} ج` : "";
        const wants = guest ? `${guest.who} عايز ${goodOf(guest.good).one}` : "";
        if (money || wants) shout([money, wants].filter(Boolean).join(" · "), 1.8);
        if (guest && bubbleLeft <= 0) speak(`معاك ${goodOf(guest.good).one} يا معلم؟`, "man", "talk");
      }
    }
    movePorters(dt);
    runFilm(dt);
    // Loading takes no time out of the shift.
    if (!handling && !lesson) {
      shiftLeft = Math.max(0, shiftLeft - dt);
      updateRush(dt);
      updateLanterns();
    }
    // Time is up: whoever is on board still gets home, then the shift closes.
    if (shiftLeft <= 0) {
      if (taxiStep === "line") emptyBus();
      if (taxiStep !== "drop" && taxiStep !== "alight") {
        finishTaxi();
        return;
      }
      if (!lastCall && taxiStep === "drop") shout("الوردية خلصت · وصّل آخر زبون", 1.6);
      lastCall = true;
    }
    if (!handling && !lesson && !(ramadan && isFasting(cityHour))) {
      food = Math.max(0, food - FOOD_USE * (steady > 0 ? STEADY_SHARE : 1) * dt);
      steady = Math.max(0, steady - dt);
    }
    const fasting = ramadan && isFasting(cityHour);
    if (food >= FOOD_LOW || fasting) hungry = false;
    if (!hungry && !fasting && food < FOOD_LOW) {
      hungry = true;
      hungerNag = 14;
      shout("الشبع قليل · وقف عند عربية أكل", 1.6);
    }
    hungerSign.visible = hungry;
    if (hungry && player) hungerSign.position.set(player.x, (lineJob() ? 3.1 : 2.25) + Math.sin(raceTime * 4) * 0.05, player.z);
    if (hungry) {
      hungerNag -= dt;
      if (hungerNag <= 0) {
        hungerNag = 14;
        if (phraseTimer <= 0) shout("الشبع قليل", 1.1);
      }
    }
    updateTraffic(dt);
    updateSignals(dt);
    updateHappening(dt);
    haptics.update(dt, boosting);
    // He drives on through every trip and errand. Standing still he would block the road.
    if (taxiStep !== "choose") updatePoacher(dt);
    bumpPoacher(dt);
    if (taxiStep === "alight") {
      updatePassenger(dt);
      if (passenger && passenger.phase === "exit" && passenger.t >= 1) {
        const next = alightNext;
        passenger = null;
        parkPassenger();
        if (next === "done") finishTaxi();
        else openPit(next === "shop");
      }
      return;
    }
    if (taxiStep === "drop" && active) {
      if (passenger?.phase !== "board" && !lesson && !halting) {
        taxiClock -= dt;
        fareAge += dt;
        if (passenger?.phase === "sit" && tripShouldNag(fareAge, active.clock)) {
          passenger.nag -= dt;
          if (passenger.nag <= 0) {
            passenger.nag = 4.6;
            passenger.nagN += 1;
            feelRide("wait");
            if (commentCd <= 0) {
              const { voice, nagN } = passenger;
              if (guest()) banter(active.name, "ride", voice, "mad");
              else {
                speakPassenger(hurryLine(voice, nagN), voice, COMMENT_HOLD, "rush");
                if (voice !== "crate") chat("question", voice);
              }
            }
          }
        }
        if (taxiClock <= 0) {
          payAndLeave(true);
          return;
        }
      }
      if (active && passenger?.phase === "sit" && !halting && !wish) {
        banterCd -= dt;
        if (banterCd <= 0 && bubbleLeft <= 0 && !reply && commentCd <= 0) {
          banterCd = 6;
          banter(active.name, "ride", passenger.voice);
        }
      }
      updatePassenger(dt);
    }
    career.totalKm += (Math.abs(player.speed) * dt) / 1000;
    if (!pedals()) fuel = Math.max(0, fuel - fuelUse(player.speed, dt) * (trackId === "ring" ? RING_SAVING : (WILD_SAVING[trackId] ?? 1)) * fuelSaving(workshop.parts) * driverNow().fuelFactor * (1 - gains().fuel));
    condition = Math.max(0, condition - wearUse(player.speed, dt) * (trackId === "ring" ? RING_SAVING : (WILD_SAVING[trackId] ?? 1)));
    if (fuel <= 0 && !fuelWarned && !pedals()) {
      fuelWarned = true;
      shout("البنزين خلّص، ادخل البنزينة على اليمين", 0.9);
    }
    if (fuel > 12) fuelWarned = false;
    // One word each time a mark is passed, early enough to reach the next station.
    if (fuel < FUEL_LOW && careSaid.fuel && !pedals()) {
      careSaid.fuel = false;
      shout("البنزين قرّب يخلص · عدّي على بنزينة", 1.8);
    } else if (fuel > FUEL_LOW + 15) careSaid.fuel = true;
    if (condition < BODY_LOW && careSaid.body) {
      careSaid.body = false;
      shout("المركبة محتاجة صيانة · عدّي على الورشة", 1.8);
    } else if (condition > BODY_LOW + 15) careSaid.body = true;
    watchBays(dt);
    watchTow();
    passGates(player);
    watchKarta(player, dt);
    if (openBay) return;
    farePop = Math.max(0, farePop - dt);
    if (farePop <= 0) fareChip.classList.add("is-hidden");
    if (taxiStep === "line") {
      updateLine(dt);
      return;
    }
    riderHint = false;
    if (taxiStep === "choose") {
      const me = player;
      stands.forEach((stand) => {
        if (!stand.group.visible) return;
        stand.cheer = Math.max(0, stand.cheer - dt);
        const glad = stand.cheer > 0;
        stand.arm.rotation.z = glad ? 2.5 + Math.sin(raceTime * 16) * 0.45 : Math.sin(raceTime * 7) * 0.7;
        stand.group.position.y = glad ? Math.abs(Math.sin(raceTime * 9)) * 0.22 : 0;
      });
      let nearestGap = Infinity;
      let nearestOffer: LiveOffer | null = null;
      let nearestAt: THREE.Vector3 | null = null;
      let boards = 0;
      for (let index = 0; index < lives.length; index++) {
        const stand = stands[index];
        const offer = lives[index];
        if (!stand || !offer || !stand.group.visible) continue;
        const gap = Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z);
        if (!offer.passed && me.along > offer.pickS + 16) offer.passed = true;
        // Once the vehicle is past the customer, the board would only fill the camera.
        const ahead = !offer.passed && gap < 34 && boards < 2 && me.along < offer.pickS + 1.6;
        stand.pad.visible = camera.position.distanceTo(stand.pad.position) > 4.2;
        if (ahead) boards += 1;
        stand.sign.visible = ahead;
        stand.pin.visible = !ahead && gap < 90 && me.along < offer.pickS + 1.6;
        if (ahead) {
          const wide = clamp(gap * 0.085, 1.5, 2.7);
          stand.sign.scale.set(wide, wide / 2, 1);
          stand.sign.position.y = 1.65 + wide * 0.27;
        } else {
          stand.pin.scale.setScalar(clamp(gap * 0.02, 0.42, 1.1));
          stand.pin.material.color.setHex(offer.color);
        }
        if (gap < nearestGap) {
          nearestGap = gap;
          nearestOffer = offer;
          nearestAt = stand.group.position;
        }
      }
      const last = lives.reduce((far, offer) => Math.max(far, offer.pickS), -Infinity);
      if (Number.isFinite(last) && me.along > last + 15) {
        rollOffers();
        return;
      }
      if (fuel < FUEL_LOW && !pedals()) {
        const pads = pitPads.filter((pad) => pad.kind === "gas");
        const bay = pads[nextBay(me.along, pads.map((pad) => pad.s), COURSE.length)];
        if (bay) {
          gasAim.set(bay.x, 0, bay.z);
          pointArrow(gasAim, 0x2f6b3a);
        }
      } else if (hungry) {
        const cart = nearestFood();
        if (cart) pointArrow(gasAim.set(cart.x, 0, cart.z), 0x9c2f2a);
      } else if (nearestOffer && nearestAt) pointArrow(nearestAt, nearestOffer.color);
      updatePoacher(dt);
      if (taxiStep !== "choose") return;
      riderHint = !!nearestOffer && nearestGap < RIDER_REACH + 3;
      if (nearestOffer && nearestGap < RIDER_REACH && Math.abs(me.speed) < STILL) {
        if (nearestOffer.temper && nearestOffer.deal == null) openHaggle(nearestOffer);
        else board(nearestOffer);
      }
      return;
    }
    if ((taxiStep === "shop" || taxiStep === "gas") && loopGap(player.along, serviceS, COURSE.length) < -14) showService(taxiStep);
    if (taxiStep === "drop") missedExit(player);
    if (halting || (taxiStep === "drop" && updateWish(dt))) {
      taxiArrow.visible = riderHint = false;
      return;
    }
    const target = taxiStep === "shop" || taxiStep === "gas" ? servicePoint : wish ? shopPad.position : dropPad.position;
    arrowDir.set(target.x - player.x, 0, target.z - player.z);
    if (arrowDir.lengthSq() > 0.04) {
      arrowDir.normalize();
      taxiArrow.visible = true;
      taxiArrow.position.set(player.x, player.root.position.y + 2.95 + Math.sin(raceTime * 6) * 0.12, player.z);
      taxiArrow.quaternion.setFromUnitVectors(arrowUp, arrowDir);
    }
    if (hungry) {
      const cart = nearestFood();
      if (cart && Math.hypot(player.x - cart.x, player.z - cart.z) < 30) pointArrow(gasAim.set(cart.x, 0, cart.z), 0x9c2f2a);
    }
    const gap = Math.hypot(player.x - target.x, player.z - target.z);
    riderHint = taxiStep === "drop" && !!active && gap < RIDER_REACH + 3;
    if (taxiStep === "drop" && active && !wish && !active.via && gap < RIDER_REACH && Math.abs(player.speed) < STILL && passenger?.phase !== "board") {
      const offer = active;
      const late = tripIsLate(fareAge, offer.clock);
      const unloading = !!offer.haul && handOver(offer, goal, false, () => {
        payAndLeave(false);
        if (offer.light) said(late ? "cold" : "yummy", goal.woman, late ? "mad" : "glad", offer.client ?? "");
      });
      if (!unloading) payAndLeave(false);
      else {
        // The clock stops while the goods are carried in.
        if (passenger) passenger.phase = "board";
        dropPad.visible = false;
        taxiArrow.visible = false;
        if (!offer.light) said(late ? "slow" : "here", false, late ? "mad" : "glad", offer.dest);
      }
    }
  }

  /** A first shift, or a lesson asked for again. Stories have scenes of their own. */
  let wantLesson = false;
  const teaches = () => playMode === "taxi" && !inTale() && !haulJob() && !lineJob() && (wantLesson || (openStage() === 0 && !coachKnown()));

  function begin() {
    ensureAudio();
    if (raceGate) raceGate.visible = playMode === "race";
    endCoach(false);
    if (teaches()) startCoach();
    wantLesson = false;
    camera.clearViewOffset();
    dropShowcase();
    clearActors();
    karta = newKarta();
    const startS = 6;
    const halfSpan = Math.max(1.5, ROAD_HALF - 1.2);
    const lanes = Array.from({ length: 8 }, (_, index) => -halfSpan + (halfSpan * 2 * index) / 7);
    const playerSlot = 3;
    const start = sampleAt(startS);
    const kit = playMode === "taxi" ? taxiKit() : variantById(variantId);
    const options = variantsOf(kit.family);
    const playerIndex = Math.max(0, options.findIndex((item) => item.id === kit.id));
    const aiBoostNote = aiLevel;
    const playerLane = lanes[playerSlot]!;
    hour = START_HOUR;
    cityHour = START_HOUR;
    fedToday = new Set();
    refillLanterns();
    if (pickups) pickups.group.visible = playMode === "taxi" && !learning();
    rushNow = false;
    applyAtmosphere();
    player = spawnActor(kit, rider, start.x + start.rx * playerLane, start.z + start.rz * playerLane, 0, true);
    if (playMode === "taxi") dressRide(player);
    tailLamps?.dispose();
    tailLamps = rearLamps(player.root, tailMat, player.kind !== "scooter" && player.kind !== "bicycle");
    skids.clear();
    slipNow = 0;
    player.yaw = start.yaw;
    player.along = startS;
    player.baseX = playerLane;
    player.speed = 0;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.7, 8),
      new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.85 }),
    );
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(0, 0.32, kit.family === "bus" ? 2.75 : 1.15);
    flame.visible = false;
    player.root.add(flame);
    boostFlame = flame;
    nitro = 1;
    steady = 0;
    repairNext = false;
    boosting = false;
    lastPlace = 8;
    sayCd = 0;
    taxiMoney = 0;
    taxiDrops = 0;
    taxiClock = 40;
    startTarget();
    lastCall = false;
    shiftElapsed = 0;
    crewMoney = 0;
    offerSeed = 1 + Math.floor(Math.random() * 1_000_000);
    food = FOOD_START;
    hungry = false;
    fresh = 0;
    errand = false;
    patience = 0;
    hungerNag = 0;
    combo = 1;
    bestCombo = 1;
    tripHits = 0;
    tripDrifts = 0;
    tripHorned = false;
    thrillTips = 0;
    swerve = createSwerveTracker();
    swerveRest = 0;
    dash.radio = playMode === "race" ? "songs" : picks.radio && !teaches() ? "host" : "off";
    radioOff = false;
    stitch = newStitch();
    mistSaid = false;
    clearHappening();
    happenIn = nextIn();
    newDay();
    if (playMode === "taxi" && weatherId === "rainy") radio.announce(RAIN_SAID);
    dashboard.paint();
    dashboard.showTarget(playMode === "taxi");
    hideTaxi();
    if (playMode === "taxi") {
      buildStations();
      taxiBars.classList.remove("is-hidden");
      hud.classList.toggle("is-pedals", job === "bicycle");
      fuelFill.style.width = `${Math.round(fuel)}%`;
      bodyFill.style.width = `${Math.round(condition)}%`;
      bodyLabel.textContent = { tuk: "حالة التوك", cargo: "حالة التروسيكل", bus: "حالة الأتوبيس", micro: "حالة الميكروباص", car: "حالة العربية", suv: "حالة الجيب", bicycle: "حالة العجلة", scooter: "حالة السكوتر" }[job];
      shiftEl.textContent = "٠ زبون";
      comboEl.textContent = "كومبو x1";
    }
    if (playMode === "race") {
    let rivalSlot = 0;
    for (let index = 0; index < 7; index++) {
      if (rivalSlot === playerSlot) rivalSlot += 1;
      const rivalKit = options[(playerIndex + 1 + index) % options.length]!;
      const lane = lanes[rivalSlot]!;
      const spot = sampleAt(startS);
      const actor = spawnActor(
        rivalKit,
        index % 2 === 0 ? "girl" : "boy",
        spot.x + spot.rx * lane,
        spot.z + spot.rz * lane,
        rivalCruise(kit.stats.max, aiBoostNote, index),
      );
      actor.yaw = spot.yaw;
      actor.along = startS;
      actor.baseX = lane;
      actor.speed = 0;
      actor.name = personaAt(index).name;
      actor.persona = personaAt(index);
      rivals.push(actor);
      rivalSlot += 1;
    }
    }
    phase = "grid";
    countdown = playMode === "taxi" ? 3 : 5;
    gear = 1;
    countShown = 0;
    raceTime = 0;
    finishedOnce = false;
    shake = 0;
    menu.classList.add("is-hidden");
    document.body.classList.add("is-driving");
    sheet.classList.add("is-hidden");
    pauseSheet.classList.add("is-hidden");
    hud.classList.remove("is-hidden");
    hud.classList.toggle("is-taxi", playMode === "taxi");
    touch.classList.remove("is-hidden");
    camera.position.set(start.x - start.tx * 9, 3.4, start.z - start.tz * 9);
    placeLabel.textContent = playMode === "taxi" ? "الرصيد" : "المركز";
    if (playMode === "taxi") placeEl.textContent = `${arabic(wallet)} ج`;
    distLabel.textContent = playMode !== "taxi" ? "المسافة" : job === "bus" ? "المحطة" : job === "micro" ? "الجاي" : "الوقت";
    phrase.textContent = playMode === "taxi" ? "3" : "5";
    phrase.classList.add("count", "show");
    phraseTimer = 1.1;
    crowdEnergy = 0.85;
    tone(523, 0.12, "square", 0.04);
  }

  function finishRace() {
    const me = player;
    if (!me || finishedOnce) return;
    finishedOnce = true;
    phase = "done";
    const place = racePlace(me.along, rivals);
    const best = readBest();
    try {
      localStorage.setItem(bestKey(), String(best == null ? raceTime : Math.min(best, raceTime)));
    } catch {
      /* ignore quota */
    }
    finishPlace.textContent = `المركز ${PLACES[place - 1] ?? String(place)}`;
    const finishGarage = sheet.querySelector("#finish-garage");
    if (finishGarage) finishGarage.innerHTML = "";
    sayCd = 0;
    say(place === 1 ? "المركز الأول! يا معلم!" : `خلّصت في المركز ${PLACES[place - 1] ?? String(place)}`);
    const bestLine = best == null || raceTime <= best ? "زمن جديد محفوظ على الجهاز." : `أفضل زمن: ${best.toFixed(2)} ث`;
    const board = sheet.querySelector("[data-k='finish-career']");
    if (board) board.innerHTML = "";
    finishTime.textContent = `${raceTime.toFixed(2)} ثانية. ${bestLine}`;
    const retry = sheet.querySelector<HTMLButtonElement>("[data-act='retry']");
    if (retry) retry.textContent = "مرة تانية";
    for (const act of ["garage", "life"]) sheet.querySelector(`[data-act='${act}']`)?.classList.add("is-hidden");
    sheet.classList.remove("is-hidden");
    touch.classList.add("is-hidden");
    gearBox.classList.add("is-hidden");
    showBest();
    if (engineGain) engineGain.gain.value = 0.0001;
    if (windGain) windGain.gain.value = 0.0001;
    if (skidGain) skidGain.gain.value = 0.0001;
    finishCheer();
  }

  const camDesired = new THREE.Vector3();
  /** Where the cinema camera stands, from -1 on the left to 1 on the right, and where it is going. */
  let cineSide = 1;
  let cineAim = 1;
  let shotView = 0;
  const look = new THREE.Vector3();

  /** One colour for each kind of place. The rider's or the stop's own colour is its target on the road too. */
  const MAP_COLORS: Record<BayKind, string> = { gas: "#35c46a", market: "#3f8cff", fix: "#ff8a2b", food: "#ff5a4d" };

  function drawPlaces(ctx: CanvasRenderingContext2D, project: (x: number, z: number) => { x: number; y: number }, cx: number, cy: number, edge: number) {
    const mark = (x: number, z: number, color: string, shape: "square" | "dot" | "ring", size: number, keep = false) => {
      const p = project(x, z);
      const far = Math.hypot(p.x - cx, p.y - cy);
      if (far > edge) {
        if (!keep) return;
        p.x = cx + ((p.x - cx) * edge) / far;
        p.y = cy + ((p.y - cy) * edge) / far;
      }
      ctx.beginPath();
      if (shape === "square") ctx.rect(p.x - size, p.y - size, size * 2, size * 2);
      else ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = shape === "ring" ? 3.5 : 1.5;
      ctx.strokeStyle = shape === "ring" ? "#ffffff" : "#12100e";
      ctx.stroke();
    };
    for (const bay of bays) mark(bay.x, bay.z, MAP_COLORS[bay.kind], "square", 5.5);
    if (line && player) {
      const next = nextStop(line, player.along);
      lineStops.forEach((stop, i) => mark(stop.x, stop.z, css(stop.color), i === next ? "ring" : "dot", i === next ? 9 : 7, i === next));
    } else if (micro && player) {
      for (const hail of micro.hails) {
        const spot = curbSpot(hail.s);
        mark(spot.x, spot.z, "#ffd84a", "dot", 6);
      }
      if (dropPad.visible) mark(dropPad.position.x, dropPad.position.z, "#ffffff", "ring", 9);
    } else if (taxiStep === "choose") {
      stands.forEach((stand, i) => {
        const offer = lives[i];
        if (offer && stand.group.visible) mark(stand.group.position.x, stand.group.position.z, "#ffd84a", "dot", 6);
      });
    } else if (taxiStep === "drop" && active && wish) mark(shopPad.position.x, shopPad.position.z, "#b06ae0", "ring", 9, true);
    else if (taxiStep === "drop" && active) mark(dropPad.position.x, dropPad.position.z, css(active.color), "ring", 9, true);
    else if (taxiStep === "shop" || taxiStep === "gas") mark(servicePoint.x, servicePoint.z, MAP_COLORS[taxiStep === "gas" ? "gas" : "fix"], "ring", 9, true);
  }

  function drawRadar(me: Actor) {
    if (!radarCtx) return;
    const ctx = radarCtx;
    const w = radar.width;
    const cx = w / 2;
    const cy = radar.height / 2;
    const scale = playMode === "taxi" ? 2 : 3.15;
    ctx.clearRect(0, 0, w, radar.height);
    ctx.fillStyle = "rgba(16, 12, 10, 0.92)";
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2 - 1, 0, Math.PI * 2);
    ctx.fill();
    const project = (x: number, z: number) => {
      const wx = x - me.x;
      const wz = z - me.z;
      const right = wx * Math.cos(me.yaw) - wz * Math.sin(me.yaw);
      const forward = -wx * Math.sin(me.yaw) - wz * Math.cos(me.yaw);
      return { x: cx + right * scale, y: cy - forward * scale };
    };
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2 - 3, 0, Math.PI * 2);
    ctx.clip();
    if (WATER) {
      ctx.fillStyle = "rgba(34, 116, 160, 0.95)";
      ctx.beginPath();
      for (const [x, z] of [[me.x - 400, WATER.from], [me.x + 400, WATER.from], [me.x + 400, WATER.to], [me.x - 400, WATER.to]] as const) {
        const q = project(x, z);
        ctx.lineTo(q.x, q.y);
      }
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(239, 226, 207, 0.8)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    let pen = false;
    const localS = me.along % COURSE.length;
    for (let i = 0; i < COURSE.samples.length; i += 2) {
      const point = COURSE.samples[i]!;
      let ds = point.s - localS;
      if (ds > COURSE.length * 0.5) ds -= COURSE.length;
      if (ds < -COURSE.length * 0.5) ds += COURSE.length;
      if (Math.abs(ds) > (playMode === "taxi" ? 110 : 78)) {
        pen = false;
        continue;
      }
      const q = project(point.x, point.z);
      if (!pen) {
        ctx.moveTo(q.x, q.y);
        pen = true;
      } else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    const gate = sampleAt(0);
    const fin = project(gate.x, gate.z);
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(fin.x - 10, fin.y - 2, 20, 4);
    if (playMode === "taxi") drawPlaces(ctx, project, cx, cy, w / 2 - 12);
    if (poacher && dash.rival) {
      const p = project(poacher.x, poacher.z);
      ctx.fillStyle = "#ff3b2a";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const rival of rivals) {
      const p = project(rival.x, rival.z);
      ctx.fillStyle = rival.kind === "car" ? "#f0c014" : rival.kind === "moto" ? "#1f8a4c" : rival.kind === "scooter" ? "#e4378b" : rival.kind === "bicycle" ? "#d22525" : "#1d4e89";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "#f7f1e6";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 6, cy + 7);
    ctx.lineTo(cx, cy + 3);
    ctx.lineTo(cx - 6, cy + 7);
    ctx.closePath();
    ctx.fill();
  }

  function tick(dt: number) {
    sky.position.copy(camera.position);
    cheer = Math.max(0, cheer - dt);
    phraseTimer = Math.max(0, phraseTimer - dt);
    hornCd = Math.max(0, hornCd - dt);
    sayCd = Math.max(0, sayCd - dt);
    if (phraseTimer <= 0) phrase.classList.remove("show");
    if (phase !== "race") towKey.classList.add("is-hidden");
    if (phase !== "race" && phase !== "paused") sunk = 0;
    if (entering || towing) return;
    if (sunk && phase === "race" && player) {
      lieInWater(player, dt);
      return;
    }

    if (phase === "menu" || !player) {
      if (garageOpen) {
        garageView(dt);
        return;
      }
      if (photo) {
        photoView(dt);
        return;
      }
      previewT += dt;
      // The picked vehicle stands in the street next to the menu card: above it on an upright phone, beside it elsewhere.
      const at = lookAside(menu.dataset.tab === "rise" ? "side" : (menu.dataset.page ?? "home"));
      asideX += (at.x - asideX) * (1 - Math.exp(-6 * dt));
      asideY += (at.y - asideY) * (1 - Math.exp(-6 * dt));
      camera.setViewOffset(viewW, viewH, viewW * asideX, viewH * asideY, viewW, viewH);
      const point = sampleAt(24 + previewT * 1.1);
      camera.up.set(0, 1, 0);
      camera.position.set(point.x, 2.1, point.z);
      camera.lookAt(point.x + point.tx * 9, 1.05, point.z + point.tz * 9);
      crowdFocus.active = false;
      streak.style.opacity = "0";
      parkShowcase();
      updateSky(dt, point.x, point.z, point.yaw, true);
      headlight.intensity = headlight2.intensity = 0;
      layoutPeople();
      return;
    }

    if (phase === "done") {
      if (garageOpen) garageView(dt);
      else layoutPeople();
      return;
    }

    if (phase === "grid") {
      const me = player;
      countdown -= dt;
      const next = Math.max(1, Math.ceil(countdown));
      if (countdown <= 0) {
        phase = "race";
        launchGrace = 0.85;
        if (playMode === "taxi") {
          rollOffers();
          if (fuel < 24 && !pedals()) shout("البنزين ناقص، ادخل البنزينة وكمل", 1.1);
          else if (condition < BODY_LOW) shout("عدّي على الورشة والوردية مكملة", 1.1);
          else shout(job === "bus" ? "حمّل من المحطات الملوّنة" : job === "micro" ? "حمّل من أي حتة في الشارع" : "اختار أول زبون", lineJob() ? 1.4 : 0.6);
        } else {
          shout("يلا بينا!");
          say("يلا بينا! السباق بدأ");
        }
        crowdEnergy = 1.8;
        tone(880, 0.16, "square", 0.06);
        tone(659, 0.28, "triangle", 0.04);
        tone(523, 0.42, "triangle", 0.035);
      } else if (next !== countShown) {
        countShown = next;
        phrase.textContent = String(next);
        phrase.classList.add("count", "show");
        phraseTimer = 1.05;
        tone(480 + (5 - next) * 55, 0.12, "square", 0.045);
        crowdEnergy = Math.max(crowdEnergy, 0.7);
      } else {
        phrase.classList.add("count", "show");
        phraseTimer = 1;
      }
      me.speed = 0;
      me.lat = 0;
      for (const rival of rivals) rival.speed = 0;
      syncActor(me, dt, 0);
      for (const rival of rivals) syncActor(rival, dt, 0);
      const fx = -Math.sin(me.yaw);
      const fz = -Math.cos(me.yaw);
      const rx = Math.cos(me.yaw);
      const rz = -Math.sin(me.yaw);
      camDesired.set(me.x - fx * 5.1 + rx * 0.25, 2.05, me.z - fz * 5.1 + rz * 0.25);
      camera.position.lerp(camDesired, 1 - Math.exp(-2.6 * dt));
      look.set(me.x + fx * 5.2, 0.9, me.z + fz * 5.2);
      camera.up.set(0, 1, 0);
      camera.lookAt(look);
      crowdFocus.active = true;
      crowdFocus.x = me.x;
      crowdFocus.z = me.z;
      if (playMode === "taxi") {
        placeLabel.textContent = "الرصيد";
        placeEl.textContent = `${arabic(wallet)} ج`;
        distLabel.textContent = job === "bus" ? "المحطة" : job === "micro" ? "الجاي" : "الوقت";
        distEl.textContent = `${Math.ceil(taxiClock)} ث`;
      } else {
        placeEl.textContent = "8";
        distEl.textContent = "0 م";
      }
      speedEl.textContent = "0";
      if (crowdGain) crowdGain.gain.value = 0.012 + crowdEnergy * 0.02;
      layoutPeople();
      drawRadar(me);
      return;
    }

    if (phase === "paused") {
      if (engineGain) engineGain.gain.value = 0.0001;
      if (windGain) windGain.gain.value = 0.0001;
      if (skidGain) skidGain.gain.value = 0.0001;
      layoutPeople();
      return;
    }

    if (openBay) {
      // The street waits while the price list is open.
      if (engineGain) engineGain.gain.value = 0.01;
      if (windGain) windGain.gain.value = 0.0001;
      if (skidGain) skidGain.gain.value = 0.0001;
      updateSky(dt, player.x, player.z, player.yaw, false);
      return;
    }

    const stats = player.stats;
    const me = player;
    let throttle = touchState.throttle;
    let brake = touchState.brake;
    if (pressed("KeyW") || pressed("ArrowUp")) throttle = 1;
    if (pressed("KeyS") || pressed("ArrowDown")) brake = 1;
    let steer = 0;
    if (pressed("KeyA") || pressed("ArrowLeft") || touchState.left) steer += 1;
    if (pressed("KeyD") || pressed("ArrowRight") || touchState.right) steer -= 1;
    if (steerOverride != null) steer = steerOverride;
    steer = clamp(steer, -1, 1);
    steerNow = steer;
    hitRest = Math.max(0, hitRest - dt);
    const horn = touchState.horn || hornLatch || pressed("Space") || pressed("KeyH");
    swimAlong(player, dt);
    const drifting = brake > 0 && Math.abs(steer) > 0.35 && feltSpeed(player.speed) > 6 && swimNow < 0.5;
    if (playMode === "taxi" && taxiStep === "drop" && drifting && !driftHeld) tripDrifts += 1;
    driftHeld = drifting;
    const mine = playMode === "taxi";
    if (drifting && nitro < 1) nitro = Math.min(1, nitro + dt * 0.22 * (mine ? nitroCharge(workshop.parts) : 1));
    if (playMode === "taxi") {
      const before = workshop.tyres;
      workshop.tyres = Math.max(0, before - tyreWear(workshop.parts, player.speed, drifting, brake > 0, dt));
      if (before > 0 && workshop.tyres <= 0) shout("الكاوتش فرقع · غيّره من الصيانة", 1.8);
      else if (before >= 20 && workshop.tyres < 20) shout("الكاوتش قرّب يخلص", 1.3);
    }
    const wantBoost = (touchState.nitro || pressed("ShiftLeft") || pressed("ShiftRight")) && nitro > 0.04 && player.speed > 1;
    if (wantBoost) {
      if (!boosting) {
        shake = Math.max(shake, 0.14);
        if (passenger?.phase !== "sit") say("نيترو يا معلم!");
      }
      boosting = true;
      nitro = Math.max(0, nitro - (dt * 0.33) / (mine ? 1 + gains().nitro : 1));
      player.speed += stats.accel * 0.85 * dt;
    } else boosting = false;

    const carBox = player.kind === "car";
    if (carBox && gearbox === "auto") gear = autoGear(feltSpeed(player.speed));
    const pull = carBox && gearbox === "manual" ? gearFactor(feltSpeed(player.speed), gear) : 1;
    if (throttle > 0 && brake === 0) player.speed += stats.accel * pull * dt;
    else if (brake > 0) player.speed -= stats.brake * (drifting ? 0.45 : 1) * dt;
    else player.speed -= Math.sign(player.speed) * stats.drag * dt;
    if (Math.abs(player.speed) < 0.04 && throttle === 0) player.speed = 0;
    // On a bay the brake stops the vehicle and holds it, instead of rolling into reverse.
    if (playMode === "taxi" && brake > 0 && player.speed < 0) {
      const bay = bayHere();
      if ((bay && bay.id !== usedBay) || stopHere() >= 0 || riderHint) player.speed = 0;
    }
    if (carBox && gearbox === "manual" && player.speed > 0) {
      player.speed = Math.min(player.speed, gearCap(gear, feltSpeed(stats.max)) * tempoPace());
    }
    player.speed = clamp(player.speed, -4.2, nitroTop(stats.max, boosting));
    // Nobody drives off while the goods are being carried.
    if (handling || haggle || karta.wait > 0) player.speed = player.lat = 0;
    if (playMode === "taxi") {
      // However bad things get, the tuk can still reach the next station.
      const pace = Math.max(0.4, driveFactor(pedals() ? 100 : fuel, condition) * jobPace(job, taxiStep === "drop") * (hungry ? 0.78 : 1) * wearPace(workshop.tyres, pedals() ? 0 : workshop.oil)) * (1 - swimNow * (1 - SWIM.pace));
      player.speed = clamp(player.speed, -4.2 * pace, nitroTop(stats.max, boosting) * pace);
    }

    const ground = trackId === "ezba" ? nearestCourse(player.x, player.z, player.along) : null;
    const planks = !!ground && onPlanks(ground.s, COURSE.length);
    const dirtNow = ground ? dirtGrip(ground.side, ROAD_HALF, planks) : 1;
    if (planks && Math.abs(player.speed) > 1) rattle(dt);
    const speedFactor = clamp(Math.abs(player.speed) / 3.2, 0, 1);
    const hold = driverNow().swerveGrip;
    const grip = (gloom > 0.5 ? 1 : weatherId === "rainy" && playMode === "taxi" ? rainGrip(workshop.parts.tyres) : WEATHERS[weatherId].grip) * hold * (1 - swimNow * (1 - SWIM.grip)) * dirtNow;
    const reverse = player.speed >= 0 ? 1 : -1;
    player.yaw += steer * stats.turn * (1 - swimNow * (1 - SWIM.turn)) * hold * (drifting ? 1.25 : 1) * speedFactor * reverse * dt;
    if (drifting) {
      player.lat += steer * player.speed * 1.25 * dt;
      player.lat *= Math.exp(-1.7 * grip * dt);
      const riderOn = playMode === "taxi" && passenger?.phase === "sit";
      if (!riderOn && sayCd <= 0) say("يا سلام على اللفة يا معلم!");
    } else {
      // A quick tap of the wheel holds. A long hard turn at top speed lets the back go a little.
      slipNow = THREE.MathUtils.damp(slipNow, swimNow > 0.5 ? 0 : slipShare(steer, player.speed, stats.max), 2.6, dt);
      player.lat += steer * player.speed * (0.55 + 0.2 * slipNow) * dt;
      player.lat *= Math.exp(-gripHold(slipNow) * grip * grip * dt);
    }

    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const rx = Math.cos(player.yaw);
    const rz = -Math.sin(player.yaw);
    player.x += (fx * player.speed + rx * player.lat) * dt;
    player.z += (fz * player.speed + rz * player.lat) * dt;

    const hit = nearestCourse(player.x, player.z, player.along);
    if (passSquare(player)) {
      // In the opening between two roads there is no curb.
    } else if (ground && hit.side < 0 && !onPlanks(hit.s, COURSE.length)) {
      if (inCanal(hit.side, ROAD_HALF, false)) {
        fallIn(player);
        return;
      }
    } else if (Math.abs(hit.side) > ROAD_HALF - 0.55) {
      const excess = Math.abs(hit.side) - (ROAD_HALF - 0.55);
      const sign = Math.sign(hit.side) || 1;
      player.x -= hit.rx * sign * excess;
      player.z -= hit.rz * sign * excess;
      const intoWall = (-Math.sin(player.yaw) * hit.rx - Math.cos(player.yaw) * hit.rz) * sign;
      if (intoWall > 0.15) player.speed *= 0.96;
      if (intoWall > 0.1 && Math.abs(player.speed) > 4 && swimNow < 0.5) scrapeAt(player.x + hit.rx * sign * 0.7, player.z + hit.rz * sign * 0.7);
      player.lat *= 0.6;
      shake = Math.max(shake, 0.16);
      if (sayCd <= 0 && intoWall > 0.25) {
        if (swimNow > 0.5) shout("خليك بين العوّامات", 0.8);
        else {
          scratch(3);
          shout("حكّيت في الحيطة!", 0.7);
        }
        sayCd = 1.4;
      }
    }
    player.along = advanceAlong(player.along, nearestCourse(player.x, player.z, player.along).s);

    if (horn && hornCd <= 0) {
      hornLatch = false;
      if (playMode === "taxi" && taxiStep === "drop") tripHorned = true;
      cheer = 1.8;
      hornCd = 0.42;
      hornBtn?.classList.add("is-hot");
      window.setTimeout(() => hornBtn?.classList.remove("is-hot"), 280);
      hornSound();
      if (playMode === "taxi") {
        answerHorn(player);
        cheerWedding(player);
      }
    }

    for (const rival of rivals) {
      if (rival.along >= COURSE.length * laps - 2) {
        rival.done = true;
        rival.speed = 0;
        continue;
      }
      const here = nearestCourse(rival.x, rival.z, rival.along);
      const persona = rival.persona;
      const laneAim = rival.baseX + Math.sin(raceTime * 1.3 + rival.phase) * persona.swerve;
      const look = sampleAt(here.s + (ROAD_HALF < 6 ? 6 : 11));
      const offLane = Math.abs(here.side - laneAim);
      const aimX = look.x + look.rx * laneAim - rival.x;
      const aimZ = look.z + look.rz * laneAim - rival.z;
      const desired = offLane > 1.1 ? here.yaw : Math.atan2(-aimX, -aimZ);
      let dy = desired - rival.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      rival.yaw += clamp(dy, -persona.grip * dt, persona.grip * dt);
      let block = 1;
      const pack = [player, ...rivals];
      for (const other of pack) {
        if (!other || other === rival) continue;
        const gap = other.along - rival.along;
        if (gap > 0.4 && gap < 7 && Math.abs(other.x - rival.x) + Math.abs(other.z - rival.z) < 4.2) block = persona.block;
      }
      const burst = Math.sin(raceTime * 0.8 + rival.phase) > 0.82 ? persona.burst : 1;
      rival.speed = THREE.MathUtils.damp(rival.speed, rival.cruise * block * burst * chaseBoost(player.along - rival.along, aiLevel), 1.3, dt);
      const rfx = -Math.sin(rival.yaw);
      const rfz = -Math.cos(rival.yaw);
      rival.x += rfx * rival.speed * dt;
      rival.z += rfz * rival.speed * dt;
      const before = rival.along;
      const held = nearestCourse(rival.x, rival.z, rival.along);
      const limit = ROAD_HALF - 0.9;
      if (Math.abs(held.side) > limit) {
        const excess = Math.abs(held.side) - limit;
        const sign = Math.sign(held.side) || 1;
        rival.x -= held.rx * sign * excess;
        rival.z -= held.rz * sign * excess;
        rival.yaw = held.yaw;
      }
      rival.along = advanceAlong(rival.along, nearestCourse(rival.x, rival.z, rival.along).s);
      if (rival.along < before + dt * 0.35 && rival.cruise > 2) rival.stuck += dt;
      else rival.stuck = 0;
      if (rival.stuck > 0.7) {
        const back = sampleAt(rival.along + 4);
        rival.x = back.x + back.rx * rival.baseX;
        rival.z = back.z + back.rz * rival.baseX;
        rival.yaw = back.yaw;
        rival.speed = rival.cruise * 0.8;
        rival.stuck = 0;
      }
    }

    for (const hazard of hazards) hazard.hitCd = Math.max(0, hazard.hitCd - dt);
    for (const hazard of hazards) {
      if (hazard.kind !== "cat" || hazard.flee > 0) continue;
      const slide = Math.sin(raceTime * 1.7 + hazard.s) * 1.2;
      const point = sampleAt(hazard.s);
      hazard.x = point.x + point.rx * (hazard.side + slide);
      hazard.z = point.z + point.rz * (hazard.side + slide);
      hazard.mesh.position.set(hazard.x, 0, hazard.z);
      hazard.mesh.rotation.y = hazard.yaw + slide * 0.35;
    }
    const strike = (actor: Actor) => {
      for (const hazard of hazards) {
        // Food is up on the sidewalk, out of reach.
        if (hazard.hitCd > 0 || isFood(hazard.kind)) continue;
        const gap = Math.hypot(actor.x - hazard.x, actor.z - hazard.z);
        if (gap > actor.radius + hazard.radius) continue;
        hazard.hitCd = 0.7;
        if (hazard.kind === "cat") {
          hazard.flee = 1;
          const away = sampleAt(hazard.s);
          const sidewalk = Math.sign(hazard.side || 1) * (ROAD_HALF + 1.5);
          hazard.x = away.x + away.rx * sidewalk;
          hazard.z = away.z + away.rz * sidewalk;
          hazard.mesh.position.set(hazard.x, 0, hazard.z);
          actor.speed *= 0.88;
          if (actor === player) say("القطة في السكة!");
        } else if (hazard.kind === "bump") {
          actor.speed *= 0.78;
          actor.hop = 0.1;
          const weight = weightOf(actor);
          weight.bumpAt = -actor.spin * 0.36;
          weight.pitch.pace -= 0.9 * Math.min(1, Math.abs(actor.speed) / 7);
          if (actor === player) {
            scratch(4, true);
            shake = Math.max(shake, 0.3);
            say("مطب!");
          }
        }
      }
    };
    strike(player);
    for (const rival of rivals) strike(rival);

    launchGrace = Math.max(0, launchGrace - dt);
    if (launchGrace <= 0) {
    const racers = [player, ...rivals];
    for (let i = 0; i < racers.length; i++) {
      for (let j = i + 1; j < racers.length; j++) {
        const a = racers[i]!;
        const b = racers[j]!;
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        const dist = Math.hypot(dx, dz) || 0.0001;
        const min = a.radius + b.radius;
        if (dist >= min) continue;
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = min - dist;
        const aShare = a === player ? 0.62 : 0.5;
        a.x += nx * overlap * aShare;
        a.z += nz * overlap * aShare;
        b.x -= nx * overlap * (1 - aShare);
        b.z -= nz * overlap * (1 - aShare);
        if (a === player && !b.hit) {
          a.speed *= 0.7;
          b.speed *= 0.82;
          shake = Math.max(shake, 0.35);
          scratch(8);
          shout("خبطة!", 0.7);
          thud();
          b.hit = true;
        }
      }
    }
    }

    for (const rival of rivals) {
      const dx = player.x - rival.x;
      const dz = player.z - rival.z;
      if (Math.hypot(dx, dz) > player.radius + rival.radius + 0.4) rival.hit = false;
    }

    raceTime += dt;
    syncActor(player, dt, drifting ? steer * 1.7 : steer, boosting, drifting);
    driveEffects(player, dt, throttle > 0 && brake === 0, brake > 0, drifting);
    if (playMode === "taxi" && hungry) player.rider.head.rotation.x = 0.42;
    for (const rival of rivals) syncActor(rival, dt, 0);

    if (playMode === "taxi") {
      swerveRest = Math.max(0, swerveRest - dt);
      if (detectSwerve(swerve, steer, feltSpeed(me.speed), dt)) feelSwerve();
      runReply(dt);
      if (taxiStep === "drop" && passenger?.phase === "sit") {
        const stopping = Math.hypot(me.x - dropPad.position.x, me.z - dropPad.position.z) < 16 || !!bayHere();
        for (const event of senseRide(sense, { speed: feltSpeed(me.speed), steer, braking: brake > 0, boosting, drifting, stopping }, dt)) feelRide(event);
      }
      if (aboard().length > 0) {
        const stopping = stopHere(16) >= 0 || (!!micro && microNear < 18) || !!bayHere();
        for (const event of senseRide(sense, { speed: feltSpeed(me.speed), steer, braking: brake > 0, boosting, drifting, stopping }, dt)) feelRide(event);
      }
      updateTaxi(dt);
      if (taxiStep !== "line") drawParty();
    }
    if (playMode === "race" && me.along >= COURSE.length * laps - 3) finishRace();

    if (boostFlame) {
      boostFlame.visible = boosting;
      boostFlame.scale.set(1, 0.6 + nitro, 1 + (boosting ? 0.8 : 0));
    }
    nitroFill.style.width = `${Math.round(Math.min(1, nitro) * 100)}%`;
    nitroFill.classList.toggle("is-extra", nitro > 1);

    const ahead = racePlace(me.along, rivals, 0.6) - 1;
    crowdFocus.active = true;
    crowdFocus.x = me.x;
    crowdFocus.z = me.z;

    const lapNow = Math.min(laps, Math.floor(me.along / COURSE.length) + 1);
    const intoLap = me.along % COURSE.length;
    if (playMode === "taxi") {
      placeLabel.textContent = "الرصيد";
      placeEl.textContent = `${arabic(wallet)} ج`;
      const left = taxiStep === "drop" ? Math.round(Math.hypot(me.x - dropPad.position.x, me.z - dropPad.position.z)) : null;
      distEl.textContent =
        taxiStep === "shop"
          ? "ورشة"
          : taxiStep === "line"
            ? lineText
            : taxiStep === "gas"
            ? "بنزينة"
            : halting
              ? STOPS[halting].icon + " بيشتري"
            : handling
              ? `${job === "bicycle" ? (active && fareAge > 0 ? "بيسلّم" : "بيستلم") : active && fareAge > 0 ? "بينزّل" : "بيحمّل"}`
            : taxiStep === "alight"
              ? (haulJob() ? "اتسلّم" : "نزل")
              : taxiStep === "choose"
                ? "اختار"
                : left == null
                  ? `${arabic(Math.max(0, Math.ceil(taxiClock)))} ث`
                  : `${arabic(Math.max(0, Math.ceil(taxiClock)))} ث | ${arabic(left)} م`;
      fuelFill.style.width = `${Math.round(fuel)}%`;
      bodyFill.style.width = `${Math.round(condition)}%`;
      bodyFill.style.background = condition >= 55 ? "#3d9a4a" : condition >= 30 ? "#e07a32" : "#c8402f";
      foodFill.style.width = `${Math.round(food)}%`;
      foodFill.style.background = food >= FOOD_LOW ? "#e0a432" : "#c8402f";
      const bag = [stitch.count > 0 ? `🪡×${arabic(stitchTimes(stitch.count))}` : "", today ? today.icon : "", workshop.tyres < 20 ? "⭕ كاوتش" : "", pedals() || oilState(workshop.oil) === "ok" ? "" : oilState(workshop.oil) === "due" ? "🛢️ زيت" : "🔥 المكنة سخنت", fresh > 0 ? `🌲 ×${arabic(fresh)}` : "", errand ? "🛍️ طلبات" : "", patience > 0 ? "☕" : ""].filter(Boolean).join(" · ");
      if (bagEl.textContent !== bag) bagEl.textContent = bag;
      shiftEl.textContent = `${arabic(taxiDrops)} ${lineJob() ? "وصلوا" : "زبون"}${hungry ? " · جعان" : ""}`;
      comboEl.textContent = lineJob() ? `كسبت ${arabic(taxiMoney)} ج` 
        : `${ratings.length && !inTale() ? `⭐ ${average(ratings).toLocaleString("ar-EG")} | ` : ""}كومبو ×${combo.toLocaleString("ar-EG")}`;
      const clock = ramadan && isHurry(cityHour)
        ? `🌙 المدفع بعد ${arabic(secondsToIftar(cityHour))} ث`
        : `${rushNow ? `\u2066🔥×${arabic(RUSH_FARE)}\u2069 ` : ""}\u2066${shiftClock(Number.isFinite(shiftLeft) ? shiftLeft : shiftElapsed)}\u2069`;
      if (clockEl.textContent !== clock) clockEl.textContent = clock;
      clockEl.classList.toggle("is-low", shiftLeft < 60);
      clockEl.classList.toggle("is-rush", rushNow);
      dashboard.updateTarget(taxiMoney, shiftTarget, bonusPaid);
    } else {
    placeEl.textContent = String(ahead + 1);
    if (raceTime > 2) {
      const placeNow = ahead + 1;
      if (placeNow < lastPlace) {
        const passed = rivals.filter((rival) => rival.along < me.along).sort((a, b) => b.along - a.along)[0];
        if (passed?.name) say(`عدّيت ${passed.name}!`);
      } else if (placeNow > lastPlace) {
        const passer = rivals.filter((rival) => rival.along > me.along).sort((a, b) => a.along - b.along)[0];
        if (passer?.name) say(`${passer.name} عدّاك!`);
      }
      lastPlace = placeNow;
    }
    distEl.textContent = laps > 1 ? `ل${lapNow}/${laps} · ${Math.max(0, Math.round(intoLap))} م` : `${Math.max(0, Math.round(me.along))} م`;
    }
    speedEl.textContent = arabic(Math.round(Math.abs(me.speed) * 3.6));
    const showGears = me.kind === "car" && (phase === "race" || phase === "grid");
    gearBox.classList.toggle("is-hidden", !showGears);
    hud.classList.toggle("has-gears", showGears && gearbox === "manual");
    gearBox.classList.toggle("is-auto", gearbox !== "manual");
    if (showGears) gearEl.textContent = `${gearbox === "manual" ? "م" : "أ"}${arabic(gear)}`;
    trackEl.textContent = TRACKS[Math.floor(raceTime / 7) % TRACKS.length]!;
    streak.style.opacity = String(clamp((Math.abs(me.speed) - 7) / 12, 0, 0.55));
    drawRadar(me);

    const tall = camera.aspect < 0.8;
    const bus = me.kind === "bus";
    const near = dash.camera === "close" ? 0.66 : 1;
    const dist = near * ((bus ? 8.4 : job === "suv" ? 6.2 : me.kind === "car" ? 5.6 : 4.7)) + (tall ? 0.9 : 0) + Math.min(1.1, Math.abs(me.speed) * 0.06) - (boosting ? 0.35 : 0);
    const shoulder = 0.35;
    camDesired.set(me.x - fx * dist + rx * shoulder, ((tall ? 2.75 : 2.3) + (bus ? 1.75 : 0)) * (near < 1 ? 0.84 : 1), me.z - fz * dist + rz * shoulder);
    const inside = dash.camera === "cabin" && !handling?.own && !film;
    seatCabin(me, inside, steer, dt);
    const low = me.root.position.y;
    camDesired.y += low;
    if (inside) {
      const [ex, ey, ez] = EYES[cabinKind()];
      me.root.updateMatrixWorld();
      camera.position.copy(me.root.localToWorld(cabinEye.set(ex, ey, ez)));
      look.copy(me.root.localToWorld(cabinEye.set(ex * 0.5 - steer * 0.9, ey - (tall ? 1.9 : 1.25), ez - 12)));
    } else if (dash.camera === "hood") {
      // The driver's view, just behind the glass.
      const [ahead, high] = bus ? [2.75, 1.95] : job === "suv" ? [0.95, 1.5] : me.kind === "car" ? [1.0, 1.32] : me.kind === "tuktuk" ? [1.2, 1.3] : [0.75, 1.38];
      camera.position.set(me.x + fx * ahead, high + low, me.z + fz * ahead);
      look.set(me.x + fx * 14, high * 0.62 + low, me.z + fz * 14);
    } else {
      // While the goods are carried, the camera swings out so the shop is in the picture too.
      serveView = THREE.MathUtils.damp(serveView, handling?.own || halting ? 1 : 0, 3.2, dt);
      if (handling?.own || halting) camDesired.set(me.x - fx * (tall ? 7 : 5) - rx * 3.4, 3.5, me.z - fz * (tall ? 7 : 5) - rz * 3.4);
      // It falls back when the vehicle pulls away, and never so far that the vehicle gets lost.
      const size = dist / 4.9;
      let filmed: ReturnType<typeof highShot> | null = null;
      if (!handling && !halting && (dash.camera === "high" || dash.camera === "cine")) {
        const lateral = nearestCourse(me.x, me.z, me.along).side;
        cineAim = openSide(lateral, cineAim);
        cineSide = THREE.MathUtils.damp(cineSide, cineAim, 1.1, dt);
        filmed = dash.camera === "high" ? highShot(size, tall, me.speed) : cineShot(size, tall, cineSide, raceTime);
        camDesired.set(me.x - fx * filmed.back + rx * filmed.side, filmed.up + low, me.z - fz * filmed.back + rz * filmed.side);
      }
      camera.position.lerp(camDesired, 1 - Math.exp(-(4.2 + Math.abs(me.speed) * 0.22) * dt));
      const ahead = 6.5 * (1 - serveView);
      look.set(me.x + fx * ahead + rx * 1.3 * serveView, (tall ? 0.95 : 0.85) + low, me.z + fz * ahead + rz * 1.3 * serveView);
      if (filmed) look.set(me.x + fx * filmed.ahead + rx * filmed.aside, filmed.low + low, me.z + fz * filmed.ahead + rz * filmed.aside);
      shotView = filmed?.view ?? 0;
    }
    const roll = -steer * (inside ? 0.03 : 0.09) * speedFactor;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(look);
    const targetFov = inside ? (tall ? 84 : 66) + Math.min(5, Math.abs(me.speed) * 0.3) + (boosting ? 5 : 0) : viewAngle((dash.camera === "high" || dash.camera === "cine") && shotView ? shotView : tall ? 60 : 54, me.speed, boosting);
    camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-(boosting ? 4 : 2.5) * dt));
    if (film) aimFilm();
    camera.updateProjectionMatrix();
    placeTalk(dt);
    drawGoal();
    // Right in front of the lens the rival's sign would cover the road.
    const plate = poacher?.root.getObjectByName("rival-sign");
    if (plate && poacher) plate.visible = Math.hypot(poacher.x - camera.position.x, poacher.z - camera.position.z) > 7;
    const tremble = swimNow > 0.5 ? 0 : speedTremble(me.speed) * (boosting ? 1.5 : 1);
    if (tremble > 0) {
      camera.position.x += Math.sin(raceTime * 47) * tremble;
      camera.position.y += Math.sin(raceTime * 61) * tremble;
    }
    if (shake > 0) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake * 0.35;
      shake = Math.max(0, shake - dt);
    }

    updateSky(dt, player.x, player.z, player.yaw, phase === "race");
    // The same pedal brakes and reverses, so the white lamps take over once it rolls back.
    const backing = me.speed < -0.15;
    const braking = brake > 0 && !backing;
    tailMat.emissiveIntensity = braking ? 5.5 : 0.25 + night * 1.1;
    tailLamps?.set(braking, backing, night);

    crowdEnergy = Math.max(0, crowdEnergy - dt);
    if (finishedOnce) {
      if (engineGain) engineGain.gain.value = 0.0001;
      if (windGain) windGain.gain.value = 0.0001;
      if (skidGain) skidGain.gain.value = 0.0001;
      if (crowdGain) crowdGain.gain.value = 0.0001;
    } else if (engineOsc && engineOsc2 && engineFilter && engineGain && windGain && skidGain && crowdGain) {
      const kind = player.kind;
      const spd = feltSpeed(Math.abs(player.speed));
      const base = kind === "bus" ? 36 : kind === "car" ? 46 : kind === "moto" ? 82 : kind === "scooter" ? 96 : kind === "tuktuk" ? 62 : 0;
      if (kind === "bicycle") {
        engineGain.gain.value = 0.0001;
      } else {
        // The pedal lifts the note at once, and a gear change lets it fall and climb again.
        const pedal = throttle > 0 && brake === 0 ? 1 : 0;
        const top = feltSpeed(Math.max(6, taxiKit().stats.max));
        const box = kind === "car" ? clamp((spd - (gear > 1 ? gearCap(gear - 1, top) * 0.72 : 0)) / Math.max(2, gearCap(gear, top) - (gear > 1 ? gearCap(gear - 1, top) * 0.72 : 0)), 0, 1) : clamp(spd / top, 0, 1.2);
        revs = THREE.MathUtils.damp(revs, clamp(box * 0.78 + pedal * 0.24 + (boosting ? 0.2 : 0), 0, 1.3), pedal ? 7 : 4, dt);
        const shake = Math.sin(raceTime * 38) * (1 - Math.min(1, spd / 3)) * 1.4;
        engineOsc.frequency.value = base * (1 + revs * (kind === "car" || kind === "bus" ? 1.75 : 2)) + shake;
        engineOsc2.frequency.value = base * 2 * (1 + revs * 1.2);
        engineFilter.frequency.value = 210 + revs * 900 + pedal * 180;
        engineGain.gain.value = 0.015 + revs * 0.026 + pedal * 0.008;
      }
      windGain.gain.value = Math.min(0.028, spd * 0.0016) + WEATHERS[weatherId].noise;
      const skidding = (brake > 0 && spd > 3) || (Math.abs(steer) > 0.65 && spd > 8);
      skidGain.gain.value = skidding ? 0.035 : 0.0001;
      crowdGain.gain.value = 0.004 + crowdEnergy * 0.028;
    }

    layoutPeople();
  }

  void loadAssets("", (share) => {
    loadingFill.style.width = `${Math.round(share * 100)}%`;
    loadingText.textContent = `${arabic(Math.round(share * 100))}٪`;
  }).then((ready) => {
    if (!running) return;
    assets = ready;
    if (ready.people.size) cast = new Cast(scene, ready.people);
    if (ready.sky) {
      useSky(ready.sky);
    }
    dropShowcase();
    fillStreet();
    loading.classList.add("is-hidden");
    offerGift();
  });

  let acc = 0;
  let last = performance.now();
  let running = true;

  let fps = 60;
  let lookTime = 0;
  let lookFrames = 0;
  /** Seconds of driving that the phone has not cooled down from yet. */
  let driven = 0;

  function useDetail() {
    renderer.setPixelRatio(drawRatio());
    bloom?.fit();
    castRoom = roomFor();
    setView();
    // The first moments after a change are spent on the change itself.
    lookTime = -0.7;
    lookFrames = 0;
  }

  /** Watches real driving only: a menu, a pause or a phone that was asleep says nothing about the street. */
  function watchSpeed(took: number) {
    if (pickedQuality || phase !== "race" || took > 1) {
      // The first seconds of a drive are spent getting things ready, so they do not count.
      lookTime = -3;
      lookFrames = 0;
      return;
    }
    lookTime += took;
    if (lookTime <= 0) return;
    lookFrames += 1;
    if (lookTime < DETAIL_LOOK) return;
    // Thirty a second is all that the saver asks for, so it counts as full speed.
    const next = tuneUnder(detail, (lookFrames / lookTime) * (cool ? 2 : 1), warmTop(driven, cool));
    lookTime = lookFrames = 0;
    const moved = next.level !== detail.level;
    detail = next;
    if (!moved) return;
    useDetail();
    try {
      localStorage.setItem(DETAIL_KEY, String(detail.level));
    } catch {
      /* ignore quota */
    }
  }

  function frame(now: number) {
    if (!running) return;
    const driving = phase === "race" || phase === "grid";
    if (now - last < frameGap(driving ? "drive" : phase === "paused" ? "still" : "calm", cool)) return;
    driven = warmth(driven, (now - last) / 1000, phase === "race");
    watchSpeed((now - last) / 1000);
    const delta = Math.min(0.1, (now - last) / 1000);
    last = now;
    fps += (1 / Math.max(0.001, delta) - fps) * 0.08;
    acc += delta;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      tick(STEP);
      acc -= STEP;
      steps++;
    }
    moveStreet(phase === "paused" ? 0 : delta);
    animatePeople(delta);
    radio.update(delta, phase === "race" && !finishedOnce ? dash.radio : "off");
    if (bloom) {
      renderer.info.autoReset = false;
      renderer.info.reset();
      bloom.render(night);
    } else renderer.render(scene, camera);
    if (showPerf) {
      const info = renderer.info.render;
      perf.textContent = `${Math.round(fps)} fps · ${pickedQuality ? "" : `درجة ${arabic(detail.level + 1)}/${arabic(DETAIL.length)} · `}${info.calls} رسم · ${Math.round(info.triangles / 1000)} ألف مثلث`;
    }
    (window as unknown as { __racePerf?: { fps: number; calls: number; triangles: number } }).__racePerf = {
      fps: Math.round(fps),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    };
  }
  renderer.setAnimationLoop(frame);

  function resize() {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    viewW = w;
    viewH = h;
    renderer.setSize(w, h, false);
    photoBox.fit();
    bloom?.fit();
  }
  resize();
  const ro = new ResizeObserver(() => resize());
  ro.observe(host);

  const leaving = mountQuit(host, {
    leave: () => {
      if (phase !== "menu") pauseSheet.querySelector<HTMLButtonElement>("[data-act='quit']")!.click();
      keepStory();
      keepLegend();
      saveRig();
    },
    sleep: () => {
      backKey.dispose();
      running = false;
      renderer.setAnimationLoop(null);
      hush();
      void audioCtx?.suspend();
    },
  });
  menu.querySelector("[data-act='exit']")!.addEventListener("click", () => leaving.ask(false));
  pauseSheet.querySelector("[data-act='exit']")!.addEventListener("click", () => leaving.ask(true));

  /** One step back, the way the phone's back button means it. False when there is nowhere left to go but out. */
  function goBack() {
    if (leaving.back() || photoBox.back() || closeBoard() || saveSheet.back()) return true;
    if (!notesSheet.classList.contains("is-hidden")) {
      closeNotes();
      return true;
    }
    if (!giftSheet.classList.contains("is-hidden")) {
      giftSheet.classList.add("is-hidden");
      return true;
    }
    if (openBay) {
      serviceSheet.querySelector<HTMLButtonElement>("[data-act='cancel']")?.click();
      return true;
    }
    if (garageOpen) {
      closeGarage();
      return true;
    }
    if (!lifeSheet.classList.contains("is-hidden")) {
      lifeSheet.classList.add("is-hidden");
      lifeSheet.innerHTML = "";
      paintPlayer();
      return true;
    }
    if (phase === "race" || phase === "grid" || phase === "paused") {
      togglePause();
      return true;
    }
    if (phase === "done") {
      returnToMenu();
      return true;
    }
    if (inTale()) {
      leaveStory();
      return true;
    }
    if (menu.dataset.tab === "rise") {
      showTab("shift");
      return true;
    }
    if (menu.dataset.page !== "home") {
      showPage(stepFrom(menu.dataset.page ?? "", -1, openStage()));
      return true;
    }
    return false;
  }
  // The Android shell asks here first. A browser has its own way to hear the button.
  (window as unknown as { kefahBack?: () => boolean }).kefahBack = goBack;
  const backKey = mountBackKey(host, goBack);
  disposables.push(backKey);

  type Shell = { share?: (text: string) => void; openPrivacy?: () => void };
  const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
  menu.querySelector(".privacy")!.addEventListener("click", (event) => {
    if (!shell?.openPrivacy) return;
    event.preventDefault();
    shell.openPrivacy();
  });

  // --- Trouble is written down on the phone, and sent only by the player's own hand.
  const readLocal = (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const writeLocal = (key: string, value: string | null) => {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      /* ignore quota */
    }
  };
  let notes = readNotes(readLocal(NOTES_KEY));
  const doingNow = () => `${phase} ${job} ${trackId}`;
  const note = (what: unknown, where: unknown, doing = doingNow()) => {
    notes = addNote(notes, { what, where, doing });
    writeLocal(NOTES_KEY, JSON.stringify(notes));
  };
  const onError = (event: ErrorEvent) => note(event.message, event.error instanceof Error ? event.error.stack : `${event.filename}:${event.lineno}`);
  const onRejection = (event: PromiseRejectionEvent) => note(event.reason instanceof Error ? event.reason.message : event.reason, event.reason instanceof Error ? event.reason.stack : "");
  const onLost = () => note("graphics context lost", "");
  // The pictures come back by themselves, but the reflections were painted on the graphics card and are painted again.
  disposables.push(
    mountPictureGuard(host, canvas, {
      lost: () => {
        if (phase === "race" || phase === "grid") togglePause();
        if (!inTale()) saveRig();
      },
      back: () => {
        Object.assign(envMaps, makeEnvs());
        disposables.push(envMaps.day, envMaps.sunset, envMaps.night);
        scene.environment = null;
        if (envSky) useSky(envSky);
        applyAtmosphere();
        renderer.shadowMap.needsUpdate = true;
      },
    }),
  );
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  canvas.addEventListener("webglcontextlost", onLost);
  disposables.push({
    dispose: () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      canvas.removeEventListener("webglcontextlost", onLost);
    },
  });
  // The mark is up only while a shift is on the screen. Finding it at the start means the game was cut off in the middle.
  const cutOff = readLocal(RUN_KEY);
  if (cutOff) {
    note("closed in the middle of a shift", "", cutOff);
    menu.querySelector(".crash-card")!.classList.remove("is-hidden");
  }
  let marked = !!cutOff;
  const markRun = () => {
    const on = phase === "race" && !document.hidden;
    if (on === marked) return;
    marked = on;
    writeLocal(RUN_KEY, on ? doingNow() : null);
  };
  const unmark = () => {
    marked = false;
    writeLocal(RUN_KEY, null);
  };
  document.addEventListener("visibilitychange", markRun);
  window.addEventListener("pagehide", unmark);
  const markTimer = window.setInterval(markRun, 1000);
  disposables.push({
    dispose: () => {
      window.clearInterval(markTimer);
      document.removeEventListener("visibilitychange", markRun);
      window.removeEventListener("pagehide", unmark);
      unmark();
    },
  });

  const notesSheet = document.createElement("div");
  notesSheet.className = "notes-sheet is-hidden";
  notesSheet.setAttribute("role", "dialog");
  notesSheet.setAttribute("aria-label", "تقارير الأعطال");
  notesSheet.innerHTML =
    "<div class='notes-card'><b>تقارير الأعطال</b><p>ده كل اللي هيتبعت، ومفيهوش اسمك ولا مكانك. مش هيخرج من الموبايل غير لما تدوس «ابعت» وتختار تبعته لمين.</p><pre dir='ltr'></pre>" +
    "<div><button type='button' data-n='send'>ابعت التقرير</button><button type='button' data-n='clear'>امسح التقارير</button><button type='button' data-n='close'>ارجع</button></div></div>";
  host.append(notesSheet);
  const notesNow = () => {
    const gl = renderer.getContext();
    const chip = gl.getExtension("WEBGL_debug_renderer_info");
    return reportText(notes, {
      version: `${GAME_VERSION}${shell ? " app" : " web"}`,
      phone: navigator.userAgent,
      gpu: String(gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
      screen: `${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}`,
      drawing: `${pickedQuality ? quality : `auto ${detail.level}`}, ${Math.round(fps)} fps`,
    });
  };
  function openNotes() {
    notesSheet.querySelector("pre")!.textContent = notesNow();
    notesSheet.classList.remove("is-hidden");
  }
  const saveSheet = mountSaveSheet(host, { keep: saveRig, freeze: () => (frozen = true) });
  const closeNotes = () => notesSheet.classList.add("is-hidden");
  const hideCrash = () => menu.querySelector(".crash-card")!.classList.add("is-hidden");
  menu.querySelectorAll("[data-act='notes']").forEach((button) => button.addEventListener("click", openNotes));
  menu.querySelector("[data-act='notes-no']")!.addEventListener("click", hideCrash);
  menu.querySelector("[data-act='move']")!.addEventListener("click", saveSheet.open);
  notesSheet.querySelector("[data-n='close']")!.addEventListener("click", closeNotes);
  notesSheet.querySelector("[data-n='clear']")!.addEventListener("click", () => {
    notes = [];
    writeLocal(NOTES_KEY, null);
    hideCrash();
    openNotes();
  });
  notesSheet.querySelector<HTMLButtonElement>("[data-n='send']")!.addEventListener("click", async (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    const text = notesSheet.querySelector("pre")!.textContent ?? "";
    try {
      if (shell?.share) shell.share(text);
      else if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        button.textContent = "اتنسخ. الزقه في رسالة";
      }
      hideCrash();
    } catch {
      /* the player changed their mind */
    }
  });

  // --- The gift of the day
  let gift = readGift(readLocal(GIFT_KEY));
  const giftSheet = document.createElement("div");
  giftSheet.className = "notes-sheet gift-sheet is-hidden";
  giftSheet.setAttribute("role", "dialog");
  giftSheet.setAttribute("aria-label", "هدية النهارده");
  host.append(giftSheet);
  const giftBox = menu.querySelector<HTMLElement>("#gift-card")!;
  let giftShown = "";

  function paintGift() {
    const now = giftToday(gift);
    giftBox.innerHTML = now
      ? `<button type="button" class="gift-row"><i aria-hidden="true">🎁</i><b>هدية النهارده مستنياك</b><small>اليوم ${arabic(now.index + 1)} من ${arabic(GIFTS.length)}</small></button>`
      : "";
    giftBox.querySelector("button")?.addEventListener("click", openGift);
  }

  const giftWorth = (one: (typeof GIFTS)[number]) => `${arabic(one.cash)} ج${one.extra === "fuel" ? " + بنزين" : one.extra === "fix" ? " + صيانة" : ""}`;
  function openGift() {
    const now = giftToday(gift);
    if (!now) return;
    const one = GIFTS[now.index]!;
    giftSheet.innerHTML =
      `<div class="notes-card"><b>هدية كل يوم</b><p>${now.missed > 0 && gift.step > 0 && gift.step < GIFTS.length ? "وحشتنا! الأيام اللي فاتتك رجّعت الهدية لورا، وتقدر تعوّضها." : "ارجع بكرة تلاقي أكبر منها."}</p>` +
      `<ol>${GIFTS.map((item, i) => `<li class="${i < now.index ? "is-done" : i === now.index ? "is-now" : ""}"><small>يوم ${arabic(i + 1)}</small><i aria-hidden="true">${i < now.index ? "✅" : item.icon}</i><b>${giftWorth(item)}</b></li>`).join("")}</ol>` +
      `<button type="button" class="gift-take">خد ${one.name} · ${giftWorth(one)}</button></div>`;
    giftSheet.classList.remove("is-hidden");
    giftSheet.querySelector("button")!.addEventListener("click", () => {
      const taken = takeGift(gift);
      giftSheet.classList.add("is-hidden");
      if (!taken || inTale()) return;
      gift = taken.state;
      writeLocal(GIFT_KEY, JSON.stringify(gift));
      wallet += taken.gift.cash;
      if (taken.gift.extra === "fuel") fuel = 100;
      if (taken.gift.extra === "fix") condition = 100;
      saveRig();
      ensureAudio();
      finishCheer();
      paintGift();
      paintGarage();
      paintPlayer();
      shout(`+${arabic(taken.gift.cash)} ج · ${taken.gift.name}`, 2.2);
    });
  }

  /** Comes up by itself once a day, on a quiet menu, and never for someone who has not driven yet. */
  function offerGift() {
    paintGift();
    paintRamadan();
    const today = dayKey();
    if (giftShown === today || phase !== "menu" || inTale() || openStage() === 0 || !giftToday(gift)) return;
    if (!loading.classList.contains("is-hidden") || !menu.querySelector(".crash-card")!.classList.contains("is-hidden")) return;
    if (garageOpen || !lifeSheet.classList.contains("is-hidden") || !notesSheet.classList.contains("is-hidden")) return;
    giftShown = today;
    openGift();
  }
  paintGift();
  const onReturn = () => {
    if (!document.hidden) offerGift();
  };
  document.addEventListener("visibilitychange", onReturn);
  disposables.push({ dispose: () => document.removeEventListener("visibilitychange", onReturn) });

  const wide = mountLandscape(host, () => {
    if (phase === "race" || phase === "grid") togglePause();
  });
  disposables.push(wide);
  menu.querySelector("[data-act='start']")!.addEventListener("click", wide.play);

  function shiftBy(dir: number) {
    if (!player || player.kind !== "car" || gearbox !== "manual") return;
    if (phase !== "race" && phase !== "grid") return;
    gear = shiftGear(gear, dir);
    gearEl.textContent = `م${gear}`;
  }

  function syncGearMenu() {
    const carOn = (playMode === "taxi" && (job === "car" || job === "suv")) || (playMode !== "taxi" && vehicle === "car");
    menu.querySelector("#gearbox")?.classList.toggle("is-hidden", !carOn);
  }

  function togglePerf() {
    showPerf = !showPerf;
    perf.classList.toggle("is-hidden", !showPerf);
    menu.querySelector("[data-act='perf']")!.setAttribute("aria-pressed", String(showPerf));
  }
  menu.querySelector("[data-act='perf']")!.addEventListener("click", togglePerf);

  const coolKey = menu.querySelector<HTMLButtonElement>("[data-act='cool']")!;
  const paintCoolKey = () => {
    coolKey.textContent = cool ? "توفير البطارية: شغال" : "توفير البطارية: مقفول";
    coolKey.setAttribute("aria-pressed", String(cool));
  };
  coolKey.addEventListener("click", () => {
    cool = !cool;
    writeLocal(COOL_KEY, cool ? "on" : "off");
    if (!pickedQuality) detail = tuneUnder(detail, 50, warmTop(driven, cool));
    useDetail();
    paintCoolKey();
  });
  paintCoolKey();

  const cameraKey = menu.querySelector<HTMLButtonElement>("[data-act='camera']")!;
  const paintCameraKey = () => (cameraKey.textContent = `الكاميرا: ${CAMERA_NAMES[dash.camera]}`);
  cameraKey.addEventListener("click", () => {
    dash.camera = CAMERAS[(CAMERAS.indexOf(dash.camera) + 1) % CAMERAS.length]!;
    writeLocal("hara-camera", dash.camera);
    dashboard.paint();
    paintCameraKey();
  });
  paintCameraKey();
  const haggleKey = menu.querySelector<HTMLButtonElement>("[data-act='haggle']")!;
  const paintHaggleKey = () => {
    haggleKey.textContent = haggling ? "الفصال مع الزباين: شغال" : "الفصال مع الزباين: مقفول";
    haggleKey.setAttribute("aria-pressed", String(haggling));
  };
  haggleKey.addEventListener("click", () => {
    haggling = !haggling;
    writeLocal(HAGGLE_KEY, haggling ? "on" : "off");
    paintHaggleKey();
  });
  paintHaggleKey();

  const buzzKey = menu.querySelector<HTMLButtonElement>("[data-act='buzz']")!;
  const paintBuzzKey = () => {
    buzzKey.textContent = haptics.on ? "اهتزاز الموبايل: شغال" : "اهتزاز الموبايل: مقفول";
    buzzKey.setAttribute("aria-pressed", String(haptics.on));
  };
  buzzKey.classList.toggle("is-hidden", !haptics.possible);
  buzzKey.addEventListener("click", () => {
    haptics.toggle();
    paintBuzzKey();
  });
  paintBuzzKey();

  const bloomKey = menu.querySelector<HTMLButtonElement>("[data-act='bloom']")!;
  const setBloom = (on: boolean) => {
    bloom?.dispose();
    bloom = on ? makeBloom(renderer, scene, camera, quality !== "low") : null;
    if (!on) renderer.info.autoReset = true;
    bloomKey.textContent = on ? "توهج اللمبات: شغال" : "توهج اللمبات: مقفول · للموبايل القوي";
    bloomKey.setAttribute("aria-pressed", String(on));
  };
  bloomKey.addEventListener("click", () => {
    setBloom(!bloom);
    writeLocal(BLOOM_KEY, bloom ? "on" : "off");
  });
  setBloom(readLocal(BLOOM_KEY) === "on");
  disposables.push({ dispose: () => bloom?.dispose() });

  const ramadanKey = menu.querySelector<HTMLButtonElement>("[data-act='ramadan']")!;
  function paintRamadan() {
    ramadanKey.textContent = `أجواء رمضان: ${{ auto: "في ميعادها", on: "شغالة", off: "مقفولة" }[ramadanChoice]}`;
    const row = menu.querySelector(".ramadan-row")!;
    const next = nextPrize(lanterns.count);
    row.classList.toggle("is-hidden", !ramadan);
    row.textContent = `🌙 رمضان كريم · ${arabic(lanterns.count)}${next ? ` من ${arabic(next.at)} ${next.at > 10 ? "فانوس" : "فوانيس"} لجايزة ${arabic(next.cash)} ج` : ` فانوس، وأخدت الـ${arabic(LANTERN_PRIZES.length)} جوايز`}`;
  }
  ramadanKey.addEventListener("click", () => {
    ramadanChoice = RAMADAN_CHOICES[(RAMADAN_CHOICES.indexOf(ramadanChoice) + 1) % RAMADAN_CHOICES.length]!;
    writeLocal(RAMADAN_KEY, ramadanChoice);
    const was = ramadan;
    ramadan = ramadanOn(ramadanChoice);
    if (was !== ramadan) buildCity();
    paintRamadan();
  });
  paintRamadan();

  function onKeyDown(e: KeyboardEvent) {
    if (e.code === "F3") {
      e.preventDefault();
      togglePerf();
      return;
    }
    if (e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) goBack();
      return;
    }
    if (e.code === "KeyP" && !e.repeat) {
      if (closeBoard()) return;
      e.preventDefault();
      togglePause();
      return;
    }
    if (e.code === "KeyM" && !e.repeat) setMuted(!muted);
    if (haggle && !e.repeat) {
      const move = ({ Digit1: "agree", Digit2: "middle", Digit3: "firm" } as const)[e.code as "Digit1"];
      if (move) answerHaggle(move);
    }
    if (e.code === "KeyQ" && !e.repeat) shiftBy(-1);
    if (e.code === "KeyE" && !e.repeat) shiftBy(1);
    if ((e.code === "Space" || e.code === "KeyH") && !e.repeat) hornLatch = true;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
  }
  function onKeyUp(e: KeyboardEvent) {
    keys.delete(e.code);
  }
  function onBlur() {
    dropKeys();
  }
  /** Lets go of every key and pedal. */
  function dropKeys() {
    keys.clear();
    touchState.throttle = 0;
    touchState.brake = 0;
    touchState.left = false;
    touchState.right = false;
    touchState.horn = false;
    touchState.nitro = false;
  }
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  function bindHold(button: HTMLButtonElement, apply: (down: boolean) => void) {
    const down = (e: PointerEvent) => {
      e.preventDefault();
      try {
        button.setPointerCapture(e.pointerId);
      } catch {
        /* the press still counts */
      }
      apply(true);
    };
    const up = (e: PointerEvent) => {
      e.preventDefault();
      apply(false);
    };
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointercancel", up);
  }

  touch.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
    const act = button.dataset.act;
    if (act === "throttle") bindHold(button, (d) => (touchState.throttle = d ? 1 : 0));
    if (act === "brake") bindHold(button, (d) => (touchState.brake = d ? 1 : 0));
    if (act === "left") bindHold(button, (d) => (touchState.left = d));
    if (act === "right") bindHold(button, (d) => (touchState.right = d));
    if (act === "horn") bindHold(button, (d) => {
      touchState.horn = d;
      if (d) hornLatch = true;
    });
    if (act === "nitro") bindHold(button, (d) => (touchState.nitro = d));
    if (act === "gear-up") button.addEventListener("pointerdown", (event) => { event.preventDefault(); shiftBy(1); });
    if (act === "gear-down") button.addEventListener("pointerdown", (event) => { event.preventDefault(); shiftBy(-1); });
  });

  function loadRoad(id: string, sky: WeatherId) {
    const next = RACE_TRACKS.find((track) => track.id === id) ?? RACE_TRACKS[0]!;
    weatherId = sky;
    if (next.id !== trackId) {
      layRoad(next);
      previewT = 0;
      buildCity();
    }
    weather.set(weatherId, quality === "low");
    soakRoad();
    applyAtmosphere();
  }

  function paintChoices() {
    const tracks = menu.querySelector<HTMLElement>("#tracks");
    const shapes = menu.querySelector<HTMLElement>("#variants");
    if (!tracks || !shapes) return;
    tracks.innerHTML = RACE_TRACKS.map((track) => {
      const on = track.id === trackId ? " selected" : "";
      return `<button type="button" class="choice${on}" data-track="${track.id}"><img src="${menuPicture(`road-${track.id}`)}" alt="" width="126" height="72"><b>${track.name}</b><small>${track.detail}</small></button>`;
    }).join("");
    shapes.innerHTML = variantsOf(vehicle)
      .map((item) => {
        const on = item.id === variantId ? " selected" : "";
        const km = Math.round(item.stats.max * 3.6);
        const hex = "#" + item.paint.toString(16).padStart(6, "0");
        return `<button type="button" class="choice${on}" data-variant="${item.id}"><i class="dot" style="background:${hex}"></i><b>${item.name}</b><small>${km} كم/س</small></button>`;
      })
      .join("");
    tracks.querySelectorAll<HTMLButtonElement>("[data-track]").forEach((button) => {
      button.addEventListener("click", () => {
        const next = RACE_TRACKS.find((track) => track.id === button.dataset.track);
        if (!next) return;
        if (!fitsRoad(next.id, job)) {
          shout("المدق ضيق | خد توك توك أو تروسيكل أو جيب أو سكوتر أو عجلة", 2.6);
          return;
        }
        loadRoad(next.id, weatherId);
        keepLook({ track: next.id });
        paintChoices();
        paintPlayer();
        showBest();
      });
    });
    shapes.querySelectorAll<HTMLButtonElement>("[data-variant]").forEach((button) => {
      button.addEventListener("click", () => {
        variantId = button.dataset.variant || variantId;
        paintChoices();
        dropShowcase();
        showBest();
      });
    });
  }

  menu.querySelectorAll<HTMLButtonElement>("[data-vehicle]").forEach((button) => {
    button.addEventListener("click", () => {
      vehicle = (button.dataset.vehicle as VehicleId) || "tuktuk";
      const first = variantsOf(vehicle)[0];
      if (first && variantById(variantId).family !== vehicle) variantId = first.id;
      menu.querySelectorAll("[data-vehicle]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      paintChoices();
      dropShowcase();
      showBest();
      syncGearMenu();
    });
  });
  paintChoices();
  const jobHint = menu.querySelector<HTMLElement>("[data-k='job-hint']");
  const JOB_HINTS = {
    tuk: "اقف جنب الزبون عشان يركب، ووصّله قبل ما وقته يخلص.",
    cargo: "حمّل البضاعة في الصندوق ووصّلها سليمة.",
    bus: "اقف تماماً في المحطة الملوّنة: الباب يفتح، والنازل يدفع، والواقف يركب. لون الراكب هو لون محطته.",
    micro: "أي حد يشاورلك اقف جنبه وحمّله. ولما حد يقول «على جنب» اقف على اليمين عند العلامة ينزل ويدفع.",
    car: "زي التوكتوك بس أهدى وأتقل.",
    suv: "عالية وقوية وأجرتها أعلى بـ ٣٥٪. اختار لونها من فوق.",
    bicycle: "أوردرات خفيفة، من غير بنزين ولا زيت.",
    scooter: "راكب واحد يقعد وراك: السواقة توصّل بنات، والسواق يوصّل ولاد.",
  };
  const suvBox = menu.querySelector<HTMLElement>("#suv-paints")!;
  const paintJob = () => {
    suvBox.classList.toggle("is-hidden", job !== "suv");
    suvBox.innerHTML = VARIANTS.filter((item) => isSuv(item.id))
      .map((item) => `<button type="button" class="choice${item.id === suvId ? " selected" : ""}" aria-pressed="${item.id === suvId}" data-suv="${item.id}"><i class="dot" style="background:#${item.paint.toString(16).padStart(6, "0")}"></i><b>${item.name.replace("جيب ", "")}</b></button>`)
      .join("");
    suvBox.querySelectorAll<HTMLElement>("[data-suv]").forEach((el) =>
      el.addEventListener("click", () => {
        suvId = el.dataset.suv!;
        writeLocal(SUV_KEY, suvId);
        paintJob();
      }),
    );
    if (jobHint) jobHint.textContent = `${JOB_HINTS[job]}`;
  };
  const nameBox = menu.querySelector<HTMLInputElement>("#driver-name")!;
  /** Draws a row of choices and reports the picked one. */
  const chips = (id: string, list: Array<{ id: string; html: string }>, on: string, pick: (id: string) => void) => {
    const box = (menu.querySelector<HTMLElement>(id) ?? boardSheet.querySelector<HTMLElement>(id))!;
    box.innerHTML = list.map((item) => `<button type="button" class="choice${item.id === on ? " selected" : ""}" aria-pressed="${item.id === on}" data-pick="${item.id}">${item.html}</button>`).join("");
    box.querySelectorAll<HTMLElement>("[data-pick]").forEach((el) => el.addEventListener("click", () => pick(el.dataset.pick!)));
  };

  function paintPlayer() {
    paintJob();
    const at = menu.querySelector<HTMLElement>("#drivers")!.scrollLeft;
    chips(
      "#drivers",
      DRIVERS.map((driver) => ({ id: driver.id, html: `${portrait(dressed(driver, picks))}<span><b>${driver.name.replace("الأسطى ", "")}</b><small>${driver.perk}</small></span>` })),
      profile.driverId,
      (id) => {
        profile.driverId = id;
        rider = driverNow().gender;
        saveRig();
        paintPlayer();
      },
    );
    menu.querySelector<HTMLElement>("#drivers")!.scrollLeft = at;
    const mine = activeDriver(profile);
    const rack = menu.querySelector<HTMLElement>("#shirts")!;
    rack.innerHTML =
      "<span>لون التيشيرت</span>" +
      [{ color: mine.shirt, name: "الأصلي" }, ...SHIRT_RACK]
        .map((item) => {
          const on = (picks.shirts[mine.id] ?? mine.shirt) === item.color;
          return `<button type="button" class="${on ? "selected" : ""}" aria-pressed="${on}" aria-label="${item.name}" data-shirt="${item.color}"><i style="background:#${item.color.toString(16).padStart(6, "0")}"></i></button>`;
        })
        .join("");
    rack.querySelectorAll<HTMLElement>("[data-shirt]").forEach((el) =>
      el.addEventListener("click", () => {
        const color = Number(el.dataset.shirt);
        keepLook({ shirts: { ...picks.shirts, [mine.id]: color === mine.shirt ? undefined : color } });
        paintPlayer();
      }),
    );
    if (document.activeElement !== nameBox) nameBox.value = profile.customName;
    for (const box of ["#minutes", "#board-minutes"]) chips(
      box,
      SHIFT_CHOICES.map((minutes) => ({ id: String(minutes), html: minutes ? `<b>${arabic(minutes)}</b><small>${minutes > 10 ? "دقيقة" : "دقايق"}</small>` : "<b>∞</b><small>مفتوحة</small>" })),
      String(profile.shiftMinutes),
      (id) => {
        profile.shiftMinutes = Number(id) as ShiftMinutes;
        saveRig();
        paintPlayer();
      },
    );
    const target = targetAt(shiftTargetFor(profile.shiftMinutes, job, stageFor(earned).level), tempoPace());
    menu.querySelector("[data-k='target-hint']")!.textContent = `الهدف ${arabic(target)} ج | بونص ${arabic(Math.round(target * 0.25))} عند ٧٠٪`;
    chips(
      "#weathers",
      Object.values(WEATHERS).map((item) => ({ id: item.id, html: `<i aria-hidden="true">${item.icon}</i><b>${item.label}</b><small>${item.note}</small>` })),
      weatherId,
      (id) => {
        weatherId = id as WeatherId;
        keepLook({ weather: weatherId });
        weather.set(weatherId, quality === "low");
        soakRoad();
        applyAtmosphere();
        paintPlayer();
      },
    );
    const minutes = profile.shiftMinutes ? `${arabic(profile.shiftMinutes)} ${profile.shiftMinutes > 10 ? "دقيقة" : "دقايق"}` : "وردية مفتوحة";
    menu.querySelector("[data-k='plan']")!.textContent = `${RIDE_TITLES[job]} | ${RACE_TRACKS.find((track) => track.id === trackId)?.name ?? ""} | ${minutes}`;
    menu.querySelector("[data-k='ride-name']")!.textContent = RIDE_TITLES[job];
    menu.querySelector("[data-k='road-name']")!.textContent = RACE_TRACKS.find((track) => track.id === trackId)?.name ?? "";
    paintReady();
    menu.querySelector("[data-k='weather-note']")!.textContent = `${RACE_TRACKS.find((track) => track.id === trackId)?.detail ?? ""} | الجو: ${WEATHERS[weatherId].note}`;
    paintMe();
    paintStage();
    paintCareer();
    // After the page itself is there.
    window.setTimeout(greetRank, 700);
  }

  /** All that was picked, each with a way back to it. */
  function paintReady() {
    const minutes = profile.shiftMinutes ? `${arabic(profile.shiftMinutes)} ${profile.shiftMinutes > 10 ? "دقيقة" : "دقايق"}` : "مفتوحة";
    const values = { ride: RIDE_TITLES[job], who: profile.customName || driverNow().name, road: RACE_TRACKS.find((track) => track.id === trackId)?.name ?? "", shift: `${minutes}، ${WEATHERS[weatherId].label}` };
    menu.querySelector(".summary")!.replaceChildren(
      ...stepsFor(openStage()).flatMap((step) => {
        if (step.id === "ready") return [];
        const key = document.createElement("button");
        key.type = "button";
        key.innerHTML = `<small>${step.name}</small><b></b><em>غيّر</em>`;
        key.querySelector("b")!.textContent = values[step.id];
        key.addEventListener("click", () => showPage(step.id));
        return [key];
      }),
    );
  }

  /** Who is playing, and what is in the pocket. */
  function paintMe() {
    const driver = driverNow();
    const stars = ratings.length ? `⭐ ${average(ratings).toLocaleString("ar-EG")}` : `مستوى ${arabic(stageFor(earned).level)}`;
    const { rank } = rankNow();
    const ink = rank.id === "day" || rank.id === "notable" ? "#2b1a05" : "#fff";
    menu.querySelector("[data-k='me']")!.innerHTML = `${portrait(driver)}<span><b>${profile.customName || driver.name}</b><small><i style="background:#${rank.color.toString(16).padStart(6, "0")};color:${ink}">${rankTitle()}</i> ${stars}</small></span>`;
    menu.querySelector("[data-k='purse']")!.innerHTML = `<i aria-hidden="true"></i>${arabic(wallet)} ج`;
  }

  /** Deliveries made with every driver, in the free game. */
  const deliveries = () => Object.values(life).reduce((sum, one) => sum + one.drops, 0);

  function openStage() {
    try {
      if (localStorage.getItem("hara-open") === "all") return 2;
    } catch {
      return 2;
    }
    return menuStage(deliveries(), RIDES.reduce((sum, ride) => sum + (ride === job && !inTale() ? earned : profile.accounts[ride].earned), 0));
  }

  /** A new player sees one button. The rest of the menu opens with the first deliveries. */
  function paintStage() {
    if (inTale()) return;
    const stage = openStage();
    menu.dataset.stage = String(stage);
    // With some of them still locked, a screen could be left open that is no longer on the way.
    if (isStep(menu.dataset.page ?? "") && !stepsFor(stage).some((step) => step.id === menu.dataset.page)) showPage("home");
    menu.querySelector("[data-k='locked']")!.textContent =
      stage === 0 ? "🔒 المركبات ورحلة كفاح بتفتح بعد أول توصيلة" : stage === 1 ? `🔒 السواقين والشوارع بتفتح بعد ${arabic(FULL_MENU_AT)} توصيلات · عملت ${arabic(deliveries())}` : "";
  }

  function paintLife() {
    const box = menu.querySelector<HTMLElement>("#life-card")!;
    box.innerHTML = lifeCard(life, driverNow(), wallet);
    box.querySelector("button")!.addEventListener("click", openLife);
    const place = menu.querySelector<HTMLElement>("#rank-card")!;
    place.innerHTML = rankStrip(standing(), driverNow());
    place.querySelector("button")!.addEventListener("click", openRanks);
    const ready = !!nextLife(life, profile.driverId, wallet)?.ready;
    menu.querySelector("[data-k='rise-note']")!.textContent = ready ? `${driverNow().name} ${driverNow().gender === "girl" ? "جاهزة تطلع" : "جاهز يطلع"} خطوة!` : "ابدأ من الصفر واكبر";
  }

  let seenRanks = readSeen(null);
  try {
    seenRanks = readSeen(localStorage.getItem(RANK_KEY));
  } catch {
    /* every rank is new */
  }
  /** Something else is open over the menu: the good news waits for it. */
  const menuBusy = () => !!host.querySelector(".life-film") || !boardSheet.classList.contains("is-hidden") || !lifeSheet.classList.contains("is-hidden") || [...host.querySelectorAll(".garage-sheet")].some((sheet) => !sheet.classList.contains("is-hidden"));
  /** A new rank gets its film once, back at the menu and never in the middle of the work. */
  function greetRank() {
    if (!running || phase !== "menu" || inTale() || menuBusy()) return;
    const { level } = rankNow();
    if (!climbed(seenRanks, profile.driverId, level)) return;
    seenRanks = { ...seenRanks, [profile.driverId]: level };
    try {
      localStorage.setItem(RANK_KEY, JSON.stringify(seenRanks));
    } catch {
      /* it is shown again next time */
    }
    showRankFilm(level - 1);
  }

  function showRankFilm(at: number) {
    ensureAudio();
    const driver = driverNow();
    const girl = driver.gender === "girl";
    const steps = RANKS.map((rank) => ({ icon: rank.icon, title: rankName(rank, girl), story: rank.film.story, film: rank.film.film, price: 0, drops: 0, goals: [], gain: {}, perk: rank.perk }));
    playFilm(host, { driver, ride: job, at, home: home(Math.min(11, at * 2 + 1), driver.shirt), rank: { steps, top: `👑 ${rankName(RANKS[at]!, girl)}` } }, {
      beat: (beat) => {
        finishCheer();
        if (beat === 2) haptics.bump();
        const who = at % 2 ? "woman" : "man";
        if (beat === 0) speak(DRIVER_LINES.climb, driverVoice(), "glad", "driver");
        else speak(beat === 1 ? RANK_SAID[RANKS[at]!.id as keyof typeof RANK_SAID][who] : LIFE_CHEER[who], who, "glad", "الجيران");
      },
      end: () => undefined,
    });
  }

  function openRanks() {
    lifeSheet.classList.remove("is-hidden");
    drawRanks(lifeSheet, standing(), driverNow(), (what) => {
      if (typeof what === "object") {
        showRankFilm(what.film);
        return;
      }
      lifeSheet.classList.add("is-hidden");
      lifeSheet.innerHTML = "";
    });
  }

  /** The film of one step, with the neighbours cheering over it. */
  function showFilm(step: number) {
    ensureAudio();
    playFilm(host, { driver: driverNow(), ride: job, at: step, home: home(step, driverNow().shirt) }, {
      beat: (beat) => {
        if (beat === 0) speak(DRIVER_LINES.climb, driverVoice(), "glad", "driver");
        else if (beat === 1) {
          finishCheer();
          const who = step % 2 ? "woman" : "man";
          speak(LIFE_CHEER[who], who, "glad", "الجيران");
        } else {
          finishCheer();
          haptics.bump();
          speak(LIFE_CHEER.drive, driverVoice(), "glad", "driver");
        }
      },
      end: () => undefined,
    });
  }

  function openLife() {
    lifeSheet.classList.remove("is-hidden");
    drawLife(lifeSheet, life, driverNow(), wallet, phase === "menu", (what) => {
      if (typeof what === "object") {
        showFilm(Math.max(1, Math.min(LIFE[profile.driverId]!.length - 1, what.film)));
        return;
      }
      if (what !== "climb") {
        lifeSheet.classList.add("is-hidden");
        lifeSheet.innerHTML = "";
        paintPlayer();
        if (what === "work") showTab("shift");
        return;
      }
      const done = climb(life, profile.driverId, wallet);
      if (!done) return;
      life = done.life;
      wallet = done.wallet;
      saveRig();
      openLife();
      showFilm(life[profile.driverId]!.step);
    });
  }
  sheet.querySelector("[data-act='life']")!.addEventListener("click", openLife);

  /** The free game, put aside while the story runs. */
  let freeGame: (() => void) | null = null;

  /** Puts the saved story in the game's own purse, workshop and tank. */
  function unpackStory(state: StoryState) {
    profile.accounts.car = { wallet: state.wallet, earned: state.earned, level: stageFor(state.earned).level, upgrades: { ...state.upgrades } };
    ({ wallet, earned, fuel } = state);
    condition = state.body;
    workshop = readWorkshop(state.workshop || null);
  }

  function keepStory() {
    if (!story) return;
    story = { ...story, wallet, earned, upgrades: { ...profile.accounts.car.upgrades }, workshop: JSON.stringify(workshop), fuel: Math.round(fuel), body: Math.round(condition) };
    try {
      localStorage.setItem(STORY_KEY, JSON.stringify(story));
    } catch {
      /* ignore quota */
    }
  }

  function savedStory() {
    try {
      return readStory(localStorage.getItem(STORY_KEY));
    } catch {
      return null;
    }
  }

  /** Lifts the free game off the table, and gives the hero an empty one. */
  function setAside(hero: typeof HERO, ride: RideAccountKey) {
    ensureAudio();
    saveRig();
    const old = { profile, career: JSON.stringify(career), workshop, fleet, store, job, playMode, wallet, earned, fuel, condition, trackId, weatherId, rival: dash.rival };
    freeGame = () => {
      ({ profile, workshop, fleet, store, job, playMode, wallet, earned, fuel, condition } = old);
      career = readCareer(old.career, dayKey());
      dash.rival = old.rival;
      rider = driverNow().gender;
      loadRoad(old.trackId, old.weatherId);
    };
    profile = createDefaultProfile();
    profile.customName = hero.name;
    profile.shiftMinutes = STORY_MINUTES;
    fleet = newFleet();
    store = newStore();
    playMode = "taxi";
    job = ride;
    rider = hero.gender;
    hud.classList.add("is-story");
  }

  function enterStory() {
    setAside(HERO, "car");
    story = savedStory() ?? newStory();
    unpackStory(story);
    playStory();
  }

  function leaveStory() {
    keepStory();
    keepLegend();
    story = null;
    legend = null;
    freeGame?.();
    freeGame = null;
    hud.classList.remove("is-story");
    storySheet.classList.add("is-hidden");
    storySheet.innerHTML = "";
    menu.inert = false;
    hush();
    paintChoices();
    paintGarage();
    paintPlayer();
    syncGearMenu();
  }

  function playTale() {
    if (legend) playLegend();
    else if (story) playStory();
  }

  /** From the desk to the street. */
  function goOut(plan: { track: string; weather: WeatherId; rival: boolean; goal: { text: string } }) {
    storySheet.classList.add("is-hidden");
    menu.inert = false;
    loadRoad(plan.track, plan.weather);
    dash.rival = plan.rival;
    Object.assign(tally, { drops: 0, money: 0, clean: 0, tip: 0 });
    goalShown = false;
    syncGearMenu();
    begin();
    shout(`هدف اليوم: ${plan.goal.text}`, 3);
  }

  /** The manager's pocket on his own shift. The company's safe stays at the office. */
  const POCKET = 500;

  function unpackLegend(state: LegendState) {
    const ride = stageOf(state).ride ?? "car";
    job = ride;
    wallet = isFirm(state) ? POCKET : state.cash;
    earned = 0;
    ({ fuel } = state);
    condition = state.body;
    profile.accounts[ride] = { wallet, earned, level: 1, upgrades: { ...state.upgrades[ride] } };
    workshop = readWorkshop(state.workshop || null);
  }

  function keepLegend() {
    if (!legend) return;
    // The garage is open only while he drives for a living.
    if (!isFirm(legend) && job === stageOf(legend).ride)
      legend = { ...legend, cash: wallet, upgrades: { ...legend.upgrades, [job]: { ...profile.accounts[job].upgrades } }, workshop: JSON.stringify(workshop), fuel: Math.round(fuel), body: Math.round(condition) };
    try {
      localStorage.setItem(LEGEND_KEY, JSON.stringify(legend));
    } catch {
      /* ignore quota */
    }
  }

  function savedLegend() {
    try {
      return readLegend(localStorage.getItem(LEGEND_KEY));
    } catch {
      return null;
    }
  }

  function enterLegend() {
    const saved = savedLegend() ?? newLegend();
    setAside(ABU, stageOf(saved).ride ?? "car");
    legend = saved;
    unpackLegend(legend);
    playLegend();
  }

  /** Takes on a new state, saves it, and shows what comes next. */
  function moveLegend(next: LegendState) {
    legend = next;
    unpackLegend(next);
    keepLegend();
    playLegend();
  }

  function playLegend(line = 0) {
    if (!legend) return;
    const now = legend;
    storySheet.classList.remove("is-hidden");
    menu.inert = true;
    const scene = nextLegendScene(now);
    if (scene) {
      const { who, text } = scene.lines[line]!;
      const say = () => speak(text, CAST[who].voice, "talk", who === "abu" ? "driver" : CAST[who].name);
      drawScene(storySheet, scene, line, now.cash, `اليوم ${arabic(now.day)}`, {
        next: () => playLegend(line + 1),
        skip: () => playLegend(scene.lines.length - 1),
        again: say,
        choose: () => {
          hush();
          moveLegend({ ...now, seen: [...now.seen, scene.id] });
        },
      });
      say();
      return;
    }
    const plan = legendPlan(now);
    drawLegend(storySheet, now, RACE_TRACKS.find((track) => track.id === plan.track)?.name ?? "", `${WEATHERS[plan.weather].icon} ${WEATHERS[plan.weather].label}`, (what) => {
      if (what === "garage") openGarage();
      else if (what === "leave") leaveStory();
      else if (what === "drive") goOut(plan);
      else if (what === "reset") moveLegend(newLegend());
      else if (what === "rest") moveLegend(passDays(now, 1));
      else if (what === "skip") moveLegend(passDays(now, 7));
      else if (what === "rise") {
        const next = rise(now);
        if (!next) return;
        finishCheer();
        moveLegend(next);
      } else if ("buy" in what) {
        const next = buyLevel(now, what.buy);
        if (!next) return;
        tone(1318, 0.2, "triangle", 0.04);
        const top = storySheet.querySelector(".hub-body")?.scrollTop ?? 0;
        moveLegend(next);
        storySheet.querySelector(".hub-body")?.scrollTo(0, top);
      } else {
        const done = answerEvent(now, what.choice);
        // Saved before it is read, so a bad roll can't be rolled again.
        legend = done.state;
        unpackLegend(legend);
        keepLegend();
        drawResult(storySheet, done.state, done.text, done.money, () => playLegend());
      }
    });
  }

  /** Whatever comes next: a scene, or the desk where the day starts. */
  function playStory(line = 0) {
    if (!story) return;
    const now = story;
    storySheet.classList.remove("is-hidden");
    menu.inert = true;
    const scene = nextScene(now);
    if (scene) {
      const { who, text } = scene.lines[line]!;
      const say = () => speak(text, CAST[who].voice, "talk", who === "sharif" ? "driver" : CAST[who].name);
      drawScene(storySheet, scene, line, now.wallet, `الفصل ${arabic(scene.chapter)}`, {
        next: () => playStory(line + 1),
        skip: () => playStory(scene.lines.length - 1),
        again: say,
        choose: (choice) => {
          hush();
          story = endScene(now, scene, choice);
          unpackStory(story);
          keepStory();
          playStory();
        },
      });
      say();
      return;
    }
    const plan = dayPlan(now);
    drawHub(storySheet, now, RACE_TRACKS.find((track) => track.id === plan.track)?.name ?? "", `${WEATHERS[plan.weather].icon} ${WEATHERS[plan.weather].label}`, (what) => {
      if (what === "garage") openGarage();
      else if (what === "leave") leaveStory();
      else if (what === "drive") goOut(plan);
      else {
        story = what === "reset" ? newStory() : payDebt(now, what.pay);
        unpackStory(story);
        keepStory();
        if (what !== "reset") tone(1318, 0.2, "triangle", 0.04);
        playStory();
      }
    });
  }

  function paintStory() {
    const box = menu.querySelector<HTMLElement>("#story-card")!;
    box.innerHTML = storyCard(story ?? savedStory());
    box.querySelector("button")!.addEventListener("click", enterStory);
    const long = menu.querySelector<HTMLElement>("#legend-card")!;
    long.innerHTML = legendCard(legend ?? savedLegend());
    long.querySelector("button")!.addEventListener("click", enterLegend);
  }

  function paintCareer() {
    paintStory();
    if (inTale()) return;
    paintLife();
    career = readCareer(JSON.stringify(career), dayKey());
    const fame = fameOf(career.reputation);
    const html =
      `<p class="label">مهام النهارده <small>⭐ ${fame.name} | ${arabic(career.reputation)}${fame.next ? ` / ${arabic(fame.next)}` : ""}</small></p>` +
      `<ul>${career.missions.map((item) => `<li class="${item.claimed ? "is-done" : ""}"><b>${item.claimed ? "✓ " : ""}${item.title}</b><span>${item.claimed ? "اتصرفت" : `${arabic(Math.floor(item.progress))} / ${arabic(item.goal)}`}</span><em>${arabic(item.reward)} ج</em><i style="width:${Math.round((item.progress / item.goal) * 100)}%"></i></li>`).join("")}</ul>`;
    daily = readDaily(JSON.stringify(daily), dayKey());
    const task = dailyOf(daily.day);
    const dailyBox = menu.querySelector<HTMLElement>("#daily-card")!;
    dailyBox.innerHTML =
      `<p class="label"><span>🔥 تحدي النهارده${daily.streak > 1 ? ` <small>${arabic(daily.streak)} أيام ورا بعض</small>` : ""}</span>${daily.done ? "<small>خلصته، وبكرة غيره</small>" : `<button type="button" class="choice daily-go">${RIDE_WORDS[task.ride]} على ${roadName(task.road)}</button>`}</p>` +
      `<ul><li class="${daily.done ? "is-done" : ""}"><b>${daily.done ? "✓ " : ""}${dailyText(task)}</b><span>${daily.done ? "اتصرفت" : `${arabic(daily.progress)} / ${arabic(task.goal)}`}</span><em>${arabic(daily.done ? dailyCash(task, daily.streak) : dailyCash(task, daily.streak + 1))} ج</em><i style="width:${Math.round((daily.progress / task.goal) * 100)}%"></i></li></ul>`;
    dailyBox.querySelector("button")?.addEventListener("click", () => {
      if (openStage() < 2) {
        shout("الطرق بتفتح بعد أول كام توصيلة", 1.8);
        return;
      }
      menu.querySelector<HTMLButtonElement>(`[data-track='${task.road}']`)?.click();
      menu.querySelector<HTMLButtonElement>(`[data-job='${task.ride}']`)?.click();
      showPage("ready");
    });
    workCard(
      menu.querySelector<HTMLElement>("#work-card")!,
      social,
      rankNow().level,
      { id: trackId, name: roadName(trackId) },
      roadName,
      (contract) => contract.rides.map((ride) => RIDE_WORDS[ride]).join(" أو "),
      (what) => {
        if ("sign" in what) {
          social = sign(social, what.sign, rankNow().level);
          ensureAudio();
          speak(WORK_SAID.sign, "man", "glad", contractOf(what.sign)?.title ?? "");
        } else social = putOff(social, what.later);
        saveRig();
        paintCareer();
      },
    );
    for (const box of [menu.querySelector("#career"), sheet.querySelector("[data-k='finish-career']")]) if (box) box.innerHTML = html;
    const board = sheet.querySelector("[data-k='finish-career']");
    if (board) board.insertAdjacentHTML("afterbegin", `<p class="label">رحلة كفاح ${driverNow().name}</p>${goalList(life, profile.driverId, wallet)}`);
  }
  nameBox.addEventListener("change", () => {
    profile.customName = cleanName(nameBox.value);
    nameBox.value = profile.customName;
    saveRig();
  });
  nameBox.addEventListener("keydown", (event) => {
    // Typing a name must not drive the vehicle.
    event.stopPropagation();
    if (event.key === "Enter") nameBox.blur();
  });
  paintPlayer();
  menu.querySelectorAll<HTMLButtonElement>("[data-job]").forEach((button) => {
    button.addEventListener("click", () => {
      const ride = RIDES.find((item) => item === button.dataset.job) ?? "tuk";
      if (!fitsRoad(trackId, ride)) {
        // Too wide for the dirt track, so it waits on the road the track comes out of.
        loadRoad("country", weatherId);
        keepLook({ track: "country" });
        paintChoices();
      }
      useRide(ride);
      paintPlayer();
      paintGarage();
      menu.querySelectorAll("[data-job]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      syncGearMenu();
    });
  });
  menu.querySelectorAll<HTMLButtonElement>("[data-box]").forEach((button) => {
    button.addEventListener("click", () => {
      gearbox = button.dataset.box === "manual" ? "manual" : "auto";
      menu.querySelectorAll("[data-box]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
    });
  });
  menu.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      playMode = button.dataset.mode === "taxi" ? "taxi" : "race";
      menu.querySelectorAll("[data-mode]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      menu.querySelector("#garage")?.classList.toggle("is-hidden", playMode !== "taxi");
      bestEl.classList.toggle("is-hidden", playMode === "taxi");
      menu.querySelector("#race-only")?.classList.toggle("is-hidden", playMode === "taxi");
      menu.querySelector("#jobs")?.classList.toggle("is-hidden", playMode !== "taxi");
      menu.querySelector("#shift-time")?.classList.toggle("is-hidden", playMode !== "taxi");
      menu.querySelector("#career")?.classList.toggle("is-hidden", playMode !== "taxi");
      syncGearMenu();
      const go = menu.querySelector<HTMLButtonElement>("[data-act='start']");
      if (go) go.querySelector("b")!.textContent = playMode === "taxi" ? "العب" : "ابدأ السباق";
      paintGarage();
    });
  });
  paintGarage();
  /** One side of the menu is for a shift, the other for the journeys. */
  const showTab = (tab: string) => {
    menu.dataset.tab = tab;
    if (tab === "rise") menu.querySelector("[data-k='side-name']")!.textContent = "رحلة كفاح";
    menu.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.tab === tab);
      el.setAttribute("aria-pressed", String(el.dataset.tab === tab));
    });
  };
  menu.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((button) => button.addEventListener("click", () => showTab(button.dataset.tab!)));
  const homeBody = menu.querySelector<HTMLElement>(".home-body")!;
  /** The pages of a shift: one is open at a time, so nothing has to be scrolled for. */
  const voiceBoard = mountVoiceBoard(boardSheet, {
    voices: myVoices,
    recorder: makeRecorder(),
    context: () => {
      ensureAudio();
      return audioCtx;
    },
    play: (clip) => void playClip(clip, OWN),
    hush: (on) => {
      if (on) {
        clipTurn += 1;
        try {
          clipNow?.stop();
        } catch {
          /* already over */
        }
      }
      if (audioCtx) gateOf(audioCtx).gain.value = on || muted ? 0 : 1;
    },
    changed: (clip) => clipSounds.drop(`mine ${clip}`),
  });
  const ownBoard = mountBoard(boardSheet, {
    horn: () => ({ worn: workshop.horn, owned: workshop.looks }),
    wear: (id) => {
      const done = wearLook(workshop, "horn", id, 0);
      if (!done) return;
      workshop = done.shop;
      saveRig();
    },
    hear: (id) => void playHorn(hornFor(job, id)),
    get shop() {
      if (phase !== "menu") return null;
      return () => {
        closeBoard();
        garageTab = "style";
        openGarage();
      };
    },
    box: () => ({ color: picks.box, original: variantById("moto-heavy").paint, trike: job === "cargo" }),
    paintBox: (color) => {
      keepLook({ box: color });
      // The trike on the road changes on the spot, with its load and its rider where they are.
      (player?.root.userData.paintBox as ((box: number | undefined) => void) | undefined)?.(color);
    },
    moved: () => voiceBoard.leave(),
  });
  function openBoard() {
    const road = phase !== "menu";
    if (phase === "race" || phase === "grid") {
      // The shift stands still under it, without the pause sheet.
      togglePause();
      pauseSheet.classList.add("is-hidden");
    } else if (phase === "menu") menu.classList.add("is-hidden");
    else return;
    boardSheet.classList.toggle("is-road", road);
    boardSheet.classList.toggle("is-tale", inTale());
    boardSheet.querySelector("[data-act='board-close']")!.textContent = road ? "كمّل الشغل" : "تمام";
    boardSheet.classList.remove("is-hidden");
    ownBoard.open("lines");
  }
  function closeBoard() {
    if (boardSheet.classList.contains("is-hidden")) return false;
    voiceBoard.leave();
    boardSheet.classList.add("is-hidden");
    if (phase === "paused") togglePause();
    else {
      menu.classList.remove("is-hidden");
      paintPlayer();
    }
    return true;
  }
  for (const root of [menu, hud])
    root.querySelector<HTMLButtonElement>("[data-act='board']")!.addEventListener("click", (event) => {
      (event.currentTarget as HTMLElement).blur();
      openBoard();
    });
  boardSheet.querySelector("[data-act='board-close']")!.addEventListener("click", () => closeBoard());
  boardSheet.querySelector("[data-act='photo']")!.addEventListener("click", () => {
    closeBoard();
    openPhoto();
  });
  const quietBoard = () => document.hidden && voiceBoard.leave();
  document.addEventListener("visibilitychange", quietBoard);
  disposables.push({ dispose: () => document.removeEventListener("visibilitychange", quietBoard) });
  const showPage = (page: string) => {
    menu.dataset.page = page;
    menu.querySelectorAll<HTMLButtonElement>("button[data-page]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.page === page);
      el.setAttribute("aria-pressed", String(el.dataset.page === page));
    });
    menu.classList.toggle("is-step", isStep(page));
    menu.classList.toggle("is-side", page in SIDE_PAGES);
    menu.querySelector("[data-k='side-name']")!.textContent = SIDE_PAGES[page] ?? "رحلة كفاح";
    const next = stepFrom(page, 1, openStage());
    menu.querySelector("[data-act='step-next']")!.textContent = `${STEPS.find((step) => step.id === next)?.name ?? ""} ◄`;
    homeBody.scrollTop = 0;
    menu.querySelector(`[data-body='${page}'] .selected`)?.scrollIntoView({ block: "nearest", inline: "center" });
  };
  const turnPage = (by: 1 | -1) => showPage(stepFrom(menu.dataset.page ?? "home", by, openStage()));
  menu.querySelector("[data-act='choose']")!.addEventListener("click", () => turnPage(1));
  menu.querySelector("[data-act='step-next']")!.addEventListener("click", () => turnPage(1));
  menu.querySelector("[data-act='step-back']")!.addEventListener("click", () => turnPage(-1));
  menu.querySelector("[data-act='side-back']")!.addEventListener("click", () => {
    showTab("shift");
    showPage("home");
  });
  /** The next vehicle, as if its own button was pressed. */
  const turnRide = (by: 1 | -1) => {
    const all = [...menu.querySelectorAll<HTMLButtonElement>("[data-job]")];
    const at = all.findIndex((one) => one.dataset.job === job);
    all[(at + by + all.length) % all.length]?.click();
  };
  menu.querySelectorAll<HTMLButtonElement>("[data-turn]").forEach((key) => key.addEventListener("click", () => turnRide(key.dataset.turn === "1" ? 1 : -1)));
  let pulled: { x: number; y: number } | null = null;
  menu.addEventListener("pointerdown", (event) => {
    pulled = (event.target as HTMLElement).closest("button, input, a, .choices") ? null : { x: event.clientX, y: event.clientY };
  });
  menu.addEventListener("pointerup", (event) => {
    if (!pulled || menu.dataset.tab === "rise") return;
    const by = swipeOf(event.clientX - pulled.x, event.clientY - pulled.y);
    pulled = null;
    if (by && menu.dataset.page === "ride") turnRide(by);
    else if (by && isStep(menu.dataset.page ?? "")) turnPage(by);
  });
  menu.querySelectorAll<HTMLButtonElement>("button[data-page]").forEach((button) =>
    button.addEventListener("click", () => {
      showTab("shift");
      // The settings key closes them again.
      showPage(button.dataset.page === "set" && menu.dataset.page === "set" ? "home" : button.dataset.page!);
    }),
  );
  menu.querySelector("[data-k='me']")!.addEventListener("click", () => {
    showTab("shift");
    if (openStage() > 1) showPage("who");
  });
  showTab("shift");
  showPage("home");
  mountSettings(menu);
  menu.querySelector("[data-act='reset']")!.addEventListener("click", () =>
    leaving.confirm("ترجع الأصل؟", "الصورة والصوت والكاميرا والطريق والجو ولون التيشيرت هيرجعوا زي ما اللعبة نازلة. فلوسك ومراحلك والجراج مش هيتغيروا.", "رجّع الأصل", () => {
      for (const key of CHOICE_KEYS) writeLocal(key, null);
      location.reload();
    }),
  );
  const radioChip = menu.querySelector<HTMLButtonElement>("[data-act='radio']")!;
  const radioStart = menu.querySelector<HTMLButtonElement>("[data-act='radio-start']")!;
  function paintRadioChip() {
    radioChip.querySelector("small")!.textContent = picks.radio ? "شغّالة في الوردية" : "مقفولة";
    radioStart.textContent = picks.radio ? "الراديو أول الوردية: شغال" : "الراديو أول الوردية: مقفول";
    for (const el of [radioChip, radioStart]) el.setAttribute("aria-pressed", String(picks.radio));
  }
  for (const el of [radioChip, radioStart])
    el.addEventListener("click", () => {
      keepLook({ radio: !picks.radio });
      paintRadioChip();
    });
  paintRadioChip();
  menu.querySelector("[data-act='open-all']")!.addEventListener("click", () => {
    try {
      localStorage.setItem("hara-open", "all");
    } catch {
      /* ignore quota */
    }
    paintStage();
  });
  menu.querySelector("[data-act='lesson']")!.addEventListener("click", () => {
    wantLesson = true;
    menu.querySelector<HTMLButtonElement>("[data-job='tuk']")!.click();
    begin();
  });
  menu.querySelectorAll<HTMLButtonElement>("[data-time]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.time === timeOfDay);
    button.addEventListener("click", () => {
      const next = button.dataset.time;
      timeOfDay = next === "night" || next === "sunset" || next === "day" ? next : "cycle";
      keepLook({ time: timeOfDay });
      hour = START_HOUR;
      menu.querySelectorAll("[data-time]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      applyAtmosphere();
    });
  });
  const tempoKey = hud.querySelector<HTMLButtonElement>("[data-act='tempo']")!;
  const paintTempo = () => {
    tempoKey.textContent = { fast: "🚀", mid: "🚗", calm: "🐢" }[tempo];
    tempoKey.setAttribute("aria-label", `سرعة العربيات: ${TEMPOS.find((item) => item.id === tempo)!.name}`);
    menu.querySelectorAll<HTMLElement>("[data-tempo]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.tempo === tempo);
      el.setAttribute("aria-pressed", String(el.dataset.tempo === tempo));
    });
    menu.querySelector("[data-k='tempo-note']")!.textContent =
      tempo === "fast" ? "كل عربيات اللعبة بسرعتها الكاملة" : `كل العربيات أبطأ: ${arabic(Math.round(tempoPace() * 100))}٪ من السرعة الكاملة. وقت المشاوير أطول وهدف الوردية أقل`;
  };
  /** Also in the middle of a shift: everything that is already on the road changes with it. */
  function setTempo(next: Tempo) {
    const by = paceOf(next) / tempoPace();
    tempo = next;
    writeLocal(TEMPO_KEY, tempo);
    paintTempo();
    if (by === 1 || !player || playMode !== "taxi" || phase === "menu" || phase === "done") return;
    player.stats = { ...player.stats, max: player.stats.max * by, accel: player.stats.accel * by };
    player.speed *= by;
    for (const car of traffic) {
      car.cruise *= by;
      car.speed *= by;
    }
    for (const comer of comers) comer.speed *= by;
    for (const offer of lives) offer.clock = Math.round(offer.clock / by);
    if (by < 1) {
      if (active) active.clock = Math.round(active.clock / by);
      taxiClock /= by;
    } else if (!inTale() && !bonusPaid) shiftTarget = Math.max(shiftTarget, targetAt(shiftTargetFor(profile.shiftMinutes, job, stageFor(earned).level), tempoPace()));
  }
  tempoKey.addEventListener("click", () => {
    const at = TEMPOS.findIndex((item) => item.id === tempo);
    const next = TEMPOS[(at + 1) % TEMPOS.length]!;
    setTempo(next.id);
    tempoKey.blur();
    shout(`سرعة العربيات: ${next.name} | ${arabic(Math.round(next.pace * 100))}٪`, 1.3);
  });
  paintTempo();
  menu.querySelectorAll<HTMLButtonElement>("[data-tempo]").forEach((button) =>
    button.addEventListener("click", () => {
      setTempo(readTempo(button.dataset.tempo ?? null));
      paintPlayer();
    }),
  );
  menu.querySelectorAll<HTMLButtonElement>("[data-gfx]").forEach((button) => {
    if (button.dataset.gfx === (pickedQuality ?? "auto")) button.classList.add("selected");
    button.addEventListener("click", () => {
      const next = button.dataset.gfx;
      pickedQuality = next === "low" || next === "medium" || next === "high" ? next : null;
      const old = quality;
      quality = pickedQuality ?? deviceQuality;
      try {
        localStorage.setItem("hara-gfx", pickedQuality ?? "auto");
      } catch {
        /* ignore quota */
      }
      menu.querySelectorAll("[data-gfx]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      useDetail();
      if (quality === old) return;
      renderer.shadowMap.enabled = quality !== "low";
      sun.castShadow = quality !== "low";
      buildCity();
      weather.set(weatherId, quality === "low");
      applyAtmosphere();
    });
  });
  menu.querySelectorAll<HTMLButtonElement>("[data-laps]").forEach((button) => {
    button.addEventListener("click", () => {
      laps = Number(button.dataset.laps) || 1;
      menu.querySelectorAll("[data-laps]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
      showBest();
    });
  });
  menu.querySelectorAll<HTMLButtonElement>("[data-ai]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.ai;
      aiLevel = next === "easy" || next === "hard" ? next : "normal";
      menu.querySelectorAll("[data-ai]").forEach((el) => el.classList.remove("selected"));
      button.classList.add("selected");
    });
  });
  hud.querySelector("[data-act='pause']")?.addEventListener("click", () => togglePause());
  pauseSheet.querySelector("[data-act='resume']")?.addEventListener("click", () => togglePause());
  pauseSheet.querySelector("[data-act='end-shift']")?.addEventListener("click", () => {
    togglePause();
    if (taxiStep === "line") emptyBus();
    finishTaxi();
  });
  pauseSheet.querySelector("[data-act='quit']")?.addEventListener("click", () => returnToMenu());
  menu.querySelector<HTMLButtonElement>("[data-act='start']")?.addEventListener("click", () => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    begin();
  });
  sheet.querySelector("[data-act='retry']")?.addEventListener("click", () => {
    if (playMode === "taxi") continueShift();
    else begin();
  });
  sheet.querySelector("[data-act='menu']")?.addEventListener("click", () => returnToMenu());
  for (const box of [menu, sheet]) box.querySelector("[data-act='garage']")?.addEventListener("click", openGarage);

  window.__controlsTest = {
    getYaw: () => player?.yaw ?? 0,
    getSpeed: () => player?.speed ?? 0,
    setSteer: (v: number) => {
      steerOverride = v;
    },
    setKeys: (codes: string[]) => {
      probeKeys = codes;
    },
  };

  if (import.meta.env.DEV) (window as unknown as { __taxiSim?: Record<string, unknown> }).__taxiSim = {
    snapshot: () => ({
      phase,
      mode: playMode,
      job,
      pits: pitPads.length,
      left: Math.round(shiftLeft),
      elapsed: Math.round(shiftElapsed),
      total: Math.round(shiftElapsed + shiftLeft),
      drops: taxiDrops,
      step: taxiStep,
      ride: passenger?.phase ?? "",
      talk: phrase.textContent,
      offers: lives.map((offer) => offer.meters),
      signs: stands.filter((stand) => stand.group.visible).map((stand) => stand.label),
      traffic: traffic.length,
      poacher: Boolean(poacher),
      money: taxiMoney,
      speed: Math.round((player?.speed ?? 0) * 10) / 10,
      along: Math.round(player?.along ?? 0),
      near: (() => {
        if (!player) return null;
        const me = player;
        const gaps = stands.filter((stand) => stand.group.visible).map((stand) => Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z));
        return gaps.length ? Math.round(Math.min(...gaps)) : null;
      })(),
    }),
    drive: () => {
      if (!player || phase !== "race" || playMode !== "taxi") return;
      const me = player;
      const len = Math.max(1, COURSE.length);
      let goal = me.along + 24;
      let tx = me.x;
      let tz = me.z;
      if (taxiStep === "choose") {
        let best = Infinity;
        lives.forEach((offer, index) => {
          const stand = stands[index];
          if (!stand?.group.visible) return;
          let ahead = offer.pickS - me.along;
          if (ahead < -8) ahead += len;
          if (ahead < best) {
            best = ahead;
            goal = me.along + ahead;
            tx = stand.group.position.x;
            tz = stand.group.position.z;
          }
        });
      } else if (taxiStep === "shop" || taxiStep === "gas") {
        tx = servicePoint.x;
        tz = servicePoint.z;
        const mark = nearestCourse(tx, tz);
        const local = ((me.along % len) + len) % len;
        let ahead = mark.s - local;
        if (ahead < -8) ahead += len;
        goal = me.along + ahead;
      } else if (active) {
        goal = active.pickS + active.meters;
        tx = dropPad.position.x;
        tz = dropPad.position.z;
      }
      const delta = goal - me.along;
      const heading = sampleAt(me.along + Math.sign(delta || 1) * 8).yaw;
      let diff = heading - me.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const mine = nearestCourse(me.x, me.z, me.along);
      const mark = nearestCourse(tx, tz);
      const side = Math.abs(delta) < 14 ? clamp(-(mine.side - mark.side) * 0.35, -0.55, 0.55) : 0;
      steerOverride = clamp(diff * 2.4 + side, -1, 1);
      const gap = Math.hypot(tx - me.x, tz - me.z);
      const arrive = Math.abs(delta);
      if (arrive < 3.4 || gap < 3) {
        touchState.throttle = 0;
        touchState.brake = 1;
      } else if (arrive < 16) {
        touchState.throttle = me.speed < 3.6 ? 1 : 0;
        touchState.brake = me.speed > 4.2 ? 1 : 0;
      } else {
        touchState.throttle = 1;
        touchState.brake = 0;
      }
    },
    step: (dt: number) => {
      tick(Math.max(0.016, Math.min(0.1, dt)));
    },
    pause: () => {
      running = false;
    },
    fill: () => {
      fuel = 100;
      condition = 100;
    },
    nudge: () => {
      if (!player || phase !== "race") return;
      const me = player;
      let tx = 0;
      let tz = 0;
      let found = false;
      if (taxiStep === "choose") {
        let best = Infinity;
        for (const stand of stands) {
          if (!stand.group.visible) continue;
          const gap = Math.hypot(me.x - stand.group.position.x, me.z - stand.group.position.z);
          if (gap < best) {
            best = gap;
            tx = stand.group.position.x;
            tz = stand.group.position.z;
            found = true;
          }
        }
        if (!found || best > 18) return;
      } else {
        const pad = taxiStep === "shop" ? shopPad : taxiStep === "gas" ? gasPad : dropPad;
        tx = pad.position.x;
        tz = pad.position.z;
        if (Math.hypot(me.x - tx, me.z - tz) > 22) return;
      }
      me.x = tx;
      me.z = tz;
      me.speed = 1.2;
    },
  };

  return {
    dispose() {
      running = false;
      renderer.setAnimationLoop(null);
      cast?.dispose();
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      delete window.__controlsTest;
      try {
        engineOsc?.stop();
        engineOsc2?.stop();
      } catch {
        /* already stopped */
      }
      void audioCtx?.close().catch(() => undefined);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      for (const item of disposables) item.dispose();
      document.body.classList.remove("is-driving");
      for (const item of cityOwned) item.dispose();
      for (const porter of porters.values()) porter.dispose();
      disposeDelivery();
      renderer.dispose();
      host.replaceChildren();
    },
  };
}
