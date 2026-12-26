/**
 * File uploads. Files are held in memory and then stored by utils/fileStore.js.
 * Vercel rejects request bodies above 4.5 MB, so the limit is 4 MB everywhere.
 */
const multer = require('multer');
const path = require('path');
const { TYPES } = require('../utils/fileStore');

const MAX_MB = 4;

const receive = (field, allowed) => {
    const upload = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
        // Without this, names such as "নোট.pdf" arrive garbled
        defParamCharset: 'utf8',
        fileFilter: (req, file, cb) => {
            const ext = path.extname(file.originalname).toLowerCase();
            if (allowed.includes(ext)) return cb(null, true);
            cb(new Error(`File type ${ext || '(none)'} is not supported. Allowed: ${allowed.join(', ')}`));
        }
    }).single(field);

    return (req, res, next) => upload(req, res, (err) => {
        if (!err) return next();
        const message = err.code === 'LIMIT_FILE_SIZE' ? `File is too large. Maximum size is ${MAX_MB}MB` : err.message;
        res.status(400).json({ success: false, message });
    });
};

const isRealImage = (buffer) =>
    buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));

const checkImage = (req, res, next) => {
    if (req.file && !isRealImage(req.file.buffer)) {
        return res.status(400).json({ success: false, message: 'This file is not a valid JPG or PNG image' });
    }
    next();
};

const IMAGES = ['.jpg', '.jpeg', '.png'];

module.exports = {
    uploadSingle: (field = 'file') => receive(field, Object.keys(TYPES)),
    uploadFacultyImage: [receive('profilePhoto', IMAGES), checkImage],
    uploadAdminImage: [receive('profileImage', IMAGES), checkImage]
};
