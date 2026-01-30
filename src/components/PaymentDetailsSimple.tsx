import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CreditCard, Shield, Lock, Info, CheckCircle, QrCode, Copy, Download, Navigation, Baby, UserPlus, Fuel, Wifi, Smartphone, Wrench, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { BookingDetails as BookingDetailsType } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { QRCodeGenerator } from './QRCodeGenerator';
import { toast } from 'sonner@2.0.3';

interface PaymentDetailsProps {
  bookingDetails: BookingDetailsType;
  selectedAddons: string[];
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

// Add-ons data that matches ExtrasAddons component
const addOnsData = {
  'gps': {
    name: 'GPS Navigation',
    price: 250,
    priceUnit: 'day' as const,
    icon: Navigation
  },
  'baby-seat': {
    name: 'Baby/Child Seat',
    price: 300,
    priceUnit: 'day' as const,
    icon: Baby
  },
  'additional-driver': {
    name: 'Additional Driver',
    price: 500,
    priceUnit: 'trip' as const,
    icon: UserPlus
  },
  'insurance-plus': {
    name: 'Premium Insurance',
    price: 800,
    priceUnit: 'day' as const,
    icon: Shield
  },
  'fuel-package': {
    name: 'Fuel Package',
    price: 2000,
    priceUnit: 'trip' as const,
    icon: Fuel
  },
  'wifi-hotspot': {
    name: 'WiFi Hotspot',
    price: 400,
    priceUnit: 'day' as const,
    icon: Wifi
  },
  'phone-charger': {
    name: 'Phone Charger Kit',
    price: 150,
    priceUnit: 'trip' as const,
    icon: Smartphone
  },
  'roadside-assistance': {
    name: 'Roadside Assistance',
    price: 600,
    priceUnit: 'trip' as const,
    icon: Wrench
  },
  'car-wash': {
    name: 'Car Wash Service',
    price: 800,
    priceUnit: 'trip' as const,
    icon: Sparkles
  }
};

export function PaymentDetails({ bookingDetails, selectedAddons, onBack, onConfirmPayment }: PaymentDetailsProps) {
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
  const [qrCodeData, setQrCodeData] = useState<string>('');

  const vehicle = bookingDetails.vehicle;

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
    if (!bookingDetails.pickupDate || !bookingDetails.dropoffDate) return 1;
    const diffTime = bookingDetails.dropoffDate.getTime() - bookingDetails.pickupDate.getTime();
    return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  };

  const calculateAddonsTotal = () => {
    const days = calculateDays();
    return selectedAddons.reduce((total, addonId) => {
      const addon = addOnsData[addonId as keyof typeof addOnsData];
      if (!addon) return total;
      
      return total + (addon.priceUnit === 'day' ? addon.price * days : addon.price);
    }, 0);
  };

  const calculateTotal = () => {
    const days = calculateDays();
    const carTotal = vehicle.pricePerDay * days;
    const addonsTotal = calculateAddonsTotal();
    const taxRate = 0.18; // 18% GST
    const subtotal = carTotal + addonsTotal;
    const tax = subtotal * taxRate;
    return {
      carTotal,
      addonsTotal,
      subtotal,
      tax,
      total: subtotal + tax
    };
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (paymentForm.paymentMethod === 'card') {
      // Card number validation (remove spaces for length check)
      const cardNumber = paymentForm.cardNumber.replace(/\s/g, '');
      if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
        newErrors.cardNumber = 'Valid card number is required (13-19 digits)';
      }
      
      // Expiry date validation
      if (!paymentForm.expiryDate || !paymentForm.expiryDate.match(/^\d{2}\/\d{2}$/)) {
        newErrors.expiryDate = 'Valid expiry date is required (MM/YY)';
      } else {
        const [month, year] = paymentForm.expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (parseInt(month) < 1 || parseInt(month) > 12) {
          newErrors.expiryDate = 'Invalid month';
        } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
          newErrors.expiryDate = 'Card has expired';
        }
      }
      
      // CVV validation
      if (!paymentForm.cvv || paymentForm.cvv.length < 3 || paymentForm.cvv.length > 4) {
        newErrors.cvv = 'Valid CVV is required (3-4 digits)';
      }
      
