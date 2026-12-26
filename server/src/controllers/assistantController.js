/** The AI study assistant: private conversations, answered from the student's own materials. */
const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const AiUsage = require('../models/AiUsage');
const { fail } = require('../utils/request');
const { isEnabled, streamAnswer, AiError } = require('../assistant/provider');
const { listDocuments, findSources, getSchedule } = require('../assistant/materials');
const { buildSystemPrompt, resolveCitations } = require('../assistant/prompt');

const MAX_QUESTION = 4000;
const HISTORY = 12;        // earlier messages sent along, so follow-up questions make sense
const MAX_MESSAGES = 200;  // per conversation
const TIMEOUT_MS = 50_000; // Vercel stops the function at 60 seconds

const dailyLimit = () => Number(process.env.AI_DAILY_LIMIT) || 30;

const today = () => new Date().toISOString().slice(0, 10);
const usageKey = (user) => `${user._id}|${today()}`;
const changeUsage = (key, by) => AiUsage.findOneAndUpdate(
    { _id: key },
    { $inc: { count: by }, $setOnInsert: { expiresAt: new Date(Date.now() + 2 * 864e5) } },
    { upsert: true, returnDocument: 'after' }
);
const remaining = (usage) => Math.max(0, dailyLimit() - (usage?.count || 0));

const ownConversation = (req) => (mongoose.isValidObjectId(req.params.id)
    ? Conversation.findOne({ _id: req.params.id, user: req.user._id })
    : null);

const getOverview = async (req, res, next) => {
    try {
        const [conversations, documents, usage] = await Promise.all([
            Conversation.find({ user: req.user._id }).select('title updatedAt').sort({ updatedAt: -1 }).limit(50),
            listDocuments(req.user, { includeNotes: true }),
            AiUsage.findById(usageKey(req.user))
        ]);
        res.json({
            success: true,
            data: {
                enabled: isEnabled(),
                remaining: remaining(usage),
                conversations,
                materials: documents.map(({ key, title, kind }) => ({ key, title, kind }))
            }
        });
    } catch (error) {
        next(error);
    }
};

const getConversation = async (req, res, next) => {
    try {
        const conversation = await ownConversation(req);
        if (!conversation) return fail(res, 404, 'Conversation not found');
        res.json({ success: true, data: conversation });
    } catch (error) {
        next(error);
    }
};

const deleteConversation = async (req, res, next) => {
    try {
        const conversation = await ownConversation(req);
        if (!conversation) return fail(res, 404, 'Conversation not found');
        await conversation.deleteOne();
        res.json({ success: true, message: 'Conversation deleted', data: {} });
    } catch (error) {
        next(error);
    }
};

const describeToday = (timeZone) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    try {
        return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: String(timeZone || 'Asia/Dhaka') }).format();
    } catch {
        return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'Asia/Dhaka' }).format();
    }
};

/**
 * POST /api/assistant/ask { question, conversationId?, focus?, useNotes, timeZone }
 * Answers as newline-separated JSON: many {type:"text"}, then one {type:"done"} or {type:"error"}.
 */
const ask = async (req, res, next) => {
    let charged = null;
    const refund = () => charged && changeUsage(charged, -1).catch(() => {});
    try {
        if (!isEnabled()) return fail(res, 503, 'The assistant is not switched on yet');
        const { conversationId, focus, useNotes, timeZone } = req.body;
        const question = typeof req.body.question === 'string' ? req.body.question.trim() : '';
        if (!question) return fail(res, 400, 'Please type a question');
        if (question.length > MAX_QUESTION) return fail(res, 400, `Please keep questions under ${MAX_QUESTION} characters`);
        if (focus && typeof focus !== 'string') return fail(res, 400, 'Invalid study material');

        let conversation = null;
        if (conversationId) {
            req.params.id = conversationId;
            conversation = await ownConversation(req);
            if (!conversation) return fail(res, 404, 'Conversation not found');
            if (conversation.messages.length >= MAX_MESSAGES) return fail(res, 400, 'This conversation is full. Please start a new one.');
        }

        const key = usageKey(req.user);
        const usage = await changeUsage(key, 1);
        charged = key;
        if (usage.count > dailyLimit()) {
            await refund();
            return fail(res, 429, `You have used all ${dailyLimit()} questions for today. Please come back tomorrow.`);
        }

        const history = (conversation?.messages || []).slice(-HISTORY);
        const lastQuestion = history.filter((m) => m.role === 'user').at(-1)?.content || '';
        const [{ sources, incomplete }, schedule] = await Promise.all([
            findSources(req.user, { query: `${question} ${lastQuestion}`, includeNotes: useNotes === true, focus }),
            getSchedule(req.user)
        ]);

        const messages = [
            {
                role: 'system',
                content: buildSystemPrompt({
                    today: describeToday(timeZone), schedule, sources, incomplete, usesNotes: useNotes === true || Boolean(focus)
                })
            },
            // Old citation numbers would point at the wrong sources now
            ...history.map((m) => ({ role: m.role, content: m.role === 'assistant' ? m.content.replace(/ ?\[\d+\]/g, '') : m.content })),
            { role: 'user', content: question }
        ];

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        res.on('close', () => controller.abort());

        const send = (event) => res.write(`${JSON.stringify(event)}\n`);
        let answer = '';
        try {
            for await (const text of streamAnswer(messages, controller.signal)) {
                if (!res.headersSent) {
                    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store, no-transform' });
                }
                answer += text;
                send({ type: 'text', text });
            }
            if (!answer.trim()) throw new AiError('The assistant had no answer. Please try again.');
        } catch (error) {
            // Once an answer has started, pressing Stop still uses up the question
            if (!(res.destroyed && answer)) await refund();
            if (res.destroyed) return;
            const message = error instanceof AiError
                ? error.message
                : controller.signal.aborted ? 'The answer took too long. Try a shorter question.' : 'Something went wrong. Please try again.';
            if (!(error instanceof AiError) && !controller.signal.aborted) console.error('Assistant error:', error);
            if (!res.headersSent) return fail(res, 502, message);
            send({ type: 'error', message });
            return res.end();
        } finally {
            clearTimeout(timer);
        }

        const reply = { role: 'assistant', ...resolveCitations(answer, sources) };
        const added = [{ role: 'user', content: question }, reply];
        if (conversation) {
            await Conversation.updateOne({ _id: conversation._id, user: req.user._id }, { $push: { messages: { $each: added } } });
        } else {
            conversation = await Conversation.create({
                user: req.user._id,
                title: question.replace(/\s+/g, ' ').slice(0, 60),
                messages: added
            });
        }
        send({
            type: 'done',
            conversationId: conversation._id,
            title: conversation.title,
            content: reply.content,
            sources: reply.sources,
            remaining: remaining(usage)
        });
        res.end();
    } catch (error) {
        await refund();
        if (!res.headersSent) return next(error);
        console.error('Assistant error:', error);
        res.end(`${JSON.stringify({ type: 'error', message: 'Your answer could not be saved. Please try again.' })}\n`);
    }
};

module.exports = { getOverview, getConversation, deleteConversation, ask };
