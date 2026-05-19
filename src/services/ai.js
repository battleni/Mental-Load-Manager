export async function callLLM({ apiKey, prompt, systemPrompt }) {
    if (!apiKey) {
        throw new Error('No API key configured. Go to Settings to add your OpenAI API key.');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
        }),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`LLM API error: ${response.status} - ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

export function buildSystemPrompt(familyMembers, feedback, preferences) {
    let prompt = `You are a household task manager AI. Your job is to help a busy parent sort, prioritize, and delegate household tasks.

RULES:
- Prioritize tasks by due date (soonest first), then by urgency/importance.
- Assign tasks to family members based on their age and capabilities.
- Never assign tasks that require capabilities a person doesn't have.
- Balance workload fairly across family members.
- Return ONLY valid JSON, no markdown formatting.

FAMILY MEMBERS:
${familyMembers.map((m) => `- ${m.name} (age ${m.age}): Can do: [${m.capabilities.join(', ')}]. Restrictions: [${m.restrictions.join(', ')}]`).join('\n')}
`;

    if (preferences.customRules) {
        prompt += `\nCUSTOM RULES FROM USER:\n${preferences.customRules}\n`;
    }

    if (feedback.length > 0) {
        const recentFeedback = feedback.slice(-10);
        prompt += `\nRECENT USER FEEDBACK (learn from this):\n${recentFeedback.map((f) => `- ${f.feedbackType}: ${f.content}`).join('\n')}\n`;
    }

    return prompt;
}

export async function processBrainDump({ text, apiKey, familyMembers, feedback, preferences }) {
    const systemPrompt = buildSystemPrompt(familyMembers, feedback, preferences);
    const userPrompt = `Parse the following brain dump into individual tasks. For each task, determine:
- title (short, actionable)
- description (details if any)
- dueDate (ISO format if mentioned, empty string if not)
- priority: "high", "medium", or "low"
- category: one of "household", "errands", "school", "work", "health", "social", "other"
- assignedTo: the name of the best family member to handle it (or null if unclear)

Brain dump text:
"""
${text}
"""

Return a JSON array of task objects. Example:
[{"title": "Buy groceries", "description": "milk, eggs, bread", "dueDate": "", "priority": "high", "category": "errands", "assignedTo": "Mom"}]`;

    const result = await callLLM({ apiKey, prompt: userPrompt, systemPrompt });
    try {
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (e) {
        throw new Error('Failed to parse AI response. Please try again.');
    }
}

export async function reprioritizeAndAssign({ tasks, apiKey, familyMembers, feedback, preferences }) {
    const systemPrompt = buildSystemPrompt(familyMembers, feedback, preferences);
    const userPrompt = `Here are the current pending tasks. Re-sort them by priority and re-assign them optimally to family members.

Current tasks:
${JSON.stringify(tasks.filter((t) => t.status === 'pending'), null, 2)}

Return the full array of tasks with updated "priority" and "assignedTo" fields. Keep all other fields the same.
Return ONLY the JSON array, no other text.`;

    const result = await callLLM({ apiKey, prompt: userPrompt, systemPrompt });
    try {
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (e) {
        throw new Error('Failed to parse AI response. Please try again.');
    }
}
