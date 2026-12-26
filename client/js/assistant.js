/** AI study assistant page. Needs utils.js, marked, DOMPurify and KaTeX. */
checkAuth('student');

const byId = (id) => document.getElementById(id);
const messagesBox = byId('messages');
const composer = byId('composer');
const questionBox = byId('question');
const sendButton = byId('send');
const focusSelect = byId('focus');
const useNotes = byId('use-notes');

const me = getCurrentUser();
byId('user-name').textContent = me.name || 'Student';
byId('logout-btn').addEventListener('click', logout);

let conversationId = null;
let running = null;  // AbortController while an answer is arriving
let viewNumber = 0;  // goes up whenever another chat is opened, so late replies are ignored

// ---------- small per-browser settings ----------

const setting = {
    get(name) { try { return localStorage.getItem(`assistant:${me.id}:${name}`); } catch { return null; } },
    set(name, value) { try { localStorage.setItem(`assistant:${me.id}:${name}`, value); } catch { /* not essential */ } }
};
useNotes.checked = setting.get('useNotes') === 'yes';
useNotes.addEventListener('change', () => setting.set('useNotes', useNotes.checked ? 'yes' : 'no'));

// ---------- showing answers safely ----------

const TAGS = ['p', 'br', 'hr', 'strong', 'em', 'del', 'code', 'pre', 'blockquote', 'ul', 'ol', 'li',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'thead', 'tbody', 'tr', 'th', 'td'];

/** Turns Markdown into safe HTML. Links and images written by the model are dropped on purpose. */
function renderAnswer(text, sources = []) {
    const kept = [];
    const keep = (html) => `\uE000${kept.push(html) - 1}\uE001`;
    const link = (source) => (/^\/(?!\/)/.test(source.url) ? escapeHtml(source.url) : safeUrl(source.url));

    // Set maths and citations aside first; code is left exactly as written
    const prepared = text.replace(/[\uE000\uE001]/g, '').split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((part, i) => {
        if (i % 2) return part;
        return part
            .replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g, (match, block, inline) => keep(
                katex.renderToString(block ?? inline, { displayMode: block !== undefined, throwOnError: false, trust: false })
            ))
            .replace(/\[(\d+)\](?!\()/g, (match, n) => {
                const source = sources.find((s) => s.n === Number(n));
                return source ? keep(
                    `<a class="cite" href="${link(source)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source.label)}" aria-label="Source ${source.n}: ${escapeHtml(source.label)}">${source.n}</a>`
                ) : match;
            });
    }).join('');

    const clean = DOMPurify.sanitize(marked.parse(prepared, { gfm: true, breaks: true }), {
        ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ['start'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false
    });
    const list = sources.length ? `<div class="sources"><strong>Sources</strong>${sources.map((s) =>
        `<a href="${link(s)}" target="_blank" rel="noopener noreferrer">${s.n}. ${escapeHtml(s.label)}</a>`).join('')}</div>` : '';
    return clean
        .replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>')
        .replace(/\uE000(\d+)\uE001/g, (match, i) => kept[i] || '') + list;
}

function addMessage(role, content, sources) {
    const message = document.createElement('div');
    message.className = `message ${role}`;
    if (role === 'user') {
        message.textContent = content;
    } else {
        message.innerHTML = '<div class="body"></div>';
        message.firstChild.innerHTML = renderAnswer(content, sources);
    }
    messagesBox.append(message);
    return message;
}

const clearMessages = () => messagesBox.querySelectorAll('.message, .message-error').forEach((el) => el.remove());
const scrollDown = () => { messagesBox.scrollTop = messagesBox.scrollHeight; };
const showStatus = (text) => { byId('chat-status').textContent = text; byId('chat-status').hidden = !text; };
const showRemaining = (n) => { byId('remaining').textContent = `${n} question${n === 1 ? '' : 's'} left today`; };

// ---------- conversations ----------

function addToList({ _id, title }, first = false) {
    const item = document.createElement('li');
    item.dataset.id = _id;
    item.innerHTML = `
        <button type="button" class="open-chat" title="${escapeHtml(title)}">${escapeHtml(title)}</button>
        <button type="button" class="delete-chat" aria-label="Delete ${escapeHtml(title)}">&times;</button>`;
    item.querySelector('.open-chat').addEventListener('click', () => openChat(_id));
    item.querySelector('.delete-chat').addEventListener('click', () => deleteChat(_id, item));
    byId('chat-list')[first ? 'prepend' : 'append'](item);
}

function markCurrent() {
    document.querySelectorAll('#chat-list li').forEach((li) => li.classList.toggle('current', li.dataset.id === conversationId));
}

function toggleChats(open) {
    byId('chats').classList.toggle('open', open);
    byId('chats-toggle').setAttribute('aria-expanded', String(open));
}
byId('chats-toggle').addEventListener('click', () => toggleChats(!byId('chats').classList.contains('open')));

function switchTo(id) {
    viewNumber += 1;
    running?.abort();
    conversationId = id;
    clearMessages();
    markCurrent();
    toggleChats(false);
    byId('welcome').hidden = Boolean(id);
}

byId('new-chat').addEventListener('click', () => {
    if (composer.hidden) return;
    switchTo(null);
    showStatus('');
    questionBox.focus();
});

async function openChat(id) {
    if (composer.hidden) return;
    switchTo(id);
    const view = viewNumber;
    showStatus('Loading...');
    try {
        const chat = await apiCall(`${API_URL}/assistant/conversations/${id}`);
        if (view !== viewNumber) return;
        chat.messages.forEach((m) => addMessage(m.role, m.content, m.sources));
        showStatus('');
        scrollDown();
    } catch (error) {
        if (view === viewNumber) showStatus(error.message);
    }
}

async function deleteChat(id, item) {
    if (!confirm('Delete this conversation?')) return;
    try {
        await apiCall(`${API_URL}/assistant/conversations/${id}`, { method: 'DELETE' });
        item.remove();
        if (conversationId === id) switchTo(null);
    } catch (error) {
        alert(error.message);
    }
}

// ---------- asking ----------

function setRunning(controller) {
    running = controller;
    sendButton.textContent = controller ? 'Stop' : 'Ask';
}

function showError(message, question) {
    const box = document.createElement('p');
    box.className = 'message-error';
    box.textContent = message;
    if (question) {
        const again = document.createElement('button');
        again.type = 'button';
        again.textContent = 'Try again';
        again.addEventListener('click', () => { if (!running) ask(question); });
        box.append(again);
    }
    messagesBox.append(box);
    scrollDown();
}

/** Calls handle(event) for each line of JSON the server sends. */
async function readEvents(response, handle) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split('\n');
        buffer = done ? '' : lines.pop();
        lines.filter(Boolean).forEach((line) => handle(JSON.parse(line)));
        if (done) return;
    }
}

