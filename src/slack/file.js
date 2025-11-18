import { WebClient } from '@slack/web-api';
import { config } from '../config.js';

const slackWebClient = new WebClient(config.slack.botToken);

export async function uploadFileToSlackChannel(channelId, content) {
  const result = await slackWebClient.filesUploadV2({
    channel_id: channelId,
    filename: `postmortem-${Date.now()}.md`,
    content: content,
    initial_comment: 'Postmortem draft 📄',
  });

  return result;
}
