/** Text read from an uploaded file, one entry per page. Same id as the file itself. */
const mongoose = require('mongoose');

module.exports = mongoose.model('FileText', new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    pages: [String]
}));