async function ask(question) {
    const view = viewNumber;
    const controller = new AbortController();
    setRunning(controller);
    byId('welcome').hidden = true;
    showStatus('');
    messagesBox.querySelectorAll('.message-error').forEach((el) => el.remove());

    const userMessage = addMessage('user', question);
    const answer = addMessage('assistant', '');
    const body = answer.firstChild;
    body.innerHTML = '<p class="thinking">Reading your materials...</p>';
    scrollDown();

    let text = '';
    let finished = false;
    let drawing = false;
    const draw = () => {
        drawing = false;
        if (finished) return;
        const atBottom = messagesBox.scrollHeight - messagesBox.scrollTop - messagesBox.clientHeight < 80;
        // Citation numbers are final only at the end, so hide them until then
        body.innerHTML = renderAnswer(text.replace(/ ?\[\d+(?:, ?\d+)*\](?!\()/g, ''));
        if (atBottom) scrollDown();
    };

    try {
        const response = await fetch(`${API_URL}/assistant/ask`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${getAuthToken()}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question, conversationId, focus: focusSelect.value || undefined, useNotes: useNotes.checked,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
            }),
            signal: controller.signal
        });
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.message || 'The assistant is not available right now. Please try again soon.');
        }
        await readEvents(response, (event) => {
            if (event.type === 'text') {
                text += event.text;
                if (!drawing) { drawing = true; requestAnimationFrame(draw); }
            } else if (event.type === 'error') {
                throw new Error(event.message);
            } else if (event.type === 'done') {
                finished = true;
                showRemaining(event.remaining);
                const known = document.querySelector(`#chat-list li[data-id="${event.conversationId}"]`);
                if (known) byId('chat-list').prepend(known);
                else addToList({ _id: event.conversationId, title: event.title }, true);
                if (view !== viewNumber) return;
                conversationId = event.conversationId;
                markCurrent();
                const atBottom = messagesBox.scrollHeight - messagesBox.scrollTop - messagesBox.clientHeight < 80;
                body.innerHTML = renderAnswer(event.content, event.sources);
                if (atBottom) scrollDown();
                byId('announce').textContent = 'Answer ready';
            }
        });
        if (!finished) throw new Error('The connection was lost before the answer finished.');
    } catch (error) {
        finished = true;
        if (view !== viewNumber) return;
        if (controller.signal.aborted) {
            if (text) {
                body.innerHTML = renderAnswer(text.replace(/ ?\[\d+(?:, ?\d+)*\](?!\()/g, ''));
                showError('Stopped. This answer was not saved.');
            } else {
                userMessage.remove();
                answer.remove();
                questionBox.value = question;
                fitQuestion();
            }
        } else {
            userMessage.remove();
            answer.remove();
            showError(error instanceof TypeError ? 'Network error. Check your connection.' : error.message, question);
        }
    } finally {
        if (running === controller) setRunning(null);
    }
}

