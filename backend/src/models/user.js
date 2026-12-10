import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    fullName:{
        type : String,
        required : true,
    },
    email:{
        type : String,
        required : true,
        unique : true,
    },
    password:{
        type : String,
        required : true,
        minLength : 6,
    },
    bio:{
        type : String,
        default : "",
    },
    profilePic:{
        type : String,
        default : "",
    },
    nativeLanguage:{
        type : String,
        default : "",
    },
    learningLanguage:{
        type : String,
        default : "",
    },
    location:{
        type : String,
        default : "",
    },
    isOnBoarded:{   // to decide to navigate to other pages or not . 
        type : Boolean,
        default : false,
    },
    friends:[
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            default : [],
        }
    ],
} , {
    timestamps:true,
    // Never send the password hash to clients, even if a query forgets to exclude it.
    toJSON: { transform: (_doc, ret) => { delete ret.password; return ret; } },
});

// Recommendations filter on onboarded users.
userSchema.index({ isOnBoarded: 1 });

 // pre hook to hash password before saving to db .
userSchema.pre("save" , async function(next){
    if(!this.isModified("password")){
        return next();
    }
    try{
        const salt  = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password , salt);
        next();
    }
    catch(err){
        next(err);
    }
});

// compare passwords 
userSchema.methods.matchPassword = async function (enteredPassword){
    const isPasswordCorrect = await bcrypt.compare(enteredPassword , this.password);
    return isPasswordCorrect;
}

const User = mongoose.model('User' , userSchema);
export default User;