      // Cardholder name validation
      if (!paymentForm.cardholderName.trim() || paymentForm.cardholderName.trim().length < 2) {
        newErrors.cardholderName = 'Valid cardholder name is required';
      }
    } else if (paymentForm.paymentMethod === 'upi') {
      // UPI ID validation with better regex
      const upiRegex = /^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9.\-_]+$/;
      if (!paymentForm.upiId || !upiRegex.test(paymentForm.upiId)) {
        newErrors.upiId = 'Valid UPI ID is required (e.g., user@paytm)';
      }
    } else if (paymentForm.paymentMethod === 'netbanking') {
      // Add netbanking validation if needed
      // For now, we assume bank selection is handled by the Select component
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    if (!validateForm()) {
      toast.error('Please fill in all required fields correctly');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, you would integrate with a payment gateway here
      toast.success('Payment processed successfully!');
      onConfirmPayment();
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Generate QR code data for UPI payment
  const generateUpiQrData = () => {
    const pricing = calculateTotal();
    const upiData = {
      pa: 'carrental@paytm', // Payee address (merchant UPI ID)
      pn: 'CarRental India', // Payee name
      tr: `CR${Date.now()}`, // Transaction reference
      tn: `Car Rental Booking - ${vehicle?.name}`, // Transaction note
      am: pricing.total.toString(), // Amount
      cu: 'INR', // Currency
      mc: '4121', // Merchant category code for car rental
    };

    // Create UPI deep link format
    const upiString = `upi://pay?pa=${upiData.pa}&pn=${encodeURIComponent(upiData.pn)}&tr=${upiData.tr}&tn=${encodeURIComponent(upiData.tn)}&am=${upiData.am}&cu=${upiData.cu}&mc=${upiData.mc}`;
    return upiString;
  };

  const handleUpiPayment = () => {
    if (!paymentForm.upiId || !paymentForm.upiId.includes('@')) {
      setErrors({ upiId: 'Valid UPI ID is required' });
      return;
    }
    
    const qrData = generateUpiQrData();
    setQrCodeData(qrData);
    setShowUpiQr(true);
    setQrCodeGenerated(true);
    toast.success('UPI QR code generated! Scan with any UPI app to complete payment.');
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

  const pricing = calculateTotal();
  const days = calculateDays();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2 mb-4 p-2 h-auto hover:bg-secondary/80"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Add-ons
          </Button>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold mb-3 text-foreground">Payment Details</h1>
            <p className="text-muted-foreground text-lg">
              Complete your booking with secure payment
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Payment Method Selection */}
                  <div className="grid grid-cols-3 gap-4">
                    <Button
                      variant={paymentForm.paymentMethod === 'card' ? 'default' : 'outline'}
                      className="h-16 flex-col gap-2"
                      onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: 'card' })}
                    >
                      <CreditCard className="w-5 h-5" />
                      Card
                    </Button>
                    <Button
                      variant={paymentForm.paymentMethod === 'upi' ? 'default' : 'outline'}
                      className="h-16 flex-col gap-2"
                      onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: 'upi' })}
                    >
                      <QrCode className="w-5 h-5" />
                      UPI
                    </Button>
                    <Button
                      variant={paymentForm.paymentMethod === 'netbanking' ? 'default' : 'outline'}
                      className="h-16 flex-col gap-2"
                      onClick={() => setPaymentForm({ ...paymentForm, paymentMethod: 'netbanking' })}
                    >
                      <Shield className="w-5 h-5" />
                      Net Banking
                    </Button>
                  </div>

                  {/* Card Payment Form */}
                  {paymentForm.paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input
                            id="cardNumber"
                            type="text"
                            placeholder="1234 5678 9012 3456"
                            value={paymentForm.cardNumber}
                            onChange={(e) => setPaymentForm({
                              ...paymentForm,
                              cardNumber: formatCardNumber(e.target.value)
                            })}
                            maxLength={19}
                            className={errors.cardNumber ? 'border-destructive' : ''}
                          />
                          {errors.cardNumber && (
                            <p className="text-sm text-destructive mt-1">{errors.cardNumber}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="expiryDate">Expiry Date</Label>
                          <Input
                            id="expiryDate"
                            type="text"
                            placeholder="MM/YY"
                            value={paymentForm.expiryDate}
                            onChange={(e) => {
                              let value = e.target.value.replace(/\D/g, '');
                              if (value.length >= 2) {
                                value = value.substring(0, 2) + '/' + value.substring(2, 4);
                              }
                              setPaymentForm({ ...paymentForm, expiryDate: value });
                            }}
                            maxLength={5}
                            className={errors.expiryDate ? 'border-destructive' : ''}
                          />
                          {errors.expiryDate && (
                            <p className="text-sm text-destructive mt-1">{errors.expiryDate}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input
                            id="cvv"
                            type="text"
                            placeholder="123"
                            value={paymentForm.cvv}
                            onChange={(e) => setPaymentForm({
                              ...paymentForm,
                              cvv: e.target.value.replace(/\D/g, '').substring(0, 4)
                            })}
                            maxLength={4}
                            className={errors.cvv ? 'border-destructive' : ''}
                          />
                          {errors.cvv && (
                            <p className="text-sm text-destructive mt-1">{errors.cvv}</p>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="cardholderName">Cardholder Name</Label>
                        <Input
                          id="cardholderName"
                          type="text"
                          placeholder="John Doe"
                          value={paymentForm.cardholderName}
                          onChange={(e) => setPaymentForm({
                            ...paymentForm,
                            cardholderName: e.target.value
                          })}
                          className={errors.cardholderName ? 'border-destructive' : ''}
                        />
                        {errors.cardholderName && (
                          <p className="text-sm text-destructive mt-1">{errors.cardholderName}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* UPI Payment Form */}
                  {paymentForm.paymentMethod === 'upi' && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="upiId">UPI ID</Label>
                        <Input
                          id="upiId"
                          type="text"
                          placeholder="example@paytm"
                          value={paymentForm.upiId}
                          onChange={(e) => setPaymentForm({
                            ...paymentForm,
                            upiId: e.target.value
                          })}
                          className={errors.upiId ? 'border-destructive' : ''}
                        />
                        {errors.upiId && (
                          <p className="text-sm text-destructive mt-1">{errors.upiId}</p>
                        )}
                      </div>

                      
                      {showUpiQr && (
                        <QRCodeGenerator
                          data={qrCodeData}
                          title="Scan to Pay"
                          description="Scan this QR code with any UPI app to complete payment"
                          amount={pricing.total.toLocaleString('en-IN')}
                          className="mt-4"
                        />
                      )}
                    </div>
                  )}

                  {/* Net Banking */}
                  {paymentForm.paymentMethod === 'netbanking' && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="bank">Select Bank</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose your bank" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sbi">State Bank of India</SelectItem>
                            <SelectItem value="hdfc">HDFC Bank</SelectItem>
                            <SelectItem value="icici">ICICI Bank</SelectItem>
                            <SelectItem value="axis">Axis Bank</SelectItem>
                            <SelectItem value="kotak">Kotak Mahindra Bank</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="sticky top-8"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    Booking Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Vehicle Details */}
                  <div className="flex gap-3">
                    <div className="w-16 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{vehicle.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {days} day{days !== 1 ? 's' : ''} rental
                      </p>
                    </div>
                  </div>

                  <Separator />

                  {/* Cost Breakdown */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Car rental ({days} day{days !== 1 ? 's' : ''})
                      </span>
                      <span>₹{pricing.carTotal.toLocaleString('en-IN')}</span>
                    </div>

                    {/* Selected Add-ons */}
                    {selectedAddons.length > 0 && (
                      <>
                        {selectedAddons.map(addonId => {
                          const addon = addOnsData[addonId as keyof typeof addOnsData];
                          if (!addon) return null;
                          
                          const addonPrice = addon.priceUnit === 'day' ? addon.price * days : addon.price;
                          
                          return (
                            <div key={addonId} className="flex justify-between text-sm">
                              <span className="text-muted-foreground">
                                {addon.name}
                                {addon.priceUnit === 'day' && days > 1 && (
                                  <span className="text-xs ml-1">({days} days)</span>
                                )}
                              </span>
                              <span>₹{addonPrice.toLocaleString('en-IN')}</span>
                            </div>
                          );
                        })}
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Add-ons total</span>
                          <span>₹{pricing.addonsTotal.toLocaleString('en-IN')}</span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>₹{pricing.subtotal.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span>₹{pricing.tax.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total Amount</span>
                    <span className="text-primary">₹{pricing.total.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Payment Button */}
                  {paymentForm.paymentMethod === 'upi' && showUpiQr ? (
                    <div className="space-y-3 mt-6">
                      <div className="text-center text-sm text-muted-foreground">
                        Complete the payment using the QR code above, then click confirm below
                      </div>
                      <Button
                        onClick={handlePayment}
                        disabled={isProcessing}
                        className="w-full h-12"
                        size="lg"
                      >
                        {isProcessing ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                            Verifying Payment...
                          </div>
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Confirm Payment Completed
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={paymentForm.paymentMethod === 'upi' ? handleUpiPayment : handlePayment}
                      disabled={isProcessing}
                      className="w-full h-12 mt-6"
                      size="lg"
                    >
                      {isProcessing ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                          Processing...
                        </div>
                      ) : (
                        <>
                          {paymentForm.paymentMethod === 'upi' ? (
                            <>
                              <QrCode className="w-4 h-4 mr-2" />
                              Generate UPI QR Code
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 mr-2" />
                              Pay ₹{pricing.total.toLocaleString('en-IN')}
                            </>
                          )}
                        </>
                      )}
                    </Button>
                  )}

                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
                    <Shield className="w-3 h-3" />
                    <span>Secured by 256-bit SSL encryption</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}