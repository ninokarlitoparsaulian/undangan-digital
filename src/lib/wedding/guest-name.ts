// Shared by personalized guest greetings and the customer sharing dialog.
export const guestNameLimit = 60;

export function normalizeGuestName(value: string) {
  return value.replaceAll(/[\p{Cc}\p{Cf}]/gu, '').trim().slice(0, guestNameLimit).trim();
}
