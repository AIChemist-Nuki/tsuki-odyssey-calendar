import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wikiBase = 'https://tsukisodyssey.wiki.gg/wiki/';
const DTSTAMP = '20261102T201318Z';
const LAST_MODIFIED = '20261225T000000Z';
const SEQUENCE = 2;

// Single source of truth for all 12 seasonal events + Tsuki's birthday.
// Existing event and alarm UIDs are preserved so active subscribers update in place.
const schedule = [
  {
    en: 'Lunar New Year', zh: '春节', slug: 'Lunar_New_Year',
    start: '2027-01-11', end: '2027-01-25',
    uids: {
      en: { start: ['cb1e5263-10cc-5501-92de-32d728d2de03', 'de5b1d8f-238b-5db6-92d3-8278ad06bd4f'], final: ['6968541a-67fe-53da-9b7f-81b4868f6cfd', 'a4a41a3a-68df-5312-b147-4eea43b12993'] },
      zh: { start: ['e087f09d-9b05-5df9-9220-5600a0576835', 'df35795a-4c6f-5e3b-8ae5-73f1bf4fc78d'], final: ['9484fcca-39ce-58fe-99c1-63c7bcada88c', '98679a1e-0c58-5c8a-a468-0394f64b721b'] },
    },
  },
  {
    en: "Valentine's Day", zh: '情人节', slug: 'Valentine%27s_Day',
    start: '2027-02-07', end: '2027-02-21',
    uids: {
      en: { start: ['ad567a84-298e-5372-ab57-f3217370fdb7', '14f19a1f-19ad-5e9e-be20-bd4db6c72ff4'], final: ['0001beb6-b9a6-5a2a-8c2b-07dc8c518d98', '7ac13203-2bed-5126-8a32-509fa040ec0f'] },
      zh: { start: ['4ecde662-a9f9-526f-919e-bcc0035d4ace', '98ff6c25-654e-5284-837e-96bd222d8747'], final: ['d399bc18-bb10-5b51-a167-2d89fb609ed3', 'cb54eb71-762a-5e79-85f2-d99da42bee44'] },
    },
  },
  {
    en: "Fate's Folly", zh: '命运的恶作剧', slug: 'Fate%27s_Folly',
    start: '2027-03-05', end: '2027-03-19',
    uids: {
      en: { start: ['2e5b8345-2c53-56a0-bb2d-f37af21bba27', 'ec47fd8b-b1bd-5d70-93c8-71de6e4b5ab3'], final: ['3b866313-4966-5c84-b8e0-ff2b0c5288a6', '3bc1f138-6585-597c-af89-19a09ac3bb5a'] },
      zh: { start: ['1428a40a-6980-5277-ab69-59919978b55e', '08f45c92-5d0d-567b-a537-2edbf6a4afd8'], final: ['cdc2295f-77ec-56b8-beb5-f72c8b94907e', 'f5f7a6b2-0a9d-5828-8d1b-aec02646d82d'] },
    },
  },
  {
    en: 'Jester Week', zh: '愚人周', slug: 'Jester_Week',
    start: '2027-04-01', end: '2027-04-16',
    uids: {
      en: { start: ['01f81828-cfe3-55fb-9897-88937bb55c94', '3383e4f8-4ebb-5696-aed5-d0fc07e825da'], final: ['44746365-247a-5d80-a266-ef622a778c76', 'c485c266-6955-55bd-92fe-03047ae0efa4'] },
      zh: { start: ['9b7d7c4e-7748-5487-ab98-c805dc653d53', '98acbc1e-dbad-5cfb-ade8-3435f2b26247'], final: ['ed796eb1-46f3-5988-8e65-87c2da2edb91', 'e138b00a-86f1-504a-8a83-4c764da59a1a'] },
    },
  },
  {
    en: 'Egg Month', zh: '彩蛋月', slug: 'Egg_Month',
    start: '2027-05-01', end: '2027-05-21',
    uids: {
      en: { start: ['d3b4afd1-fd05-5ee6-b4d2-27534e292448', '0fb26af2-7c28-5532-86ae-d7ca59679005'], final: ['a467e037-0031-5001-8561-2e491f3ced85', 'b34c458b-07bc-58db-bdc5-4a12fa5dab43'] },
      zh: { start: ['bfe6e729-feb1-5ae0-999a-ea85967bd2a3', 'accecf87-0c10-5f7c-ad94-016754e433ac'], final: ['e46d5139-2383-5743-a184-537306b8a236', '481cae0d-6a1a-5510-ac1b-da4ff8747a4f'] },
    },
  },
  {
    en: 'Marine Matters', zh: '海洋活动', slug: 'Marine_Matters',
    start: '2027-06-05', end: '2027-06-20',
    uids: {
      en: { start: ['f78c05d9-c23a-55a4-8ac0-e781c2e70fcf', 'd9730e93-4836-5230-af27-e18698d40fdc'], final: ['22d85445-7231-5c9a-adeb-c19e0ec41251', '88f06cd7-e367-5121-8394-269c08fdb949'] },
      zh: { start: ['c75570a0-7ba4-583e-a607-634c1d24a03c', '01baa2ce-26c3-5349-8ea4-0774fa891cbc'], final: ['9cd82c65-f636-553b-9fa9-e3cacf7cd29f', '764c69ce-6ef4-57b5-8aa1-002842acd19a'] },
    },
  },
  {
    en: 'Jungle Jamboree', zh: '丛林狂欢', slug: 'Jungle_Jamboree',
    start: '2027-07-05', end: '2027-07-25',
    uids: {
      en: { start: ['56fde457-92a7-522a-8223-d1d18db29ea6', '5eb9e700-f575-5894-9bdc-c520054266d0'], final: ['7e373781-9f31-56d6-9632-958b75393ae6', '30bdab9b-d339-55a3-9458-4de6e1a5388d'] },
      zh: { start: ['9e59f838-81e0-5ebc-a772-b64509aaaa36', 'f2085e64-39ab-5b0b-b2d2-7a3f099ac8b9'], final: ['57c12e99-c2ee-57fe-af9b-acb755bf28e5', '1381bc87-1259-5493-8683-7ff018095b21'] },
    },
  },
  {
    en: 'Summer Festival', zh: '夏日祭', slug: 'Summer_Festival',
    start: '2027-08-10', end: '2027-08-28',
    uids: {
      en: { start: ['892d881b-fd99-5c98-8684-45608caa0755', '3c343a5d-d31d-5575-a395-921619964209'], final: ['eb501d70-6679-5b78-937b-6eca3257cca2', '014f5904-8c5b-55fa-9048-387fe1554f28'] },
      zh: { start: ['76555493-023b-510a-a3b5-9459d9d63177', '7c42ef0b-090b-5142-80a1-285b4d8e184f'], final: ['7fd9b3c6-b4a1-5e23-9c46-de1c4fa99eed', '7317193c-7b64-5233-9d4e-f6d2e52c5fc6'] },
    },
  },
  {
    en: 'Cowboy Carnival', zh: '牛仔嘉年华', slug: 'Cowboy_Carnival',
    start: '2027-09-12', end: '2027-09-30',
    uids: {
      en: { start: ['e26afd16-4747-5e72-8ac9-c9cd869ca3a4', 'ae08d2f8-6244-5f66-a612-3a07ab6667ab'], final: ['f38704e3-b802-5a0f-ab68-5b63c2510627', '58103200-2109-512f-b013-f3274f8f7f77'] },
      zh: { start: ['dec8a5f2-f6f1-55be-b929-f48d01399a07', '72783783-e6ec-5a6e-886a-5ef17a53c416'], final: ['d7cadaff-8187-54e0-a0dd-79bab4019701', 'de1c9c93-049f-5309-b6f1-126637a6f961'] },
    },
  },
  {
    en: 'Halloween', zh: '万圣节', slug: 'Halloween',
    start: '2027-10-16', end: '2027-11-01',
    uids: {
      en: { start: ['d01e6b1e-99f7-5d35-a4fd-9af434a37eee', 'ec9e9d1b-3acb-58da-a15b-939556db4eb8'], final: ['60fc150e-d884-5bc4-99f6-0632822c97a3', '5ccfee77-e2b5-5ad4-ab14-d285879e9059'] },
      zh: { start: ['7dfea0b6-b782-5611-bf2e-d6fa6a125b49', '414c1f11-65e7-56f9-b248-0cd0e43bb040'], final: ['3b7931e8-dd32-5c09-adec-a50facae84f2', '83bc8d3a-91be-590e-8097-70d84f91a95c'] },
    },
  },
  {
    en: "Tsuki's Birthday", zh: '月兔生日', slug: 'Tsuki%27s_Birthday',
    date: '2026-11-11',
    uids: {
      en: ['ea7abc8b-bbed-54d4-a747-84af62e33a56', 'a13b7b98-623d-51be-be7b-adadcc61a619'],
      zh: ['e839cd45-3e8f-5476-a0b6-9120a7054606', 'd6a836fe-f03a-528f-b7e8-f1323df06258'],
    },
  },
  {
    en: 'The Great Forage', zh: '大采集', slug: 'The_Great_Forage',
    start: '2026-11-15', end: '2026-11-30',
    uids: {
      en: { start: ['58544cb7-29ff-5d13-8f44-7c4382ca6d8e', '93d8059a-4252-5254-be63-d4cfbb6577a2'], final: ['161f1925-1d40-5f47-8491-f09cf97a51cc', 'aece3081-47c3-50b1-95de-3f5d4e1cbb3a'] },
      zh: { start: ['7663ec94-662f-531b-8c0e-9b3b172f14fc', '96f683c8-7d3e-5c76-8537-9390cd2a05c8'], final: ['40301d31-aa67-5e1f-b67c-9fa01cafdb49', 'f811863d-4114-5f32-9855-a073241a64ed'] },
    },
  },
  {
    en: 'Christmas', zh: '圣诞节', slug: 'Christmas',
    start: '2026-12-13', end: '2026-12-29',
    uids: {
      en: { start: ['27dba88d-e9ca-58cb-8cf9-ae5543a21972', '3361dcb4-3c59-5590-99aa-6fd4abae1590'], final: ['f9ede867-2176-5684-92a5-004639767f72', '3c116580-a143-521c-abad-f55e5accab43'] },
      zh: { start: ['4ea1b39e-07e5-52f2-8b5c-61ece303d42a', 'da22ad6e-7ef0-5c4c-8fde-1aacfa800678'], final: ['231386e1-323b-5cb8-8ad4-57daa55c8fa1', '23cf7762-c3c0-5b54-b23b-f959fe3a9c3c'] },
    },
  },
];