function fitQuestion() {
    questionBox.style.height = 'auto';
    questionBox.style.height = `${questionBox.scrollHeight + 2}px`;
}
questionBox.addEventListener('input', fitQuestion);

// Enter sends and Shift+Enter starts a new line. isComposing protects Bangla keyboards such as Avro.
questionBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) {
        e.preventDefault();
        if (!running) composer.requestSubmit();
    }
});

composer.addEventListener('submit', (e) => {
    e.preventDefault();
    if (running) return running.abort();
    const question = questionBox.value.trim();
    if (!question) return questionBox.focus();
    questionBox.value = '';
    fitQuestion();
    ask(question);
});

byId('starters').addEventListener('click', (e) => {
    const { prompt, edit, focus } = e.target.dataset;
    if (!prompt || running) return;
    // These need something to work from
    if (focus && !focusSelect.value && !useNotes.checked && focusSelect.options.length > 1) {
        questionBox.value = prompt;
        fitQuestion();
        showStatus('Choose an item under "Study from", or switch on "Use my notes", then press Ask.');
        return focusSelect.focus();
    }
    if (edit) {
        questionBox.value = prompt;
        fitQuestion();
        return questionBox.focus();
    }
    ask(prompt);
});

// ---------- start ----------

function begin() {
    byId('notice').hidden = true;
    byId('welcome').hidden = false;
    composer.hidden = false;
    // A question typed on the dashboard waits here, ready to send
    questionBox.value = (new URLSearchParams(location.search).get('q') || '').slice(0, 4000);
    if (questionBox.value) questionBox.focus();
    fitQuestion();
}

byId('accept-notice').addEventListener('click', () => {
    setting.set('noticeAccepted', 'yes');
    begin();
    questionBox.focus();
});

(async () => {
    try {
        const { enabled, remaining, conversations, materials } = await apiCall(`${API_URL}/assistant`);
        if (!enabled) return showStatus('The AI assistant is not switched on yet. Please ask your administrator.');
        conversations.forEach((c) => addToList(c));
        showRemaining(remaining);

        const groups = { Note: 'My notes', Assignment: 'Assignments', Resource: 'Resources' };
        Object.entries(groups).forEach(([kind, label]) => {
            const items = materials.filter((m) => m.kind === kind);
            if (!items.length) return;
            const group = document.createElement('optgroup');
            group.label = label;
            items.forEach((m) => group.append(new Option(m.title, m.key)));
            focusSelect.append(group);
        });
        focusSelect.value = new URLSearchParams(location.search).get('focus') || '';
        if (focusSelect.selectedIndex < 0) focusSelect.value = '';

        showStatus('');
        if (setting.get('noticeAccepted') === 'yes') begin();
        else byId('notice').hidden = false;
    } catch (error) {
        showStatus(error.message);
    }
})();
