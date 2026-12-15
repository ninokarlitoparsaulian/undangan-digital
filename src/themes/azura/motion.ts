// Aturan motion milik tema ini; tidak ada katalog motion lintas tema.
export const motionRules = [
  { selector: ".invitation-hero h1", name: "ombakMasuk" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video):nth-child(odd)", name: "kartuPosTerbang" },
  { selector: ".experience-nav a", name: "burungMelintas" },
  { selector: ".experience-welcome h2", name: "riakMelebar" },
  { selector: ".experience-ceremony h2", name: "buihMenyapu" },
  { selector: ".experience-events article", name: "perahuBerlayar" },
  { selector: ".invitation-hero .recipient", name: "matahariTerbit" },
  { selector: ".invitation-hero .eyebrow", name: "awanMengalun" },
  { selector: ".experience-gallery figure:not(.experience-gallery-video):nth-child(even)", name: "albumPesisir" },
  { selector: ".experience-footer strong", name: "sapaanPantai" },
] as const;
