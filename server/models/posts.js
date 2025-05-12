// Post Document Schema
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Post title is required']
    },
    content: {
        type: String,
        required: [true, 'Post content is required']
    },
    linkflairID: {
        type: mongoose.Schema.Types.ObjectId, //array//
        ref: "LinkFlair"
    },
    postedBy: {
        type: String,
        required: [true, 'Posted by is required']
    },
    postedDate: {
        type: Date,
        default: Date.now
    },
    commentIDs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    views: {
        type: Number,
        default: 0
    },
    voteCount: {
        type: Number,
        default: 0
    },
    upvotedBy: [{
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    }],
    downvotedBy:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' 
    }]
}, {toJSON: {virtuals:true}, toObject: {virtuals:true}});

postSchema.virtual('url').get(function() {
    return `posts/${this._id}`;
});

module.exports = mongoose.model('Post', postSchema);