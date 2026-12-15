import { deflateRawSync } from 'node:zlib';
type Responses = {
  rsvps: { name: string; attendance: 'HADIR' | 'TIDAK_HADIR'; guestCount: number; createdAt: string | null }[];
  wishes: { name: string; message: string; createdAt: string | null }[];
};
type Cell = string | number;
type Sheet = { name: string; rows: Cell[][] };
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkg = 'http://schemas.openxmlformats.org/package/2006/relationships';
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function xml(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function worksheet(rows: Cell[][]) {
  const data = rows.map((row, i) => '<row r="' + (i + 1) + '">' + row.map((value, j) => {
    const address = String.fromCharCode(65 + j) + (i + 1);
    // Guest text is always inline text, never interpreted as a spreadsheet formula.
    return typeof value === 'number'
      ? '<c r="' + address + '"><v>' + value + '</v></c>'
      : '<c r="' + address + '" t="inlineStr"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>';
  }).join('') + '</row>').join('');
  return declaration + '<worksheet xmlns="' + ns + '"><sheetData>' + data + '</sheetData></worksheet>';
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let c = index;
  for (let bit = 0; bit < 8; bit++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(data: Buffer) {
  let c = 0xffffffff;
  for (const byte of data) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Minimal ZIP archive using standard local headers, central directory and raw deflate.
function zip(entries: [string, string][]) {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [path, value] of entries) {
    const name = Buffer.from(path);
    const raw = Buffer.from(value);
    const compressed = deflateRawSync(raw);
    const crc = crc32(raw);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(8, 8);
    header.writeUInt16LE(33, 12);
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(raw.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, compressed);
    const directory = Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50, 0);
    directory.writeUInt16LE(20, 4);
    directory.writeUInt16LE(20, 6);
    directory.writeUInt16LE(8, 10);
    directory.writeUInt16LE(33, 14);
    directory.writeUInt32LE(crc, 16);
    directory.writeUInt32LE(compressed.length, 20);
    directory.writeUInt32LE(raw.length, 24);
    directory.writeUInt16LE(name.length, 28);
    directory.writeUInt32LE(offset, 42);
    central.push(directory, name);
    offset += header.length + name.length + compressed.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(central.reduce((sum, part) => sum + part.length, 0), 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
});
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
function dateTime(value: string | null): [string, string] {
  if (!value) return ['', ''];
  const date = new Date(value);
  return [dateFormat.format(date), timeFormat.format(date) + ' WIB'];
}

export function buildResponseWorkbook(meta: {
  couple: string; themeName: string; publishedAt: string | null; expiredAt: string | null;
}, data: Responses) {
  const attending = data.rsvps.filter(item => item.attendance === 'HADIR');
  const sheets: Sheet[] = [
    { name: 'Ringkasan', rows: [
      ['Informasi', 'Nilai'], ['Nama mempelai', meta.couple], ['Tema', meta.themeName],
      ['Mulai tayang', dateTime(meta.publishedAt).join(' ').trim()],
      ['Masa berakhir', dateTime(meta.expiredAt).join(' ').trim()],
      ['Total RSVP', data.rsvps.length], ['Konfirmasi hadir', attending.length],
      ['Konfirmasi tidak hadir', data.rsvps.length - attending.length],
      ['Estimasi jumlah tamu hadir', attending.reduce((sum, item) => sum + item.guestCount, 0)],
      ['Total ucapan', data.wishes.length],
    ] },
    { name: 'Kehadiran', rows: [
      ['No.', 'Nama tamu', 'Status kehadiran', 'Jumlah orang', 'Tanggal', 'Jam'],
      ...data.rsvps.map((item, i) => [i + 1, item.name, item.attendance === 'HADIR' ? 'Hadir' : 'Tidak hadir', item.attendance === 'HADIR' ? item.guestCount : 0, ...dateTime(item.createdAt)]),
    ] },
    { name: 'Ucapan', rows: [
      ['No.', 'Nama tamu', 'Ucapan', 'Tanggal', 'Jam'],
      ...data.wishes.map((item, i) => [i + 1, item.name, item.message, ...dateTime(item.createdAt)]),
    ] },
  ];
  const entries: [string, string][] = [
    ['[Content_Types].xml', declaration + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', declaration + '<Relationships xmlns="' + pkg + '"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', declaration + '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets>' + sheets.map((sheet, i) => '<sheet name="' + sheet.name + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', declaration + '<Relationships xmlns="' + pkg + '">' + sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '</Relationships>'],
    ...sheets.map((sheet, i): [string, string] => ['xl/worksheets/sheet' + (i + 1) + '.xml', worksheet(sheet.rows)]),
  ];
  return zip(entries);
}
