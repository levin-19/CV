/** Reads the text of PDF and TXT files once and remembers it. */
const FileText = require('../models/FileText');
const { findFile, openFile, idFromUrl } = require('../utils/fileStore');

const MAX_PAGES = 300;
const MAX_CHARS = 1_000_000; // keeps the saved text far below MongoDB's 16 MB document limit

const canRead = (filename) => /\.(pdf|txt)$/i.test(filename || '');

const extract = async (file) => {
    const chunks = [];
    for await (const chunk of openFile(file._id)) chunks.push(chunk);
    const buffer = Buffer.concat(chunks);

    let pages;
    if (/\.txt$/i.test(file.filename)) {
        pages = [buffer.toString('utf8')];
    } else {
        const { getDocumentProxy, extractText } = await import('unpdf');
        const pdf = await getDocumentProxy(new Uint8Array(buffer));
        if (pdf.numPages > MAX_PAGES) return [];
        pages = (await extractText(pdf, { mergePages: false })).text;
    }

    let left = MAX_CHARS;
    return pages.map((page) => {
        const text = page.slice(0, left);
        left -= text.length;
        return text;
    });
};

/** Returns saved text, or null if the file has not been read yet. */
const getSaved = async (urls) => {
    const ids = urls.map(idFromUrl).filter(Boolean);
    const saved = await FileText.find({ _id: { $in: ids } });
    return new Map(saved.map((doc) => [`/api/files/${doc._id}`, doc.pages]));
};

/** An unreadable file is saved as empty, so it is not tried again on every question. */
const readAndSave = async (url) => {
    const file = await findFile(String(idFromUrl(url)));
    if (!file) return [];
    let pages = [];
    try {
        pages = await extract(file);
    } catch (error) {
        console.error('Could not read file text:', error.message);
    }
    await FileText.updateOne({ _id: file._id }, { $set: { pages } }, { upsert: true });
    return pages;
};

module.exports = { canRead, getSaved, readAndSave };
