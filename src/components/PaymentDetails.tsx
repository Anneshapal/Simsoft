import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CreditCard, Shield, Lock, Info, CheckCircle, QrCode, Copy, Download, Plus, Minus, Navigation, Baby, Users, Phone, Wifi, Zap, Wrench, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { BookingDetails as BookingDetailsType } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';

interface PaymentDetailsProps {
  bookingDetails: BookingDetailsType;
  onBack: () => void;
  onConfirmPayment: () => void;
}

interface PaymentForm {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  billingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card' | 'upi' | 'netbanking';
  upiId: string;
}

interface ExtraService {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  icon: React.ComponentType<{ className?: string }>;
  category: 'navigation' | 'safety' | 'comfort' | 'insurance' | 'emergency';
}

export function PaymentDetails({ bookingDetails, onBack, onConfirmPayment }: PaymentDetailsProps) {
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    city: '',
    postalCode: '',
    paymentMethod: 'card',
    upiId: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUpiQr, setShowUpiQr] = useState(false);
  const [qrCodeGenerated, setQrCodeGenerated] = useState(false);
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});
  const [showExtraServices, setShowExtraServices] = useState(false);

  const vehicle = bookingDetails.vehicle;

  // Extra services available for booking
  const extraServices: ExtraService[] = [
    {
      id: 'gps',
      name: 'GPS Navigation System',
      description: 'Advanced GPS with real-time traffic updates and voice guidance',
      pricePerDay: 100,
      icon: Navigation,
      category: 'navigation'
    },
    {
      id: 'child_seat',
      name: 'Child Safety Seat',
      description: 'Premium child safety seat for kids (3-8 years)',
      pricePerDay: 150,
      icon: Baby,
      category: 'safety'
    },
    {
      id: 'additional_driver',
      name: 'Additional Driver Coverage',
      description: 'Insurance coverage for an additional driver',
      pricePerDay: 200,
      icon: Users,
      category: 'insurance'
    },
    {
      id: 'roadside_assistance',
      name: '24/7 Roadside Assistance',
      description: 'Premium roadside support with emergency services',
      pricePerDay: 75,
      icon: Phone,
      category: 'emergency'
    },
    {
      id: 'wifi_hotspot',
      name: 'WiFi Hotspot Device',
      description: 'Portable WiFi with unlimited 4G data',
      pricePerDay: 125,
      icon: Wifi,
      category: 'comfort'
    },
    {
      id: 'phone_charger',
      name: 'Fast Phone Charger Kit',
      description: 'Wireless + wired charging kit for all devices',
      pricePerDay: 50,
      icon: Zap,
      category: 'comfort'
    },
    {
      id: 'emergency_kit',
      name: 'Emergency Toolkit',
      description: 'Complete emergency kit with tools and first aid',
      pricePerDay: 80,
      icon: Wrench,
      category: 'emergency'
    },
    {
      id: 'car_wash',
      name: 'Professional Car Wash',
      description: 'Premium car cleaning service before pickup',
      pricePerDay: 300,
      icon: Sparkles,
      category: 'comfort'
    }
  ];

  if (!vehicle) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="text-center">
          <div className="text-xl font-semibold mb-2">No booking details found</div>
          <Button onClick={onBack}>Go back</Button>
        </div>
      </div>
    );
  }

  const calculateDays = () => {
    if (!bookingDetails.pickupDate || !bookingDetails.dropoffDate) return 0;
    const diffTime = bookingDetails.dropoffDate.getTime() - bookingDetails.pickupDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    const days = calculateDays();
    const dailyRate = bookingDetails.rentalType === 'with-driver' ? vehicle.priceWithDriver : vehicle.pricePerDay;
    const variantAdjustment = bookingDetails.selectedVariant?.priceAdjustment || 0;
    const adjustedDailyRate = dailyRate + variantAdjustment;
    
    const basePrice = days * adjustedDailyRate;
    
    // Calculate extra services cost
    const extraServicesCost = Object.entries(selectedServices).reduce((total, [serviceId, quantity]) => {
      const service = extraServices.find(s => s.id === serviceId);
      if (service) {
        // For one-time services like car wash, don't multiply by days
        const cost = service.id === 'car_wash' ? service.pricePerDay * quantity : days * service.pricePerDay * quantity;
        return total + cost;
      }
      return total;
    }, 0);
    
    const subtotal = basePrice + extraServicesCost;
    const insurance = subtotal * 0.15;
    const taxes = subtotal * 0.08;
    const processingFee = 99;
    
    return {
      days,
      dailyRate: adjustedDailyRate,
      basePrice,
      extraServicesCost,
      subtotal,
      insurance,
      taxes,
      processingFee,
      total: subtotal + insurance + taxes + processingFee
    };
  };

  const pricing = calculateTotal();

  const handleInputChange = (field: keyof PaymentForm, value: string) => {
    setPaymentForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (paymentForm.paymentMethod === 'card') {
      if (!paymentForm.cardNumber || paymentForm.cardNumber.replace(/\s/g, '').length < 16) {
        newErrors.cardNumber = 'Please enter a valid card number';
      }
      if (!paymentForm.expiryDate || paymentForm.expiryDate.length < 5) {
        newErrors.expiryDate = 'Please enter expiry date (MM/YY)';
      }
      if (!paymentForm.cvv || paymentForm.cvv.length < 3) {
        newErrors.cvv = 'Please enter CVV';
      }
      if (!paymentForm.cardholderName.trim()) {
        newErrors.cardholderName = 'Please enter cardholder name';
      }
    }

    if (paymentForm.paymentMethod === 'upi' && !showUpiQr) {
      if (!paymentForm.upiId.trim()) {
        newErrors.upiId = 'Please enter your UPI ID';
      } else if (!paymentForm.upiId.includes('@') && !/^\d{10}@\w+$/.test(paymentForm.upiId)) {
        newErrors.upiId = 'Please enter a valid UPI ID';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmPayment = async () => {
    if (!validateForm()) return;
    
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsProcessing(false);
    onConfirmPayment();
  };

  const generateUpiQr = () => {
    setShowUpiQr(true);
    setQrCodeGenerated(true);
    // In a real app, this would generate an actual UPI QR code
    // with payment details like amount, merchant info, etc.
  };

  const copyUpiId = async () => {
    const upiString = `upi://pay?pa=carrental@paytm&pn=CarRental&mc=0000&tid=txn${Date.now()}&tr=CR${Date.now()}&tn=Car Rental Payment&am=${Math.round(pricing.total)}&cu=INR`;
    try {
      await navigator.clipboard.writeText(upiString);
      toast.success('UPI payment link copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy UPI link. Please try again.');
    }
  };

  const downloadQr = () => {
    // In a real app, this would download the QR code as an image
    toast.info('QR Code download feature coming soon!');
  };

  const handleServiceQuantityChange = (serviceId: string, change: number) => {
    setSelectedServices(prev => {
      const currentQuantity = prev[serviceId] || 0;
      const newQuantity = Math.max(0, Math.min(10, currentQuantity + change)); // Max 10 of any service
      
      if (newQuantity === 0) {
        const { [serviceId]: _, ...rest } = prev;
        return rest;
      }
      
      return { ...prev, [serviceId]: newQuantity };
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'navigation': return Navigation;
      case 'safety': return Shield;
      case 'comfort': return Sparkles;
      case 'insurance': return Shield;
      case 'emergency': return Phone;
      default: return Plus;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'navigation': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'safety': return 'bg-green-50 text-green-600 border-green-200';
      case 'comfort': return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'insurance': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'emergency': return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const categoryColors = {
    compact: 'bg-secondary text-secondary-foreground',
    sedan: 'bg-success/10 text-success',
    suv: 'bg-warning/10 text-warning',
    luxury: 'bg-accent/10 text-accent',
    electric: 'bg-info/10 text-info'
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack} className="gap-2 touch-target">
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>
        <h1 className="text-xl sm:text-2xl font-bold">Payment Details</h1>
        <div className="w-16"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Payment Form */}
        <div className="space-y-6">
          {/* Extra Services */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Extra Services & Add-ons
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowExtraServices(!showExtraServices)}
                  className="gap-2"
                >
                  {showExtraServices ? 'Hide' : 'Show'} Services
                  <motion.div
                    animate={{ rotate: showExtraServices ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Plus className="w-4 h-4" />
                  </motion.div>
                </Button>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Enhance your rental experience with our premium services
              </p>
            </CardHeader>
            
            {showExtraServices && (
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(
                    extraServices.reduce((acc, service) => {
                      if (!acc[service.category]) acc[service.category] = [];
                      acc[service.category].push(service);
                      return acc;
                    }, {} as Record<string, ExtraService[]>)
                  ).map(([category, services]) => (
                    <div key={category} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-md ${getCategoryColor(category)}`}>
                          {(() => {
                            const IconComponent = getCategoryIcon(category);
                            return <IconComponent className="w-4 h-4" />;
                          })()}
                        </div>
                        <h4 className="font-medium capitalize">{category}</h4>
                      </div>
                      
                      <div className="grid gap-3">
                        {services.map((service) => {
                          const quantity = selectedServices[service.id] || 0;
                          const isSelected = quantity > 0;
                          
                          return (
                            <motion.div
                              key={service.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`p-4 rounded-lg border-2 transition-all ${
                                isSelected 
                                  ? 'border-primary bg-primary/5' 
                                  : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex gap-3 flex-1">
                                  <div className="p-2 bg-background rounded-lg border">
                                    <service.icon className="w-5 h-5 text-primary" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h5 className="font-medium">{service.name}</h5>
                                      <Badge variant="outline" className="text-xs">
                                        ₹{service.pricePerDay.toLocaleString('en-IN')}
                                        {service.id === 'car_wash' ? '/service' : '/day'}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {service.description}
                                    </p>
                                    {isSelected && (
                                      <div className="mt-2 text-sm font-medium text-primary">
                                        Total: ₹{((service.id === 'car_wash' ? service.pricePerDay : service.pricePerDay * calculateDays()) * quantity).toLocaleString('en-IN')}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {quantity > 0 && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleServiceQuantityChange(service.id, -1)}
                                      className="w-8 h-8 p-0"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </Button>
                                  )}
                                  
                                  {quantity > 0 && (
                                    <span className="w-8 text-center font-medium">{quantity}</span>
                                  )}
                                  
                                  <Button
                                    variant={isSelected ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handleServiceQuantityChange(service.id, 1)}
                                    className="w-8 h-8 p-0"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  
                  {Object.keys(selectedServices).length > 0 && (
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Extra Services Total:</span>
                        <span className="font-bold text-primary">
                          ₹{pricing.extraServicesCost.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>

          {/* Payment Method Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant={paymentForm.paymentMethod === 'card' ? 'default' : 'outline'}
                  onClick={() => handleInputChange('paymentMethod', 'card')}
                  className="flex flex-col gap-1 h-16"
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-xs">Card</span>
                </Button>
                <Button
                  variant={paymentForm.paymentMethod === 'upi' ? 'default' : 'outline'}
                  onClick={() => handleInputChange('paymentMethod', 'upi')}
                  className="flex flex-col gap-1 h-16"
                >
                  <div className="w-5 h-5 bg-current rounded-sm"></div>
                  <span className="text-xs">UPI</span>
                </Button>
                <Button
                  variant={paymentForm.paymentMethod === 'netbanking' ? 'default' : 'outline'}
                  onClick={() => handleInputChange('paymentMethod', 'netbanking')}
                  className="flex flex-col gap-1 h-16"
                >
                  <div className="w-5 h-5 bg-current rounded-sm"></div>
                  <span className="text-xs">Net Banking</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Card Details */}
          {paymentForm.paymentMethod === 'card' && (
            <Card>
              <CardHeader>
                <CardTitle>Card Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="card-number">Card Number</Label>
                  <Input
                    id="card-number"
                    placeholder="1234 5678 9012 3456"
                    value={paymentForm.cardNumber}
                    onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                    maxLength={19}
                    className={errors.cardNumber ? 'border-red-500' : ''}
                  />
                  {errors.cardNumber && (
                    <div className="text-sm text-red-500 mt-1">{errors.cardNumber}</div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={paymentForm.expiryDate}
                      onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                      maxLength={5}
                      className={errors.expiryDate ? 'border-red-500' : ''}
                    />
                    {errors.expiryDate && (
                      <div className="text-sm text-red-500 mt-1">{errors.expiryDate}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      value={paymentForm.cvv}
                      onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, '').substring(0, 4))}
                      maxLength={4}
                      className={errors.cvv ? 'border-red-500' : ''}
                    />
                    {errors.cvv && (
                      <div className="text-sm text-red-500 mt-1">{errors.cvv}</div>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="cardholder-name">Cardholder Name</Label>
                  <Input
                    id="cardholder-name"
                    placeholder="John Doe"
                    value={paymentForm.cardholderName}
                    onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                    className={errors.cardholderName ? 'border-red-500' : ''}
                  />
                  {errors.cardholderName && (
                    <div className="text-sm text-red-500 mt-1">{errors.cardholderName}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* UPI Payment */}
          {paymentForm.paymentMethod === 'upi' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-primary rounded-sm flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-sm"></div>
                  </div>
                  UPI Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* UPI Options */}
                <div className="flex gap-3">
                  <Button
                    variant={showUpiQr ? "default" : "outline"}
                    onClick={generateUpiQr}
                    className="flex-1 gap-2 h-12"
                    disabled={qrCodeGenerated}
                  >
                    <QrCode className="w-4 h-4" />
                    {qrCodeGenerated ? "QR Generated" : "Generate QR Code"}
                  </Button>
                  <Button
                    variant={!showUpiQr ? "default" : "outline"}
                    onClick={() => setShowUpiQr(false)}
                    className="px-6 h-12"
                  >
                    Manual UPI
                  </Button>
                </div>

                {/* QR Code Display */}
                {showUpiQr && qrCodeGenerated && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6 bg-secondary/20 rounded-lg border-2 border-dashed border-primary/30"
                  >
                    <div className="space-y-4">
                      {/* Mock QR Code */}
                      <div className="w-48 h-48 mx-auto bg-white p-4 rounded-lg shadow-lg border border-border">
                        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded relative overflow-hidden">
                          <div className="absolute inset-2 bg-white rounded">
                            <div className="grid grid-cols-8 gap-1 p-2">
                              {Array.from({ length: 64 }, (_, i) => (
                                <div
                                  key={i}
                                  className={`aspect-square ${
                                    Math.random() > 0.5 ? 'bg-black' : 'bg-white'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          {/* UPI Logo overlay */}
                          <div className="absolute bottom-2 right-2 bg-primary text-primary-foreground text-xs px-1 py-0.5 rounded">
                            UPI
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="font-semibold text-primary">Scan with any UPI app</div>
                        <div className="text-sm text-foreground">
                          Amount: ₹{Math.round(pricing.total).toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Valid for 15 minutes
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 justify-center pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={copyUpiId}
                          className="gap-2"
                        >
                          <Copy className="w-3 h-3" />
                          Copy UPI Link
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={downloadQr}
                          className="gap-2"
                        >
                          <Download className="w-3 h-3" />
                          Download QR
                        </Button>
                      </div>

                      {/* Popular UPI Apps */}
                      <div className="pt-4 border-t border-border">
                        <div className="text-xs text-muted-foreground mb-2">Scan with popular UPI apps:</div>
                        <div className="flex justify-center gap-4">
                          {[
                            { name: 'GPay', color: 'bg-primary' },
                            { name: 'PhonePe', color: 'bg-accent' },
                            { name: 'Paytm', color: 'bg-info' },
                            { name: 'BHIM', color: 'bg-success' }
                          ].map((app) => (
                            <div key={app.name} className="text-center">
                              <div className={`w-8 h-8 ${app.color} rounded-lg mb-1 flex items-center justify-center text-white text-xs font-semibold`}>
                                {app.name[0]}
                              </div>
                              <div className="text-xs text-muted-foreground">{app.name}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Manual UPI Input */}
                {!showUpiQr && (
                  <div className="space-y-4">
                    <div className="text-center py-6">
                      <div className="w-16 h-16 bg-secondary/30 rounded-full mx-auto mb-3 flex items-center justify-center">
                        <div className="text-2xl">📱</div>
                      </div>
                      <div className="font-medium mb-1 text-foreground">Enter UPI ID</div>
                      <div className="text-sm text-muted-foreground mb-4">
                        You'll be redirected to your UPI app to complete payment
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="upi-id">UPI ID</Label>
                      <Input
                        id="upi-id"
                        placeholder="yourname@bank or 9876543210@upi"
                        value={paymentForm.upiId}
                        onChange={(e) => handleInputChange('upiId', e.target.value)}
                        className={`text-center ${errors.upiId ? 'border-destructive' : ''}`}
                      />
                      {errors.upiId && (
                        <div className="text-sm text-destructive mt-1 text-center">{errors.upiId}</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1 text-center">
                        Enter your UPI ID or linked mobile number
                      </div>
                    </div>

                    <div className="bg-secondary/30 p-3 rounded-lg border border-border">
                      <div className="text-sm font-semibold mb-1 text-foreground">Payment Details:</div>
                      <div className="text-sm text-foreground space-y-1">
                        <div>Merchant: CarRental India</div>
                        <div>Amount: ₹{Math.round(pricing.total).toLocaleString('en-IN')}</div>
                        <div>Transaction ID: CR{Date.now().toString().slice(-8)}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* UPI Benefits */}
                <div className="bg-success/10 p-4 rounded-lg border border-success/30">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-success mt-0.5" />
                    <div>
                      <div className="font-semibold text-success mb-1">Why choose UPI?</div>
                      <ul className="text-sm text-foreground space-y-1">
                        <li>• Instant payment confirmation</li>
                        <li>• No additional charges</li>
                        <li>• Secure bank-grade encryption</li>
                        <li>• Works with all major UPI apps</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Net Banking */}
          {paymentForm.paymentMethod === 'netbanking' && (
            <Card>
              <CardHeader>
                <CardTitle>Net Banking</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label>Select Your Bank</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sbi">State Bank of India</SelectItem>
                      <SelectItem value="hdfc">HDFC Bank</SelectItem>
                      <SelectItem value="icici">ICICI Bank</SelectItem>
                      <SelectItem value="axis">Axis Bank</SelectItem>
                      <SelectItem value="pnb">Punjab National Bank</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Notice */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3 text-sm">
                <Shield className="w-5 h-5 text-success mt-0.5" />
                <div>
                  <div className="font-semibold text-success mb-1">Secure Payment</div>
                  <div className="text-muted-foreground">
                    Your payment information is encrypted and secure. We use industry-standard SSL encryption.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Summary */}
        <div className="space-y-6">
          {/* Selected Vehicle */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <ImageWithFallback
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Badge className={`mb-1 ${categoryColors[vehicle.category]}`}>
                        {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                      </Badge>
                      <h4 className="font-semibold">{vehicle.name}</h4>
                      <div className="text-sm text-muted-foreground">
                        {vehicle.seats} passengers • {vehicle.transmission} • {bookingDetails.selectedVariant?.fuelType || vehicle.fuelType}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {bookingDetails.rentalType === 'with-driver' ? 'With Driver' : 'Self Drive'}
                        </Badge>
                        {bookingDetails.selectedVariant && (
                          <Badge variant="secondary" className="text-xs">
                            {bookingDetails.selectedVariant.name}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Breakdown */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex justify-between">
                <span>Rental ({pricing.days} day{pricing.days !== 1 ? 's' : ''})</span>
                <span>₹{pricing.basePrice.toLocaleString('en-IN')}</span>
              </div>
              {pricing.extraServicesCost > 0 && (
                <div className="flex justify-between">
                  <span>Extra Services</span>
                  <span>₹{pricing.extraServicesCost.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Insurance & Protection</span>
                <span>₹{Math.round(pricing.insurance).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Fees</span>
                <span>₹{Math.round(pricing.taxes).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Processing Fee</span>
                <span>₹{pricing.processingFee.toLocaleString('en-IN')}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span>₹{Math.round(pricing.total).toLocaleString('en-IN')}</span>
              </div>
            </CardContent>
          </Card>

          {/* Booking Details Summary */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground">Pickup</div>
                  <div className="font-medium">
                    {bookingDetails.pickupDate?.toLocaleDateString('en-IN')} at {bookingDetails.pickupTime}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Drop-off</div>
                  <div className="font-medium">
                    {bookingDetails.dropoffDate?.toLocaleDateString('en-IN')} at {bookingDetails.dropoffTime}
                  </div>
                </div>
              </div>
              
              <div className="pt-2 border-t">
                <div className="text-sm text-muted-foreground mb-2">Locations</div>
                <div className="space-y-1 text-sm">
                  <div>📍 Pickup: {bookingDetails.pickupLocation}</div>
                  <div>📍 Drop-off: {bookingDetails.dropoffLocation}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Confirm Payment */}
          <Button 
            onClick={handleConfirmPayment}
            size="lg"
            className="w-full h-12 text-base font-semibold touch-target"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                Processing Payment...
              </div>
            ) : (
              <>
                <Lock className="w-4 h-4 mr-2" />
                Pay ₹{Math.round(pricing.total).toLocaleString('en-IN')} Securely
              </>
            )}
          </Button>

          <div className="text-xs text-center text-muted-foreground">
            By proceeding with payment, you agree to our Terms of Service and Privacy Policy
          </div>
        </div>
      </div>
    </div>
  );
}