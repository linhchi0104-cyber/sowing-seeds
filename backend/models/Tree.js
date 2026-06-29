import mongoose from 'mongoose';

const treeSchema = new mongoose.Schema({
  root_user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['Active', 'Completed'], 
    default: 'Active' 
  },
  node_count: { 
    type: Number, 
    default: 1, 
    max: 10 
  },
  visitor_ids: [{ 
    type: String 
  }],
  tree_type: { 
    type: String, 
    default: '' 
  },
  tree_image_url: { 
    type: String, 
    default: '' 
  }
}, { timestamps: true });

export default mongoose.model('Tree', treeSchema);
