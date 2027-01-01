<p align="center">
  <a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/"><img src="./calendar.svg" width="104" alt="A little rabbit peeking over a calendar"></a>
</p>

<h1 align="center">Tsuki’s Odyssey Event Calendar</h1>

<p align="center">
  A gentle nudge when Mushroom Village events start,<br>
  and one last reminder to shop before they end.
</p>

<p align="center">
  <strong><a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/?lang=en">Subscribe in English ↗</a></strong>
  &nbsp; · &nbsp;
  <strong><a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/?lang=zh">订阅中文日历 ↗</a></strong>
</p>

<p align="center">
  <a href="./README.zh.md">简体中文</a>
</p>

---

[12 seasonal events](https://tsukisodyssey.wiki.gg/wiki/Events) (opening day + final 24-hour shopping) and **Tsuki’s birthday** on November 11. All 25 repeat every year at **00:00 UTC** (9 AM Tokyo / 8 AM Beijing).

| Calendar | Setup |
| --- | --- |
| iPhone / iPad | Tap **Apple Calendar → Subscribe**. Keep **Event Alerts** on. |
| Mac | Click **Apple Calendar → Subscribe**. Choose **iCloud**, uncheck **Alerts** under **Remove**, leave **Ignore alerts** off. |
| Google Calendar | On a computer, click **Google Calendar** and paste the copied link. In **Settings → Event notifications**, add a **0-minute** alert. |
| Outlook | Click **Copy link**. In Outlook on the web, choose **Add calendar → Subscribe from web** and paste. |

<details>
<summary>Direct calendar URLs</summary>

```text
https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-en.ics
https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-zh.ics
```

</details>

<details>
<summary>Updating event dates</summary>

Edit [`scripts/build-ics.mjs`](./scripts/build-ics.mjs) and run:

```sh
node scripts/build-ics.mjs && node --test scripts/test.mjs
```

</details>
