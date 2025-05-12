// Comment Document Schema
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
    content: {
        type: String,
        required: [true, 'Comment content is required'],
        maxlength: [500, 'Comment content must be 500 characters or less']
    },
    commentIDs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    commentedBy: {
        type: String,
        required: [true, 'Username is required'],
    },
    commentedDate: {
        type: Date,
        default: Date.now
    },
    voteCount:   { type: Number, default: 0 },
    upvotedBy:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    
}, {toJSON: {virtuals: true}, toObject: {virtuals: true}} );

commentSchema.virtual('url').get(function() {
    return `comments/${this._id}`;
  });

module.exports = mongoose.model('Comment', commentSchema)