// Aturan motion milik tema ini; tidak ada katalog motion lintas tema.
export const motionRules = [
  { selector: ".invitation-hero h1", name: "tiraiMalam" },
  { selector: ".invitation-hero-copy > button", name: "kilauBintang" },
  { selector: ".experience-nav a", name: "garisEmas" },
  { selector: ".invitation-hero .eyebrow", name: "monogramGala" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video)", name: "fotoMalam" },
  { selector: ".experience-events article", name: "kartuGala" },
  { selector: ".experience-welcome h2", name: "judulMalam" },
  { selector: ".experience-couple article", name: "sorotPanggung" },
  { selector: ".experience-story article", name: "galeriGelap" },
  { selector: ".experience-footer strong", name: "penutupGala" },
] as const;
