export function toISO(ts) {
  return new Date(parseFloat(ts) * 1000).toISOString();
}

export function formatMessages(messages) {
  return messages.map((m) => ({
    tsISO: toISO(m.ts),
    user: m.user,
    text: m.text,
  }));
}

export function chunkMessagesByTokens(messages, maxItems = 600) {
  const chunks = [];
  for (let i = 0; i < messages.length; i += maxItems) {
    chunks.push(messages.slice(i, i + maxItems));
  }
  return chunks;
}

export function mergeSummaries(summaries) {
  return summaries.join('\n\n---\n\n');
}
