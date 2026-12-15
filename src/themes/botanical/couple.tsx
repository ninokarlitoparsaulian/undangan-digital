import type { InvitationProps } from '../invitation';
import { GardenSprig, GardenDivider } from './garden-art';

export function BotanicalCouple({content, slug, demoMedia, labels}: InvitationProps) {
  const people = [
    { name: content.bride, label: labels.brideLabel, order: content.family.brideChildOrder, father: content.family.brideFather, mother: content.family.brideMother, photo: content.bridePhoto },
    { name: content.groom, label: labels.groomLabel, order: content.family.groomChildOrder, father: content.family.groomFather, mother: content.family.groomMother, photo: content.groomPhoto },
  ];
  return <div className="experience-couple">{people.map((person,index) => {
    const photo = person.photo && content.media.some(media => media.id === person.photo && media.kind === 'PHOTO') ? person.photo : undefined;
    return <article key={index} className={photo ? 'garden-person garden-person--photo' : 'garden-person'} data-garden-person={index === 0 ? 'bride' : 'groom'}>
      {photo && <div className="garden-portrait">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={demoMedia?.[photo] ?? `/api/media/${slug}/${photo}`} alt={`${labels.photoAlt} ${person.name}`} loading="lazy" />
        <div className="garden-portrait-flora" aria-hidden="true"><GardenSprig/></div>
      </div>}
      <div className="garden-person-copy">
        <p className="eyebrow">{person.label}</p><h3>{person.name}</h3>
        {(person.father || person.mother) && <p>{person.label}{person.order ? ' ' + person.order : ''} {labels.childOf}
          {person.father && <> {labels.fatherTitle} {person.father.replace(/^(?:bapak|pak)\s+/i, '')}</>}
          {person.mother && <>{person.father ? <><br />&amp; </> : ' '}{labels.motherTitle} {person.mother.replace(/^ibu\s+/i, '')}</>}</p>}
        <div className="garden-person-divider" aria-hidden="true"><GardenDivider/></div>
      </div>
    </article>;
  })}</div>;
}
