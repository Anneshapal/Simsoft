import { motion } from 'motion/react';
import { CheckCircle2, Calendar, MapPin, Car, Users, Download, Share2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { BookingDetails as BookingDetailsType } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface BookingConfirmationProps {
  bookingDetails: BookingDetailsType;
  bookingId?: string;
}

export function BookingConfirmation({ 
  bookingDetails, 
  bookingId = 'BK' + Date.now().toString().slice(-8) 
}: BookingConfirmationProps) {
  const vehicle = bookingDetails.vehicle;

  if (!vehicle) return null;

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
    const insurance = basePrice * 0.15;
    const taxes = basePrice * 0.08;
    const processingFee = 99;
    return {
      days,
      dailyRate: adjustedDailyRate,
      basePrice,
      insurance,
      taxes,
      processingFee,
      total: basePrice + insurance + taxes + processingFee
    };
  };

  const pricing = calculateTotal();

  const categoryColors = {
    compact: 'bg-blue-100 text-blue-800',
    sedan: 'bg-green-100 text-green-800',
    suv: 'bg-orange-100 text-orange-800',
    luxury: 'bg-purple-100 text-purple-800',
    electric: 'bg-emerald-100 text-emerald-800'
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
      {/* Success Animation */}
      <motion.div 
        className="text-center mb-8"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <motion.div
          className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </motion.div>
        <motion.h1 
          className="text-2xl sm:text-3xl font-bold text-green-700 mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          Booking Confirmed!
        </motion.h1>
        <motion.p 
          className="text-muted-foreground mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          Your car rental has been successfully booked. A confirmation email has been sent to your inbox.
        </motion.p>
        <motion.div
          className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg border border-green-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <span className="font-medium">Booking ID:</span>
          <code className="font-mono font-bold">{bookingId}</code>
        </motion.div>
      </motion.div>

      {/* Booking Details Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="w-5 h-5" />
              Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Vehicle Info */}
            <div className="flex gap-4">
              <ImageWithFallback
                src={vehicle.image}
                alt={vehicle.name}
                className="w-32 h-24 object-cover rounded-lg"
              />
              <div className="flex-1">
                <Badge className={`mb-2 ${categoryColors[vehicle.category]}`}>
                  {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                </Badge>
                <h3 className="text-xl font-bold mb-1">{vehicle.name}</h3>
                <div className="text-muted-foreground mb-2">
                  {vehicle.seats} passengers • {vehicle.transmission} • {bookingDetails.selectedVariant?.fuelType || vehicle.fuelType}
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline">
                    {bookingDetails.rentalType === 'with-driver' ? 'With Driver' : 'Self Drive'}
                  </Badge>
                  {bookingDetails.selectedVariant && (
                    <Badge variant="secondary">
                      {bookingDetails.selectedVariant.name}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Rental Period */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Rental Period
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Pickup</div>
                    <div className="font-medium">
                      {bookingDetails.pickupDate?.toLocaleDateString('en-IN', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      at {bookingDetails.pickupTime}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Drop-off</div>
                    <div className="font-medium">
                      {bookingDetails.dropoffDate?.toLocaleDateString('en-IN', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="text-muted-foreground text-xs">
                      at {bookingDetails.dropoffTime}
                    </div>
                  </div>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg">
                  <div className="font-medium text-primary">
                    Total Duration: {pricing.days} day{pricing.days !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Locations
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="font-medium text-green-700 mb-1">Pickup Location</div>
                    <div className="text-muted-foreground">
                      {bookingDetails.pickupLocation === 'airport' && 'Indira Gandhi International Airport, Terminal 3'}
                      {bookingDetails.pickupLocation === 'downtown' && 'Connaught Place, Block A, Central Delhi'}
                      {bookingDetails.pickupLocation === 'train-station' && 'New Delhi Railway Station, Main Entrance'}
                      {bookingDetails.pickupLocation === 'hotel' && 'Your hotel address (specified during booking)'}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="font-medium text-blue-700 mb-1">Drop-off Location</div>
                    <div className="text-muted-foreground">
                      {bookingDetails.dropoffLocation === 'airport' && 'Indira Gandhi International Airport, Terminal 3'}
                      {bookingDetails.dropoffLocation === 'downtown' && 'Connaught Place, Block A, Central Delhi'}
                      {bookingDetails.dropoffLocation === 'train-station' && 'New Delhi Railway Station, Main Entrance'}
                      {bookingDetails.dropoffLocation === 'hotel' && 'Your hotel address (specified during booking)'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Payment Summary */}
            <div>
              <h4 className="font-semibold mb-4">Payment Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Rental ({pricing.days} day{pricing.days !== 1 ? 's' : ''})</span>
                  <span>₹{pricing.basePrice.toLocaleString('en-IN')}</span>
                </div>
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
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-base">
                  <span>Total Paid</span>
                  <span>₹{Math.round(pricing.total).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Important Information */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.0 }}
      >
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Important Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>Our representative will contact you 30 minutes before pickup with exact location details and vehicle information.</div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>Please carry a valid driving license and ID proof for vehicle pickup.</div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>Free cancellation up to 6 hours before pickup time.</div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div>24/7 roadside assistance included with your rental.</div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className="flex flex-col sm:flex-row gap-3"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.2 }}
      >
        <Button className="flex-1 gap-2" size="lg">
          <Download className="w-4 h-4" />
          Download Receipt
        </Button>
        <Button variant="outline" className="flex-1 gap-2" size="lg">
          <Share2 className="w-4 h-4" />
          Share Booking
        </Button>
      </motion.div>
    </div>
  );
}