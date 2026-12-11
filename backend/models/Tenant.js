const mongoose = require('mongoose');

const brandingSchema = new mongoose.Schema(
  {
    primaryColor: {
      type: String,
      trim: true,
      default: '#2563eb'
    },
    secondaryColor: {
      type: String,
      trim: true,
      default: '#0f172a'
    },
    logoUrl: {
      type: String,
      trim: true,
      default: ''
    },
    appName: {
      type: String,
      trim: true,
      default: 'TenantOS'
    }
  },
  { _id: false }
);

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    subdomain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    dbName: {
      type: String,
      required: true,
      trim: true
    },
    connectionString: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active'
    },
    branding: {
      type: brandingSchema,
      default: () => ({})
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Tenant || mongoose.model('Tenant', tenantSchema);
