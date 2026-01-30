import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { DocumentUpload } from './DocumentUpload';
import { X, Eye, EyeOff, Mail, Lock, User, Phone, CreditCard, Car, Users, Calendar, Shield, AlertCircle, CheckCircle2, Upload, FileImage } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface AuthModalsProps {
  isLoginOpen: boolean;
  isSignupOpen: boolean;
  onLoginClose: () => void;
  onSignupClose: () => void;
  onSwitchToSignup: () => void;
  onSwitchToLogin: () => void;
  onAuthSuccess: (user: { name: string; email: string }) => void;
}

export function AuthModals({
  isLoginOpen,
  isSignupOpen,
  onLoginClose,
  onSignupClose,
  onSwitchToSignup,
  onSwitchToLogin,
  onAuthSuccess
}: AuthModalsProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupStep, setSignupStep] = useState(1); // 1: Basic Info, 2: KYC Details
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ 
    // Basic Info
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    confirmPassword: '',
    // KYC Details
    dateOfBirth: '',
    aadharNumber: '',
    drivingLicense: '',
    preferredRentalType: 'self-drive' as 'self-drive' | 'with-driver' | 'both',
    address: '',
    state: '',
    city: '',
    pincode: ''
  });

  // Document upload states
  const [uploadedAadhar, setUploadedAadhar] = useState<File | null>(null);
  const [uploadedDrivingLicense, setUploadedDrivingLicense] = useState<File | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login success
    onAuthSuccess({ name: 'John Doe', email: loginForm.email });
    onLoginClose();
    toast.success('Welcome back! You have been logged in successfully.');
  };

  const handleSignupStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate basic info
    if (signupForm.password !== signupForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (signupForm.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    // Validate phone number (Indian format)
    const phoneRegex = /^[6-9]\d{9}$/;
    const phoneNumber = signupForm.phone.replace(/\D/g, '').slice(-10);
    if (!phoneRegex.test(phoneNumber)) {
      toast.error('Please enter a valid 10-digit Indian mobile number');
      return;
    }

    setSignupStep(2);
  };

  const handleSignupComplete = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate KYC details
    if (!validateKYCDetails()) {
      return;
    }

    // Simulate signup success
    onAuthSuccess({ name: signupForm.name, email: signupForm.email });
    onSignupClose();
    setSignupStep(1);
    toast.success('Account created successfully! Welcome to CarRental.');
  };

  const validateKYCDetails = () => {
    // Validate Aadhar number (12 digits)
    const aadharRegex = /^\d{12}$/;
    const aadharNumber = signupForm.aadharNumber.replace(/\D/g, '');
    if (!aadharRegex.test(aadharNumber)) {
      toast.error('Please enter a valid 12-digit Aadhar number');
      return false;
    }

    // Validate Aadhar document upload
    if (!uploadedAadhar) {
      toast.error('Please upload your Aadhar card document');
      return false;
    }

    // Validate driving license for self-drive users
    if (signupForm.preferredRentalType === 'self-drive' || signupForm.preferredRentalType === 'both') {
      if (!signupForm.drivingLicense.trim()) {
        toast.error('Driving license is required for self-drive rentals');
        return false;
      }
      const licenseRegex = /^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{7}$/;
      if (!licenseRegex.test(signupForm.drivingLicense.replace(/\s/g, ''))) {
        toast.error('Please enter a valid Indian driving license number (e.g., DL1420110012345)');
        return false;
      }

      // Validate driving license document upload
      if (!uploadedDrivingLicense) {
        toast.error('Please upload your driving license document');
        return false;
      }
    }

    // Validate age (minimum 18 years)
    if (signupForm.dateOfBirth) {
      const birthDate = new Date(signupForm.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        // age--;
      }
      if (age < 18) {
        toast.error('You must be at least 18 years old to register');
        return false;
      }
    }

    // Validate pincode
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (signupForm.pincode && !pincodeRegex.test(signupForm.pincode)) {
      toast.error('Please enter a valid 6-digit PIN code');
      return false;
    }

    return true;
  };

  const formatAadharNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    const match = numbers.match(/(\d{0,4})(\d{0,4})(\d{0,4})/);
    if (match) {
      return [match[1], match[2], match[3]].filter(Boolean).join(' ');
    }
    return numbers;
  };

  const formatDrivingLicense = (value: string) => {
    const alphanumeric = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (alphanumeric.length <= 4) return alphanumeric;
    if (alphanumeric.length <= 6) return `${alphanumeric.slice(0, 2)}${alphanumeric.slice(2, 4)} ${alphanumeric.slice(4)}`;
    if (alphanumeric.length <= 8) return `${alphanumeric.slice(0, 2)}${alphanumeric.slice(2, 4)} ${alphanumeric.slice(4, 6)}${alphanumeric.slice(6)}`;
    return `${alphanumeric.slice(0, 2)}${alphanumeric.slice(2, 4)} ${alphanumeric.slice(4, 6)} ${alphanumeric.slice(6, 13)}`;
  };

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) return numbers;
    return numbers.slice(-10);
  };

  const resetSignupForm = () => {
    setSignupForm({
      name: '', 
      email: '', 
      phone: '', 
      password: '', 
      confirmPassword: '',
      dateOfBirth: '',
      aadharNumber: '',
      drivingLicense: '',
      preferredRentalType: 'self-drive',
      address: '',
      state: '',
      city: '',
      pincode: ''
    });
    setUploadedAadhar(null);
    setUploadedDrivingLicense(null);
    setSignupStep(1);
  };

  return (
    <>
      {/* Login Modal */}
      <Dialog open={isLoginOpen} onOpenChange={onLoginClose}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              Welcome Back
            </DialogTitle>
            <DialogDescription className="text-center text-muted-foreground">
              Sign in to your account to access your bookings and preferences
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  className="pl-10"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="pl-10 pr-10"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Log In
            </Button>

            <div className="text-center text-sm">
              <button
                type="button"
                onClick={onSwitchToSignup}
                className="text-primary hover:underline"
              >
                Don't have an account? Sign up
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Signup Modal */}
      <Dialog open={isSignupOpen} onOpenChange={() => { onSignupClose(); resetSignupForm(); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-primary">
              Join CarRental
            </DialogTitle>
            <DialogDescription className="text-center text-muted-foreground">
              {signupStep === 1 
                ? "Create your account with basic information" 
                : "Complete your profile with verification details"
              }
            </DialogDescription>
            
            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                signupStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {signupStep > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
              </div>
              <div className={`w-12 h-1 rounded-full transition-all duration-300 ${signupStep > 1 ? 'bg-primary' : 'bg-muted'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                signupStep >= 2 ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                2
              </div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>Basic Info</span>
              <span>Verification</span>
            </div>
          </DialogHeader>
          
          {signupStep === 1 ? (
            // Step 1: Basic Information
            <form onSubmit={handleSignupStep1} className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Enter your full name as per ID"
                      className="pl-10"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Enter your email address"
                      className="pl-10"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-phone">Mobile Number *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <div className="flex">
                      <div className="flex items-center px-3 bg-muted text-muted-foreground border border-r-0 rounded-l-md text-sm">
                        +91
                      </div>
                      <Input
                        id="signup-phone"
                        type="tel"
                        placeholder="9876543210"
                        className="pl-10 rounded-l-none"
                        value={signupForm.phone}
                        onChange={(e) => setSignupForm({ ...signupForm, phone: formatPhoneNumber(e.target.value) })}
                        maxLength={10}
                        required
                      />
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    We'll send OTP for verification
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Create Password *</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      className="pl-10 pr-10"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-confirm-password">Confirm Password *</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      className="pl-10 pr-10"
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                Continue to Verification
              </Button>

              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-primary hover:underline"
                >
                  Already have an account? Log in
                </button>
              </div>
            </form>
          ) : (
            // Step 2: KYC and Verification Details
            <form onSubmit={handleSignupComplete} className="space-y-6">
              {/* Current Selection Indicator */}
              <div className="bg-secondary rounded-lg p-4 border border-border">
                <div className="text-sm text-primary mb-1 font-medium">Current Selection:</div>
                <div className="font-semibold text-foreground text-lg">
                  {signupForm.preferredRentalType === 'self-drive' && '🚗 Self Drive Only'}
                  {signupForm.preferredRentalType === 'with-driver' && '👤 With Driver Only'}
                  {signupForm.preferredRentalType === 'both' && '🚗👤 Both Options Available'}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Click an option below to change your preference
                </div>
              </div>

              {/* Rental Preference */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Preferred Rental Type *</Label>
                <RadioGroup 
                  value={signupForm.preferredRentalType} 
                  onValueChange={(value: 'self-drive' | 'with-driver' | 'both') => 
                    setSignupForm({ ...signupForm, preferredRentalType: value })
                  }
                  className="grid grid-cols-1 gap-3"
                >
                  <Label 
                    htmlFor="self-drive" 
                    className={`flex items-center space-x-3 border-2 rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
                      signupForm.preferredRentalType === 'self-drive' 
                        ? 'border-primary bg-secondary' 
                        : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                    }`}
                  >
                    <RadioGroupItem value="self-drive" id="self-drive" />
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-primary text-primary-foreground">
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">Self Drive</div>
                        <div className="text-sm text-muted-foreground">Drive the car yourself</div>
                      </div>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="with-driver" 
                    className={`flex items-center space-x-3 border-2 rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
                      signupForm.preferredRentalType === 'with-driver' 
                        ? 'border-success bg-secondary' 
                        : 'border-border hover:border-success/50 hover:bg-secondary/50'
                    }`}
                  >
                    <RadioGroupItem value="with-driver" id="with-driver" />
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-success text-success-foreground">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">With Driver</div>
                        <div className="text-sm text-muted-foreground">Professional driver included</div>
                      </div>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="both-types" 
                    className={`flex items-center space-x-3 border-2 rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
                      signupForm.preferredRentalType === 'both' 
                        ? 'border-warning bg-secondary' 
                        : 'border-border hover:border-warning/50 hover:bg-secondary/50'
                    }`}
                  >
                    <RadioGroupItem value="both" id="both-types" />
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-warning text-warning-foreground">
                        <div className="flex gap-1">
                          <Car className="w-4 h-4" />
                          <Users className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">Both Options</div>
                        <div className="text-sm text-muted-foreground">Flexible rental preferences</div>
                      </div>
                    </div>
                  </Label>
                </RadioGroup>

              </div>

              <Separator />

              {/* Personal Details */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-3 text-lg bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-green-500 text-white">
                    <Calendar className="w-4 h-4" />
                  </div>
                  Personal Details
                </h4>
                
                <div className="space-y-2">
                  <Label htmlFor="date-of-birth">Date of Birth *</Label>
                  <Input
                    id="date-of-birth"
                    type="date"
                    value={signupForm.dateOfBirth}
                    onChange={(e) => setSignupForm({ ...signupForm, dateOfBirth: e.target.value })}
                    max={new Date(new Date().getFullYear() - 18, new Date().getMonth(), new Date().getDate()).toISOString().split('T')[0]}
                    required
                  />
                  <div className="text-xs text-muted-foreground">
                    Minimum age requirement: 18 years
                  </div>
                </div>
              </div>

              <Separator />

              {/* KYC Documents */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-3 text-lg bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-red-500 text-white">
                    <Shield className="w-4 h-4" />
                  </div>
                  Identity Verification
                </h4>

                <div className="space-y-2">
                  <Label htmlFor="aadhar-number">Aadhar Card Number *</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      id="aadhar-number"
                      type="text"
                      placeholder="1234 5678 9012"
                      className="pl-10"
                      value={signupForm.aadharNumber}
                      onChange={(e) => setSignupForm({ 
                        ...signupForm, 
                        aadharNumber: formatAadharNumber(e.target.value) 
                      })}
                      maxLength={14}
                      required
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Required for identity verification as per RTO regulations
                  </div>
                </div>

                {/* Aadhar Card Document Upload */}
                <div className="space-y-2">
                  <DocumentUpload
                    label="Aadhar Card Document"
                    documentType="aadhar"
                    onFileUpload={setUploadedAadhar}
                    uploadedFile={uploadedAadhar}
                    required={true}
                    helpText="Upload a clear photo of your Aadhar card. Ensure all details are visible and readable."
                  />
                </div>

                {/* Conditional Driving License Field */}
                <AnimatePresence>
                  {(signupForm.preferredRentalType === 'self-drive' || signupForm.preferredRentalType === 'both') && (
                    <motion.div 
                      className="space-y-2"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Label htmlFor="driving-license">Driving License Number *</Label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                          id="driving-license"
                          type="text"
                          placeholder="DL1420110012345"
                          className="pl-10"
                          value={signupForm.drivingLicense}
                          onChange={(e) => setSignupForm({ 
                            ...signupForm, 
                            drivingLicense: formatDrivingLicense(e.target.value) 
                          })}
                          maxLength={16}
                          required={signupForm.preferredRentalType === 'self-drive' || signupForm.preferredRentalType === 'both'}
                        />
                      </div>
                      <Alert>
                        <AlertCircle className="w-4 h-4" />
                        <AlertDescription className="text-xs">
                          Valid driving license required for self-drive rentals. Format: State Code + Issue Year + RTO Code + License Number
                        </AlertDescription>
                      </Alert>

                      {/* Driving License Document Upload */}
                      <div className="space-y-2">
                        <DocumentUpload
                          label="Driving License Document"
                          documentType="driving-license"
                          onFileUpload={setUploadedDrivingLicense}
                          uploadedFile={uploadedDrivingLicense}
                          required={true}
                          helpText="Upload a clear photo of your driving license. Both front and back sides should be visible."
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Separator />

              {/* Address Details */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-3 text-lg bg-gradient-to-r from-green-600 to-yellow-600 bg-clip-text text-transparent">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-green-500 to-yellow-500 text-white">
                    <User className="w-4 h-4" />
                  </div>
                  Address Details
                </h4>
                
                <div className="space-y-2">
                  <Label htmlFor="address">Complete Address</Label>
                  <Input
                    id="address"
                    type="text"
                    placeholder="House/Flat No., Street, Area"
                    value={signupForm.address}
                    onChange={(e) => setSignupForm({ ...signupForm, address: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Select value={signupForm.state} onValueChange={(value) => setSignupForm({ ...signupForm, state: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="karnataka">Karnataka</SelectItem>
                        <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                        <SelectItem value="uttar-pradesh">Uttar Pradesh</SelectItem>
                        <SelectItem value="gujarat">Gujarat</SelectItem>
                        <SelectItem value="rajasthan">Rajasthan</SelectItem>
                        <SelectItem value="west-bengal">West Bengal</SelectItem>
                        <SelectItem value="haryana">Haryana</SelectItem>
                        <SelectItem value="punjab">Punjab</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      type="text"
                      placeholder="Your city"
                      value={signupForm.city}
                      onChange={(e) => setSignupForm({ ...signupForm, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pincode">PIN Code</Label>
                  <Input
                    id="pincode"
                    type="text"
                    placeholder="110001"
                    value={signupForm.pincode}
                    onChange={(e) => setSignupForm({ ...signupForm, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                    maxLength={6}
                  />
                </div>
              </div>

              {/* Terms and Conditions */}
              <Alert className="border-blue-200 bg-gradient-to-r from-blue-50 to-green-50">
                <Shield className="w-4 h-4 text-blue-600" />
                <AlertDescription className="text-sm text-gray-700">
                  By creating an account, you agree to our <span className="text-blue-600 font-medium">Terms of Service</span> and <span className="text-blue-600 font-medium">Privacy Policy</span>. 
                  Your documents will be verified before your first booking.
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setSignupStep(1)}
                  className="flex-1 border-blue-300 text-blue-600 hover:bg-blue-50"
                >
                  Back
                </Button>
                <Button type="submit" className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg transition-all duration-200 transform hover:scale-105">
                  Create Account
                </Button>
              </div>

              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-primary hover:underline"
                >
                  Already have an account? Log in
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}