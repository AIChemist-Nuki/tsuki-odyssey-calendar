const repository = 'https://raw.githubusercontent.com/AIChemist-Nuki/tsuki-odyssey-calendar/main/';

export function feedUrl(language) {
  return `${repository}tsuki-odyssey-${language === 'zh' ? 'zh' : 'en'}.ics`;
}

export function preferredLanguage(search, languages) {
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

const copy = {
  en: {
    brand: "Tsuki's Odyssey",
    headline: 'A little reminder\nto visit the village.',
    intro: 'Get a reminder when each event starts, another on the last shopping day, and one for Tsuki’s birthday every year.',
    subscribeTitle: 'Add to your calendar',
    apple: 'Apple Calendar', google: 'Google Calendar · web', copy: 'Copy subscription link',
    alertTip: 'On a Mac, uncheck Alerts under Remove to keep your reminders.',
    help: 'Keep reminders on · Other calendar apps',
    iosHelp: 'Tap Apple Calendar, then Subscribe. Keep Event Alerts on.',
    macHelp: 'Allow Safari to open Calendar and click Subscribe. Choose iCloud to sync across devices. Uncheck Alerts under Remove and leave Ignore alerts off. If Calendar doesn’t open, copy the link and use File → New Calendar Subscription.',
    googleHelp: 'Sign in to Google on a computer. The button copies the link and opens Google Calendar. Paste the address and add the calendar. You can then view it in the mobile app.',
    googleManual: 'Open the From URL page ↗',
    googleReminderHelp: 'For alerts at the event time, go to Settings → this calendar → Event notifications → Add notification, then set it to 0 minutes.',
    outlookHelp: 'Copy the link. In Outlook on the web, choose Add calendar → Subscribe from web, paste the address, then import.',
    notificationHelp: "Check this calendar's notification settings after adding it.",
    upcoming: 'Next reminders', wiki: 'Event dates ↗',
    copied: 'Link copied. Paste it into your calendar’s subscription field.',
    googleCopied: 'Paste the copied link in Google Calendar. For on-time alerts, set this calendar’s event notifications to 0 minutes.',
    manualCopy: 'Select and copy this address.',
    copyFailed: 'Select the address below to copy it.',
    loading: 'Loading reminders…', loadFailed: 'The preview could not load. You can still subscribe above.',
    timing: 'Reminders are at 00:00 UTC, shown here in your local time. Final-day shopping starts 24 hours before the event ends.',
    zonePrefix: 'Your time', languageLabel: 'Calendar language',
  },
  zh: {
    brand: '月兔漫游', headline: '活动开始时，\n记得回村看看。',
    intro: '活动首日、最后一天补购，还有月兔生日。订阅一次，每年提醒。',
    subscribeTitle: '添加到你的日历',
    apple: 'Apple 日历', google: 'Google 日历 · 电脑网页', copy: '复制订阅链接',
    alertTip: '请保留日程提醒。Mac 上需取消勾选“移除”中的“提醒”。',
    help: '开启提醒 · 其他日历应用',
    iosHelp: '点击 Apple 日历，再点“订阅”。保持“日程提醒”开启。',
    macHelp: '允许 Safari 打开“日历”，点击“订阅”。选择 iCloud 可同步到其他设备。取消勾选“移除”中的“提醒”，并保持“忽略提醒”关闭。如果窗口没有弹出，可复制链接，在“日历”中选择“文件 → 新建日历订阅”。',
    googleHelp: '请在已登录 Google 的电脑浏览器中添加。按钮会复制链接并打开 Google 日历，粘贴地址后添加即可。如果先出现登录页，登录后返回这里再点一次按钮。添加后可在手机应用中查看。',
    googleManual: '打开“通过网址”添加页面 ↗',
    googleReminderHelp: '在“设置”中选择此日历，点击“活动通知 → 添加提醒”，将默认的 10 分钟改为 0 分钟。',
    outlookHelp: '复制链接。在 Outlook 网页版选择“添加日历 → 从 Web 订阅”，粘贴地址后导入。',
    notificationHelp: '添加后，请检查这个日历的通知设置。',
    upcoming: '接下来的提醒', wiki: '活动日期 ↗',
    copied: '链接已复制，粘贴到日历的订阅地址栏即可。',
    googleCopied: '链接已复制。粘贴到 Google 日历后，将此日历的活动通知设为 0 分钟，即可准时提醒。',
    manualCopy: '选择并复制这个地址。', copyFailed: '请选择下方地址进行复制。',
    loading: '正在读取提醒…', loadFailed: '预览暂时无法加载，仍可使用上方按钮订阅。',
    timing: '提醒固定在 UTC 00:00，此处显示你的本地时间。补购提醒在活动结束前 24 小时发出。',
    zonePrefix: '本地时间', languageLabel: '日历语言',
  },
};

if (typeof document !== 'undefined') {
  const byId = (id) => document.getElementById(id);
  let language = preferredLanguage(location.search, navigator.languages);
  let renderVersion = 0;

  async function render() {
    const version = ++renderVersion;
    const strings = copy[language];
    const locale = language === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : 'en';
    document.title = strings.brand;
    document.querySelector('.language').setAttribute('aria-label', strings.languageLabel);
    for (const element of document.querySelectorAll('[data-text]')) element.textContent = strings[element.dataset.text];
    byId('headline').style.whiteSpace = 'pre-line';
    for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
    const url = feedUrl(language);
    byId('apple-link').href = url.replace(/^https:/, 'webcal:');
    byId('feed-url').value = url;
    byId('copy-status').textContent = '';
    byId('manual-copy').hidden = true;
    byId('timing').textContent = strings.timing;
    const zone = Intl.DateTimeFormat(locale, { timeZoneName: 'longGeneric' }).formatToParts(new Date()).find((part) => part.type === 'timeZoneName')?.value;
    byId('time-zone').textContent = `${strings.zonePrefix} · ${zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}`;
    byId('reminders').textContent = strings.loading;
    try {
      const response = await fetch(`./tsuki-odyssey-${language}.ics`);
      if (!response.ok) throw new Error('Calendar unavailable');
      const reminders = upcomingReminders(await response.text()).slice(0, 2);
      if (version !== renderVersion) return;
      if (!reminders.length) throw new Error('Calendar has no reminders');
      byId('reminders').replaceChildren();
      for (const reminder of reminders) {
        const row = document.createElement('article');
        row.className = 'reminder';
        const stamp = document.createElement('div');
        stamp.className = 'date-stamp';
        stamp.setAttribute('aria-hidden', 'true');
        for (const [className, options] of [['month', { month: 'short' }], ['day', { day: 'numeric' }]]) {
          const value = document.createElement('span');
          value.className = className;
          const formatter = new Intl.DateTimeFormat(locale, options);
          value.textContent = className === 'day'
            ? formatter.formatToParts(reminder.date).find((part) => part.type === 'day').value
            : formatter.format(reminder.date);
          stamp.append(value);
        }
        const content = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = reminder.title;
        const date = document.createElement('time');
        date.dateTime = reminder.date.toISOString();
        date.textContent = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(reminder.date);
        content.append(title, date);
        row.append(stamp, content);
        byId('reminders').append(row);
      }
    } catch {
      if (version === renderVersion) byId('reminders').textContent = strings.loadFailed;
    }
  }

  for (const button of document.querySelectorAll('[data-language]')) button.addEventListener('click', () => {
    language = button.dataset.language;
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    render();
  });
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
