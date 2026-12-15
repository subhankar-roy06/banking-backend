const mongoose = require('mongoose')
const bcryptjs = require('bcryptjs')

const userSchema = mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required for creating user"],
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
        unique: [true, "email already exists"]
    },
    name: {
        type: String,
        required: [true, "name is required for account"]
    },
    password: {
        type: String,
        required: [true, "password is required for creating account"],
        minlength: [6, "password should contain at least 6 characters"],
        select: false
  },
  systemUser: {
    type: Boolean,
    default: false,
    immutable: true,
    select:false
    }
}, {
    timestamps: true
})

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return
    }

    const hash = await bcryptjs.hash(this.password, 10)
    this.password = hash
})

userSchema.methods.comparePassword = async function (password) {
    return bcryptjs.compare(password, this.password)
}

const userModel = mongoose.model ("user",userSchema)

module.exports = userModel
