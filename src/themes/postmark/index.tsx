import { InvitationOpening } from '../invitation-opening';
import { resolveCoverImage } from '../cover-image';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { Cover, Welcome, Prayer, Couple, Events, Gallery, Story, Gift, Thanks } from '../experience-parts';
import { ChapterNav } from '../chapter-nav';
import { ThemeMotion } from '../theme-motion';
import { PostmarkAtmosphere } from './ambient-scene';
import { PostalArtwork } from './postal-artwork';
import { motionRules } from './motion';
import styles from './style.module.css';
import './motion.css';
import './ambient-scene.css';
import './micro-interactions.css';
import './vintage-ornaments.css';

export function Postmark(props: InvitationProps) {
  const { content, guestName, labels, initiallyOpen, children } = props;
  const { welcome, prayer, gallery, story, gift } = sectionPresence(content);
  const intro = welcome || prayer;
  return <main className={'invitation postmark ' + styles.theme}>
    <ThemeMotion rules={motionRules}>
      <InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen}
        labels={labels} ambience={<PostmarkAtmosphere />} navigation={<ChapterNav ariaLabel={labels.navAria} items={[
          ...(intro ? [{ href: '#salam', label: welcome ? labels.navWelcome : labels.prayerHeading }] : []),
          { href: '#mempelai', label: labels.navCouple },
          { href: '#acara', label: labels.navEvents },
          ...(story ? [{ href: '#kisah', label: labels.navStory }] : []),
          ...(gallery ? [{ href: '#galeri', label: labels.navGallery }] : []),
          ...(gift ? [{ href: '#hadiah', label: labels.giftHeading }] : []),
          { href: '#ucapan', label: labels.navResponses },
        ]} />} cover={<>
          <div className="theme-microfield" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} />)}</div>
          <Cover content={content} guestName={guestName} labels={labels} />
        </>}>
        {intro && <section className="invitation-section experience-welcome" id="salam"><PostmarkAtmosphere chapter="salam" /><PostalArtwork chapter="salam" /><Welcome {...props} /><Prayer {...props} /></section>}
        <section className="invitation-section experience-people" id="mempelai"><PostmarkAtmosphere chapter="mempelai" /><PostalArtwork chapter="mempelai" /><h2>{labels.navCouple}</h2><Couple {...props} /></section>
        <section className="invitation-section experience-ceremony" id="acara"><PostmarkAtmosphere chapter="acara" /><PostalArtwork chapter="acara" /><Events {...props} /></section>
        {story && <section className="invitation-section experience-tale" id="kisah"><PostmarkAtmosphere chapter="kisah" /><PostalArtwork chapter="kisah" /><Story {...props} /></section>}
        {gallery && <section className="invitation-section experience-memories" id="galeri"><PostmarkAtmosphere chapter="galeri" /><PostalArtwork chapter="galeri" /><Gallery {...props} /></section>}
        {gift && <section className="invitation-section experience-gift" id="hadiah"><PostmarkAtmosphere chapter="hadiah" /><PostalArtwork chapter="hadiah" /><Gift {...props} /></section>}
        <section className="invitation-section experience-guestbook" id="ucapan"><PostmarkAtmosphere chapter="ucapan" /><PostalArtwork chapter="ucapan" /><h2>{labels.responseHeading}</h2>{children}</section>
        <footer className="invitation-section experience-footer"><PostmarkAtmosphere chapter="penutup" /><PostalArtwork chapter="penutup" /><Thanks {...props} /></footer>
      </InvitationOpening>
    </ThemeMotion>
  </main>;
}
