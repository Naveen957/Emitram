import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: String,
  password: { type: String },
  centre_id: String,
  location: {
    state: { type: String },
    district: { type: String },
    place: { type: String },
    pin: { type: String }

  },
  mobile: { type: String, unique: true, trim: true, require: true },
  email: String,
  source: String,
  profile_pic: {
    data: Buffer,
    contentType: String
  },
  created_at: { type: Date, default: Date.now },
  expiry_date: { type: Date },
  status: { type: String, enum: ['new', 'active', 'inactive'], default: 'new' },
  role: { type: String, enum: ['admin', 'user', 'staff'], default: 'user' },
  franchise_fee: String,
  bdo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  secondary_mobile: String,
  remarks: String,
  maxLogins: { type: Number, default: 2 },
  activeSessions: [
    {
      token: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],
  agreementSigned: { type: Boolean, default: false },
  agreement: {
    fathersName: String,
    dob: String,
    permanentAddress: String,
    signature:{ data: Buffer,
                contentType: String },
    signedAt: { type: Date, default: Date.now },
    otp: String,
    otpExpires: Date,
    otpVerified: { type: Boolean, default: false },
  },
  address: String,
  active_services: [
    {
      service_name: String,
      createdAt: { type: Date, default: Date.now },
    }
  ],
  package_feature: String,
  verification: { type: Boolean, default: false },
  location_link: {
    lat:String,
    lng:String
  },
  proof: {
    type: {
      type: String,
    },
    data: {
      type: String,
    }
  },
  favorites:[{type:mongoose.Schema.Types.ObjectId, ref:"servicelink"}],
  trainingScheduled: { type: Boolean, default: false },
  packageName:{ type: String, enum: ['emitram', 'digimitram', 'digigramam']},

});

// ✅ Hash password before saving
userSchema.pre('save', async function (next) {

  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};


export default mongoose.model('User', userSchema);
