<p align="center">
  <a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/?lang=zh"><img src="./calendar.svg" width="104" alt="一只探出日历的小兔子"></a>
</p>

<h1 align="center">月兔漫游活动日历</h1>

<p align="center">
  活动开始时记得回村看看，<br>
  结束前一天提醒补购。
</p>

<p align="center">
  <strong><a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/?lang=zh">订阅中文日历 ↗</a></strong>
  &nbsp; · &nbsp;
  <strong><a href="https://aichemist-nuki.github.io/tsuki-odyssey-calendar/?lang=en">Subscribe in English ↗</a></strong>
</p>

<p align="center">
  <a href="./README.md">English</a>
</p>

---

覆盖 [12 个季节活动](https://tsukisodyssey.wiki.gg/wiki/Events)（首日 + 最后 24 小时补购）以及 11 月 11 日**月兔生日**。共 25 条提醒，每年于 **UTC 00:00** 触发（北京时间 08:00 / 东京时间 09:00）。

| 日历 | 订阅步骤 |
| --- | --- |
| iPhone / iPad | 点 **Apple 日历 → 订阅**，保持 **日程提醒** 开启。 |
| Mac | 点 **Apple 日历 → 订阅**，选 **iCloud**，取消勾选 **移除** 中的 **提醒**，保持 **忽略提醒** 关闭。 |
| Google 日历 | 在电脑浏览器点 **Google 日历** 并粘贴已复制的链接。在 **设置 → 活动通知** 中将提醒设为 **0 分钟**。 |
| Outlook | 点 **复制链接**，在 Outlook 网页版选 **添加日历 → 从 Web 订阅** 并粘贴。 |

<details>
<summary>直接订阅地址</summary>

```text
https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-zh.ics
https://aichemist-nuki.github.io/tsuki-odyssey-calendar/tsuki-odyssey-en.ics
```

</details>

<details>
<summary>更新活动日期</summary>

修改 [`scripts/build-ics.mjs`](./scripts/build-ics.mjs) 后运行：

```sh
node scripts/build-ics.mjs && node --test scripts/test.mjs
```

</details>
