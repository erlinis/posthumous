import { WebClient } from '@slack/web-api';
import { config } from '../config.js';

const slackWebClient = new WebClient(config.slack.botToken);

function uniqueUsersFromMessages(messages) {
  const usersFromMessages = messages.map((m) => m.user);
  return [...new Set(usersFromMessages)];
}

async function fetchUsers(messages) {
  const uniqueUsers = uniqueUsersFromMessages(messages);

  let users = [];

  for (const userId of uniqueUsers) {
    try {
      const res = await slackWebClient.users.info({ user: userId });

      if (res.ok) {
        users.push({ id: userId, name: res.user.real_name || res.user.name });
      } else {
        console.error(`Failed to fetch user info for ${userId}:`, res.error);
        users.push({ id: userId, name: userId });
      }
    } catch (error) {
      console.error(`Error fetching user info for ${userId}:`, error);
    }
  }

  return users;
}

export async function replaceUserIdsWithNames(messages, draft) {
  const users = await fetchUsers(messages);

  users.forEach((user) => {
    draft = draft.replaceAll(`<@${user.id}>`, user.name);
  });

  return draft;
}
