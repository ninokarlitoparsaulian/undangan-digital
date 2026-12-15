import { InvitationOpening } from '../invitation-opening';
import { resolveCoverImage } from '../cover-image';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { Welcome, Prayer, Couple, Events, Gallery, Story, Gift, Thanks } from '../experience-parts';
import { ChapterNav } from '../chapter-nav';
import { RoyalMotion } from './motion-stage';
import { RoyalAtmosphere } from './ambient-scene';
import styles from './style.module.css';
import './motion.css';
import './desktop-photo.css';
import './ambient-scene.css';


export function SinggasanaMinang(props: InvitationProps) {
  const { content, guestName, labels, initiallyOpen, children } = props;
  const { welcome, prayer, gallery, story, gift } = sectionPresence(content);
  const intro = welcome || prayer;
  return <main className={'invitation singgasana-minang ' + styles.theme}>
    <RoyalMotion>
      <InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen}
        labels={labels} ambience={<RoyalAtmosphere />}
        navigation={<ChapterNav ariaLabel={labels.navAria} items={[
          ...(intro ? [{ href: '#salam', label: welcome ? labels.navWelcome : labels.prayerHeading }] : []),
          { href: '#mempelai', label: labels.navCouple },
          { href: '#acara', label: labels.navEvents },
          ...(story ? [{ href: '#kisah', label: labels.navStory }] : []),
          ...(gallery ? [{ href: '#galeri', label: labels.navGallery }] : []),
          ...(gift ? [{ href: '#hadiah', label: labels.giftHeading }] : []),
          { href: '#ucapan', label: labels.navResponses },
        ]} />} cover={<>
          <p className="eyebrow">{labels.coverEyebrow}</p>
          <h1><span className="royal-name">{content.bride}</span><span className="royal-amp">&amp;</span><span className="royal-name">{content.groom}</span></h1>
          <p>{labels.coverRecipient}</p><p className="recipient">{guestName}</p>
        </>}>
        {intro && (
          <section className="invitation-section experience-welcome" id="salam">
            <RoyalAtmosphere chapter={welcome ? 'salam' : 'doa'} />
            <Welcome {...props} />
            <Prayer {...props} />
          </section>
        )}
        <section className="invitation-section experience-people" id="mempelai"><RoyalAtmosphere chapter="mempelai" /><Couple {...props} /></section>
        <section className="invitation-section experience-ceremony" id="acara"><RoyalAtmosphere chapter="acara" /><Events {...props} /></section>
        {story && <section className="invitation-section experience-tale" id="kisah"><RoyalAtmosphere chapter="kisah" /><Story {...props} /></section>}
        {gallery && <section className="invitation-section experience-memories" id="galeri"><RoyalAtmosphere chapter="galeri" /><Gallery {...props} /></section>}
        {gift && <section className="invitation-section experience-gift" id="hadiah"><RoyalAtmosphere chapter="hadiah" /><Gift {...props} /></section>}
        <section className="invitation-section experience-guestbook" id="ucapan"><RoyalAtmosphere chapter="ucapan" /><h2>{labels.responseHeading}</h2>{children}</section>
        <footer className="invitation-section experience-footer"><RoyalAtmosphere chapter="penutup" /><Thanks {...props} /></footer>
      </InvitationOpening>
    </RoyalMotion>
  </main>;
}
