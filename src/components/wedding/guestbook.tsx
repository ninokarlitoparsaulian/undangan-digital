import type { ReactNode } from "react";
import type { ThemeLabels } from "@/themes/presentation";

type Wish = { id: string; name: string; message: string; createdAt: Date };

type Props = {
  slug: string;
  guestName: string;
  labels: ThemeLabels;
  wishes: Wish[];
  attendance: { attending: number; declined: number };
  wishAction: (data: FormData) => Promise<void>;
  rsvpAction: (data: FormData) => Promise<void>;
};

// Rendered inside the theme section (which provides the #ucapan anchor and heading).
// Server-rendered: two plain forms, no client JavaScript.
export function GuestBook({ guestName, labels, wishes, attendance, wishAction, rsvpAction }: Props): ReactNode {
  return (
    <div className="wed-guestbook">
      <p>
        {labels.guestRsvpYes}: {attendance.attending} · {labels.guestRsvpNo}: {attendance.declined}
      </p>

      <form action={rsvpAction} className="wed-form">
        <h3>{labels.guestRsvpHeading}</h3>
        <label>
          {labels.guestNameLabel}
          <input name="name" defaultValue={guestName} maxLength={60} required />
        </label>
        <label>
          {labels.guestRsvpAttendanceLabel}
          <select name="attendance" defaultValue="HADIR">
            <option value="HADIR">{labels.guestRsvpYes}</option>
            <option value="TIDAK_HADIR">{labels.guestRsvpNo}</option>
          </select>
        </label>
        <label>
          {labels.guestCountLabel}
          <input name="guestCount" type="number" min={1} max={10} defaultValue={1} />
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wed-hp" />
        <button type="submit">{labels.guestRsvpButton}</button>
      </form>

      <form action={wishAction} className="wed-form">
        <h3>{labels.guestWishHeading}</h3>
        <label>
          {labels.guestNameLabel}
          <input name="name" defaultValue={guestName} maxLength={60} required />
        </label>
        <label>
          {labels.guestWishLabel}
          <textarea name="message" maxLength={500} required />
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wed-hp" />
        <button type="submit">{labels.guestWishButton}</button>
      </form>

      <h3>{labels.guestWishesHeading}</h3>
      {wishes.length === 0 ? <p>{labels.guestNoWishes}</p> : (
        <ul>
          {wishes.map((wish) => (
            <li key={wish.id}><strong>{wish.name}</strong>: {wish.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
