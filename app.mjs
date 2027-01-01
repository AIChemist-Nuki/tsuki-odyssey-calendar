const site = 'https://aichemist-nuki.github.io/tsuki-odyssey-calendar/';

export function feedUrl(language) {
  return `${site}tsuki-odyssey-${language === 'zh' ? 'zh' : 'en'}.ics`;
}

export function preferredLanguage(search, languages = []) {
  const selected = new URLSearchParams(search).get('lang');
  if (selected === 'zh' || selected === 'en') return selected;
  return languages[0]?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function upcomingReminders(ical, now = new Date()) {
  const unfolded = ical.replace(/\r?\n[ \t]/g, '');
  return [...unfolded.matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)END:VEVENT/g)].map((match) => {
    const lines = match[1].split(/\r?\n/);
    const value = (key) => lines.find((line) => line.startsWith(`${key}:`))?.slice(key.length + 1);
    const start = /^(\d{4})(\d{2})(\d{2})T000000Z$/.exec(value('DTSTART') ?? '');
    if (!start || value('RRULE') !== 'FREQ=YEARLY') throw new Error('Unsupported reminder date');
    const [, firstYear, month, day] = start.map(Number);
    let year = Math.max(firstYear, now.getUTCFullYear());
    let date = new Date(Date.UTC(year, month - 1, day));
    if (date < now) date = new Date(Date.UTC(++year, month - 1, day));
    const title = (value('SUMMARY') ?? '').replace(/\\([nN,;\\])/g, (_, escaped) => /n/i.test(escaped) ? '\n' : escaped);
    return { title, date };
  }).sort((left, right) => left.date - right.date);
}

// Static English copy lives in index.html; only dynamic messages and Chinese live here.
export const copy = {
  en: {
    copied: 'Link copied.',
    googleCopied: 'Link copied. Paste it in Google Calendar, then set alerts to 0 minutes.',
    copyFailed: 'Copy the address below.',
    loading: 'Loading…',
    loadFailed: 'Could not load preview.',
    timing: '00:00 UTC · Final-day shopping opens 24h before each event ends.',
    languageLabel: 'Calendar language',
    subscribeLabel: 'Subscribe',
  },
  zh: {
    brand: '月兔漫游',
    headline: '活动开始时，\n记得回村看看。',
    intro: '活动首日、最后一天补购与月兔生日，每年提醒。',
    apple: 'Apple 日历',
    google: 'Google 日历',
    copy: '复制链接',
    alertTip: 'Mac 上需取消勾选“移除”中的“提醒”。',
    help: '设置与提醒',
    iosHelp: '点 Apple 日历 → 订阅，保持“日程提醒”开启。',
    macHelp: '选 iCloud 可同步设备；取消勾选“移除”中的“提醒”，保持“忽略提醒”关闭。未弹出时可复制链接，选“文件 → 新建日历订阅”。',
    googleTitle: 'Google 日历',
    googleHelp: '在电脑浏览器粘贴已复制的链接添加，再到“设置 → 此日历 → 活动通知”改为 0 分钟。',
    outlookHelp: '复制链接，在 Outlook 网页版选“添加日历 → 从 Web 订阅”并粘贴导入。',
    upcoming: '接下来的提醒',
    allReminders: '全年 25 条提醒',
    wiki: '活动日期 ↗',
    copied: '链接已复制。',
    googleCopied: '链接已复制，粘贴到 Google 日历后将活动通知设为 0 分钟。',
    manualCopy: '复制地址',
    copyFailed: '请复制下方地址。',
    loading: '正在读取…',
    loadFailed: '预览暂时无法加载。',
    timing: 'UTC 00:00 · 补购提醒在活动结束前 24 小时发出。',
    languageLabel: '日历语言',
    subscribeLabel: '订阅日历',
  },
};

if (typeof document !== 'undefined') {
  const byId = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  for (const node of document.querySelectorAll('[data-text]')) {
    copy.en[node.dataset.text] ??= node.textContent.trim().replace(/\n[ \t]+/g, '\n');
  }

  let language = preferredLanguage(location.search, navigator.languages);
  let renderVersion = 0;
  const calendars = new Map();

  async function loadCalendar(lang) {
    if (!calendars.has(lang)) {
      const response = await fetch(`./tsuki-odyssey-${lang}.ics`);
      if (!response.ok) throw new Error('Calendar unavailable');
      calendars.set(lang, await response.text());
    }
    return calendars.get(lang);
  }

  async function render() {
    const version = ++renderVersion;
    const strings = copy[language];
    const locale = language === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
    document.title = strings.brand;
    document.querySelector('.language').setAttribute('aria-label', strings.languageLabel);
    document.querySelector('.subscribe').setAttribute('aria-label', strings.subscribeLabel);
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = strings[node.dataset.text];
    for (const button of document.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }

    const url = feedUrl(language);
    byId('apple-link').href = url.replace(/^https:/, 'webcal:');
    byId('feed-url').value = url;
    byId('copy-status').textContent = '';
    byId('manual-copy').hidden = true;
    byId('timing').textContent = strings.timing;

    const zone = Intl.DateTimeFormat(locale, { timeZoneName: 'longGeneric' })
      .formatToParts(new Date())
      .find((part) => part.type === 'timeZoneName')?.value;
    byId('time-zone').textContent = zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (!calendars.has(language)) {
      byId('reminders').textContent = strings.loading;
      byId('all-reminders').hidden = true;
    }

    try {
      const all = upcomingReminders(await loadCalendar(language));
      if (version !== renderVersion) return;
      if (!all.length) throw new Error('Calendar has no reminders');

      const monthFmt = new Intl.DateTimeFormat(locale, { month: 'short' });
      const fullFmt = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const compactFmt = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

      byId('reminders').replaceChildren(...all.slice(0, 2).map(({ title, date }) => {
        const row = el('article', 'reminder');
        const stamp = el('div', 'date-stamp');
        stamp.setAttribute('aria-hidden', 'true');
        stamp.append(el('span', 'month', monthFmt.format(date)), el('span', 'day', String(date.getDate())));
        const time = el('time', '', fullFmt.format(date));
        time.dateTime = date.toISOString();
        const content = el('div');
        content.append(el('h3', '', title), time);
        row.append(stamp, content);
        return row;
      }));

      byId('all-schedule').replaceChildren(...all.map(({ title, date }) => {
        const item = el('li');
        const time = el('time', '', compactFmt.format(date));
        time.dateTime = date.toISOString();
        item.append(el('span', 'schedule-title', title), time);
        return item;
      }));
      byId('all-reminders').hidden = false;
    } catch {
      if (version === renderVersion) {
        byId('reminders').textContent = strings.loadFailed;
        byId('all-reminders').hidden = true;
      }
    }
  }

  for (const button of document.querySelectorAll('[data-language]')) {
    button.addEventListener('click', () => {
      if (language === button.dataset.language) return;
      language = button.dataset.language;
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(null, '', url);
      render();
    });
  }

  async function copyLink(statusKey = 'copied') {
    const requestedLanguage = language;
    const url = feedUrl(language);
    try {
      await navigator.clipboard.writeText(url);
      if (requestedLanguage === language) byId('copy-status').textContent = copy[language][statusKey];
    } catch {
      if (requestedLanguage !== language) return;
      byId('manual-copy').hidden = false;
      byId('copy-status').textContent = copy[language].copyFailed;
      byId('feed-url').focus();
      byId('feed-url').select();
    }
  }

  byId('copy-link').addEventListener('click', () => copyLink());
  byId('google-link').addEventListener('click', () => copyLink('googleCopied'));
  render();
}
