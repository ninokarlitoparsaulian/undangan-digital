import { galleryMedia } from './gallery-media';
import type { ReactNode } from 'react';
import type { InvitationProps } from './invitation';
import { Countdown } from './invitation-opening';
import { GalleryLightbox } from './gallery-lightbox';

type Props = Pick<InvitationProps, 'content' | 'slug' | 'demoMedia' | 'labels'>;
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' });
const dateLabel = (value: string) => date.format(new Date(value + 'T12:00:00+07:00'));
const mediaUrl = (props: Props, id: string) => props.demoMedia?.[id] ?? `/api/media/${props.slug}/${id}`;
export function Cover({ content, guestName, labels, children }: Pick<InvitationProps, 'content' | 'guestName' | 'labels'> & { children?: ReactNode }) {
  return <><p className="eyebrow">{labels.coverEyebrow}</p>{children}<h1>{content.bride} <span>&amp;</span> {content.groom}</h1>
    <p>{labels.coverRecipient}</p><p className="recipient">{guestName}</p></>;
}
export function Welcome({ content, labels }: Props) {
  if (!content.welcome?.trim()) return null;
  return <><h2>{labels.welcomeHeading}</h2>
    <p className="invitation-message">{content.welcome}</p></>;
}
export function Prayer({ content, labels }: Props) {
  const verse = content.verse;
  const hasVerse = Boolean(verse && (verse.text || verse.translation || verse.source));
  if (!content.prayer?.trim() && !hasVerse) return null;
  const isArabic = Boolean(verse?.text && /[\u0600-\u06FF]/.test(verse.text));
  return <><h2>{labels.prayerHeading}</h2>
    {hasVerse && verse && <blockquote className="experience-verse">
      {verse.text && <p className="experience-verse-original" dir={isArabic ? 'rtl' : 'auto'} lang={isArabic ? 'ar' : undefined}>{verse.text}</p>}
      {verse.translation && <p className="experience-verse-translation">{verse.translation}</p>}
      {verse.source && <cite className="experience-verse-source">{verse.source}</cite>}
    </blockquote>}
    {content.prayer?.trim() && <p className="invitation-message">{content.prayer}</p>}
  </>;
}
export function Couple({ content, slug, demoMedia, labels }: Props) {
  const people = [
    { name: content.bride, label: labels.brideLabel, order: content.family.brideChildOrder, father: content.family.brideFather, mother: content.family.brideMother, photo: content.bridePhoto },
    { name: content.groom, label: labels.groomLabel, order: content.family.groomChildOrder, father: content.family.groomFather, mother: content.family.groomMother, photo: content.groomPhoto },
  ];
  return <div className="experience-couple">{people.map(person => <article key={person.label}>
    {person.photo && content.media.some(media => media.id === person.photo && media.kind === 'PHOTO') &&
      // eslint-disable-next-line @next/next/no-img-element
      <img src={demoMedia?.[person.photo] ?? `/api/media/${slug}/${person.photo}`} alt={`${labels.photoAlt} ${person.name}`} loading="lazy" />}
    <p className="eyebrow">{person.label}</p><h3>{person.name}</h3>
    {(person.father || person.mother) && <p>{person.label}{person.order ? ' ' + person.order : ''} {labels.childOf}
      {person.father && <> {labels.fatherTitle} {person.father.replace(/^(?:bapak|pak)\s+/i, '')}</>}
      {person.mother && <>{person.father ? <><br />&amp; </> : ' '}{labels.motherTitle} {person.mother.replace(/^ibu\s+/i, '')}</>}</p>}
  </article>)}</div>;
}
export function Events({ content, labels }: Props) {
  const first = content.events[0];
  return <><h2>{labels.eventsHeading}</h2>
    {first?.date && first.time && <Countdown startsAt={`${first.date}T${first.time}:00+07:00`} labels={labels} />}
    <div className="experience-events">{content.events.map((event, index) => <article key={index}>
      <h3>{event.title}</h3>
      <p>{event.date ? dateLabel(event.date) : ''}{event.time ? ` · ${event.time} ${labels.timezone}` : ''}</p>
      <strong>{event.venue}</strong><p>{event.address}</p>
      {event.mapsUrl && <a className="experience-map-link" href={event.mapsUrl} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>
        </svg>
        {labels.mapsButton}
      </a>}
    </article>)}</div></>;
}
export function Gallery(props: Props) {
  const items = galleryMedia(props.content);
  return <><h2>{props.labels.galleryHeading}</h2>
    <GalleryLightbox heading={props.labels.galleryHeading} closeLabel={props.labels.galleryClose}
      previousLabel={props.labels.guestPrevious} nextLabel={props.labels.guestNext}
      media={items.map(({ id, kind }, index) => ({
        id, kind, src: mediaUrl(props, id),
        label: `${kind === 'PHOTO' ? props.labels.photoAlt : props.labels.videoAlt} ${index + 1}`,
      }))} />
  </>;
}
export function Story({ content, labels }: Props) {
  // One blank-line-separated paragraph is one timeline moment. A first line
  // followed by more lines is the customer's own title, not an invented label.
  const moments = content.story.split(/\n\s*\n/).map(part => {
    const [first = '', ...rest] = part.trim().split('\n').map(line => line.trim()).filter(Boolean);
    return { title: rest.length ? first : '', description: rest.length ? rest.join('\n') : first };
  }).filter(moment => moment.title || moment.description);
  if (!moments.length) return null;

  return <div className="experience-story-card">
    <h2>{labels.storyHeading}</h2>
    <div className="experience-story">
      {moments.map(({ title, description }, index) => <article key={index} className="experience-story-item">
        <span className="experience-story-dot" aria-hidden="true" />
        <div className="experience-story-body">
          {title && <h3 className="experience-story-moment">{title}</h3>}
          {description && <p className="invitation-message">{description}</p>}
        </div>
      </article>)}
    </div>
  </div>;
}

export function Gift({ content, labels }: Props) {
  if (!content.gift.account) return null;
  return <><h2>{labels.giftHeading}</h2>
    <p>{content.gift.bank} · {content.gift.account}</p><p>{content.gift.holder}</p></>;
}
export function Thanks({ content, labels }: Props) {
  return <><h2>{labels.thanksHeading}</h2>
    <strong>{content.bride} &amp; {content.groom}</strong></>;
}
