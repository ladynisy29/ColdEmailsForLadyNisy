function buildColdEmailPrompt(input) {
  const {
    senderName,
    senderRole,
    senderCompany,
    senderOffer,
    targetName,
    targetRole,
    targetCompany,
    painPoints,
    tone,
    emailGoal,
    callToAction,
    extraContext,
    maxWords,
    variantCount
  } = input;

  return `You are an expert B2B sales copywriter.

Write ${variantCount} concise, high-converting cold email variants.

Requirements:
- Keep it under ${maxWords} words.
- Personalize it specifically for the target.
- Use a ${tone} tone.
- Make it feel natural and human, not robotic.
- Avoid spammy phrases, hype, and excessive punctuation.
- Include a clear subject line.
- End with a specific call-to-action.
- Output plain text only.

Sender:
- Name: ${senderName}
- Role: ${senderRole}
- Company: ${senderCompany}
- Offer: ${senderOffer}

Target:
- Name: ${targetName}
- Role: ${targetRole}
- Company: ${targetCompany}
- Likely pain points: ${painPoints}

Primary goal:
${emailGoal}

Preferred CTA:
${callToAction}

Additional context:
${extraContext || "None"}

Return valid JSON only with this shape:
{
  "emails": [
    "Subject: <subject line>\\n\\n<email body>",
    "Subject: <subject line>\\n\\n<email body>"
  ]
}

Important:
- The "emails" array must have exactly ${variantCount} items.
- Each variant should take a different angle (for example: pain-point-led, value-led, social-proof-led).
- Do not include markdown code fences.`;
}

module.exports = {
  buildColdEmailPrompt
};
