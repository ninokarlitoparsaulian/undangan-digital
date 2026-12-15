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
import './rose-art.css';
import './story.css';
import { VelvetAtmosphere } from './ambient-scene';
import { ThemeMotion } from '../theme-motion';

/** Isolated art direction and composition for velvet-rose; business state remains shared. */
export function VelvetRose(props: InvitationProps) {
  const { content, guestName, initiallyOpen, children } = props;
  const { gallery: hasGallery, story: hasStory, welcome: hasWelcome, prayer: hasPrayer, gift: hasGift } = sectionPresence(content);
  const hasIntro = hasWelcome || hasPrayer;
  return <main className={'invitation velvet-rose ' + styles.theme}>
    <ThemeMotion rules={motionRules}><InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen} labels={props.labels} ambience={<VelvetAtmosphere />} navigation={<ChapterNav ariaLabel={props.labels.navAria} items={[...(hasIntro ? [{ href: '#salam', label: hasWelcome ? props.labels.navWelcome : props.labels.prayerHeading }] : []),
        ...(hasStory ? [{ href: '#kisah', label: props.labels.navStory }] : []),
        { href: '#mempelai', label: props.labels.navCouple },
        ...(hasGallery ? [{ href: '#galeri', label: props.labels.navGallery }] : []),
        { href: '#acara', label: props.labels.navEvents },
        { href: '#ucapan', label: props.labels.navResponses },
        ...(hasGift ? [{ href: '#hadiah', label: props.labels.giftHeading }] : [])]} />} cover={<>
      <div className="theme-microfield" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => <i key={index} />)}
      </div>
      <Cover content={content} guestName={guestName} labels={props.labels} />
    </>}>
      {hasIntro && <section className="invitation-section experience-welcome" id="salam"><VelvetAtmosphere chapter="salam" /><Welcome {...props}/><Prayer {...props}/></section>}
      {hasStory && <section className="invitation-section experience-tale" id="kisah"><VelvetAtmosphere chapter="kisah" /><Story {...props}/></section>}<section className="invitation-section experience-people" id="mempelai"><VelvetAtmosphere chapter="mempelai" /><Couple {...props}/></section>{hasGallery && <section className="invitation-section experience-memories" id="galeri"><VelvetAtmosphere chapter="galeri" /><Gallery {...props}/></section>}<section className="invitation-section experience-ceremony" id="acara"><VelvetAtmosphere chapter="acara" /><Events {...props}/></section>
      <section className="invitation-section experience-guestbook" id="ucapan"><VelvetAtmosphere chapter="ucapan" /><h2>{props.labels.responseHeading}</h2>{children}</section>
      {hasGift && <section className="invitation-section experience-gift" id="hadiah"><VelvetAtmosphere chapter="hadiah" /><Gift {...props}/></section>}
      <footer className="invitation-section experience-footer"><VelvetAtmosphere chapter="penutup" /><Thanks {...props}/></footer>
    </InvitationOpening></ThemeMotion>
  </main>;
}
