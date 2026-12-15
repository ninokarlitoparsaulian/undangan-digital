import type { ReactNode } from 'react';

// Original layered botanical and architectural artwork. Each object is its own
// transform target, so the entrance and ambient motion never overwrite each other.
const palette = ['#762537','#aa4e53','#ce9360','#edc889','#a67b42','#5e4a35'];
function Petals({ x, y, size, variant = 0 }: { x: number; y: number; size: number; variant?: number }) {
  return <g transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}>
    {Array.from({length: 12}, (_, i) => <g key={i} transform={'rotate(' + i*30 + ')'}>
      <path d="M0 0C-12-7-18-32 0-45C19-33 12-7 0 0Z" fill={palette[(i % 2 + variant) % palette.length]} stroke="#e2b96f" strokeWidth=".9"/>
      <path d="M0-5Q-6-21 0-39Q7-21 0-5" fill="none" stroke="#f5d6a0" strokeWidth=".65" opacity=".68"/>
    </g>)}
    {Array.from({length: 8}, (_, i) => <path key={i} transform={'rotate(' + (i*45+15) + ')'} d="M0 0Q-15-10 0-25Q15-10 0 0" fill={palette[(variant+2)%palette.length]} stroke="#ffe4ab" strokeWidth=".8"/>)}
    <circle r="10" fill="#ce9c59" stroke="#f5d99e" strokeWidth="1.5"/>
    {Array.from({length: 10}, (_, i) => <circle key={i} transform={'rotate(' + i*36 + ')'} cy="-5.8" r="1.25" fill="#6b3035"/>)}
  </g>;
}
function Branch({ mirror = false }: { mirror?: boolean }) {
  return <svg viewBox="0 0 180 270" fill="none">
    <g transform={mirror ? 'translate(180 0) scale(-1 1)' : undefined}>
      <path d="M5 270C48 196 39 130 141 18M5 270C51 227 97 230 157 158M12 255C20 183 1 137 25 87" stroke="#a37b43" strokeWidth="3" strokeLinecap="round"/>
      {Array.from({length: 10}, (_, i) => <g key={i} transform={'translate(' + (15+i*12) + ' ' + (237-i*22) + ') rotate(' + (i%2 ? 26 : -45) + ')'}>
        <path d="M0 0Q-28-22-9-56Q24-40 0 0Z" fill={i%3===0?'#7a333f':'#807149'} stroke="#e7bb70" strokeWidth="1.1"/>
        <path d="M0-3-9-48M-3-16l-10-10m7 17 13-15M-7-32l-8-9m8 12 9-13" stroke="#e5c68c" strokeWidth=".7"/>
      </g>)}
      <Petals x={43} y={181} size={.8}/><Petals x={105} y={107} size={.96} variant={1}/><Petals x={139} y={30} size={.58} variant={2}/>
      <Petals x={133} y={185} size={.6} variant={1}/><Petals x={25} y={86} size={.52} variant={2}/>
      {Array.from({length: 12}, (_, i) => <circle key={i} cx={12+(i*41)%148} cy={25+(i*49)%222} r={1.2+i%2} fill="#edc889"/>)}
    </g>
  </svg>;
}
function Palace() {
  return <svg viewBox="0 0 420 215" fill="none">
    <path d="M14 190h392v8H14Z" fill="#5b3433" stroke="#d2a45e"/>
    <path d="M43 94h334v94H43Z" fill="#733644" stroke="#d9af6b" strokeWidth="2"/>
    {Array.from({length: 11}, (_,i)=><g key={i} transform={'translate('+(49+i*30)+' 108)'}>
      <rect width="27" height="64" fill={i%2?'#9b6047':'#59313a'} stroke="#e7b975" strokeWidth=".8"/>
      <path d="M13.5 4 25 19 13.5 34 2 19ZM13.5 36 25 49 13.5 62 2 49Z" fill="none" stroke="#e7b975" strokeWidth="1"/>
      <path d="M13.5 5v29m-11-15h22M13.5 37v24m-11-12h22" stroke="#d6a15a" strokeWidth=".6"/>
    </g>)}
    <path d="M12 93Q55 70 78 9Q98 56 127 61Q169 42 210 0Q251 42 293 61Q322 56 342 9Q365 70 408 93Q210 125 12 93Z" fill="#48212d" stroke="#dcaf68" strokeWidth="3"/>
    {Array.from({length: 7},(_,i)=><path key={i} d={'M'+(19+i*2)+' '+(90+i*2)+'Q210 '+(100+i*3)+' '+(401-i*2)+' '+(90+i*2)} stroke="#d2a45e" strokeWidth=".8" opacity=".8"/>)}
    <path d="M78 13Q116 89 210 5Q304 89 342 13M45 98h330M43 178h334M43 185h334" stroke="#f3cf8a" strokeWidth="1.5"/>
    <path d="M190 188v-45h40v45M197 188v-38h26v38" fill="#3e242b" stroke="#e1b77a" strokeWidth="2"/>
    <path d="M173 198h74m-65-6h56m-52-6h48" stroke="#dcb270" strokeWidth="2"/>
  </svg>;
}
function Hills({ dusk = false }: { dusk?: boolean }) {
  return <svg viewBox="0 0 420 165" fill="none" preserveAspectRatio="xMidYMid meet">
    <circle cx={dusk?302:114} cy="56" r="44" fill={dusk?'#e5b978':'#f5db99'} opacity=".85"/>
    <path d="M0 102 74 34l39 41 52-57 69 76 75-60 111 78v53H0Z" fill={dusk?'#78514b':'#a98b6c'}/>
    <path d="M0 130 86 81l67 46 82-61 83 64 102-47v82H0Z" fill={dusk?'#573640':'#777759'}/>
    <path d="M0 143Q90 92 190 137T420 119v46H0Z" fill={dusk?'#472631':'#5f6149'}/>
    {Array.from({length: 7},(_,i)=><path key={i} d={'M0 '+(147+i*3)+'Q135 '+(112+i*5)+' 260 '+(145+i*3)+'T420 '+(136+i*4)} stroke="#dbb679" strokeWidth=".9" opacity=".58"/>)}
  </svg>;
}
function Medallion() {
  return <svg viewBox="0 0 130 130" fill="none">
    <circle cx="65" cy="65" r="62" fill="#6d2c40" stroke="#e3bc7a" strokeWidth="2"/>
    <circle cx="65" cy="65" r="56" stroke="#e3bc7a" strokeDasharray="2 3"/>
    {Array.from({length: 12},(_,i)=><g key={i} transform={'translate(65 65) rotate('+i*30+')'}><path d="M0-10Q-17-24 0-51Q17-24 0-10Z" fill="#ad7748" stroke="#f3d49a"/><path d="M0-14V-46" stroke="#e7bc78"/></g>)}
    <circle cx="65" cy="65" r="14" fill="#deb26c" stroke="#f6d89c"/><path d="m65 54 11 11-11 11-11-11Z" fill="#78394a"/>
  </svg>;
}
function Heron() {
  return <svg viewBox="0 0 150 90" fill="none">
    <path d="M3 24Q33 9 69 47Q94 7 145 13Q117 54 81 57L70 76 62 58Q24 53 3 24Z" fill="#f1d394" stroke="#9e7043" strokeWidth="1.5"/>
    <path d="M13 26 56 50M27 22l35 29M137 18 88 50m34-29-38 31" stroke="#b7834b" strokeWidth="1.4"/>
    <path d="M67 53Q74 35 83 38l13 4-12 4-5 17" fill="#e7bd75" stroke="#9e7043"/>
  </svg>;
}
function Ribbon() {
  return <svg viewBox="0 0 420 44" fill="none">
    <path d="M0 4h420v36H0Z" fill="#733045"/>
    {Array.from({length: 14},(_,i)=><g key={i} transform={'translate('+i*30+' 0)'}><path d="m15 5 14 17-14 17L1 22Z" fill="#a56543" stroke="#e2b16b"/><path d="m15 12 8 10-8 10-8-10Z" fill="#5a2937" stroke="#f0cb88"/><path d="M0 8h30M0 36h30" stroke="#dab075" strokeWidth=".7"/></g>)}
    <path d="M0 3h420M0 41h420" stroke="#f2d194" strokeWidth="2"/>
  </svg>;
}
type ObjectName = 'hills' | 'dusk' | 'palace' | 'branchL' | 'branchR' | 'medalL' | 'medalR' | 'heron' | 'ribbon';
const artworks: Record<ObjectName, ReactNode> = {
  hills:<Hills/>, dusk:<Hills dusk/>, palace:<Palace/>, branchL:<Branch/>, branchR:<Branch mirror/>,
  medalL:<Medallion/>, medalR:<Medallion/>, heron:<Heron/>, ribbon:<Ribbon/>,
};
const layouts: Record<string, ObjectName[]> = {
  cover:['branchL','branchR','heron'],
  salam:['hills','branchL','heron','branchR'],
  mempelai:['palace','branchL','branchR','medalL','medalR'],
  acara:['palace','medalL','medalR','ribbon','heron'],
  kisah:['hills','heron','branchL','branchR'],
  galeri:['branchL','branchR','medalL','ribbon'],
  hadiah:['ribbon','medalL','medalR','branchR'],
  ucapan:['branchL','branchR','heron','medalR'],
  penutup:['dusk','palace','branchL','branchR','heron','ribbon'],
};
export function SceneArt({ chapter }: { chapter?: string }) {
  return <div className="minangkala-artwork" aria-hidden="true">
    {(layouts[chapter ?? 'cover'] ?? layouts.salam).map((name, i)=>
      <div key={name} className={'minangkala-object minangkala-object--'+name} data-minangkala-art-order={i%5}>
        <div className="minangkala-object-motion">{artworks[name]}</div>
      </div>)}
  </div>;
}
