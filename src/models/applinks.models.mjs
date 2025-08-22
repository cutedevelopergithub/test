import { application } from 'express';
import mongoose from 'mongoose'

const appLinkSchema = new mongoose.Schema({
    appname: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    applink: {
        type: String,
        unique: true,
        required: true,
        match: [/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/, 'Please provide a valid URL']
    },
    priority: {
        type: Number,
        default: 1
    }
}, { timestamps: true })

const App = mongoose.model('App', appLinkSchema)

export default App