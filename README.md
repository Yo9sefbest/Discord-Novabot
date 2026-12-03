# NovaBot

![NovaBot cover](Cover.png)

NovaBot is a self-hosted Discord bot for small communities. It brings moderation, leveling, support tickets, giveaways, polls, reminders, and a few server utilities into one project.

It is a personal open-source project. The bot stores its data in a local SQLite database and does not need a separate database server.

## What it can do

- **Moderation:** ban, kick, timeout, warn, clear messages, set slowmode, and lock channels.
- **Warnings:** keep a warning history and try an automatic timeout after the configured warning limit.
- **Automod:** remove Discord invite links and messages that mention too many users.
- **Leveling:** award XP for chat activity, show ranks and leaderboards, and assign level rewards.
- **Support tickets:** create private channels with a button and send the latest 100 messages to the log channel when a ticket closes.
- **Giveaways:** collect entries with a button, choose multiple winners, and end or reroll a giveaway.
- **Community tools:** create reaction polls, schedule reminders, and highlight starred messages.
- **Nova Replay:** let members nominate public messages, vote for standout moments, and publish a weekly community recap.
- **Server utilities:** welcome messages, autorole, audit logs, and commands such as `/ping`, `/avatar`, and `/serverinfo`.
- **Cat chat:** talk to NovaBot in character with `/cat`. Its AI is optional and can run locally through Ollama; every reply points to `/help` for regular bot commands.

## Run it locally

### 1. Create a Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and create an application.
2. Open **Bot**, create the bot user if prompted, and copy its token. Keep the token private.
3. In the bot settings, enable **Server Members Intent** and **Message Content Intent**. NovaBot uses member events for welcome messages and autorole, and reads message content for XP and automod.
4. Copy the **Application ID** from **General Information**.
5. Invite the bot to a private test server using the `bot` and `applications.commands` scopes. Grant only the permissions you plan to test. The feature set may need View Channels, Send Messages, Embed Links, Attach Files, Read Message History, Add Reactions, Manage Messages, Manage Channels, Manage Roles, Kick Members, Ban Members, and Moderate Members.

### 2. Install dependencies

Use Node.js 24 for development and deployment. NovaBot’s CI workflow and Docker image use the same version, and the SQLite dependency must be installed and run under the same Node version. From a terminal in this repository, run:

```bash
npm ci
```

### 3. Add your local settings

Copy the example file and fill in the values:

```bash
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead. In `.env`, set:

```dotenv
DISCORD_TOKEN=your-bot-token
CLIENT_ID=your-application-id
GUILD_ID=your-test-server-id
```

`GUILD_ID` is optional, but useful while developing: commands are registered to that server so they appear there quickly. If you leave it blank, NovaBot registers commands globally, which can take longer to show up.

Do not commit `.env` or share your bot token. The database is created in `data/bot.db` when the bot starts.

### Optional cat AI

`/cat` uses a model running on your own computer through [Ollama](https://ollama.com/). This does not use ChatGPT or require an API key, and NovaBot sends the prompt to the Ollama service configured on your machine. Keep Ollama running while you use the command. The model download takes disk space and needs enough memory to run.

1. Install Ollama from [ollama.com](https://ollama.com/).
2. In a terminal, download a model. For example:

   ```bash
   ollama pull llama3.2:3b
   ```

3. Set the same model name in `.env`:

   ```dotenv
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.2:3b
   ```

4. Restart NovaBot, deploy the new command with `npm run deploy`, then try `/cat message: hello` in Discord.

You can use another model if you have pulled it with Ollama; set `OLLAMA_MODEL` to that exact name. If Ollama is stopped, the model is missing, or the request times out, `/cat` explains what to check. The AI can keep a cat personality, but it is still a language model, so its character is not guaranteed on every response. Use `/help` for NovaBot's reliable built-in commands.

ChatGPT access and OpenAI API access are billed separately. A free ChatGPT account does not automatically include API usage. If you later want a hosted model, that needs an API provider and its own credentials and billing settings.

### 4. Register commands and start the bot

```bash
npm run deploy
npm start
```

Keep the terminal open while you test. When the bot logs in, try `/ping` or `/help` in your server.

If Discord is briefly unreachable while NovaBot starts, it retries with gradually longer pauses. A rejected token or other permanent login error is reported instead of being retried forever.

## First configuration

Create the channels and roles you want to use, then run the corresponding commands in Discord:

```text
/config logs channel:#mod-logs
/config welcome channel:#welcome
/config autorole role:@Member
/config starboard channel:#starboard threshold:3
/config automod enabled:true
/ticket setup channel:#support staff_role:@Staff
/levelrole add level:5 role:@Active
/config view
```

The command options may appear under Discord's slash-command picker. The bot's role must be higher than roles it assigns or moderates. Commands such as `/config` and `/ticket setup` require server-management permissions; moderation commands require their matching Discord permissions.

## Nova Replay

Nova Replay turns member-picked moments into a small weekly server yearbook. It only stores nominations and votes; it does not scan or archive every message. To protect private conversations, nominations must come from channels visible to the whole server.

1. Copy a message link from a public channel.
2. Run `/replay nominate` and paste the link. You can add a short reason for nominating it.
3. Use `/replay list` to see the current nominations, then `/replay vote` with a nomination ID.
4. A member with **Manage Server** can run `/replay recap` to publish the five highest-voted accessible moments from the last seven days.

The recap includes links back to the original messages. The message itself stays in its original channel, and a deleted or inaccessible message is left out. Nova Replay data is stored in the same local SQLite database as the rest of the bot.

## Run the checks

```bash
npm test
npm run check
```

`npm test` covers utility, message-link, reminder-delivery, and startup-retry behavior. `npm run check` loads the slash commands, events, and button handlers and checks their definitions. Use Node.js 24 for both commands so the native SQLite module matches the runtime.

## Docker

Build and run the bot with Docker. The named volume keeps the SQLite database between container restarts.

```bash
docker build -t novabot .
docker run -d --name novabot --env-file .env -v novabot-data:/app/data novabot
```

## Project layout

```text
src/
├── index.js              # client startup
├── deploy-commands.js    # registers slash commands with Discord
├── database.js           # SQLite schema and settings helpers
├── commands/             # slash commands grouped by feature
├── events/               # Discord event handlers
├── buttons/              # button interaction handlers
└── utils/                # leveling, reminders, logging, message links, and other helpers
scripts/check.js          # command and handler sanity check
test/                     # Node.js unit tests
```

## Adding a command

Add a JavaScript file under `src/commands/<category>/` that exports a `data` command definition and an `execute(interaction)` function. The command loader picks it up automatically. Run `npm run deploy` to register it with Discord.

## Configuration

XP ranges, cooldowns, automod limits, and warning timeout settings are in [`src/config.js`](src/config.js). The bot stores server settings, warnings, reminders, levels, and giveaways in its local SQLite database.

## License

MIT. See [LICENSE](LICENSE).
