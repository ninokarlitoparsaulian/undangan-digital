const chapters = ['cover', 'salam', 'mempelai', 'acara', 'galeri', 'ucapan', 'kisah', 'hadiah', 'penutup'] as const;
const engravings = [
  'M5 23C13 19 19 13 26 4M13 18C5 19 5 12 7 9c6 0 8 4 6 9ZM18 13c0-7 7-10 12-8-3 6-7 8-12 8ZM16 15c4-2 8-2 11 1-4 4-9 3-11-1Z',
  'M16 28V15m0 6c-1-5-5-7-9-6 0 5 4 8 9 8m0-5c2-4 6-6 9-5 0 4-4 7-9 7M16 5c-4-6-9 1-4 4-5 4 1 9 4 4 3 5 9 0 4-4 5-3 0-10-4-4Z',
  'M7 26c1-7 5-12 15-16M9 21c-4-2-5-5-1-9 3 3 4 6 1 9Zm4-5c4 1 8 1 10-3-5-1-8-1-10 3Zm5-4c-2-4 1-8 6-9 1 4-1 8-6 9Z',
  'M16 4c6 4 11 10 9 16-2 6-11 9-16 4-5-5-2-14 7-20Zm0 0c1 9 0 15-5 21M13 19l-4-4m7 0 5-4',
];

export function ClassicAtmosphere({ chapter = 'cover' }: { chapter?: typeof chapters[number] }) {
  const offset = chapters.indexOf(chapter);
  return <div className="classic-atmosphere" data-chapter={chapter} aria-hidden="true">
    {Array.from({ length: chapter === 'cover' ? 24 : 16 }, (_, index) =>
      <svg className="classic-engraving" key={index} viewBox="0 0 32 32" fill="none"
        stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d={engravings[(index + Math.floor(index / 4) + offset) % engravings.length]} />
      </svg>)}
  </div>;
}
