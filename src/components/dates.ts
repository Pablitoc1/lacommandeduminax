/**
 * Les dates du site, toujours à l'heure de Paris (la bande y vit), pareil sur le serveur et dans le navigateur.
 */
const FUSEAU = "Europe/Paris";

const parties = new Intl.DateTimeFormat("en-GB", {
  timeZone: FUSEAU,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function enParties(ms: number) {
  const p = Object.fromEntries(parties.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { annee: +p.year, mois: +p.month, jour: +p.day, heure: +p.hour, minute: +p.minute };
}

/** Écart (ms) entre l'heure de Paris et l'heure universelle à cet instant (1 h l'hiver, 2 h l'été). */
function ecartParis(ms: number): number {
  const p = enParties(ms);
  return Date.UTC(p.annee, p.mois - 1, p.jour, p.heure, p.minute) - Math.floor(ms / 60_000) * 60_000;
}

const jour = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, weekday: "long", day: "numeric", month: "long" });

/** « samedi 20 décembre, 21 h » ou « samedi 20 décembre, 21 h 30 ». */
export function dateLisible(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  const { heure, minute } = enParties(ms);
  return `${jour.format(ms)}, ${heure} h${minute ? ` ${String(minute).padStart(2, "0")}` : ""}`;
}

/** Pour un champ `datetime-local` : « 2026-12-20T21:00 », heure de Paris. */
export function versChampDate(iso: string | undefined): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  const p = enParties(ms);
  const d = (n: number) => String(n).padStart(2, "0");
  return `${p.annee}-${d(p.mois)}-${d(p.jour)}T${d(p.heure)}:${d(p.minute)}`;
}

/** Depuis un champ `datetime-local` lu comme l'heure de Paris : la date ISO, ou undefined si vide. */
export function depuisChampDate(valeur: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(valeur);
  if (!m) return undefined;
  const naif = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const utc = naif - ecartParis(naif - ecartParis(naif));
  return new Date(utc).toISOString();
}
