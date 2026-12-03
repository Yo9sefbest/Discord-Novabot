<div align="center">

# 🌟 NovaBot

**The all-in-one Discord bot — moderation, leveling, tickets, giveaways, starboard & more.**
Self-hosted, open source, zero paid services. One bot instead of five.

![Node](https://img.shields.io/badge/node-%3E%3D18.17-brightgreen) ![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2) ![License](https://img.shields.io/badge/license-MIT-blue)

</div>

## ✨ Features

| Module | What you get |
|---|---|
| 🔨 **Moderation** | `/ban` `/kick` `/timeout` `/warn` `/clear` `/slowmode` `/lock` with role-hierarchy checks, DM notices and mod-log embeds |
| ⚠️ **Warnings** | Persistent warning history, **auto-timeout** after 3 warnings (configurable) |
| 🛡️ **Automod** | Blocks invite links & mention spam, logs every action (toggle with `/config automod`) |
| 📈 **Leveling** | XP per message with cooldown, `/rank` with progress bar, `/leaderboard`, **level-up role rewards** (`/levelrole`) |
| 🎫 **Tickets** | Button-based private support channels, staff role access, **transcripts sent to your log channel** on close |
| 🎉 **Giveaways** | Click-to-enter button, multiple winners, `end` / `reroll` / `list`, survives restarts |
| ⭐ **Starboard** | Highlight great messages once they hit your ⭐ threshold |
| 📊 **Polls** | Yes/No or up to 9 options via reactions |
| ⏰ **Reminders** | `/remind me 2h take a break` — persisted, with DM fallback |
| 👋 **Welcome & Autorole** | Custom welcome message with `{user}` `{server}` `{count}` placeholders |
| 📜 **Audit logs** | Deleted & edited messages, mod actions, ticket transcripts |
| 🧰 **Utility** | `/help` `/ping` `/avatar` `/userinfo` `/serverinfo` |

All data is stored in a local **SQLite** file — no database server required.

## 🚀 Quick start

### 1. Create the bot
1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. **Bot** tab → copy the **token**. Enable the **Server Members Intent** and **Message Content Intent**.
3. **General Information** → copy the **Application ID**.
4. **OAuth2 → URL Generator** → scopes `bot` + `applications.commands` → bot permissions: *Manage Roles, Manage Channels, Kick Members, Ban Members, Moderate Members, Manage Messages, Send Messages, Embed Links, Attach Files, Read Message History, Add Reactions*. Open the generated URL to invite the bot.

### 2. Install & run
```bash
git clone https://github.com/Yo9sefbest/Discord-Novabot.git
cd Discord-Novabot
npm install
cp .env.example .env        # then fill in DISCORD_TOKEN and CLIENT_ID
npm run deploy              # registers slash commands (set GUILD_ID for instant updates while testing)
npm start
```

### 3. Configure in Discord
```
/config logs #mod-logs
/config welcome #welcome
/config autorole @Member
/config starboard #starboard threshold:3
/config automod enabled:true
/ticket setup channel:#support staff_role:@Staff
/levelrole add level:5 role:@Active
/config view
```

### 🐳 Docker
```bash
docker build -t novabot .
docker run -d --name novabot --env-file .env -v novabot-data:/app/data novabot
```

> **Keep the bot's role above** any role it needs to manage (autorole, level rewards, moderation targets).

## 🗂️ Project structure

```
src/
├── index.js              # client bootstrap
├── deploy-commands.js    # registers slash commands
├── database.js           # SQLite schema + settings helpers
├── commands/<category>/  # one file per slash command (auto-loaded)
├── events/               # Discord event handlers (auto-loaded)
├── buttons/              # button handlers by customId (auto-loaded)
└── utils/                # xp, duration parsing, logging, scheduler, giveaways…
scripts/check.js          # CI sanity check
```

## 🧩 Adding a command

Drop a file in `src/commands/<category>/`:

```js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('hello').setDescription('Say hello'),
  async execute(interaction) {
    await interaction.reply(`Hello ${interaction.user}!`);
  },
};
```
Run `npm run deploy` and it's live. It also shows up in `/help` automatically.

## ⚙️ Tuning

Edit [`src/config.js`](src/config.js): XP range & cooldown, mention-spam limit, warnings before auto-timeout, timeout length.

## 🛣️ Roadmap ideas
- [ ] Web dashboard
- [ ] Reaction roles / role menus
- [ ] Per-guild XP multipliers
- [ ] Sharding for 2,500+ servers
- [ ] Slash-command localisation

PRs welcome — run `npm run check` before submitting.

## 📄 License
MIT — see [LICENSE](LICENSE).
