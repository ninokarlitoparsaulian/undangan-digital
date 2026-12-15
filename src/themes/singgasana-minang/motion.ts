// Individual DOM elements, not entire sections, are the reveal targets.
// Gallery photographs are never transformed; only their figure fades.
export const motionRules = [
  { selector: '.invitation-hero-copy > p, .invitation-hero-copy > button', name: 'RoyalCover' },
  { selector: '.royal-name, .royal-amp', name: 'RoyalNames' },
  { selector: '.invitation-section h2, .experience-couple h3, .experience-events h3', name: 'RoyalHeading' },
  { selector: '.experience-welcome p, .experience-prayer p, .experience-prayer cite, .experience-footer h2, .experience-footer strong', name: 'RoyalVerse' },
  { selector: '.experience-couple article > p, .experience-couple article > img', name: 'RoyalPortrait' },
  { selector: '.invitation-countdown dt, .invitation-countdown dd', name: 'RoyalTime' },
  { selector: '.experience-events article > p, .experience-events article > strong, .experience-map-link', name: 'RoyalCeremony' },
  { selector: '.experience-story-moment, .experience-story-body > p', name: 'RoyalStory' },
  { selector: '.experience-gallery > figure', name: 'RoyalAlbum' },
  { selector: '.experience-gift > p, .experience-footer > strong, .experience-guestbook h3, .experience-guestbook label, .experience-guestbook input, .experience-guestbook textarea, .experience-guestbook select, .experience-guestbook form button, .experience-guestbook article > p, .experience-guestbook article > strong', name: 'RoyalReply' },
] as const;
