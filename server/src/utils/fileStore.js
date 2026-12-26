/**
 * Uploaded files live in MongoDB (GridFS), because Vercel functions have no permanent disk.
 * Every file records who owns it and what it belongs to; fileRoutes.js uses that to decide
 * who may download it.
 */
const mongoose = require('mongoose');
const path = require('path');
const FileText = require('../models/FileText');

const TYPES = {
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.txt': 'text/plain; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.zip': 'application/zip',
    '.rar': 'application/vnd.rar'
};

const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });

const idFromUrl = (url) => {
    const match = /^\/api\/files\/([a-f0-9]{24})$/.exec(url || '');
    return match ? new mongoose.Types.ObjectId(match[1]) : null;
};

/** kind: 'photo' | 'note' | 'assignment' | 'submission' | 'resource' */
const saveFile = (file, { kind, owner, parent = null }) => new Promise((resolve, reject) => {
    const contentType = TYPES[path.extname(file.originalname).toLowerCase()] || 'application/octet-stream';
    const stream = bucket().openUploadStream(file.originalname, { metadata: { kind, owner, parent, contentType } });
    stream.once('error', reject);
    stream.once('finish', () => resolve({ filename: file.originalname, url: `/api/files/${stream.id}` }));
    stream.end(file.buffer);
});

const findFile = async (id) => {
    if (!/^[a-f0-9]{24}$/.test(id)) return null;
    const [file] = await bucket().find({ _id: new mongoose.Types.ObjectId(id) }).limit(1).toArray();
    return file || null;
};

const openFile = (id) => bucket().openDownloadStream(id);

/** Failing to clean up a file must never fail the request that triggered it. */
const deleteFiles = async (urls) => {
    for (const url of [].concat(urls)) {
        const id = idFromUrl(url);
        if (!id) continue;
        await FileText.deleteOne({ _id: id }).catch(() => {});
        await bucket().delete(id).catch((e) => console.error('File cleanup failed:', e.message));
    }
};

module.exports = { TYPES, idFromUrl, saveFile, findFile, openFile, deleteFiles };