function escapeText(value) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function foldLine(line) {
  const out = [];
  let current = '';
  let limit = 75;
  for (const ch of line) {
    if (Buffer.byteLength(current + ch) > limit) {
      out.push(current);
      current = ` ${ch}`;
      limit = 75;
    } else {
      current += ch;
    }
  }
  if (current) out.push(current);
  return out.join('\r\n');
}

function shiftDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatEndLabel(isoDate, lang) {
  const [, mm, dd] = isoDate.split('-');
  return lang === 'zh' ? `${Number(mm)} 月 ${Number(dd)} 日` : `${mm}-${dd}`;
}

function toIcsDate(isoDate) {
  return isoDate.replaceAll('-', '');
}

function renderEvent({ summary, date, uid, alarmUid, description, url }) {
  const day = toIcsDate(date);
  return [
    'BEGIN:VEVENT',
    `SUMMARY:${escapeText(summary)}`,
    `DTSTART:${day}T000000Z`,
    `DTEND:${day}T001500Z`,
    `DTSTAMP:${DTSTAMP}`,
    `UID:${uid}`,
    `SEQUENCE:${SEQUENCE}`,
    'RRULE:FREQ=YEARLY',
    `DESCRIPTION:${escapeText(description)}`,
    `LAST-MODIFIED:${LAST_MODIFIED}`,
    'STATUS:CONFIRMED',
    'TRANSP:TRANSPARENT',
    `URL;VALUE=URI:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(summary)}`,
    'TRIGGER:PT0S',
    `UID:${alarmUid}`,
    `X-WR-ALARMUID:${alarmUid}`,
    'END:VALARM',
    'END:VEVENT',
  ];
}

