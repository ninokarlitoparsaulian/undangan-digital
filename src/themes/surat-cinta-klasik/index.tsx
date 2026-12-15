import { ChapterNav } from '../chapter-nav';
import { resolveCoverImage } from '../cover-image';
import { Couple, Events, Gallery, Gift, Prayer, Story, Thanks, Welcome } from '../experience-parts';
import { InvitationOpening } from '../invitation-opening';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { ClassicAtmosphere } from './ambient-scene';
import { fallbackCover } from './artwork';
import styles from './style.module.css';
import './ambient-scene.css';
import './micro-interactions.css';

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' });

export function SuratCintaKlasik(props: InvitationProps) {
  const { content, labels, guestName, initiallyOpen, children } = props;
  const { welcome, prayer, gallery, story, gift } = sectionPresence(content);
  const eventDate = content.events[0]?.date;
  const coverImage = resolveCoverImage(props);

  return <main className={'invitation surat-cinta-klasik ' + styles.theme}>
    <div className="experience-motion-root">
      <InvitationOpening initiallyOpen={initiallyOpen} labels={labels}
        ambience={<ClassicAtmosphere />}
        navigation={<ChapterNav ariaLabel={labels.navAria} items={[
          ...(welcome || prayer ? [{ href: '#salam', label: welcome ? labels.navWelcome : labels.prayerHeading }] : []),
          { href: '#mempelai', label: labels.navCouple },
          { href: '#acara', label: labels.navEvents },
          ...(gallery ? [{ href: '#galeri', label: labels.navGallery }] : []),
          { href: '#ucapan', label: labels.navResponses },
          ...(story ? [{ href: '#kisah', label: labels.navStory }] : []),
          ...(gift ? [{ href: '#hadiah', label: labels.giftHeading }] : []),
        ]} />}
        cover={<>
          <p className="eyebrow">{labels.coverEyebrow}</p>
          <h1>{content.bride} <span>&amp;</span> {content.groom}</h1>
          <div className={styles.portrait} aria-hidden="true">
            {/* Keep the cover in the stationery layout, with the same source as the desktop photo. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImage ?? fallbackCover} alt="" fetchPriority={coverImage ? 'high' : undefined} />
          </div>
          {eventDate && <time className={styles.date} dateTime={eventDate}>
            {dateFormat.format(new Date(eventDate + 'T12:00:00+07:00'))}
          </time>}
          <p className={styles.salutation}>{labels.coverRecipient}</p>
          <p className="recipient">{guestName}</p>
        </>}>
        {(welcome || prayer) && <section className="invitation-section experience-welcome" id="salam">
          <ClassicAtmosphere chapter="salam" />
          <Welcome {...props} />
          <Prayer {...props} />
        </section>}
        <section className="invitation-section experience-people" id="mempelai">
          <ClassicAtmosphere chapter="mempelai" />
          <h2>{labels.navCouple}</h2>
          <Couple {...props} />
        </section>
        <section className="invitation-section experience-ceremony" id="acara">
          <ClassicAtmosphere chapter="acara" />
          <Events {...props} />
        </section>
        {gallery && <section className="invitation-section experience-memories" id="galeri">
          <ClassicAtmosphere chapter="galeri" />
          <Gallery {...props} />
        </section>}
        <section className="invitation-section experience-guestbook" id="ucapan">
          <ClassicAtmosphere chapter="ucapan" />
          <h2>{labels.responseHeading}</h2>
          {children}
        </section>
        {story && <section className="invitation-section experience-tale" id="kisah">
          <ClassicAtmosphere chapter="kisah" />
          <Story {...props} />
        </section>}
        {gift && <section className="invitation-section experience-gift" id="hadiah">
          <ClassicAtmosphere chapter="hadiah" />
          <Gift {...props} />
        </section>}
        <footer className="invitation-section experience-footer">
          <ClassicAtmosphere chapter="penutup" />
          <Thanks {...props} />
        </footer>
      </InvitationOpening>
    </div>
  </main>;
}
