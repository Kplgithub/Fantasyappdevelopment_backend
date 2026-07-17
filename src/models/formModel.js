const { type } = require('express/lib/response');
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const depositSchema = new Schema(
    {
        name : {
            type: String,
        },
        email : {
            type: String,
            required: true
        },
        country : {
            type: String,
            default: "",
            trim: true,
            maxlength: [100, "Country cannot exceed 100 characters"],
        },
        number : {
          type: String,
            default: "",
            trim: true,
            match: [/^(\+?[1-9]\d{1,14})?$/, "Invalid phone number format"],
        },
        subject : {
            type: String,
        },
        message : {
            type: String,
        },
        pagefrom:{
            type: String,
        },
        assignedTo:{
            type:String,
            default:""
        },
        assignedAt:{
            type:Date,
            default:""
        }
   
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model('formData', depositSchema);
