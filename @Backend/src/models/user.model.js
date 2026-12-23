import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password is required"]
        },
        role: {
            type: String,
            enum: ["admin", "manager", "user"],
            default: "user"
        },
        isBlocked: {
            type: Boolean,
            default: false
        },
        phone: {
            type: String,
            trim: true
        },
        avatar: {
            type: String,
            default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80"
        },
        designation: {
            type: String,
            default: "Real Estate Specialist"
        }
    },
    {
        timestamps: true
    }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            fullName: this.fullName,
            role: this.role,
            isBlocked: this.isBlocked
        },
        process.env.JWT_SECRET || "tabadaya_jwt_secret_default_key",
        {
            expiresIn: process.env.JWT_EXPIRY || "7d"
        }
    );
};

export const User = mongoose.model("User", userSchema);
