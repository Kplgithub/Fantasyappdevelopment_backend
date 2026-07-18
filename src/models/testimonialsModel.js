const mongoose = require('mongoose');
const Schema = mongoose.Schema;

let testimonialsSchema = new Schema({
    author: {
        type: String,
        required: true
    },
    authorPost: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    rate: {
        type: String,
        // required: true
        default: ""
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
}, {
    timestamps: true,
    versionKey: false
})
module.exports = mongoose.model('testimonials', testimonialsSchema);