export function buildCalendar(lang) {
  const isZh = lang === 'zh';
  const name = isZh ? '月兔漫游' : "Tsuki's Odyssey";
  const desc = isZh
    ? '每年在 UTC 00:00 提醒活动开始、最后一天补购及月兔生日。'
    : "Annual reminders at 00:00 UTC for event starts, final-day shopping, and Tsuki's birthday.";
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//Tsuki Event Reminders//${isZh ? 'Chinese//ZH' : 'English//EN'}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `NAME:${escapeText(name)}`,
    `X-WR-CALNAME:${escapeText(name)}`,
    `X-WR-CALDESC:${escapeText(desc)}`,
    'X-WR-TIMEZONE:UTC',
    'REFRESH-INTERVAL;VALUE=DURATION:P1D',
    'X-PUBLISHED-TTL:P1D',
  ];

  for (const item of schedule) {
    const url = `${wikiBase}${item.slug}`;
    if (item.date) {
      const [uid, alarmUid] = item.uids[lang];
      const summary = isZh ? item.zh : item.en;
      const description = isZh
        ? `${item.en}\n11 月 11 日月兔生日，提醒设在 UTC 00:00。\n来源：${url}`
        : `Tsuki's birthday is November 11. Reminder set for 00:00 UTC.\nSource: ${url}`;
      lines.push(...renderEvent({ summary, date: item.date, uid, alarmUid, description, url }));
      continue;
    }

    const endLabel = formatEndLabel(item.end, lang);
    const finalDate = shiftDate(item.end, -1);
    const [startUid, startAlarmUid] = item.uids[lang].start;
    const [finalUid, finalAlarmUid] = item.uids[lang].final;

    lines.push(...renderEvent({
      summary: isZh ? `${item.zh}·开始` : `${item.en} · starts`,
      date: item.start,
      uid: startUid,
      alarmUid: startAlarmUid,
      description: isZh
        ? `${item.en}\n活动于 UTC 00:00 开始。查看游戏活动日历中的每日商品解锁安排。活动于 ${endLabel} UTC 00:00 结束。\n来源：${url}`
        : `The event starts at 00:00 UTC. Check the in-game calendar for daily item unlocks. Ends on ${endLabel} at 00:00 UTC.\nSource: ${url}`,
      url,
    }));

    lines.push(...renderEvent({
      summary: isZh ? `${item.zh}·最后一天补购` : `${item.en} · final-day shopping`,
      date: finalDate,
      uid: finalUid,
      alarmUid: finalAlarmUid,
      description: isZh
        ? `${item.en}\nUTC 00:00 进入最后 24 小时：活动日历中的限时商品重新进入商店轮换。活动将于明天 ${endLabel} UTC 00:00 结束。\n来源：${url}`
        : `Final 24 hours begin at 00:00 UTC: limited-time event-calendar items unlock again in shop rotations. Ends tomorrow, ${endLabel} at 00:00 UTC.\nSource: ${url}`,
      url,
    }));
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const checkOnly = process.argv.includes('--check');
  for (const lang of ['en', 'zh']) {
    const file = resolve(root, `tsuki-odyssey-${lang}.ics`);
    const content = buildCalendar(lang);
    if (checkOnly) {
      const current = readFileSync(file, 'utf8');
      if (current !== content) {
        console.error(`Out of date: tsuki-odyssey-${lang}.ics`);
        process.exit(1);
      }
    } else {
      writeFileSync(file, content, 'utf8');
    }
  }
}
