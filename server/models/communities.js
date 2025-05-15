// Community Document Schema
const mongoose = require("mongoose");

const communitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Community name is required'],
        unique: true,
        maxlength: [100, 'Community name must be 100 characters or less']
    },
    description: {
        type: String,
        required: [true, 'Community description is required'],
        maxlength: [500, 'Community description must be 500 characters or less']
    },
    postIDs: [{
        type: mongoose.Schema.Types.ObjectId, //array//
        ref: 'Post' //each postID references a post//
      }],
    startDate: {
        type: Date,
        default: Date.now
    },
    members: [{
        type: String,
        required: [true, 'At least one member is required']
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref:  'User',
        required: true
    }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

//virtual fields (dynamically computed data, when accessed)//
communitySchema.virtual('url').get(function() {
    return `communities/${this._id}`;
  });

  communitySchema.virtual('memberCount').get(function() {
    return this.members.length;
  });

  module.exports = mongoose.model('Community', communitySchema);