/** Talks to the AI model. Works with Gemini and any other OpenAI-compatible service. */
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/openai';

const config = () => {
    const baseUrl = (process.env.AI_BASE_URL || GEMINI).replace(/\/+$/, '');
    return {
        baseUrl,
        key: process.env.AI_API_KEY,
        model: process.env.AI_MODEL || 'gemini-3.8-flash',
        extra: baseUrl === GEMINI ? { reasoning_effort: 'low' } : {}
    };
};

const isEnabled = () => Boolean(process.env.AI_API_KEY);

class AiError extends Error {}

const explain = (status) => {
    if (status === 429) return 'The assistant is very busy right now. Please try again in a minute.';
    if ([400, 401, 403, 404].includes(status)) return 'The assistant is not set up correctly. Please tell your administrator.';
    return 'The assistant is not available right now. Please try again soon.';
};

/** Yields pieces of the answer as they arrive. */
async function* streamAnswer(messages, signal) {
    const { baseUrl, key, model, extra } = config();
    let response;
    try {
        response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify({ model, messages, stream: true, ...extra }),
            signal
        });
    } catch (error) {
        if (signal.aborted) throw error;
        console.error('AI request failed:', error.message);
        throw new AiError(explain(503));
    }
    if (!response.ok) {
        console.error(`AI service answered ${response.status}:`, (await response.text()).slice(0, 500));
        throw new AiError(explain(response.status));
    }

    const decoder = new TextDecoder();
    let buffer = '';
    for await (const bytes of response.body) {
        buffer += decoder.decode(bytes, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const data = line.slice(5).trim();
            if (data === '[DONE]') return;
            let event;
            try { event = JSON.parse(data); } catch { continue; }
            if (event.error) {
                console.error('AI stream error:', JSON.stringify(event.error).slice(0, 500));
                throw new AiError(explain(event.error.code));
            }
            const choice = event.choices?.[0];
            if (choice?.delta?.content) yield choice.delta.content;
            if (choice?.finish_reason === 'length') yield '\n\n*(This answer was cut off because it was too long. Ask me to continue.)*';
            if (choice?.finish_reason === 'content_filter') throw new AiError('The assistant could not answer that. Try asking in a different way.');
        }
    }
}

module.exports = { isEnabled, streamAnswer, AiError };
