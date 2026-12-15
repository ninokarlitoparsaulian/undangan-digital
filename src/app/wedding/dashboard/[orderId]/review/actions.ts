"use server";

// Guest-book forms on the review page are previews: nothing is stored.
export async function previewWish(_data: FormData) {
  return;
}

export async function previewRsvp(_data: FormData) {
  return;
}
