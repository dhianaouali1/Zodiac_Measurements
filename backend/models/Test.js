const mongoose = require('mongoose');

// Schéma pour les éléments de test individuels
const testItemSchema = new mongoose.Schema({
  point: {
    type: String,
    required: true,
    trim: true
  },
  pinName: {
    type: String,
    required: true,
    trim: true,
    default: 'Non spécifié'
  },
  min: {
    type: Number,
    required: true,
    default: 0
  },
  max: {
    type: Number,
    required: true,
    default: 0
  },
  current: {
    type: Number,
    default: 0
  },
  critical: {
    type: Boolean,
    default: false
  },
  checked: {
    type: Boolean,
    default: false
  },
  comment: {
    type: String,
    trim: true,
    default: ''
  }
});

// Schéma principal pour les tests
const testSchema = new mongoose.Schema({
  testId: {
    type: String,
    unique: true,
  },
  boatName: {
    type: String,
    required: true,
    trim: true
  },
  boatType: {
    type: String,
    required: true,
    trim: true
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employeeName: {
    type: String,
    required: true
  },
  testItems: [testItemSchema],
  totalItems: {
    type: Number,
    required: true,
    default: 0
  },
  checkedItems: {
    type: Number,
    required: true,
    default: 0
  },
  criticalIssues: {
    type: Number,
    required: true,
    default: 0
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  completionDate: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

testSchema.index({ employeeId: 1, completionDate: -1 });
testSchema.index({ boatName: 1 });
testSchema.index({ boatType: 1 });
testSchema.index({ status: 1 });

testSchema.pre('save', function(next) {
  if (!this.testId) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    this.testId = `TEST-${timestamp}-${random}`.toUpperCase();
  }

  this.updatedAt = Date.now();
  
  next();
});

testSchema.methods.getCompletionPercentage = function() {
  if (this.totalItems === 0) return 0;
  return Math.round((this.checkedItems / this.totalItems) * 100);
};

testSchema.methods.hasCriticalFailures = function() {
  return this.criticalIssues > 0;
};

testSchema.methods.isCompleted = function() {
  return this.status === 'completed';
};

testSchema.statics.findByEmployee = function(employeeId) {
  return this.find({ employeeId }).sort({ completionDate: -1 });
};

testSchema.statics.findByStatus = function(status) {
  return this.find({ status }).sort({ completionDate: -1 });
};

testSchema.statics.getTestStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = stat.count;
    return acc;
  }, {});
};

module.exports = mongoose.model('Test', testSchema);