type Chapter = 'salam' | 'mempelai' | 'acara' | 'kisah' | 'galeri' | 'hadiah' | 'ucapan' | 'penutup';

// Decorative illustrations remain in their own row, away from real photographs,
// religious text, account details and interactive controls.
function Heart({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return <path transform={`translate(${x} ${y})`} d="M0 3C-8-6-17 4 0 15 17 4 8-6 0 3Z" fill="#7c293c"/>;
}
function Sprig({ mirror = false }: { mirror?: boolean }) {
  return <g transform={mirror ? 'translate(300 0) scale(-1 1)' : undefined} stroke="#9b8255" strokeWidth="1.2" fill="#c0a578">
    <path d="M13 122Q39 98 55 63M23 112l-5-15M34 101l17-8M43 86l-4-14" fill="none"/>
    <path d="M18 97q-15-5-10-15 12 2 10 15ZM34 101q11-14 20-7-4 11-20 7ZM39 72q-10-7-7-17 11 4 7 17ZM50 76q3-17 14-17 1 12-14 17Z"/>
    <circle cx="55" cy="62" r="3" fill="#aa7277"/><circle cx="13" cy="122" r="2.4" fill="#aa7277"/>
  </g>;
}
function Stamp({ color = '#849179', x = 211, y = 18 }: { color?: string; x?: number; y?: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="postmark-postage"><rect width="40" height="47" rx="1" fill="#fff9ef" stroke="#bfa98c" strokeDasharray="2 3" strokeWidth="3"/><rect x="4" y="4" width="32" height="39" fill={color}/>
      <path d="M8 34 17 23l7 6 7-12v21H8Z" fill="#f4e6cf" opacity=".85"/><circle cx="13" cy="13" r="4" fill="#f4e6cf"/>
      <path d="M8 40h23" stroke="#f4e6cf" strokeWidth=".8"/></g>
  </g>;
}
function Seal({ x = 150, y = 88 }: { x?: number; y?: number }) {
  return <g transform={`translate(${x} ${y})`}><path d="M-15-6Q-18-16-7-17Q0-21 8-16Q19-17 17-5Q22 3 15 11Q13 21 1 17Q-12 21-16 10Q-22 2-15-6Z" fill="#7c293c" stroke="#a65b63"/><circle r="12" stroke="#d5a4a0" fill="none"/><path d="M0-3C-6-10-12-2 0 7 12-2 6-10 0-3Z" fill="#f5d9c2"/></g>;
}
function Envelope({ gift = false, closed = false }: { gift?: boolean; closed?: boolean }) {
  return <>
    <rect x="78" y="42" width="144" height="77" rx="3" fill="#e5c9a3" stroke="#a87d56"/>
    {!closed && <g className="postmark-letter-paper"><rect x="95" y="24" width="110" height="78" rx="2" fill="#fff9ef" stroke="#bfa98c"/><path d="M107 39h86M107 48h69M107 57h81M107 66h53" stroke="#b7a38a" strokeWidth="1.4"/>{gift ? <Heart x={150} y={69}/> : <path d="M165 76q8-9 13 0t10-2" stroke="#7c293c" strokeWidth="1.5"/>}</g>}
    <path d="M78 42l72 46 72-46v77H78Z" fill="#e9cda5" stroke="#a87d56"/><path d="M78 119l72-53 72 53" fill="#f3dfbf" stroke="#a87d56"/><path d="M78 42l72 46 72-46" stroke="#b28a65" fill="none"/><Seal/>
    {gift && <g stroke="#9b8255" strokeWidth="1.8" fill="none"><path d="M104 42v77M196 42v77M78 101h144"/><path d="M150 101q-39-30-38-6 12 16 38 6 39-30 38-6-12 16-38 6"/></g>}
  </>;
}
function Prints() {
  return <>
    <g transform="rotate(-9 119 72)"><rect x="74" y="25" width="91" height="98" fill="#fff9ef" stroke="#bfa98c"/><rect x="81" y="32" width="77" height="76" fill="#d7c6a7"/>
      <path d="M81 108l21-29 16 15 15-23 25 37" fill="#879579"/><circle cx="143" cy="47" r="8" fill="#f5e3b5"/>
      <path d="m74 31 29-15 5 11-29 15Z" fill="#d8ba8e" opacity=".92"/></g>
    <g transform="rotate(9 180 70)"><rect x="136" y="24" width="91" height="98" fill="#fff9ef" stroke="#bfa98c"/><rect x="143" y="31" width="77" height="76" fill="#e1c3b3"/>
      <path d="M143 107l20-27 18 15 17-22 22 34" fill="#aa777a"/><circle cx="207" cy="45" r="8" fill="#fff0cc"/>
      <path d="m198 16 30 15-5 11-30-15Z" fill="#d8ba8e" opacity=".92"/></g>
  </>;
}
function Postcard({ calendar = false }: { calendar?: boolean }) {
  return <><rect x="67" y="29" width="166" height="90" rx="2" fill="#e5c8a4" stroke="#a87d56" transform="rotate(-4 150 74)"/><rect x="67" y="27" width="166" height="90" rx="2" fill="#fff9ef" stroke="#bfa98c"/>
    <path d="M67 32h166M67 112h166" stroke="#a97579" strokeWidth="3" strokeDasharray="12 10"/><path d="M150 40v63M165 80h52M165 89h52M165 98h52" stroke="#b7a38a" strokeWidth="1.4"/>
    {calendar ? <g stroke="#7c293c" strokeWidth="1.5"><rect x="86" y="47" width="48" height="45" rx="3" fill="#f2e4cf"/><path d="M86 58h48M97 43v10M123 43v10"/><path d="m101 73 8 7 12-14" fill="none"/></g> : <g stroke="#a88a70" strokeWidth="1.4"><path d="M81 48h55M81 57h45M81 66h55M81 75h40"/><Heart x={108} y={85}/></g>}
    <Stamp x={181} y={39} color="#7c293c"/></>;
}
export function PostalArtwork({ chapter }: { chapter: Chapter }) {
  return <div className="postmark-postal-art" data-postal-chapter={chapter} aria-hidden="true">
    <svg viewBox="0 0 300 150" fill="none" focusable="false">
      <path d="M7 18h286M7 132h286" stroke="#c8b39b" strokeWidth=".7" strokeDasharray="2 4"/>
      <g className="postmark-trails" stroke="#a67d60" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="3 6"><path d="M8 90Q45 25 83 60T155 42T239 48T292 18M12 110Q42 92 72 106M235 105Q267 85 291 95"/></g>
      <g className="postmark-botanical"><Sprig/><Sprig mirror/></g>
      <g className="postmark-postal-float">
        {chapter === 'salam' && <Envelope/>}
        {chapter === 'mempelai' && <><g transform="rotate(-8 150 70)"><rect x="101" y="31" width="98" height="71" rx="2" fill="#ead3b0" stroke="#7c293c"/><path d="m101 31 49 38 49-38M101 102l49-45 49 45" stroke="#7c293c" strokeWidth="1.5"/><Heart x={150} y={61}/></g><Stamp x={203} y={24} color="#a87577"/></>}
        {chapter === 'acara' && <Postcard calendar/>}
        {chapter === 'kisah' && <><g transform="rotate(-5 150 73)"><rect x="92" y="24" width="116" height="100" fill="#fff9ef" stroke="#bfa98c"/><path d="M105 41h88M105 51h72M105 61h86M105 71h66M105 81h80M105 91h54" stroke="#b7a38a"/><path d="M110 32v84" stroke="#a97579" opacity=".6"/></g><path d="M182 113q8-55 57-71-12 37-48 52l-9 19Z" fill="#a58b63" stroke="#7c293c"/><path d="m182 113 45-60" stroke="#fff9ef"/></>}
        {chapter === 'galeri' && <Prints/>}
        {chapter === 'hadiah' && <Envelope gift/>}
        {chapter === 'ucapan' && <><Postcard/><g transform="rotate(25 196 100)"><path d="M193 61h6v53l-3 8-3-8Z" fill="#7c293c" stroke="#a87d56"/><path d="M193 71h6M193 110h6" stroke="#d9b88a"/></g></>}
        {chapter === 'penutup' && <><Envelope closed/><path d="M100 36q50-18 100 0" stroke="#9b8255" strokeWidth="1.5"/><Heart x={150} y={16}/></>}
      </g>
      <g className="postmark-imprint" stroke="#7c293c" strokeWidth="1.4" opacity=".65"><circle cx="253" cy="53" r="19"/><circle cx="253" cy="53" r="15"/><path d="m245 53 8-8 8 8-8 8Z M270 42q12 8 25 0M270 52q12 8 25 0M270 62q12 8 25 0"/></g>
      <g className="postmark-spark" fill="#b58659"><path d="m44 31 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="m260 96 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>
    </svg>
  </div>;
}
