const mongoose = require("mongoose");

const linkFlairSchema = new mongoose.Schema({
    content: {
        type: String,
        required: [true, 'Link flair content is required'],
        maxlength: [30, 'Link flair content must be 30 characters or less']
    }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

linkFlairSchema.virtual('url').get(function() {
    return `linkFlairs/${this._id}`;
});

module.exports = mongoose.model('LinkFlair', linkFlairSchema);