import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 120
    },

    description: {
        type: String,
        trim: true,
        default: ''
    },

    status: {
        type: String,
        enum: ['To do', 'Doing', 'Done'],
        default: 'To do'
    },

    owner: {
        type: String,
        trim: true,
        default: ''
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'User'
    },

    attachments: [
        {
            url: { type: String, required: true },
            publicId: { type: String, required: true },
            originalName: { type: String },
            format: { type: String },
        }
    ]

}, { timestamps: true });

export default mongoose.model('Task', taskSchema, 'tasks');