export type PhonePerson = { key: string; name: string; phone: string };

/** The same number written differently: compare the last nine digits (0712..., +254 712...). */
export const phoneKey = (phone: string) => phone.replace(/\D/g, '').slice(-9);

/** People not already on the family list, once each, in name order. */
export function notListed(found: { name: string; phone: string }[], listed: { name: string; phone: string }[]): PhonePerson[] {
  const id = (p: { name: string; phone: string }) => phoneKey(p.phone) || p.name.trim().toLowerCase();
  const seen = new Set(listed.map(id));
  const out: PhonePerson[] = [];
  for (const p of found) {
    const name = p.name.trim().slice(0, 120);
    if (!name || !phoneKey(p.phone)) continue;
    const key = id(p);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ key, name, phone: p.phone.trim() });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** Why this person cannot be saved with this number, or '' if they can. */
export function phoneProblem(phone: string, id: string | undefined, listed: { id: string; name: string; phone: string }[]): string {
  const key = phoneKey(phone);
  if (key.length < 7) return 'Enter their phone number.';
  const taken = listed.find((p) => p.id !== id && phoneKey(p.phone) === key);
  return taken ? `${taken.name} is already listed with this number.` : '';
}
