import { useState } from 'react';
import { ArrowLeft, Heart, Share, Star, Users, Cog, Fuel, CheckCircle, ChevronLeft, ChevronRight, Plus, Car, Camera, Play, MapPin, Calendar, Clock, Shield, Award, TrendingUp, Eye, ThumbsUp, MessageCircle, RotateCcw, Zap, Wifi, Music, ShoppingCart, Send, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { FuelVariantSelector } from './FuelVariantSelector';
import { Vehicle, VehicleVariant } from '../types/vehicle';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { mockVehicles } from '../data/vehicles';
import { toast } from 'sonner@2.0.3';

interface Review {
  id: number;
  name: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  location: string;
}

interface VehicleDetailsProps {
  vehicle: Vehicle;
  onBack: () => void;
  onBookNow: (vehicle: Vehicle, options?: { rentalType: 'self-drive' | 'with-driver'; selectedVariant?: VehicleVariant }) => void;
  onAddToCompare: (vehicle: Vehicle) => void;
  onAddToCart?: (vehicle: Vehicle) => void;
  isInCart?: boolean;
  user?: { name: string; email: string } | null;
}

export function VehicleDetails({ vehicle, onBack, onBookNow, onAddToCompare, onAddToCart, isInCart, user }: VehicleDetailsProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<VehicleVariant | undefined>(
    vehicle.variants ? vehicle.variants[0] : undefined
  );
  const [rentalType, setRentalType] = useState<'self-drive' | 'with-driver'>('self-drive');
  const [activeTab, setActiveTab] = useState('reviews');
  const [showVirtualTour, setShowVirtualTour] = useState(false);
  
  // Review submission state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Google-inspired colors for categories
  const categoryColors = {
    compact: 'bg-blue-50 text-blue-600 border border-blue-200',
    sedan: 'bg-green-50 text-green-600 border border-green-200', 
    suv: 'bg-orange-50 text-orange-600 border border-orange-200',
    luxury: 'bg-purple-50 text-purple-600 border border-purple-200',
    electric: 'bg-emerald-50 text-emerald-600 border border-emerald-200'
  };

  // Initialize reviews with mock data and any user-submitted reviews
  const initializeReviews = () => {
    const mockReviews: Review[] = [
      {
        id: 1,
        name: 'Rajesh Kumar',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        rating: 5,
        date: '2024-01-10',
        comment: 'Excellent condition car with smooth driving experience. Highly recommend for city trips!',
        verified: true,
        location: 'Mumbai'
      },
      {
        id: 2,
        name: 'Priya Sharma',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b852e0a3?w=150&h=150&fit=crop&crop=face',
        rating: 4,
        date: '2024-01-08',
        comment: 'Great fuel efficiency and comfortable seats. Perfect for long drives.',
        verified: true,
        location: 'Delhi'
      },
      {
        id: 3,
        name: 'Arjun Patel',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        rating: 5,
        date: '2024-01-05',
        comment: 'Amazing experience! Clean car, professional service. Will book again.',
        verified: true,
        location: 'Bangalore'
      }
    ];
    
    if (reviews.length === 0) {
      setReviews([...mockReviews]);
    }
  };
  
  // Initialize reviews on component mount
  useState(() => {
    initializeReviews();
  });

  // Mock related vehicles
  const relatedVehicles = mockVehicles
    .filter(v => v.category === vehicle.category && v.id !== vehicle.id)
    .slice(0, 3);

  // Enhanced analytics data
  const vehicleAnalytics = {
    bookingTrend: '+23%',
    popularTimes: ['9 AM - 11 AM', '2 PM - 4 PM', '6 PM - 8 PM'],
    avgTripDuration: '3.2 days',
    customerSatisfaction: 94,
    fuelEfficiencyRating: 4.3,
    safetyRating: 4.8
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % vehicle.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + vehicle.images.length) % vehicle.images.length);
  };

  const calculatePrice = () => {
    const basePrice = rentalType === 'self-drive' ? vehicle.pricePerDay : vehicle.priceWithDriver;
    const variantAdjustment = selectedVariant ? selectedVariant.priceAdjustment : 0;
    return basePrice + variantAdjustment;
  };

  const handleBookNow = () => {
    // Pass additional booking details including rental type and selected variant
    onBookNow(vehicle, {
      rentalType,
      selectedVariant
    });
  };

  const currentPrice = calculatePrice();
  
  // Review submission handler
  const handleSubmitReview = async () => {
    if (!user) {
      toast.error('Please log in to submit a review');
      return;
    }
    
    if (!reviewComment.trim()) {
      toast.error('Please write a review comment');
      return;
    }
    
    if (!reviewLocation.trim()) {
      toast.error('Please enter your location');
      return;
    }
    
    setIsSubmittingReview(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newReview: Review = {
        id: reviews.length + 1,
        name: user.name,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face`, // Default avatar
        rating: reviewRating,
        date: new Date().toISOString().split('T')[0],
        comment: reviewComment.trim(),
        verified: true, // User reviews are verified
        location: reviewLocation.trim()
      };
      
      setReviews([newReview, ...reviews]);
      
      // Reset form
      setReviewComment('');
      setReviewLocation('');
      setReviewRating(5);
      setShowReviewForm(false);
      
      toast.success('Your review has been submitted successfully!');
    } catch (error) {
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };
  
  const resetReviewForm = () => {
    setReviewComment('');
    setReviewLocation('');
    setReviewRating(5);
    setShowReviewForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header with enhanced actions */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Results
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">360° View</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            <span className="hidden sm:inline">Save</span>
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share className="w-4 h-4 text-blue-500" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Image Gallery - Left Column */}
        <div className="lg:col-span-2">
          <div className="relative mb-4">
            <ImageWithFallback
              src={vehicle.images[currentImageIndex]}
              alt={`${vehicle.name} - Image ${currentImageIndex + 1}`}
              className="w-full h-96 object-cover rounded-lg"
            />
            {vehicle.images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 p-0"
                  onClick={prevImage}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full w-10 h-10 p-0"
                  onClick={nextImage}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </>
            )}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {vehicle.images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          </div>

          {/* Thumbnail Gallery */}
          {vehicle.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {vehicle.images.slice(0, 4).map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                    index === currentImageIndex ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <ImageWithFallback
                    src={image}
                    alt={`${vehicle.name} thumbnail ${index + 1}`}
                    className="w-full h-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Vehicle Info & Actions - Right Column */}
        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between mb-2">
              <div>
                <Badge className={`mb-2 ${categoryColors[vehicle.category]}`}>
                  {vehicle.category.charAt(0).toUpperCase() + vehicle.category.slice(1)}
                </Badge>
                <h1 className="text-3xl font-bold">{vehicle.name}</h1>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{vehicle.rating}</span>
                  </div>
                  <span className="text-muted-foreground">({vehicle.reviews} reviews)</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">₹{calculatePrice().toLocaleString('en-IN')}</div>
                <div className="text-muted-foreground">per day</div>
              </div>
            </div>
          </div>

          {/* Rental Type Selection */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Car className="w-5 h-5 text-primary" />
                    <span className="text-lg font-semibold">Choose Your Rental Option</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card 
                      className={`cursor-pointer transition-all duration-200 border-2 ${
                        rentalType === 'self-drive' 
                          ? 'border-primary bg-primary/5 shadow-md' 
                          : 'border-border hover:border-primary/50 hover:shadow-sm'
                      }`}
                      onClick={() => setRentalType('self-drive')}
                    >
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Car className="w-6 h-6 text-primary" />
                          </div>
                          <h4 className="font-semibold mb-2">Self Drive</h4>
                          <p className="text-sm text-muted-foreground mb-3">Drive yourself with complete freedom</p>
                          <div className="text-2xl font-bold text-primary">₹{(vehicle.pricePerDay + (selectedVariant?.priceAdjustment || 0)).toLocaleString('en-IN')}</div>
                          <div className="text-sm text-muted-foreground">per day</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card 
                      className={`cursor-pointer transition-all duration-200 border-2 ${
                        rentalType === 'with-driver' 
                          ? 'border-primary bg-primary/5 shadow-md' 
                          : 'border-border hover:border-primary/50 hover:shadow-sm'
                      }`}
                      onClick={() => setRentalType('with-driver')}
                    >
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Users className="w-6 h-6 text-primary" />
                          </div>
                          <h4 className="font-semibold mb-2">With Driver</h4>
                          <p className="text-sm text-muted-foreground mb-3">Professional chauffeur included</p>
                          <div className="text-2xl font-bold text-primary">₹{(vehicle.priceWithDriver + (selectedVariant?.priceAdjustment || 0)).toLocaleString('en-IN')}</div>
                          <div className="text-sm text-muted-foreground">per day</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fuel Variant Selection */}
          {vehicle.variants && vehicle.variants.length > 1 && selectedVariant && (
            <FuelVariantSelector
              variants={vehicle.variants}
              selectedVariant={selectedVariant}
              onVariantChange={setSelectedVariant}
            />
          )}

          {/* Quick Specs */}
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <div className="font-medium">{vehicle.seats} Passengers</div>
                    <div className="text-sm text-muted-foreground">{vehicle.doors} Doors</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Cog className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <div className="font-medium capitalize">{vehicle.transmission}</div>
                    <div className="text-sm text-muted-foreground">Transmission</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Fuel className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <div className="font-medium capitalize">{vehicle.fuelType}</div>
                    <div className="text-sm text-muted-foreground">Fuel Type</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <div className="font-medium">Air Conditioning</div>
                    <div className="text-sm text-muted-foreground">Included</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle>Features & Amenities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {vehicle.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Technical Specifications */}
          <Card>
            <CardHeader>
              <CardTitle>Technical Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Engine</span>
                  <span className="font-medium">{vehicle.specs.engine}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Displacement</span>
                  <span className="font-medium">{vehicle.specs.displacement}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Power</span>
                  <span className="font-medium">{vehicle.specs.power}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fuel Consumption</span>
                  <span className="font-medium">{vehicle.specs.fuelConsumption}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Luggage Capacity</span>
                  <span className="font-medium">{vehicle.specs.luggage}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ownership Type</span>
                  <span className="font-medium capitalize">{vehicle.ownershipType?.replace('-', ' ') || 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-4">
            <Button
              onClick={() => onBookNow(vehicle, { rentalType, selectedVariant })}
              className="flex-1 h-12 gap-2"
              size="lg"
              disabled={!vehicle.available}
            >
              {vehicle.available ? (
                <>
                  <Car className="w-5 h-5" />
                  Book Now - ₹{currentPrice.toLocaleString('en-IN')}/day
                </>
              ) : (
                'Unavailable'
              )}
            </Button>
            {onAddToCart && (
              <Button
                variant={isInCart ? "default" : "outline"}
                onClick={() => onAddToCart(vehicle)}
                className="px-6 h-12 gap-2"
                size="lg"
                disabled={!vehicle.available}
              >
                <ShoppingCart className="w-5 h-5" />
                {isInCart ? 'In Cart' : 'Add to Cart'}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => onAddToCompare(vehicle)}
              className="px-6 h-12 gap-2"
              size="lg"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Compare</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Cards Section - Moved outside of tabs */}
      <div className="mt-12">
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-6 text-center">Vehicle Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Safety Features */}
            <Card className="border-green-200 bg-green-50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <Shield className="w-5 h-5" />
                  Safety Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Airbags (6)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>ABS & EBD</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Reverse Camera</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>GPS Tracking</span>
                </div>
              </CardContent>
            </Card>

            {/* Tech Features */}
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Zap className="w-5 h-5" />
                  Technology
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span>Android Auto/CarPlay</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span>Wireless Charging</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Wifi className="w-4 h-4 text-blue-600" />
                  <span>Wi-Fi Hotspot</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Music className="w-4 h-4 text-blue-600" />
                  <span>Premium Audio</span>
                </div>
              </CardContent>
            </Card>

            {/* Awards & Recognition */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-yellow-700">
                  <Award className="w-5 h-5" />
                  Awards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                  <span>Car of the Year 2023</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                  <span>5-Star Safety Rating</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                  <span>Best Fuel Economy</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Enhanced Content Section with Tabs - Reviews First */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 lg:grid-cols-5">
            <TabsTrigger value="reviews" className="gap-2">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Reviews</span>
            </TabsTrigger>
            <TabsTrigger value="specs" className="gap-2">
              <Cog className="w-4 h-4" />
              <span className="hidden sm:inline">Specs</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="similar" className="gap-2">
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Similar</span>
            </TabsTrigger>
            <TabsTrigger value="location" className="gap-2">
              <MapPin className="w-4 h-4" />
              <span className="hidden sm:inline">Pickup</span>
            </TabsTrigger>
          </TabsList>

          {/* Customer Reviews Tab */}
          <TabsContent value="reviews" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Reviews Summary */}
              <div className="lg:col-span-1 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Reviews</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-primary">{vehicle.rating}</div>
                      <div className="flex justify-center gap-1 mt-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        ))}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Based on {reviews.length} reviews
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center gap-2">
                          <span className="text-sm w-3">{rating}</span>
                          <Star className="w-4 h-4 text-yellow-400" />
                          <Progress 
                            value={rating === 5 ? 85 : rating === 4 ? 12 : rating === 3 ? 2 : rating === 2 ? 1 : 0} 
                            className="flex-1 h-2"
                          />
                          <span className="text-sm text-muted-foreground w-8">
                            {rating === 5 ? '85%' : rating === 4 ? '12%' : rating === 3 ? '2%' : rating === 2 ? '1%' : '0%'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Write Review Card */}
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-primary" />
                      Share Your Experience
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {user ? (
                      <div className="space-y-4">
                        {!showReviewForm ? (
                          <Button
                            onClick={() => setShowReviewForm(true)}
                            className="w-full gap-2"
                            size="lg"
                          >
                            <Send className="w-4 h-4" />
                            Write a Review
                          </Button>
                        ) : (
                          <div className="space-y-4">
                            {/* Rating Selection */}
                            <div>
                              <Label className="text-sm font-medium mb-2 block">Your Rating</Label>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewRating(star)}
                                    className="p-1 hover:scale-110 transition-transform"
                                  >
                                    <Star
                                      className={`w-6 h-6 ${
                                        star <= reviewRating
                                          ? 'text-yellow-400 fill-yellow-400'
                                          : 'text-gray-300 hover:text-yellow-300'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Comment Input */}
                            <div>
                              <Label htmlFor="review-comment" className="text-sm font-medium mb-2 block">
                                Your Review
                              </Label>
                              <Textarea
                                id="review-comment"
                                placeholder="Share your experience with this vehicle..."
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                className="min-h-24 resize-none"
                                maxLength={500}
                              />
                              <div className="text-xs text-muted-foreground mt-1 text-right">
                                {reviewComment.length}/500 characters
                              </div>
                            </div>

                            {/* Location Input */}
                            <div>
                              <Label htmlFor="review-location" className="text-sm font-medium mb-2 block">
                                Your Location
                              </Label>
                              <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                  id="review-location"
                                  type="text"
                                  placeholder="e.g., Mumbai, Delhi, Bangalore"
                                  value={reviewLocation}
                                  onChange={(e) => setReviewLocation(e.target.value)}
                                  className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md text-sm"
                                  maxLength={50}
                                />
                              </div>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex gap-2">
                              <Button
                                onClick={handleSubmitReview}
                                disabled={isSubmittingReview || !reviewComment.trim() || !reviewLocation.trim()}
                                className="flex-1 gap-2"
                                size="sm"
                              >
                                {isSubmittingReview ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                    Submitting...
                                  </>
                                ) : (
                                  <>
                                    <Send className="w-4 h-4" />
                                    Submit Review
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={resetReviewForm}
                                disabled={isSubmittingReview}
                                size="sm"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Please log in to write a review and share your experience with this vehicle.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Individual Reviews */}
              <div className="lg:col-span-2 space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <Card key={review.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={review.avatar} alt={review.name} />
                            <AvatarFallback>{review.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">{review.name}</h4>
                                {review.verified && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Verified
                                  </Badge>
                                )}
                                {review.name === user?.name && (
                                  <Badge variant="outline" className="text-xs">
                                    Your Review
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(review.date).toLocaleDateString('en-IN')}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">• {review.location}</span>
                            </div>
                            
                            <p className="text-muted-foreground">{review.comment}</p>
                            
                            <div className="flex items-center gap-4 mt-3">
                              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                                <ThumbsUp className="w-4 h-4" />
                                Helpful (12)
                              </Button>
                              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                                <MessageCircle className="w-4 h-4" />
                                Reply
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="p-12">
                    <div className="text-center">
                      <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold mb-2">No reviews yet</h3>
                      <p className="text-muted-foreground">Be the first to review this vehicle!</p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Detailed Specifications Tab */}
          <TabsContent value="specs" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Engine & Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engine Type</span>
                    <span className="font-medium">{vehicle.specs.engine}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engine Displacement</span>
                    <span className="font-medium">{vehicle.specs.displacement}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Power Output</span>
                    <span className="font-medium">{vehicle.specs.power}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Top Speed</span>
                    <span className="font-medium">{vehicle.specs.topSpeed}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">0-100 kmph</span>
                    <span className="font-medium">{vehicle.specs.acceleration}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fuel Economy</span>
                    <span className="font-medium">{vehicle.specs.fuelConsumption}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transmission</span>
                    <span className="font-medium capitalize">{vehicle.transmission}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fuel Type</span>
                    <span className="font-medium capitalize">{vehicle.fuelType}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Dimensions & Capacity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Seating Capacity</span>
                    <span className="font-medium">{vehicle.seats} Passengers</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Doors</span>
                    <span className="font-medium">{vehicle.doors}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Luggage Space</span>
                    <span className="font-medium">{vehicle.specs.luggage}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Length</span>
                    <span className="font-medium">{vehicle.specs.length}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Width</span>
                    <span className="font-medium">{vehicle.specs.width}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Height</span>
                    <span className="font-medium">{vehicle.specs.height}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ground Clearance</span>
                    <span className="font-medium">{vehicle.specs.groundClearance}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Wheelbase</span>
                    <span className="font-medium">{vehicle.specs.wheelbase}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Kerb Weight</span>
                    <span className="font-medium">{vehicle.specs.kerbWeight}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fuel Tank Capacity</span>
                    <span className="font-medium">{vehicle.specs.fuelTankCapacity}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Additional Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Manufacturing Year</span>
                    <span className="font-medium">{vehicle.manufacturingYear}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Model Year</span>
                    <span className="font-medium">{vehicle.modelYear}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Registration State</span>
                    <span className="font-medium">{vehicle.registrationState}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ownership Type</span>
                    <span className="font-medium capitalize">{vehicle.ownershipType?.replace('-', ' ') || 'N/A'}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tyre Pressure</span>
                    <span className="font-medium">{vehicle.specs.tyrePressure}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Turning Radius</span>
                    <span className="font-medium">{vehicle.specs.turningRadius}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Insurance Valid Till</span>
                    <span className="font-medium">{vehicle.insuranceValid}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">PUC Valid Till</span>
                    <span className="font-medium">{vehicle.pollutionValid}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                  <div className="text-2xl font-bold text-blue-700">{vehicleAnalytics.bookingTrend}</div>
                  <div className="text-sm text-blue-600">Booking Growth</div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-6 text-center">
                  <Clock className="w-8 h-8 mx-auto text-green-600 mb-2" />
                  <div className="text-2xl font-bold text-green-700">{vehicleAnalytics.avgTripDuration}</div>
                  <div className="text-sm text-green-600">Avg Trip Duration</div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-6 text-center">
                  <Heart className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                  <div className="text-2xl font-bold text-purple-700">{vehicleAnalytics.customerSatisfaction}%</div>
                  <div className="text-sm text-purple-600">Customer Satisfaction</div>
                </CardContent>
              </Card>

              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-6 text-center">
                  <Fuel className="w-8 h-8 mx-auto text-orange-600 mb-2" />
                  <div className="text-2xl font-bold text-orange-700">{vehicleAnalytics.fuelEfficiencyRating}/5</div>
                  <div className="text-sm text-orange-600">Fuel Efficiency</div>
                </CardContent>
              </Card>
            </div>

            {/* Popular Booking Times */}
            <Card>
              <CardHeader>
                <CardTitle>Popular Booking Times</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {vehicleAnalytics.popularTimes.map((time, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="font-medium">{time}</span>
                      <Badge variant="secondary">High Demand</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Similar Vehicles Tab */}
          <TabsContent value="similar" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedVehicles.map((relatedVehicle) => (
                <Card key={relatedVehicle.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <div className="relative">
                    <ImageWithFallback
                      src={relatedVehicle.images[0]}
                      alt={relatedVehicle.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    <Badge className={`absolute top-3 left-3 ${categoryColors[relatedVehicle.category]}`}>
                      {relatedVehicle.category.charAt(0).toUpperCase() + relatedVehicle.category.slice(1)}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">{relatedVehicle.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-medium">{relatedVehicle.rating}</span>
                      <span className="text-sm text-muted-foreground">({relatedVehicle.reviews})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold">₹{relatedVehicle.pricePerDay.toLocaleString('en-IN')}/day</div>
                      <Button size="sm" variant="outline">View Details</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Pickup Location Tab */}
          <TabsContent value="location" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-red-500" />
                    Available Pickup Locations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { name: 'IGI Airport Terminal 3', distance: '2 km', time: '5 min', popular: true },
                    { name: 'Connaught Place', distance: '15 km', time: '25 min', popular: true },
                    { name: 'New Delhi Railway Station', distance: '12 km', time: '20 min', popular: false },
                    { name: 'Karol Bagh Metro Station', distance: '10 km', time: '18 min', popular: false },
                    { name: 'India Gate', distance: '18 km', time: '30 min', popular: true }
                  ].map((location, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{location.name}</div>
                          <div className="text-sm text-muted-foreground">{location.distance} • {location.time}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {location.popular && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">Popular</Badge>
                        )}
                        <Button size="sm" variant="outline">Select</Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Location Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                      <div className="text-muted-foreground">Interactive map will load here</div>
                      <Button className="mt-3" size="sm">
                        <Play className="w-4 h-4 mr-2" />
                        View Full Map
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}