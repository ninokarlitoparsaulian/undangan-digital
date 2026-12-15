// Aturan motion milik tema ini; tidak ada katalog motion lintas tema.
export const motionRules = [
  { selector: ".invitation-hero-copy > button", name: "gununganNaik" },
  { selector: ".invitation-hero h1", name: "ukiranTerbuka" },
  { selector: ".experience-nav a", name: "batikBerjejer" },
  { selector: ".invitation-hero .eyebrow", name: "gapuraTerbuka" },
  { selector: ".experience-people h3", name: "kembangMayang" },
  { selector: ".experience-couple img", name: "bayanganWayang" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video)", name: "kainMenari" },
  { selector: ".experience-welcome h2", name: "aksaraMuncul" },
  { selector: ".experience-events article", name: "cahayaKeemasan" },
  { selector: ".experience-story article, .experience-footer strong", name: "prosesiBerjalan" },
] as const;
