import { InvitationOpening } from '../invitation-opening';
import { resolveCoverImage } from '../cover-image';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { Cover, Welcome, Prayer, Couple, Events, Gallery, Story, Gift, Thanks } from '../experience-parts';
import { ChapterNav } from '../chapter-nav';
import styles from './style.module.css';
import { motionRules } from './motion';
import './legacy.css';
import './decorations.css';
import './motion.css';
import './micro-interactions.css';
import './ambient-scene.css';
import './story.css';
import { NocturneAtmosphere } from './ambient-scene';
import { ThemeMotion } from '../theme-motion';

/** Isolated art direction and composition for nocturne; business state remains shared. */
export function Nocturne(props: InvitationProps) {
  const { content, guestName, initiallyOpen, children } = props;
  const { gallery: hasGallery, story: hasStory, welcome: hasWelcome, prayer: hasPrayer, gift: hasGift } = sectionPresence(content);
  const hasIntro = hasWelcome || hasPrayer;
  return <main className={'invitation nocturne ' + styles.theme}>
    <ThemeMotion rules={motionRules}><InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen} labels={props.labels} ambience={<NocturneAtmosphere />} navigation={<ChapterNav ariaLabel={props.labels.navAria} items={[...(hasIntro ? [{ href: '#salam', label: hasWelcome ? props.labels.navWelcome : props.labels.prayerHeading }] : []),
        { href: '#mempelai', label: props.labels.navCouple },
        { href: '#acara', label: props.labels.navEvents },
        ...(hasGallery ? [{ href: '#galeri', label: props.labels.navGallery }] : []),
        ...(hasStory ? [{ href: '#kisah', label: props.labels.navStory }] : []),
        { href: '#ucapan', label: props.labels.navResponses },
        ...(hasGift ? [{ href: '#hadiah', label: props.labels.giftHeading }] : [])]} />} cover={<>
      <div className="theme-microfield" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => <i key={index} />)}
      </div>
      <Cover content={content} guestName={guestName} labels={props.labels} />
    </>}>
      {hasIntro && <section className="invitation-section experience-welcome" id="salam"><NocturneAtmosphere chapter="salam" /><Welcome {...props}/><Prayer {...props}/></section>}
      <section className="invitation-section experience-people" id="mempelai"><NocturneAtmosphere chapter="mempelai" /><Couple {...props}/></section><section className="invitation-section experience-ceremony" id="acara"><NocturneAtmosphere chapter="acara" /><Events {...props}/></section>{hasGallery && <section className="invitation-section experience-memories" id="galeri"><NocturneAtmosphere chapter="galeri" /><Gallery {...props}/></section>}{hasStory && <section className="invitation-section experience-tale" id="kisah"><NocturneAtmosphere chapter="kisah" /><Story {...props}/></section>}
      <section className="invitation-section experience-guestbook" id="ucapan"><NocturneAtmosphere chapter="ucapan" /><h2>{props.labels.responseHeading}</h2>{children}</section>
      {hasGift && <section className="invitation-section experience-gift" id="hadiah"><NocturneAtmosphere chapter="hadiah" /><Gift {...props}/></section>}
      <footer className="invitation-section experience-footer"><NocturneAtmosphere chapter="penutup" /><Thanks {...props}/></footer>
    </InvitationOpening></ThemeMotion>
  </main>;
}
