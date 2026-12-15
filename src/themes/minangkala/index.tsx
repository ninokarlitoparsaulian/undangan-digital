import { InvitationOpening } from '../invitation-opening';
import { resolveCoverImage } from '../cover-image';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { Welcome, Prayer, Couple, Events, Gallery, Story, Gift, Thanks } from '../experience-parts';
import { ChapterNav } from '../chapter-nav';
import { MinangkalaMotion } from './motion-stage';
import { MinangkalaAtmosphere } from './ambient-scene';
import styles from './style.module.css';
import './motion.css';
import './ambient-scene.css';
import './micro-interactions.css';

export function Minangkala(props: InvitationProps) {
  const { content, guestName, labels, initiallyOpen, children } = props;
  const { welcome, prayer, gallery, story, gift } = sectionPresence(content);
  const intro = welcome || prayer;
  return <main className={'invitation minangkala ' + styles.theme}>
    <MinangkalaMotion>
      <InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen}
        labels={labels} ambience={<MinangkalaAtmosphere />}
        navigation={<ChapterNav ariaLabel={labels.navAria} items={[
          ...(intro ? [{ href: '#salam', label: welcome ? labels.navWelcome : labels.prayerHeading }] : []),
          { href: '#mempelai', label: labels.navCouple },
          { href: '#acara', label: labels.navEvents },
          ...(story ? [{ href: '#kisah', label: labels.navStory }] : []),
          ...(gallery ? [{ href: '#galeri', label: labels.navGallery }] : []),
          ...(gift ? [{ href: '#hadiah', label: labels.giftHeading }] : []),
          { href: '#ucapan', label: labels.navResponses },
        ]} />} cover={<>
          <div className="theme-microfield" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} />)}</div>
          <p className="eyebrow">{labels.coverEyebrow}</p>
          <h1><span className="minangkala-name">{content.bride}</span><span className="minangkala-amp">&amp;</span><span className="minangkala-name">{content.groom}</span></h1>
          <p>{labels.coverRecipient}</p><p className="recipient">{guestName}</p>
        </>}>
        {intro && <section className="invitation-section experience-welcome" id="salam"><MinangkalaAtmosphere chapter="salam" /><Welcome {...props} /><Prayer {...props} /></section>}
        <section className="invitation-section experience-people" id="mempelai"><MinangkalaAtmosphere chapter="mempelai" /><Couple {...props} /></section>
        <section className="invitation-section experience-ceremony" id="acara"><MinangkalaAtmosphere chapter="acara" /><Events {...props} /></section>
        {story && <section className="invitation-section experience-tale" id="kisah"><MinangkalaAtmosphere chapter="kisah" /><Story {...props} /></section>}
        {gallery && <section className="invitation-section experience-memories" id="galeri"><MinangkalaAtmosphere chapter="galeri" /><Gallery {...props} /></section>}
        {gift && <section className="invitation-section experience-gift" id="hadiah"><MinangkalaAtmosphere chapter="hadiah" /><Gift {...props} /></section>}
        <section className="invitation-section experience-guestbook" id="ucapan"><MinangkalaAtmosphere chapter="ucapan" /><h2>{labels.responseHeading}</h2>{children}</section>
        <footer className="invitation-section experience-footer"><MinangkalaAtmosphere chapter="penutup" /><Thanks {...props} /></footer>
      </InvitationOpening>
    </MinangkalaMotion>
  </main>;
}
