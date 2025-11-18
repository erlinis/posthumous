# 📝 Posthumous

A Slack app (Bolt + Node.js) that reads the messages from a **severe-incident channel**, and generates a **blameless postmortem draft** using OpenAI.

## Features

- Collects all messages (including threads) from an incident channel.
- `/generate-postmortem` command triggers draft creation.
- Uses OpenAI Chat Completions API to format into Markdown with standard sections.

## Requirements

- Node.js "22.18.0" (LTS)
- pnpm
- A Slack app (Bot User + OAuth)
- OpenAI API key with chat completions access
- Tunneling service (e.g., ngrok) for local development
- Slack workspace with admin rights to install the app

## Setup

### 1. Create a Slack App

1. Copy the contents of `app_manifest.json`.
2. Go to <https://api.slack.com/apps> and create a new app from an app manifest.
3. Verify the following OAuth scopes were added to the app:

| Scope              | Description                                              |
| ------------------ | -------------------------------------------------------- |
| `channels.history` | Read messages in public channels the bot is a member of  |
| `channels.read`    | Read basic information about public channels             |
| `groups:history`   | Read messages in private channels the bot is a member of |
| `commands`         | To use slash commands                                    |
| `chat:write`       | To post messages as the bot                              |
| `files:write`      | Upload, edit, and delete files as the bot                |
| `users:read`       | To read users details                                    |

4. Configure the Slash Command `/generate-postmortem` with the request URL pointing to your server,
   using the forwarded URL from your tunneling service (e.g., `https://3c7baf974c70.ngrok-free.app/slack/events` for local dev)
5. Install the app to your workspace and get the Bot User OAuth Token (Secure it!)

### 2. Clone & Install

```bash
git clone https://github.com/erlinis/posthumous.git
cd posthumous
pnpm install
```

### 3. Configure Environment Variables

Copy the `.env.example` file to a new file named `.env.dev.local` and fill in the required values.

```bash
cp .env.example .env.dev.local
```

### 4. Run the App and the Tunneling Service

In a terminal run the app in development mode:

```bash
pnpm dev
```

In another terminal, run your tunneling service (e.g., ngrok)

```bash
ngrok http 5060
```

ngrok http 5060

### 5. Test the App

1. Invite the bot to a channel (e.g., `#severe-incident`).
2. Post some messages simulating an incident.
3. Use the `/generate-postmortem` command in the channel.
4. Check the channel for the generated postmortem draft.
