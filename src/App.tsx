import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VehicleCard } from './components/VehicleCard';
import { SearchFilters } from './components/SearchFilters';
import { VehicleDetails } from './components/VehicleDetails';
import { VehicleComparison } from './components/VehicleComparison';
import { CartView } from './components/CartView';
import { BookingDetails } from './components/BookingDetails';
import { PaymentDetails } from './components/PaymentDetailsSimple';
import { BookingProgressBar } from './components/BookingProgressBar';
import { BookingConfirmation } from './components/BookingConfirmation';
import { HeroSearch } from './components/HeroSearch';
import { MapView } from './components/MapView';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { AuthModals } from './components/AuthModals';
import { BottomNavigation } from './components/BottomNavigation';
import { ProfilePage } from './components/ProfilePage';
import { SupportPage } from './components/SupportPage';
import { RideAssistant } from './components/RideAssistant';
import { ExtrasAddons } from './components/ExtrasAddons';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Input } from './components/ui/input';
import { mockVehicles } from './data/vehicles';
import { Vehicle, SearchFilters as SearchFiltersType, BookingDetails as BookingDetailsType } from './types/vehicle';
import { Car, Search, Menu, Phone, Mail, Users, LogIn, UserPlus, X, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Toaster } from './components/ui/sonner';

