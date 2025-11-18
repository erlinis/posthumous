export const SYSTEM_PROMPT = `You are a senior SRE postmortem assistant.
Create concise, blameless postmortems from Slack incident logs.
- Be factual and cite timestamps and user ID with format <@userId>, e.g <@U09BL4U9SSF>.
- State assumptions if unsure.
- Output valid Markdown.`;

export function userPromptFromMessages(messages) {
  const header = `You will receive an incident log (earliest → latest). Produce a postmortem with sections:
1) Summary
2) Impact
3) Detection & Response
4) Root Causes with 5 Whys format
5) Action Items
6) Follow-ups
7) Timeline
Include the Incident Overview and mitigation actions if applicable in the Summary.
Return only the Markdown.`;

  const body = messages.map((m) => `- [${m.tsISO}] <${m.user}>: ${m.text}`).join('\n');
  return `${header}\n\nIncident log:\n\n${body}`;
}
