// Why the launcher left the front. Sent by the owner to one of Android's own screens (the folder picker, a settings
// screen, the default-home prompt), it comes back where it was. Any other return, the HOME button above all,
// goes to the start of the home screen with the opening. Kept free of React so the rule can be tested.

/** How soon after being sent to one of Android's screens the launcher must leave the front for it to count. */
export const ERRAND_MS = 4000;

export function onErrand(sentAt: number | null, leftAt: number): boolean {
  return sentAt !== null && leftAt >= sentAt && leftAt - sentAt <= ERRAND_MS;
}

let sentAt: number | null = null;

/** Called right before opening one of Android's own screens that returns to where the owner was. */
export function startErrand(now = Date.now()) {
  sentAt = now;
}

/** Asked once when the launcher leaves the front: true when it should come back where it was. */
export function leavingOnErrand(now = Date.now()): boolean {
  const errand = onErrand(sentAt, now);
  sentAt = null;
  return errand;
}
