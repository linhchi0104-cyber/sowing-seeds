import mongoose from 'mongoose';

const deedSchema = new mongoose.Schema({
  f0_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  f1_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  image_url: { 
    type: String, 
    default: '' 
  },
  message: { 
    type: String, 
    default: '' 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Completed'], 
    default: 'Pending' 
  },
  ai_score: { 
    type: Number, 
    default: null 
  },
  ai_category: { 
    type: String, 
    default: null 
  },
  ai_feedback: { 
    type: String, 
    default: null 
  }
}, { timestamps: true });

export default mongoose.model('Deed', deedSchema);
