import { GardenSprig, GardenChapterCrown, GardenDivider } from './garden-art';

type Position = 'top-left'|'top-right'|'bottom-left'|'bottom-right'|'crown'|'hem';
const frame: readonly Position[] = ['top-left','top-right','bottom-left','bottom-right','crown','hem'];

/** Every chapter is a composed garden scene, with separately animated objects.
 * Cover edges stay clear of the central portrait. No airborne branches. */
export function BotanicalAtmosphere({ chapter }: { chapter?: string } = {}) {
  const positions: readonly Position[] = chapter ? frame : ['top-left','top-right'];
  return <div className={chapter ? 'theme-atmosphere theme-atmosphere--section' : 'theme-atmosphere'} data-chapter={chapter ?? 'cover'} aria-hidden="true">
    {positions.map((position,index)=><div key={position}
      className={'garden-object garden-object--'+position+(position.includes('-')?' garden-corner':'')}
      data-garden-art-order={index}>
      <div className="garden-object-entry">
        {position==='crown' ? <GardenChapterCrown chapter={chapter ?? 'salam'}/> :
          position==='hem' ? <GardenDivider/> : <GardenSprig edge/>}
      </div>
    </div>)}
    <div className="garden-air">
      {Array.from({length:4},(_, index)=><i className={'garden-petal garden-air-' + index} key={index}/>)}
      <i className="garden-light garden-air-0"/><i className="garden-light garden-air-2"/>
      {(!chapter || chapter === 'mempelai' || chapter === 'galeri' || chapter === 'penutup') && <svg className="garden-butterfly" viewBox="0 0 40 34" fill="none" focusable="false"><g className="garden-wing garden-wing--left"><path d="M20 17C13 2 1 3 3 13Q6 23 20 19Q4 23 10 30Q17 33 20 17Z" fill="#b99b62"/></g><g className="garden-wing garden-wing--right"><path d="M20 17C27 2 39 3 37 13Q34 23 20 19Q36 23 30 30Q23 33 20 17Z" fill="#b99b62"/></g><path d="M20 12v13" stroke="#46624a"/></svg>}
    </div>
  </div>;
}
