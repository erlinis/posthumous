import { WebClient } from '@slack/web-api';
import { config } from '../config.js';

const slackWebClient = new WebClient(config.slack.botToken);

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function filterOutJoinedChannelMessages(messages) {
  const regex = /<@[A-Z0-9]+> has joined the channel/;

  return messages.filter((m) => regex.test(m.text) === false);
}

export async function fetchSnapshot(channel) {
  let allMessages = [];
  let cursor;
  let maximumMessagesPerApiCall = 200;
  let delayBetweenCallsMs = 800;

  // Fetch channel history
  while (true) {
    const res = await slackWebClient.conversations.history({
      channel,
      limit: maximumMessagesPerApiCall,
      cursor,
    });
    allMessages.push(...res.messages.map((m) => ({ ...m, channel })));
    cursor = res.response_metadata?.next_cursor;
    if (!cursor) break;

    await sleep(delayBetweenCallsMs);
  }

  // Fetch replies for thread roots
  const threaded = [];
  for (const msg of allMessages.filter((m) => m.reply_count > 0)) {
    const replies = await slackWebClient.conversations.replies({
      channel,
      ts: msg.ts,
      limit: maximumMessagesPerApiCall,
    });
    threaded.push(...replies.messages.map((r) => ({ ...r, channel })));
    await sleep(delayBetweenCallsMs);
  }

  const merged = [...allMessages, ...threaded];
  const dedup = new Map(merged.map((m) => [m.ts, m]));
  const filtered = filterOutJoinedChannelMessages([...dedup.values()]);
  const sorted = [...filtered].sort((a, b) => parseFloat(a.ts) - parseFloat(b.ts));

  return sorted;
}
