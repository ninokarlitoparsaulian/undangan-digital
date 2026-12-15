import { InvitationOpening } from '../invitation-opening';
import { resolveCoverImage } from '../cover-image';
import type { InvitationProps } from '../invitation';
import { sectionPresence } from '../section-presence';
import { Cover, Welcome, Prayer, Events, Gallery, Story, Gift, Thanks } from '../experience-parts';
import { ChapterNav } from '../chapter-nav';
import './layout.css';
import './ornaments.css';
import './motion.css';
import './ambient-scene.css';
import { BotanicalAtmosphere } from './ambient-scene';
import { BotanicalMotion } from './motion-controller';
import { BotanicalCouple } from './couple';
import { GardenGate, GardenGift } from './garden-art';

/** Isolated art direction and composition for botanical; business state remains shared. */
export function Botanical(props: InvitationProps) {
  const { content, guestName, initiallyOpen, children } = props;
  const { gallery: hasGallery, story: hasStory, welcome: hasWelcome, prayer: hasPrayer, gift: hasGift } = sectionPresence(content);
  const hasIntro = hasWelcome || hasPrayer;
  return <main className="invitation botanical">
    <BotanicalMotion><InvitationOpening coverImage={resolveCoverImage(props)} initiallyOpen={initiallyOpen} labels={props.labels} ambience={<BotanicalAtmosphere />} navigation={<ChapterNav ariaLabel={props.labels.navAria} items={[...(hasIntro ? [{ href: '#salam', label: hasWelcome ? props.labels.navWelcome : props.labels.prayerHeading }] : []),
        { href: '#mempelai', label: props.labels.navCouple },
        { href: '#acara', label: props.labels.navEvents },
        ...(hasGallery ? [{ href: '#galeri', label: props.labels.navGallery }] : []),
        ...(hasStory ? [{ href: '#kisah', label: props.labels.navStory }] : []),
        { href: '#ucapan', label: props.labels.navResponses },
        ...(hasGift ? [{ href: '#hadiah', label: props.labels.giftHeading }] : [])]} />} cover={<>
      <Cover content={content} guestName={guestName} labels={props.labels} />
    </>}>
      {hasIntro && <section className="invitation-section experience-welcome" id="salam"><BotanicalAtmosphere chapter={hasWelcome ? "salam" : "doa"} /><Welcome {...props}/><Prayer {...props}/></section>}
      <section className="invitation-section experience-people" id="mempelai"><BotanicalAtmosphere chapter="mempelai" /><h2>{props.labels.navCouple}</h2><BotanicalCouple {...props}/></section><section className="invitation-section experience-ceremony" id="acara"><BotanicalAtmosphere chapter="acara" /><Events {...props}/><GardenGate/></section>{hasGallery && <section className="invitation-section experience-memories" id="galeri"><BotanicalAtmosphere chapter="galeri" /><Gallery {...props}/></section>}{hasStory && <section className="invitation-section experience-tale" id="kisah"><BotanicalAtmosphere chapter="kisah" /><Story {...props}/></section>}
      <section className="invitation-section experience-guestbook" id="ucapan"><BotanicalAtmosphere chapter="ucapan" /><h2>{props.labels.responseHeading}</h2>{children}</section>
      {hasGift && <section className="invitation-section experience-gift" id="hadiah"><BotanicalAtmosphere chapter="hadiah" /><Gift {...props}/><GardenGift/></section>}
      <footer className="invitation-section experience-footer"><BotanicalAtmosphere chapter="penutup" /><Thanks {...props}/></footer>
    </InvitationOpening></BotanicalMotion>
  </main>;
}
