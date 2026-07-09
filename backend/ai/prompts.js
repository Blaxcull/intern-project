// Gemini AI Prompts for Email Analysis

const prompts = {
    // Tone Detection
    tone: `Analyze the tone of this email and return a JSON object with:
- tone: one of ["Professional", "Friendly", "Angry", "Urgent", "Formal", "Informal"]
- confidence: a number between 0-100 representing confidence score
- explanation: a brief explanation (1-2 sentences) of why this tone was detected

Focus on language style, word choice, and emotional indicators.`,

    // Email Summary
    summary: `Summarize this email into exactly 5 bullet points. Return JSON with:
- summary: an array of exactly 5 strings, each being a concise bullet point

Make the summary concise, focusing on key actions, deadlines, requests, and important information.`,

    // Professional Rewrite
    rewrite: `Rewrite this email in 6 different styles. Return JSON with:
- professional: professionally written version
- friendly: casual, friendly version
- formal: very formal, business version
- polite: extremely polite and respectful version
- concise: very brief, to-the-point version
- persuasive: persuasive version that encourages action

Preserve the original meaning and key information in all versions.`,

    // Smart Reply Generator
    reply: `Generate professional email replies for 6 different scenarios. Return JSON with:
- accept: reply accepting the main request
- decline: reply declining politely
- need-info: reply asking for more information
- schedule-meeting: reply to schedule a meeting
- follow-up: follow-up reply
- custom: generic professional reply

Make each reply sound natural and appropriate for professional communication.`,

    // Action Items Extraction
    actions: `Extract all actionable tasks from this email. Return JSON with:
- actions: an array of action items (e.g., "Send invoice", "Review proposal", "Schedule meeting")

Focus on tasks that require someone to do something. Be specific and concise.`,

    // Date Extraction
    dates: `Extract all dates, deadlines, and time references from this email. Return JSON with:
- deadlines: array of specific deadlines (e.g., "Friday, March 15")
- meetings: array of meeting dates/times (e.g., "Monday at 2 PM")
- references: array of relative time references (e.g., "by end of week", "next month")

Return empty arrays if none are found.`,

    // Email Category
    category: `Classify this email into one category. Return JSON with:
- category: one of ["Business", "Interview", "Sales", "Complaint", "Customer Support", "Personal", "Meeting", "Newsletter", "Spam"]
- confidence: confidence score 0-100
- subcategory: more specific classification if applicable

Consider the purpose, content, and style of the email.`,

    // Complete Analysis
    complete: `Analyze this email comprehensively and return a JSON object with these 7 components:

1. tone: {
   "type": one of ["Professional", "Friendly", "Angry", "Urgent", "Formal", "Informal"],
   "reason": "brief explanation (1 sentence) of why this tone was detected"
}

2. summary: array of exactly 5 bullet points summarizing the email

3. rewrite: "professionally rewritten version of the email (keep same meaning)"

4. reply: "one smart professional reply to the email"

5. actions: array of actionable tasks extracted from the email

6. dates: array of dates, deadlines, and time references found

7. category: "Business" or other appropriate category from ["Business", "Interview", "Sales", "Complaint", "Customer Support", "Personal", "Meeting", "Newsletter", "Spam"]

Return ONLY valid JSON in this exact structure:
{
    "tone": {"type": "...", "reason": "..."},
    "summary": ["...", "...", "...", "...", "..."],
    "rewrite": "...",
    "reply": "...",
    "actions": ["...", "..."],
    "dates": ["...", "..."],
    "category": "..."
}`
};

// Helper function to get prompt by type
function getPrompt(type, params = {}) {
    if (type === 'translate') {
        return prompts.translate(params.targetLanguage || 'spanish');
    }
    return prompts[type] || prompts.summary;
}

module.exports = {
    prompts,
    getPrompt
};