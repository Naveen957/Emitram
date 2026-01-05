import mongoose from 'mongoose'

const aboutbannerSchema = new mongoose.Schema({
    heading:{type:String},
    subheading:{type:String},
    sentence:{type:String},
    image:{data:Buffer,
        contentType:String
    }
})

export const AboutbannerSchema =  mongoose.model('AboutBanner',aboutbannerSchema)