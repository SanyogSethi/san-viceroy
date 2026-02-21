import mongoose from 'mongoose'

const missionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  reputationReward: { type: Number, default: 1 },
  scenario: { type: String, enum: ['default', 'crisis', 'election', 'protest'], default: 'default' },
  status: { type: String, enum: ['active', 'dismissed', 'completed'], default: 'active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  influencerId: { type: String, required: true }, // river, nexus, etc.
  reportCount: { type: Number, default: 0 },
  reporters: [{ type: String }],
  location: { type: String, default: '' }, // city district name, e.g. "Meridian Quarter"
}, { timestamps: true })

export const Mission = mongoose.model('Mission', missionSchema)
