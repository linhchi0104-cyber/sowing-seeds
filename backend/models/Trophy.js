import mongoose from 'mongoose';

const trophySchema = new mongoose.Schema({
  tree_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  },
  tree_type: { 
    type: String, 
    required: true 
  },
  tree_image_url: { 
    type: String, 
    required: true 
  },
  visitor_ids: [{ 
    type: String, 
    required: true 
  }]
}, { timestamps: true });

export default mongoose.model('Trophy', trophySchema);
