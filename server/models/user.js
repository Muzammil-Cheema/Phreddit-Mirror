const mongoosse = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const userSchema = new mongoosse.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/.+@.+\..+/, 'Invalid email format'],
    },
    displayName: {
        type: String,
        required: true,
        unique:true,
        trim: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    reputation: {
        type: Number,
        default: 100,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    isAdmin: {
        type: Boolean,
        default: false,
    },
    communities: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Community' }],
});

userSchema.pre('save', async function (next) {
    if(!this.isModified('passwordHash')) return next();
    try {
        const hashed = await bcrypt.hash(this.passwordHash, SALT_ROUNDS);
        this.passwordHash = hashed;
        next();
    } catch (err) {
        next(err);
    }
 });

 userSchema.methods.comparePassword = function (plaintextPassword) {
    return bcrypt.compare(plaintextPassword, this.passwordHash);
 };

 module.exports = mongoosse.model('User', userSchema);