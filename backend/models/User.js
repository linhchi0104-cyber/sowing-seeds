import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  nickname: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true
  },
  avatar_url: { 
    type: String, 
    required: true 
  },
  my_referral_code: { 
    type: String, 
    required: true, 
    unique: true 
  },
  invited_by: { 
    type: String, 
    default: null 
  },
  invites_used: { 
    type: Number, 
    default: 0, 
    max: 3 
  },
  password: { 
    type: String, 
    required: true 
  },
  visitorId: { 
    type: String, 
    required: true 
  },
  tree_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tree',
    default: null
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
