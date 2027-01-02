/** The colour of the whole picture. The names are those of the photo the player takes. */
export const FILTER_KEY = "hara-filter";
export const FILTERS = [
  { id: "off", name: "عادي", note: "ألوان الشارع زي ما هي" },
  { id: "gold", name: "ذهبي", note: "لون دافي زي شمس العصر" },
  { id: "night", name: "أزرق", note: "لون بارد وهادي" },
  { id: "classic", name: "كلاسيك", note: "ألوان باهتة زي الأفلام القديمة" },
] as const;
export type FilterId = (typeof FILTERS)[number]["id"];
export const readFilter = (saved: string | null): FilterId => FILTERS.find((item) => item.id === saved)?.id ?? "off";

/** What each level of drawing means, in the words of the settings page. */
export const QUALITY_NOTES = {
  auto: "اللعبة بتختار أحسن صورة موبايلك يقدر عليها",
  low: "أخف حاجة: أسرع، وأهدى على البطارية",
  medium: "وسط: ظل وتفاصيل من غير حمل كبير",
  high: "أعلى تفاصيل: للموبايل القوي، وبتسخّن أكتر",
} as const;
