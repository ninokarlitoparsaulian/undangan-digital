// Aturan motion milik tema ini; tidak ada katalog motion lintas tema.
export const motionRules = [
  { selector: ".invitation-hero-copy > button", name: "segelLilin" },
  { selector: ".invitation-hero h1", name: "suratTerbuka" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video):nth-child(odd)", name: "polaroidKiri" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video):nth-child(even)", name: "polaroidKanan" },
  { selector: ".experience-welcome", name: "kertasBergeser" },
  { selector: ".experience-couple h3", name: "mawarMekar" },
  { selector: ".experience-story article", name: "tintaTerungkap" },
  { selector: ".invitation-hero .recipient", name: "kenanganLembut" },
  { selector: ".experience-events article", name: "amplopMasuk" },
  { selector: ".experience-footer strong", name: "pesanTerbuka" },
] as const;
