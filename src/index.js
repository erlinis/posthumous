import boltPkg from '@slack/bolt';
import { config } from './config.js';
const { App, ExpressReceiver } = boltPkg;

import { chunkMessagesByTokens, mergeSummaries, formatMessages } from './utils.js';

import { generatePostmortemFromMessages } from './ai/openai.js';
import { fetchSnapshot } from './slack/snapshot.js';
import { replaceUserIdsWithNames } from './slack/users.js';
import { uploadFileToSlackChannel } from './slack/file.js';

const receiver = new ExpressReceiver({
  signingSecret: config.slack.signingSecret,
  endpoints: '/slack/events',
});

const app = new App({
  token: config.slack.botToken,
  receiver,
});

(async () => {
  app.command('/generate-postmortem', async ({ ack, respond, command }) => {
    await ack();
    console.log('Command received:', command);

    const channelId = command.channel_id;
    await respond('⏳ Collecting channel messages…');

    const messages = await fetchSnapshot(channelId);
    const formattedMessages = formatMessages(messages);
    await respond(`📚 Collected ${messages.length} messages. Summarizing with AI…`);

    const chunks = chunkMessagesByTokens(formattedMessages, 500);
    console.log(`[${formattedMessages.length}] msgs. [${chunks.length}] chunk(s).`);

    const parts = await Promise.all(chunks.map((chunk) => generatePostmortemFromMessages(chunk)));
    const draftWithRawUsers = mergeSummaries(parts);

    await respond('👥 Replacing user IDs with real names…');
    const draftWithUsers = await replaceUserIdsWithNames(messages, draftWithRawUsers);
    console.log('Draft preview:', draftWithUsers);

    await uploadFileToSlackChannel(channelId, draftWithUsers);
    await respond('✅ Postmortem draft generated.');
  });

  await app.start(config.app.port);

  console.log(`⚡️ Snapshot app running on port ${config.app.port}`);
})();
