import { CONTRACTS, SHIFTS, contractOf, nearest, offered, slotsAt, type Contract, type Social } from "./contracts.ts";
import { hoodOf, standingIn } from "./hoods.ts";
import { RANKS } from "./rank.ts";
import { arabic } from "./service-menu.ts";

const left = (shifts: number) => {
  const more = SHIFTS - shifts;
  return more <= 0 ? "دي آخر وردية" : more === 1 ? "فاضل وردية واحدة" : more === 2 ? "فاضل ورديتين" : `فاضل ${arabic(more)} ورديات`;
};

/** Steady work, on the missions page: how well the road knows him, what he signed, and one offer at the most. */
export function workCard(host: HTMLElement, social: Social, rank: number, road: { id: string; name: string }, names: (id: string) => string, rides: (contract: Contract) => string, act: (what: { sign: string } | { later: string }) => void) {
  const standing = standingIn(social.hoods, road.id);
  const level = hoodOf(standing);
  const signed = social.contracts.map((item) => {
    const known = contractOf(item.id)!;
    return `<li><b>${known.icon} ${known.title}</b><span>${arabic(item.trips)} / ${arabic(known.trips)}</span><em>${left(item.shifts)}</em><i style="width:${Math.round((item.trips / known.trips) * 100)}%"></i></li><li class="work-note"><small>${rides(known)} على ${names(known.road)} | ${known.note}</small></li>`;
  });
  const offer = offered(social, rank, road.id);
  const near = nearest(social, rank);
  const slots = slotsAt(rank);
  const hint =
    slots === 0
      ? `الشركات بتطلب من رتبة «${RANKS[1]!.name}» وطالع`
      : social.contracts.length >= slots
        ? slots < 3
          ? `خلّص العقد اللي معاك الأول${slots === 1 ? "، أو ابقى صاحب أسطول وخد عقدين" : ""}`
          : "معاك أكبر عدد من العقود"
        : social.cooldown[near.id]
          ? `عرض ${near.title} بيرجع بعد ${social.cooldown[near.id] === 1 ? "وردية" : social.cooldown[near.id] === 2 ? "ورديتين" : `${arabic(social.cooldown[near.id]!)} ورديات`}`
          : rank < near.rank
            ? `عرض ${near.title} محتاج رتبة «${RANKS[near.rank - 1]!.name}»`
            : `اشتغل على ${names(near.road)} عشان ييجي عرض ${near.title}: ${arabic(Math.floor(standingIn(social.hoods, near.road)))} من ${arabic(near.standing)}`;
  host.innerHTML =
    `<p class="label">شغل ثابت <small>${arabic(social.contracts.length)} من ${arabic(slots)} عقود</small></p><ul>` +
    `<li><b>📍 ${road.name}</b><span>${level.name}</span><em>${level.off ? `خصم خدمة ${arabic(Math.round(level.off * 100))}٪` : `${arabic(Math.floor(standing))} / ${arabic(level.next?.from ?? 100)}`}</em><i style="width:${Math.round(standing)}%"></i></li>${signed.join("")}</ul>` +
    (offer
      ? `<div class="work-offer"><div><b>${offer.icon} عرض عقد: ${offer.title}</b><button type="button" class="choice" data-sign="${offer.id}">امضي</button><button type="button" class="choice" data-later="${offer.id}">مش دلوقتي</button></div><small>${offer.note} | ${rides(offer)} على ${names(offer.road)} | في ٣ ورديات</small><small>الرحلة +٢٠٪، والمكافأة في الآخر ٣٥٪</small></div>`
      : `<p class="hint">${hint}</p>`);
  host.querySelector<HTMLElement>("[data-sign]")?.addEventListener("click", (event) => act({ sign: (event.currentTarget as HTMLElement).dataset.sign! }));
  host.querySelector<HTMLElement>("[data-later]")?.addEventListener("click", (event) => act({ later: (event.currentTarget as HTMLElement).dataset.later! }));
}

/** Roads where somebody gives work, and every road he has worked on. */
export const postings = (social: Social) => [...new Set([...Object.keys(social.hoods), ...CONTRACTS.map((item) => item.road)])].sort((a, b) => standingIn(social.hoods, b) - standingIn(social.hoods, a));
