// Mirror the service-enforced limits in the standalone frontend.
// Keep aligned with invitation-service content.schema.ts and media-service media.usecase.ts.
export const invitationLimits = {
  events: 2,
  photos: 13,
  galleryPhotos: 10,
  videos: 1,
  photoMiB: 5,
  videoMiB: 50,
} as const;
