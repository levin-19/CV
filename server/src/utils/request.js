/** Copy only the listed fields, so a request can never set owner, grade or attachments itself. */
const pick = (source, fields) => {
    const result = {};
    for (const field of fields) {
        if (source && source[field] !== undefined) result[field] = source[field];
    }
    return result;
};

/** Treat search text as plain text inside a regular expression. */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Query values must be strings; ?status[$ne]=x would otherwise become a database operator. */
const asText = (value) => (typeof value === 'string' && value ? value : undefined);

const fail = (res, status, message) => res.status(status).json({ success: false, message });

module.exports = { pick, escapeRegex, asText, fail };
