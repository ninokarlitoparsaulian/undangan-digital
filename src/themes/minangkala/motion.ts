// Individual DOM elements, not entire sections, are the reveal targets.
// Gallery photographs are never transformed; only their figure fades.
export const motionRules = [
  { selector: '.invitation-hero-copy > p, .invitation-hero-copy > button', name: 'MinangkalaCover' },
  { selector: '.minangkala-name, .minangkala-amp', name: 'MinangkalaNames' },
  { selector: '.invitation-section h2, .experience-couple h3, .experience-events h3', name: 'MinangkalaHeading' },
  { selector: '.experience-welcome p, .experience-welcome cite, .experience-footer strong', name: 'MinangkalaVerse' },
  { selector: '.experience-couple article > p, .experience-couple article > img', name: 'MinangkalaPortrait' },
  { selector: '.invitation-countdown dt, .invitation-countdown dd', name: 'MinangkalaTime' },
  { selector: '.experience-events article > p, .experience-events article > strong, .experience-map-link', name: 'MinangkalaCeremony' },
  { selector: '.experience-story-moment, .experience-story-body > p', name: 'MinangkalaStory' },
  { selector: '.experience-gallery > figure', name: 'MinangkalaAlbum' },
  { selector: '.experience-gift > p, .experience-guestbook h3, .experience-guestbook label, .experience-guestbook input, .experience-guestbook textarea, .experience-guestbook select, .experience-guestbook form button, .experience-guestbook article > p, .experience-guestbook article > strong', name: 'MinangkalaReply' },
] as const;
