// Animate stable content nodes, never section anchors, navigation, dialogs or video.
export const motionRules = [
  { selector: '.invitation-hero-copy > :is(h1,p,button)', name: 'BotanicalCoverReveal' },
  { selector: '#salam > :is(h2,p,blockquote)', name: 'BotanicalGreetingReveal' },
  { selector: '#mempelai > h2', name: 'BotanicalHeadingReveal' },
  { selector: '[data-garden-person="bride"], [data-garden-person="groom"]', name: 'BotanicalCoupleReveal' },
  { selector: '#acara > :is(h2,p,.invitation-countdown,.garden-gate), #acara .experience-events > article', name: 'BotanicalEventReveal' },
  { selector: '#galeri > h2', name: 'BotanicalGalleryReveal' },
  { selector: '#galeri .experience-gallery > figure:not(.experience-gallery-video)', name: 'BotanicalAlbumReveal' },
  { selector: '#kisah h2, #kisah .experience-story-body', name: 'BotanicalStoryReveal' },
  { selector: '#hadiah > :is(h2,p,.garden-gift-art)', name: 'BotanicalGiftReveal' },
  { selector: '#ucapan > h2, #ucapan h3, #ucapan article > :is(p,strong), .experience-footer > :is(h2,strong)', name: 'BotanicalClosingReveal' },
] as const;