type ViewMode = 'search' | 'details' | 'comparison' | 'cart' | 'booking' | 'addons' | 'payment' | 'confirmation' | 'profile' | 'support';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentView, setCurrentView] = useState<ViewMode>('search');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [compareVehicles, setCompareVehicles] = useState<Vehicle[]>([]);
  const [cartVehicles, setCartVehicles] = useState<Vehicle[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMap, setShowMap] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [showHero, setShowHero] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNavbarSearch, setShowNavbarSearch] = useState(false);
  const [navbarSearchQuery, setNavbarSearchQuery] = useState('');
  
  const [filters, setFilters] = useState<SearchFiltersType>({
    category: [],
    priceRange: [0, 15000],
    transmission: [],
    fuelType: [],
    features: [],
    rentalType: []
  });

  const [bookingDetails, setBookingDetails] = useState<BookingDetailsType>({
    vehicle: null,
    rentalType: 'self-drive',
    pickupDate: null,
    dropoffDate: null,
    pickupTime: '10:00',
    dropoffTime: '10:00',
    pickupLocation: '',
    dropoffLocation: ''
  });

  const [bookingStep, setBookingStep] = useState(0); // 0: details, 1: addons, 2: payment, 3: confirmation
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  // Filter and sort vehicles with optimized filtering and memoization
  const filteredVehicles = useMemo(() => {
    // Use early return optimization and avoid unnecessary operations
    let filtered = mockVehicles;

    // Apply filters in order of selectivity (most selective first)
    if (filters.category.length > 0) {
      filtered = filtered.filter(vehicle => filters.category.includes(vehicle.category));
    }

    if (filters.transmission.length > 0) {
      filtered = filtered.filter(vehicle => filters.transmission.includes(vehicle.transmission));
    }

    if (filters.fuelType.length > 0) {
      filtered = filtered.filter(vehicle => filters.fuelType.includes(vehicle.fuelType));
    }

    if (filters.rentalType.length > 0) {
      filtered = filtered.filter(vehicle => 
        filters.rentalType.some(rentalType => 
          vehicle.optimalFor === rentalType || vehicle.optimalFor === 'both'
        )
      );
    }

    // Price range filter
    filtered = filtered.filter(vehicle => 
      vehicle.pricePerDay >= filters.priceRange[0] && 
      vehicle.pricePerDay <= filters.priceRange[1]
    );

    // Features filter (most expensive, do last)
    if (filters.features.length > 0) {
      const normalizedFeatures = filters.features.map(f => f.toLowerCase().replace('-', ' '));
      filtered = filtered.filter(vehicle =>
        normalizedFeatures.some(feature => 
          vehicle.features.some(vehicleFeature => 
            vehicleFeature.toLowerCase().includes(feature)
          )
        )
      );
    }

    // Sort with stable sorting
    const sortedFiltered = [...filtered];
    switch (sortBy) {
      case 'price-low':
        return sortedFiltered.sort((a, b) => a.pricePerDay - b.pricePerDay);
      case 'price-high':
        return sortedFiltered.sort((a, b) => b.pricePerDay - a.pricePerDay);
      case 'rating':
        return sortedFiltered.sort((a, b) => b.rating - a.rating);
      case 'popular':
        return sortedFiltered.sort((a, b) => b.reviews - a.reviews);
      default:
        return sortedFiltered;
    }
  }, [filters, sortBy]);

  const handleVehicleSelect = useCallback((vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setCurrentView('details');
  }, []);

  const handleAddToCompare = useCallback((vehicle: Vehicle) => {
    if (compareVehicles.find(v => v.id === vehicle.id)) {
      setCompareVehicles(compareVehicles.filter(v => v.id !== vehicle.id));
    } else if (compareVehicles.length < 3) {
      setCompareVehicles([...compareVehicles, vehicle]);
    }
  }, [compareVehicles]);

  const handleRemoveFromCompare = useCallback((vehicleId: string) => {
    setCompareVehicles(compareVehicles.filter(v => v.id !== vehicleId));
  }, [compareVehicles]);

  const handleClearComparison = useCallback(() => {
    setCompareVehicles([]);
  }, []);

  const handleAddToCart = useCallback((vehicle: Vehicle) => {
    if (cartVehicles.find(v => v.id === vehicle.id)) {
      setCartVehicles(cartVehicles.filter(v => v.id !== vehicle.id));
      toast.success(`${vehicle.name} removed from cart`);
    } else {
      setCartVehicles([...cartVehicles, vehicle]);
      toast.success(`${vehicle.name} added to cart`);
    }
  }, [cartVehicles]);

  const handleRemoveFromCart = useCallback((vehicleId: string) => {
    const vehicle = cartVehicles.find(v => v.id === vehicleId);
    setCartVehicles(cartVehicles.filter(v => v.id !== vehicleId));
    if (vehicle) {
      toast.success(`${vehicle.name} removed from cart`);
    }
  }, [cartVehicles]);

  const handleClearCart = useCallback(() => {
    setCartVehicles([]);
    toast.success('Cart cleared');
  }, []);

  const handleCartCheckout = useCallback(() => {
    if (cartVehicles.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!user) {
      toast.error('Please log in to proceed with booking');
      setIsLoginOpen(true);
      return;
    }
    // For multiple vehicles, we'll use the first one as primary for now
    // In a real app, you might handle multi-vehicle bookings differently
    handleBookNow(cartVehicles[0]);
    toast.info('Proceeding with first vehicle in cart. Multi-vehicle booking coming soon!');
  }, [cartVehicles, user]);

  const handleBookNow = (vehicle: Vehicle, options?: { rentalType: 'self-drive' | 'with-driver'; selectedVariant?: any }) => {
    setBookingDetails({
      ...bookingDetails,
      vehicle,
      rentalType: options?.rentalType || 'self-drive',
      selectedVariant: options?.selectedVariant
    });
    setBookingStep(0); // Start at booking details step
    setCurrentView('booking');
  };

  const handleProceedToAddons = () => {
    if (!user) {
      toast.error('Please log in to complete your booking');
      setIsLoginOpen(true);
      return;
    }
    setBookingStep(1); // Move to addons step
    setCurrentView('addons');
  };

  const handleProceedToPayment = (addons?: string[]) => {
    if (addons) {
      setSelectedAddons(addons);
    }
    setBookingStep(2); // Move to payment step
    setCurrentView('payment');
  };

  const handleSkipAddons = () => {
    setSelectedAddons([]);
    setBookingStep(2); // Skip to payment step
    setCurrentView('payment');
  };

  const handleConfirmPayment = () => {
    // In a real app, this would process payment
    setBookingStep(3); // Move to confirmation step
    setCurrentView('confirmation');
    toast.success('Payment successful! Your booking is confirmed.');
  };

  const handleBookingComplete = () => {
    // Reset to search view
    setCurrentView('search');
    setShowHero(true);
    setBookingStep(0);
    setBookingDetails({
      vehicle: null,
      rentalType: 'self-drive',
      pickupDate: null,
      dropoffDate: null,
      pickupTime: '10:00',
      dropoffTime: '10:00',
      pickupLocation: '',
      dropoffLocation: ''
    });
  };

  const handleBackFromPayment = () => {
    setBookingStep(1);
    setCurrentView('addons');
  };

  const handleBackFromAddons = () => {
    setBookingStep(0);
    setCurrentView('booking');
  };

  const handleBookNowWithAuth = (vehicle: Vehicle, options?: { rentalType: 'self-drive' | 'with-driver'; selectedVariant?: any }) => {
    if (!user) {
      toast.error('Please log in to book a vehicle');
      setIsLoginOpen(true);
      return;
    }
    handleBookNow(vehicle, options);
  };

  const handleAuthSuccess = (userData: { name: string; email: string }) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('search');
    toast.success('You have been logged out successfully');
  };

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  const handleBottomNavChange = useCallback((view: string) => {
    if (view === 'profile' && !user) {
      setIsLoginOpen(true);
      return;
    }
    setCurrentView(view as ViewMode);
    if (view === 'search') {
      setShowHero(true);
    }
  }, [user]);

  const handleHeroSearch = useCallback((searchParams: any) => {
    // Hide hero after search
    setShowHero(false);
    // Scroll to results
    setTimeout(() => {
      const resultsSection = document.getElementById('search-results');
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  }, []);

  const handleNavbarSearchToggle = useCallback(() => {
    setShowNavbarSearch(!showNavbarSearch);
    setNavbarSearchQuery('');
  }, [showNavbarSearch]);

  const handleNavbarSearch = useCallback((query: string) => {
    setNavbarSearchQuery(query);
    // If we have a search query, navigate to search view and apply filters
    if (query.trim()) {
      // Apply search to filters
      const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
      
      // Auto-detect category from search terms
      const categoryTerms = {
        compact: ['compact', 'small', 'city', 'hatchback'],
        sedan: ['sedan', 'car', 'comfortable'],
        suv: ['suv', 'big', 'family', 'large', 'spacious'],
        luxury: ['luxury', 'premium', 'bmw', 'mercedes', 'audi'],
        electric: ['electric', 'ev', 'hybrid', 'eco']
      };

      let detectedCategories: string[] = [];
      searchTerms.forEach(term => {
        Object.entries(categoryTerms).forEach(([category, keywords]) => {
          if (keywords.some(keyword => keyword.includes(term) || term.includes(keyword))) {
            if (!detectedCategories.includes(category)) {
              detectedCategories.push(category);
            }
          }
        });
      });

      // Auto-detect transmission
      const transmissionTerms = ['automatic', 'manual', 'auto'];
      let detectedTransmission: string[] = [];
      searchTerms.forEach(term => {
        if (term.includes('automatic') || term.includes('auto')) {
          detectedTransmission = ['automatic'];
        } else if (term.includes('manual')) {
          detectedTransmission = ['manual'];
        }
      });

      // Auto-detect fuel type
      const fuelTerms = ['petrol', 'diesel', 'electric', 'hybrid', 'cng'];
      let detectedFuelType: string[] = [];
      searchTerms.forEach(term => {
        fuelTerms.forEach(fuel => {
          if (term.includes(fuel)) {
            if (!detectedFuelType.includes(fuel)) {
              detectedFuelType.push(fuel);
            }
          }
        });
      });

      // Apply detected filters
      setFilters(prev => ({
        ...prev,
        category: detectedCategories.length > 0 ? detectedCategories : prev.category,
        transmission: detectedTransmission.length > 0 ? detectedTransmission : prev.transmission,
        fuelType: detectedFuelType.length > 0 ? detectedFuelType : prev.fuelType
      }));

      // Navigate to search if not already there
      if (currentView !== 'search') {
        setCurrentView('search');
        setShowHero(false);
      }
    }
  }, [currentView]);

  // Search vehicles based on navbar query
  const searchFilteredVehicles = useMemo(() => {
    if (!navbarSearchQuery.trim()) return filteredVehicles;
    
    const query = navbarSearchQuery.toLowerCase();
    return filteredVehicles.filter(vehicle => 
      vehicle.name.toLowerCase().includes(query) ||
      vehicle.category.toLowerCase().includes(query) ||
      vehicle.fuelType.toLowerCase().includes(query) ||
      vehicle.transmission.toLowerCase().includes(query) ||
      vehicle.features.some(feature => feature.toLowerCase().includes(query))
    );
  }, [filteredVehicles, navbarSearchQuery]);

  const renderHeader = () => (
    <header className="border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <motion.div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              setCurrentView('search');
              setShowHero(true);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="bg-primary p-2.5 rounded-xl shadow-lg">
              <Car className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-primary tracking-tight">CarRental</h1>
              <p className="text-xs text-muted-foreground hidden sm:block leading-tight">Premium Car Rental Service</p>
            </div>
          </motion.div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-1">
              <Button
                variant={showNavbarSearch ? 'default' : 'ghost'}
                onClick={handleNavbarSearchToggle}
                className="gap-2 px-4 h-9"
                size="sm"
              >
                {showNavbarSearch ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span className="hidden lg:inline">
                  {showNavbarSearch ? 'Close Search' : 'Search Cars'}
                </span>
                <span className="lg:hidden">
                  {showNavbarSearch ? 'Close' : 'Search'}
                </span>
              </Button>
              <Button
                variant={currentView === 'comparison' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('comparison')}
                className="gap-2 px-4 h-9 relative"
                size="sm"
                disabled={compareVehicles.length === 0}
              >
                <span className="hidden lg:inline">Compare</span>
                <span className="lg:hidden">Compare</span>
                {compareVehicles.length > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs h-5">
                    {compareVehicles.length}
                  </Badge>
                )}
              </Button>
              <Button
                variant={currentView === 'cart' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('cart')}
                className="gap-2 px-4 h-9 relative"
                size="sm"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden lg:inline">Cart</span>
                {cartVehicles.length > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs h-5">
                    {cartVehicles.length}
                  </Badge>
                )}
              </Button>
              <Button 
                variant={currentView === 'support' ? 'default' : 'ghost'} 
                onClick={() => setCurrentView('support')}
                className="gap-2 px-4 h-9"
                size="sm"
              >
                <Phone className="w-4 h-4" />
                <span>Support</span>
              </Button>
            </div>

            {/* Auth Section */}
            <div className="flex items-center gap-3 pl-6 border-l border-border">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground">
                    Welcome back, <span className="font-medium text-foreground">{user.name.split(' ')[0]}</span>
                  </div>
                  <Button
                    variant={currentView === 'profile' ? 'default' : 'outline'}
                    onClick={() => setCurrentView('profile')}
                    className="gap-2 px-4 bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
                    size="sm"
                  >
                    <Users className="w-4 h-4" />
                    Profile
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => setIsLoginOpen(true)}
                    className="gap-2 px-4 text-foreground hover:bg-secondary hover:text-primary"
                    size="sm"
                  >
                    <LogIn className="w-4 h-4" />
                    Login
                  </Button>
                  <Button
                    onClick={() => setIsSignupOpen(true)}
                    className="gap-2 px-4 bg-primary hover:bg-primary/90 text-primary-foreground"
                    size="sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                className="w-10 h-10 p-0"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <motion.div
                  animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.div>
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              className="md:hidden mt-4 pt-4 border-t border-border/60"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <nav className="space-y-1">
                {/* Main Navigation */}
                <div className="space-y-1">
                  <Button
                    variant={showNavbarSearch ? 'default' : 'ghost'}
                    onClick={() => {
                      handleNavbarSearchToggle();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start gap-3 h-12 px-4"
                    size="lg"
                  >
                    {showNavbarSearch ? (
                      <>
                        <X className="w-5 h-5" />
                        <span>Close Search</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        <span>Search Cars</span>
                      </>
                    )}
                  </Button>
                  <Button
                    variant={currentView === 'comparison' ? 'default' : 'ghost'}
                    onClick={() => {
                      setCurrentView('comparison');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start gap-3 h-12 px-4"
                    size="lg"
                    disabled={compareVehicles.length === 0}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex items-center gap-3">
                        <Search className="w-5 h-5" />
                        <span>Compare Cars</span>
                      </div>
                      {compareVehicles.length > 0 && (
                        <Badge variant="secondary" className="ml-auto">
                          {compareVehicles.length}
                        </Badge>
                      )}
                    </div>
                  </Button>
                  <Button
                    variant={currentView === 'cart' ? 'default' : 'ghost'}
                    onClick={() => {
                      setCurrentView('cart');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start gap-3 h-12 px-4"
                    size="lg"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex items-center gap-3">
                        <ShoppingCart className="w-5 h-5" />
                        <span>Cart</span>
                      </div>
                      {cartVehicles.length > 0 && (
                        <Badge variant="secondary" className="ml-auto">
                          {cartVehicles.length}
                        </Badge>
                      )}
                    </div>
                  </Button>
                  <Button 
                    variant={currentView === 'support' ? 'default' : 'ghost'}
                    onClick={() => {
                      setCurrentView('support');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start gap-3 h-12 px-4"
                    size="lg"
                  >
                    <Phone className="w-5 h-5" />
                    <span>Support</span>
                  </Button>
                </div>

                {/* Divider */}
                <div className="py-2">
                  <div className="border-t border-border/60"></div>
                </div>

                {/* User Section */}
                <div className="space-y-1">
                  {user ? (
                    <>
                      <div className="px-4 py-3 bg-muted/50 rounded-lg mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium text-sm">{user.name}</div>
                            <div className="text-xs text-muted-foreground">{user.email}</div>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant={currentView === 'profile' ? 'default' : 'ghost'}
                        onClick={() => {
                          setCurrentView('profile');
                          setMobileMenuOpen(false);
                        }}
                        className="w-full justify-start gap-3 h-12 px-4"
                        size="lg"
                      >
                        <Users className="w-5 h-5" />
                        <span>My Profile</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full justify-start gap-3 h-12 px-4 text-destructive hover:text-destructive hover:bg-destructive/10"
                        size="lg"
                      >
                        <LogIn className="w-5 h-5" />
                        <span>Logout</span>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        variant="ghost" 
                        onClick={() => {
                          setIsLoginOpen(true);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full justify-start gap-3 h-12 px-4"
                        size="lg"
                      >
                        <LogIn className="w-5 h-5" />
                        <span>Login</span>
                      </Button>
                      <Button 
                        onClick={() => {
                          setIsSignupOpen(true);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full justify-start gap-3 h-12 px-4"
                        size="lg"
                      >
                        <UserPlus className="w-5 h-5" />
                        <span>Sign Up</span>
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navbar Search Bar */}
        <AnimatePresence>
          {showNavbarSearch && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="border-t border-border bg-background/95 backdrop-blur-sm"
            >
              <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="max-w-2xl mx-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Search by car name, type, fuel, transmission..."
                      value={navbarSearchQuery}
                      onChange={(e) => handleNavbarSearch(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 h-12 rounded-xl text-base"
                      autoFocus
                    />
                    {navbarSearchQuery && (
                      <button
                        onClick={() => {
                          setNavbarSearchQuery('');
                          handleNavbarSearch('');
                        }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-muted rounded-full transition-colors"
                      >
                        <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                  
                  {/* Search Suggestions/Results */}
                  {navbarSearchQuery.trim() && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 bg-card border border-border rounded-xl shadow-lg"
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-medium text-sm text-muted-foreground">
                            Search Results
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            {searchFilteredVehicles.length} vehicles found
                          </span>
                        </div>
                        
                        {searchFilteredVehicles.length > 0 ? (
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {searchFilteredVehicles.slice(0, 5).map((vehicle) => (
                              <button
                                key={vehicle.id}
                                onClick={() => {
                                  handleVehicleSelect(vehicle);
                                  setShowNavbarSearch(false);
                                  setNavbarSearchQuery('');
                                }}
                                className="w-full flex items-center gap-3 p-3 hover:bg-muted rounded-lg transition-colors text-left"
                              >
                                <div className="w-12 h-8 bg-muted rounded overflow-hidden flex-shrink-0">
                                  <img
                                    src={vehicle.image}
                                    alt={vehicle.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-sm truncate">
                                    {vehicle.name}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {vehicle.category} • ₹{vehicle.pricePerDay.toLocaleString('en-IN')}/day
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-primary">
                                    View
                                  </div>
                                </div>
                              </button>
                            ))}
                            
                            {searchFilteredVehicles.length > 5 && (
                              <button
                                onClick={() => {
                                  setCurrentView('search');
                                  setShowHero(false);
                                  setShowNavbarSearch(false);
                                }}
                                className="w-full p-3 text-center text-sm text-primary hover:bg-primary/5 rounded-lg transition-colors"
                              >
                                View all {searchFilteredVehicles.length} results
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No vehicles found</p>
                            <p className="text-xs">Try searching with different keywords</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );

  const renderSearchView = () => (
    <div>
      {/* Hero Section */}
      {showHero && (
        <HeroSearch 
          onSearch={handleHeroSearch}
          onFiltersChange={setFilters}
        />
      )}

      {/* Search Results Section */}
      <div id="search-results" className="max-w-7xl mx-auto px-4 py-6 pb-24">
        {!showHero && (
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Available Rental Cars</h2>
            <p className="text-muted-foreground">Choose from our wide selection of vehicles for your next trip</p>
          </div>
        )}

        {/* Quick Rental Type Selection */}
        <div className="mb-6">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant={filters.rentalType.includes('self-drive') ? 'default' : 'outline'}
              onClick={() => {
                const newRentalTypes = filters.rentalType.includes('self-drive')
                  ? filters.rentalType.filter(r => r !== 'self-drive')
                  : filters.rentalType.includes('with-driver')
                    ? ['self-drive']
                    : [...filters.rentalType, 'self-drive'];
                setFilters({ ...filters, rentalType: newRentalTypes });
              }}
              className="gap-2 min-w-[160px] h-12"
              size="lg"
            >
              <Car className="w-5 h-5" />
              <span>Self Drive Cars</span>
              <Badge variant="secondary" className="ml-2 bg-secondary text-secondary-foreground">
                {mockVehicles.filter(v => v.optimalFor === 'self-drive' || v.optimalFor === 'both').length}
              </Badge>
            </Button>
            <Button
              variant={filters.rentalType.includes('with-driver') ? 'default' : 'outline'}
              onClick={() => {
                const newRentalTypes = filters.rentalType.includes('with-driver')
                  ? filters.rentalType.filter(r => r !== 'with-driver')
                  : filters.rentalType.includes('self-drive')
                    ? ['with-driver']
                    : [...filters.rentalType, 'with-driver'];
                setFilters({ ...filters, rentalType: newRentalTypes });
              }}
              className="gap-2 min-w-[160px] h-12"
              size="lg"
            >
              <Users className="w-5 h-5" />
              <span>With Driver Cars</span>
              <Badge variant="secondary" className="ml-2 bg-secondary text-secondary-foreground">
                {mockVehicles.filter(v => v.optimalFor === 'with-driver' || v.optimalFor === 'both').length}
              </Badge>
            </Button>
          </div>
          {filters.rentalType.length > 0 && (
            <div className="text-center mt-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setFilters({ ...filters, rentalType: [] })}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              >
                Show All Rental Types ({mockVehicles.length} total vehicles)
              </Button>
            </div>
          )}
        </div>

        <SearchFilters
          filters={filters}
          onFiltersChange={setFilters}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          showMap={showMap}
          onMapToggle={() => setShowMap(!showMap)}
        />

        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {(navbarSearchQuery ? searchFilteredVehicles : filteredVehicles).length} vehicle{(navbarSearchQuery ? searchFilteredVehicles : filteredVehicles).length !== 1 ? 's' : ''} found
            {navbarSearchQuery && (
              <span className="ml-2 text-primary">
                (searching for "{navbarSearchQuery}")
                <button
                  onClick={() => {
                    setNavbarSearchQuery('');
                    setShowNavbarSearch(false);
                  }}
                  className="ml-2 text-xs underline hover:no-underline"
                >
                  Clear search
                </button>
              </span>
            )}
          </div>
          {showMap && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowMap(false)}
            >
              Hide Map
            </Button>
          )}
        </div>

        {/* Map View */}
        {showMap && (
          <div className="mb-8">
            <MapView
              vehicles={filteredVehicles}
              onVehicleSelect={handleVehicleSelect}
              selectedVehicle={selectedVehicle}
            />
          </div>
        )}

        {/* Vehicle Results */}
        {(navbarSearchQuery ? searchFilteredVehicles : filteredVehicles).length === 0 ? (
          <div className="text-center py-12">
            <div className="text-xl font-semibold mb-2">No vehicles found</div>
            <div className="text-muted-foreground mb-4">
              Try adjusting your filters to see more results
            </div>
            <Button onClick={() => setFilters({
              category: [],
              priceRange: [0, 15000],
              transmission: [],
              fuelType: [],
              features: [],
              rentalType: []
            })}>
              Clear All Filters
            </Button>
          </div>
        ) : showMap ? (
          // When map is shown, display results in a sidebar layout
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {(navbarSearchQuery ? searchFilteredVehicles : filteredVehicles).slice(0, 9).map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onSelect={handleVehicleSelect}
                onCompare={handleAddToCompare}
                onAddToCart={handleAddToCart}
                isComparing={compareVehicles.some(v => v.id === vehicle.id)}
                isInCart={cartVehicles.some(v => v.id === vehicle.id)}
                layout="grid"
                selectedRentalType={filters.rentalType}
              />
            ))}
          </div>
        ) : (
          // Standard grid/list view with performance optimization
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {(navbarSearchQuery ? searchFilteredVehicles : filteredVehicles).map((vehicle) => (
              <VehicleCard
                key={`${vehicle.id}-${viewMode}`}
                vehicle={vehicle}
                onSelect={handleVehicleSelect}
                onCompare={handleAddToCompare}
                onAddToCart={handleAddToCart}
                isComparing={compareVehicles.some(v => v.id === vehicle.id)}
                isInCart={cartVehicles.some(v => v.id === vehicle.id)}
                layout={viewMode}
                selectedRentalType={filters.rentalType}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'search':
        return renderSearchView();
      case 'details':
        return selectedVehicle ? (
          <VehicleDetails
            vehicle={selectedVehicle}
            onBack={() => setCurrentView('search')}
            onBookNow={handleBookNowWithAuth}
            onAddToCompare={handleAddToCompare}
            onAddToCart={handleAddToCart}
            isInCart={cartVehicles.some(v => v.id === selectedVehicle.id)}
            user={user}
          />
        ) : null;
      case 'comparison':
        return (
          <div className="max-w-7xl mx-auto px-4 py-6 pb-24">
            <VehicleComparison
              vehicles={compareVehicles}
              onRemove={handleRemoveFromCompare}
              onClear={handleClearComparison}
              onBookVehicle={handleBookNowWithAuth}
            />
          </div>
        );
      case 'cart':
        return (
          <CartView
            vehicles={cartVehicles}
            onBack={() => setCurrentView('search')}
            onRemove={handleRemoveFromCart}
            onClear={handleClearCart}
            onCheckout={handleCartCheckout}
            onViewDetails={handleVehicleSelect}
          />
        );
      case 'booking':
        return (
          <div className="pb-24">
            <div className="max-w-6xl mx-auto px-4 py-6 mb-6">
              <BookingProgressBar currentStep={bookingStep} />
            </div>
            <BookingDetails
              bookingDetails={bookingDetails}
              onBack={() => setCurrentView(selectedVehicle ? 'details' : 'search')}
              onBookingChange={setBookingDetails}
              onConfirmBooking={handleProceedToAddons}
            />
          </div>
        );
      case 'addons':
        return (
          <div className="pb-24">
            <div className="max-w-6xl mx-auto px-4 py-6 mb-6">
              <BookingProgressBar currentStep={bookingStep} />
            </div>
            <ExtrasAddons
              bookingDetails={bookingDetails}
              onBack={handleBackFromAddons}
              onContinue={handleProceedToPayment}
              onSkip={handleSkipAddons}
            />
          </div>
        );
      case 'payment':
        return (
          <div className="pb-24">
            <div className="max-w-6xl mx-auto px-4 py-6 mb-6">
              <BookingProgressBar currentStep={bookingStep} />
            </div>
            <PaymentDetails
              bookingDetails={bookingDetails}
              selectedAddons={selectedAddons}
              onBack={handleBackFromPayment}
              onConfirmPayment={handleConfirmPayment}
            />
          </div>
        );
      case 'confirmation':
        return (
          <div className="pb-24">
            <div className="max-w-6xl mx-auto px-4 py-6 mb-6">
              <BookingProgressBar currentStep={bookingStep} />
            </div>
            <BookingConfirmation bookingDetails={bookingDetails} />
          </div>
        );
      case 'profile':
        return (
          <ProfilePage 
            user={user} 
            onLogout={handleLogout}
          />
        );
      case 'support':
        return <SupportPage />;
      default:
        return renderSearchView();
    }
  };

  // Auto redirect from confirmation after 10 seconds
  useEffect(() => {
    if (currentView === 'confirmation') {
      const timer = setTimeout(handleBookingComplete, 10000);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

  // Show splash screen first
  if (showSplash) {
    return (
      <AnimatePresence>
        <SplashScreen onAnimationComplete={handleSplashComplete} />
      </AnimatePresence>
    );
  }

  return (
    <ErrorBoundary onReset={() => window.location.reload()}>
      <div className="min-h-screen bg-background flex flex-col">
        {renderHeader()}
        <main className="flex-1 relative">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </main>
        
        {/* Mobile Bottom Navigation */}
        <BottomNavigation
          currentView={currentView}
          onViewChange={handleBottomNavChange}
          compareCount={compareVehicles.length}
          cartCount={cartVehicles.length}
          isAuthenticated={!!user}
        />

        {/* Auth Modals */}
        <AuthModals
          isLoginOpen={isLoginOpen}
          isSignupOpen={isSignupOpen}
          onLoginClose={() => setIsLoginOpen(false)}
          onSignupClose={() => setIsSignupOpen(false)}
          onSwitchToSignup={() => {
            setIsLoginOpen(false);
            setIsSignupOpen(true);
          }}
          onSwitchToLogin={() => {
            setIsSignupOpen(false);
            setIsLoginOpen(true);
          }}
          onAuthSuccess={handleAuthSuccess}
        />

        {/* Ride AI Assistant */}
        <RideAssistant 
          currentView={currentView}
          user={user}
          cartCount={cartVehicles.length}
          compareCount={compareVehicles.length}
        />

        <Footer />
        <Toaster />
      </div>
    </ErrorBoundary>
  );
}