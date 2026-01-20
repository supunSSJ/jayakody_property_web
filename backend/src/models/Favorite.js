import mongoose from "mongoose";

const FavoriteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
    index: true
  }
}, { 
  timestamps: true 
});

// Compound index to ensure a user can only favorite a property once
FavoriteSchema.index({ user: 1, property: 1 }, { unique: true });

export default mongoose.model('Favorite', FavoriteSchema);





