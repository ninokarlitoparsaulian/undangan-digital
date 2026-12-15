/** All stem junctions and leaf bases are expressed in the same SVG coordinates.
 * Nested animation groups pivot at the attachment point, not the bounding box. */
const branches = [
  { x: 119, y: 150, angle: -72, length: .95 },
  { x: 102, y: 126, angle: -69, length: 1 },
  { x: 91, y: 104, angle: 44, length: .84 },
  { x: 78, y: 82, angle: -60, length: .83 },
  { x: 69, y: 60, angle: 37, length: .75 },
  { x: 60, y: 38, angle: -35, length: .65 },
] as const;
function Leaf({ x, y, angle, length, index }: { x:number; y:number; angle:number; length:number; index:number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${length})`}><g className={'garden-leaf garden-phase-' + index}>
    <path d="M0 0C-18-12-23-40 0-54 23-40 18-12 0 0Z" fill={index % 2 ? '#789267' : '#42694b'} stroke="#355c40" strokeWidth=".6"/>
    <path d="M0 0V-48M0-15l-9-10M0-24l9-10M0-33l-7-8" stroke="#cfdbb8" strokeWidth=".8" fill="none"/>
  </g></g>;
}
function Blossom({ x, y, size, index }: { x:number; y:number; size:number; index:number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}><g className={'garden-blossom garden-phase-' + index}>
    {Array.from({length:6}, (_, i) => <path key={i} transform={`rotate(${i*60})`} d="M0 3C-13-1-17-18-7-25Q0-31 7-25C17-18 13-1 0 3Z" fill="#fffdf2" stroke="#d9cda8" strokeWidth=".8"/>)}
    <circle r="5.5" fill="#bc9f58"/><circle r="2.4" fill="#f1dfa1"/>
  </g></g>;
}
export function GardenSprig({ className = '', edge = false }: {className?:string;edge?:boolean}) {
  return <svg className={className} viewBox="-6 -6 156 196" width="144" height="184" fill="none" aria-hidden="true" focusable="false">
    <g stroke="#617a50" strokeWidth="2" strokeLinecap="round">
      <path data-garden-stem="main" d="M132 174L119 150L102 126L91 104L78 82L69 60L60 38L54 23"/>
      {edge && <path d="M150 190L132 174"/>}
      <path d="M102 126L70 120L46 99M91 104L116 84L122 64M78 82L47 74L24 52M119 150L86 151L65 139"/>
    </g>
    {branches.map((leaf,index)=><Leaf key={index} {...leaf} index={index}/>)}
    <Leaf x={70} y={120} angle={-105} length={.65} index={2}/>
    <Leaf x={116} y={84} angle={67} length={.53} index={3}/>
    <Leaf x={47} y={74} angle={-90} length={.57} index={4}/>
    <Blossom x={46} y={99} size={.76} index={0}/>
    <Blossom x={122} y={64} size={.59} index={1}/>
    <Blossom x={24} y={52} size={.63} index={2}/>
    <Blossom x={65} y={139} size={.8} index={3}/>
    <Blossom x={54} y={23} size={.66} index={4}/>
  </svg>;
}
export function GardenDivider() {
  return <svg viewBox="0 0 144 34" fill="none" aria-hidden="true" focusable="false">
    <path d="M5 18L27 13L46 13L66 18M139 18L117 13L98 13L78 18" stroke="#789267" strokeWidth="1.3"/>
    <Leaf x={27} y={13} angle={-52} length={.27} index={0}/>
    <Leaf x={46} y={13} angle={45} length={.27} index={1}/>
    <Leaf x={117} y={13} angle={52} length={.27} index={2}/>
    <Leaf x={98} y={13} angle={-45} length={.27} index={3}/>
    <Blossom x={72} y={17} size={.43} index={4}/>
  </svg>;
}

export function GardenGate() {
  return <div className="garden-gate" aria-hidden="true"><svg viewBox="0 0 360 210" fill="none" focusable="false">
    <g stroke="#b99b62" strokeWidth="2"><path d="M44 194V120C44 46 100 24 180 24S316 46 316 120v74"/><path d="M55 194v-74c0-65 52-85 125-85s125 20 125 85v74"/><path d="M35 194h29m232 0h29M35 120h29m232 0h29"/></g>
    <g transform="translate(129 10) scale(-.64 1)"><GardenSprig/></g>
    <g transform="translate(231 10) scale(.64 1)"><GardenSprig/></g>
    <path d="M180 24v18" stroke="#b99b62" strokeWidth="1.5"/>
    <g transform="translate(180 42)"><g className="garden-lantern"><path d="M-9 8 0 0 9 8 7 26H-7Z" fill="#f2dfa9" stroke="#9e824c"/><path d="M0 8v18M-9 8H9M-7 26H7" stroke="#9e824c"/><circle cy="17" r="3" fill="#fff7d0"/></g></g>
    <Blossom x={180} y={24} size={.6} index={0}/>
  </svg></div>;
}
export function GardenGift() {
  return <div className="garden-gift-art" aria-hidden="true"><svg viewBox="0 0 230 140" fill="none" focusable="false">
    <g stroke="#b99b62" strokeWidth="1.3"><rect x="70" y="49" width="90" height="79" rx="4" fill="#f5efd9"/><rect x="64" y="44" width="102" height="16" rx="3" fill="#e6dec1"/><path d="M108 44h14v84h-14Z" fill="#8fa77c"/><g className="garden-gift-ribbon"><path d="M115 44Q77 37 90 20q15-12 25 24 10-36 25-24 13 17-25 24Z" fill="#bac69b"/></g></g>
    <g transform="translate(18 47) scale(.42 .45)"><GardenSprig/></g>
    <g transform="translate(212 47) scale(-.42 .45)"><GardenSprig/></g>
  </svg></div>;
}

/** Distinct botanical silhouettes, rooted in explicit stem coordinates.
 * The frame is wider than the foliage so swaying leaves never clip. */
type CrownProfile = {
  stem:string;
  leaves: readonly (readonly [number,number,number,number])[];
  flowers: readonly (readonly [number,number,number])[];
};
const crowns: Record<string,CrownProfile> = {
  // Open floral fan.
  salam:{stem:'M12 52L45 35L72 25L100 42L128 25L155 35L188 52',
    leaves:[[45,35,-55,.46],[72,25,-58,.38],[128,25,58,.38],[155,35,55,.46]],
    flowers:[[100,42,.76],[72,25,.4],[128,25,.4]]},
  // Olive branches surrounding a quiet central flower.
  doa:{stem:'M16 50Q54 50 80 25L100 42L120 25Q146 50 184 50',
    leaves:[[80,25,-38,.44],[100,42,-85,.4],[100,42,85,.4],[120,25,38,.44]],
    flowers:[[100,42,.68]]},
  // Paired bouquets meeting at the centre.
  mempelai:{stem:'M14 55L48 40L68 24L90 50L100 53L110 50L132 24L152 40L186 55',
    leaves:[[48,40,-65,.48],[90,50,-32,.47],[110,50,32,.47],[152,40,65,.48]],
    flowers:[[68,24,.68],[132,24,.68],[100,53,.46]]},
  // A garden arch for the ceremony.
  acara:{stem:'M24 60L24 39L46 19L72 10L100 8L128 10L154 19L176 39L176 60',
    leaves:[[24,39,90,.37],[46,19,-65,.35],[72,10,-95,.28],[128,10,95,.28],[154,19,65,.35],[176,39,-90,.37]],
    flowers:[[100,8,.58],[46,19,.42],[154,19,.42]]},
  // A trailing frame of flowers.
  galeri:{stem:'M12 55L12 25L48 25L72 35L100 25L128 35L152 25L188 25L188 55',
    leaves:[[12,55,48,.4],[48,25,-45,.36],[72,35,-38,.43],[128,35,38,.43],[152,25,45,.36],[188,55,-48,.4]],
    flowers:[[12,25,.36],[100,25,.69],[188,25,.36]]},
  // A winding timeline branch.
  kisah:{stem:'M12 55L35 44L60 47L84 25L110 28L135 12L160 18L188 5',
    leaves:[[35,44,-40,.44],[60,47,45,.36],[84,25,-65,.4],[135,12,74,.28],[160,18,110,.33]],
    flowers:[[60,47,.43],[110,28,.62],[160,18,.42]]},
  // A bouquet tied into a bow.
  hadiah:{stem:'M22 40L55 23L75 46L100 52L125 46L145 23L178 40',
    leaves:[[55,23,-65,.42],[75,46,-35,.46],[125,46,35,.46],[145,23,65,.42]],
    flowers:[[55,23,.5],[145,23,.5],[100,52,.65]]},
  // Two sprigs reaching toward a central bud.
  ucapan:{stem:'M15 44L48 30L74 45L100 19L126 45L152 30L185 44',
    leaves:[[48,30,-48,.43],[74,45,-20,.42],[126,45,20,.42],[152,30,48,.43]],
    flowers:[[48,30,.36],[100,19,.74],[152,30,.36]]},
  // A closing wreath.
  penutup:{stem:'M100 60L65 55L39 38L53 15L100 6L147 15L161 38L135 55L100 60',
    leaves:[[65,55,-65,.38],[39,38,-25,.44],[53,15,-80,.26],[147,15,80,.26],[161,38,25,.44],[135,55,65,.38]],
    flowers:[[100,6,.52],[39,38,.44],[161,38,.44],[100,60,.57]]},
};
export function GardenChapterCrown({chapter}:{chapter:string}) {
  const art = crowns[chapter] ?? crowns.salam;
  return <svg viewBox="-15 -19 230 100" fill="none" aria-hidden="true" focusable="false" data-garden-crown={chapter}>
    <path d={art.stem} stroke="#789267" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    {art.leaves.map(([x,y,angle,length],index)=><Leaf key={index} x={x} y={y} angle={angle} length={length} index={index%6}/>)}
    {art.flowers.map(([x,y,size],index)=><Blossom key={index} x={x} y={y} size={size} index={index%6}/>)}
  </svg>;
}
