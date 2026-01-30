import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  Sparkles, 
  Heart,
  HelpCircle,
  Car,
  Search,
  ShoppingCart,
  CreditCard,
  User,
  MapPin,
  Star,
  Phone
} from 'lucide-react';

interface RideAssistantProps {
  currentView: string;
  user: { name: string; email: string } | null;
  cartCount: number;
  compareCount: number;
}

interface Message {
  id: string;
  type: 'user' | 'ride';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: string;
}

export function RideAssistant({ currentView, user, cartCount, compareCount }: RideAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const [assistantMood, setAssistantMood] = useState<'helpful' | 'excited' | 'professional'>('helpful');

  // Contextual quick actions based on current view
  const getQuickActions = useCallback((): QuickAction[] => {
    switch (currentView) {
      case 'search':
        return [
          { id: 'search-help', label: 'How to search cars?', icon: Search, action: 'search_help' },
          { id: 'filters-help', label: 'Using filters', icon: HelpCircle, action: 'filters_help' },
          { id: 'compare-help', label: 'Compare vehicles', icon: Car, action: 'compare_help' }
        ];
      case 'details':
        return [
          { id: 'booking-help', label: 'How to book?', icon: CreditCard, action: 'booking_help' },
          { id: 'specs-help', label: 'Understanding specs', icon: HelpCircle, action: 'specs_help' },
          { id: 'reviews-help', label: 'Reading reviews', icon: Star, action: 'reviews_help' }
        ];
      case 'cart':
        return [
          { id: 'cart-help', label: 'Cart options', icon: ShoppingCart, action: 'cart_help' },
          { id: 'checkout-help', label: 'Checkout process', icon: CreditCard, action: 'checkout_help' }
        ];
      case 'booking':
        return [
          { id: 'booking-process', label: 'Booking steps', icon: CreditCard, action: 'booking_process' },
          { id: 'pickup-help', label: 'Pickup locations', icon: MapPin, action: 'pickup_help' }
        ];
      default:
        return [
          { id: 'getting-started', label: 'Getting started', icon: Car, action: 'getting_started' },
          { id: 'contact-support', label: 'Contact support', icon: Phone, action: 'contact_support' }
        ];
    }
  }, [currentView]);

  // Get contextual greeting based on current view and user state
  const getContextualGreeting = useCallback((): Message => {
    const userName = user?.name?.split(' ')[0] || 'there';
    let content = '';
    let suggestions: string[] = [];

    switch (currentView) {
      case 'search':
        content = `Hey ${userName}! 🚗 I'm Ride, your friendly car rental companion. Ready to find your perfect ride? I can help you discover amazing vehicles, compare options, and even suggest the best deals!`;
        suggestions = ['Show me luxury cars', 'Find automatic cars under ₹5000', 'Best cars for family trips', 'What are today\'s special offers?'];
        break;
      case 'details':
        content = `Great choice! 🌟 I can help you understand the vehicle details, specifications, and guide you through the booking process. What would you like to know?`;
        suggestions = ['Explain the specifications', 'How to book this car?', 'Is this good for long trips?'];
        break;
      case 'cart':
        content = `Nice selection! 🛒 You have ${cartCount} vehicle${cartCount !== 1 ? 's' : ''} in your cart. Ready to proceed with booking, or need help with anything else?`;
        suggestions = ['How to checkout?', 'Can I modify my cart?', 'What are the payment options?'];
        break;
      case 'booking':
        content = `Almost there! 📝 I'm here to help you complete your booking smoothly. Any questions about the booking process?`;
        suggestions = ['Pickup location help', 'Payment methods', 'Booking confirmation details'];
        break;
      case 'profile':
        content = `Welcome to your profile! 👤 Here you can manage your bookings, preferences, and account settings. Need help with anything?`;
        suggestions = ['Update profile info', 'View booking history', 'Account security'];
        break;
      default:
        content = `Hello ${userName}! 👋 I'm Ride, your personal car rental buddy. I'm here to make your car booking experience smooth and enjoyable! Need help with anything?`;
        suggestions = ['Find a car', 'How does booking work?', 'What are your best deals?', 'Tell me about extra services'];
    }

    return {
      id: 'greeting-' + Date.now(),
      type: 'ride',
      content,
      timestamp: new Date(),
      suggestions
    };
  }, [currentView, user, cartCount]);

  // Initialize with contextual greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([getContextualGreeting()]);
    }
  }, [isOpen, messages.length, getContextualGreeting]);

  // Update greeting when view changes and chat is open
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      setMessages([getContextualGreeting()]);
    }
  }, [currentView]);

  // Show pulse animation periodically
  useEffect(() => {
    if (!isOpen) {
      const interval = setInterval(() => {
        setShowPulse(true);
        setTimeout(() => setShowPulse(false), 2000);
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const handleQuickAction = (action: string) => {
    const responses: Record<string, string> = {
      search_help: "🔍 To search for cars: Use the search bar at the top, apply filters like price range, fuel type, and transmission. You can also use quick rental type buttons to filter by 'Self Drive' or 'With Driver' options!",
      filters_help: "🎛️ Filters help you narrow down options! Use category (sedan, SUV, etc.), price range slider, transmission type, and features. The rental type filter is especially useful - choose 'Self Drive' for independent trips or 'With Driver' for guided journeys.",
      compare_help: "⚖️ To compare vehicles: Click the 'Compare' button on any car card (up to 3 cars). Then view side-by-side comparisons of specs, prices, and features in the comparison page. Perfect for making informed decisions!",
      booking_help: "📅 To book a car: Select your dates, pickup/drop-off locations, choose rental type (self-drive or with driver), review pricing, and proceed to payment. Don't forget to have your documents ready!",
      specs_help: "📊 Vehicle specs explained: Engine displacement (CC) shows power, fuel consumption indicates efficiency, transmission type affects driving style, and seating capacity determines passenger comfort. Higher ratings mean better customer satisfaction!",
      reviews_help: "⭐ Reading reviews: Check overall rating, read recent comments, look for feedback about cleanliness, performance, and service quality. Reviews from verified users are most reliable!",
      cart_help: "🛒 Cart features: Add multiple vehicles to compare total costs, modify rental types (self-drive vs with driver), remove unwanted items, and proceed to bulk checkout. Perfect for group bookings!",
      checkout_help: "💳 Checkout process: Review cart items, confirm dates and locations, enter customer details, choose payment method, and complete booking. You'll receive confirmation via email and SMS!",
      booking_process: "📋 Booking steps: 1) Select vehicle and dates 2) Choose pickup/drop-off locations 3) Provide driver details 4) Review and confirm 5) Make payment 6) Receive confirmation. Simple and secure!",
      pickup_help: "📍 Pickup locations: We have multiple convenient locations across the city. Choose from airports, hotels, or city centers. Some locations offer 24/7 service. Distance and timing details are provided for each location!",
      getting_started: "🚀 Getting started: Browse our vehicle collection, use filters to find your perfect match, compare options, add to cart, and book! Create an account for faster checkout and booking history tracking.",
      contact_support: "📞 Need human help? Contact our 24/7 support team at +91-9876543210 or email support@carrental.com. We're also available on WhatsApp for instant assistance!",
      extra_services: "🛡️ Extra services available: GPS navigation (₹100/day), child safety seats (₹150/day), additional driver coverage (₹200/day), roadside assistance (₹300/booking), and premium insurance (₹500/day). These can be added during checkout!",
      special_offers: "🎉 Current offers: Weekend discounts up to 20%, long-term rental packages, corporate rates, and loyalty program benefits. First-time users get 10% off! Student discounts also available."
    };

    const response = responses[action] || "I'd be happy to help! Can you tell me more about what you need assistance with?";
    
    addMessage('user', `Help with: ${action.replace('_', ' ')}`);
    setTimeout(() => {
      addMessage('ride', response);
      // Change mood based on interaction
      if (action.includes('help') || action.includes('support')) {
        setAssistantMood('professional');
      } else if (action.includes('offers') || action.includes('deals')) {
        setAssistantMood('excited');
      } else {
        setAssistantMood('helpful');
      }
    }, 1000);
  };

  const addMessage = (type: 'user' | 'ride', content: string, suggestions?: string[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      suggestions: type === 'ride' ? suggestions : undefined
    };

    setMessages(prev => [...prev, newMessage]);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue;
    setInputValue('');
    addMessage('user', userMessage);

    // Simulate Ride thinking
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      
      // Enhanced response logic with more personality
      let response = "I hear you! 🤔 Let me help you with that. Try the quick action buttons above for instant help, or I can connect you with our amazing support team for detailed assistance.";
      let suggestions: string[] = [];

      const lowerMessage = userMessage.toLowerCase();
      
      if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('cheap') || lowerMessage.includes('budget')) {
        response = "💰 Smart question about pricing! Our cars start from ₹1,500/day and we've got options for every budget. Self-drive is more economical than with-driver. Plus, I can help you find current discounts and special offers!";
        suggestions = ['Show budget cars', 'Current discounts', 'Compare pricing', 'Long-term packages'];
        setAssistantMood('helpful');
      } else if (lowerMessage.includes('book') || lowerMessage.includes('reservation') || lowerMessage.includes('rent')) {
        response = "📅 Booking is super easy with me! Just pick your dream car, set your dates and locations, upload docs, and boom - you're ready to roll! Want me to walk you through the process?";
        suggestions = ['Booking steps', 'Required documents', 'Payment options', 'Instant confirmation'];
        setAssistantMood('excited');
      } else if (lowerMessage.includes('document') || lowerMessage.includes('license') || lowerMessage.includes('id')) {
        response = "📄 For documents, you'll need: Valid driving license, Aadhaar card, and security deposit. For outstation adventures, additional ID proof might be needed. I can guide you through the upload process!";
        suggestions = ['Document upload help', 'Security deposit info', 'International license', 'Verification process'];
        setAssistantMood('professional');
      } else if (lowerMessage.includes('fuel') || lowerMessage.includes('petrol') || lowerMessage.includes('diesel') || lowerMessage.includes('electric')) {
        response = "⛽ Fuel choices galore! We have petrol, diesel, electric, and hybrid vehicles. Diesel rocks for long journeys, petrol's perfect for city vibes, and electric for the eco-conscious you!";
        suggestions = ['Best fuel for trips', 'Electric car benefits', 'Fuel cost comparison', 'Hybrid options'];
        setAssistantMood('helpful');
      } else if (lowerMessage.includes('extra') || lowerMessage.includes('addon') || lowerMessage.includes('service') || lowerMessage.includes('gps') || lowerMessage.includes('insurance')) {
        response = "🛡️ Great thinking about extras! We offer GPS navigation, child seats, extra driver coverage, roadside assistance, and premium insurance. These add-ons make your journey safer and more convenient!";
        suggestions = ['View all add-ons', 'GPS pricing', 'Insurance options', 'Safety features'];
        setAssistantMood('helpful');
      } else if (lowerMessage.includes('offer') || lowerMessage.includes('discount') || lowerMessage.includes('deal') || lowerMessage.includes('promo')) {
        response = "🎉 You're in luck! We have amazing offers running: Weekend discounts up to 20%, first-timer benefits, student discounts, and loyalty rewards. Let me help you save money!";
        suggestions = ['Current offers', 'First-time discount', 'Student rates', 'Loyalty program'];
        setAssistantMood('excited');
      } else if (lowerMessage.includes('cancel') || lowerMessage.includes('refund') || lowerMessage.includes('policy')) {
        response = "�� Our cancellation policy is super flexible! Free cancellation up to 6 hours before pickup, and partial refunds based on timing. Need help with a specific booking?";
        suggestions = ['Cancellation policy', 'Refund process', 'Modify booking', 'Support contact'];
        setAssistantMood('professional');
      }

      addMessage('ride', response, suggestions);
    }, 1200);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    handleSendMessage();
  };

  return (
    <>
      {/* Floating Assistant Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <motion.div
              animate={showPulse ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.6 }}
            >
              <Button
                onClick={() => setIsOpen(true)}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 shadow-2xl border-4 border-white group relative overflow-hidden"
                size="lg"
              >
                {/* Background sparkles animation */}
                <motion.div
                  className="absolute inset-0 opacity-20"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-4 h-4 absolute top-2 left-2 text-white" />
                  <Sparkles className="w-3 h-3 absolute bottom-3 right-2 text-white" />
                </motion.div>
                
                {/* Main icon */}
                <motion.div
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="flex items-center gap-1"
                >
                  <Bot className="w-6 h-6 text-white" />
                </motion.div>

                {/* Notification badge */}
                {showPulse && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full flex items-center justify-center"
                  >
                    <motion.div
                      animate={{ scale: [0.8, 1.2, 0.8] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-2 h-2 bg-white rounded-full"
                    />
                  </motion.div>
                )}
              </Button>
            </motion.div>

            {/* Welcome tooltip */}
            <AnimatePresence>
              {showPulse && (
                <motion.div
                  initial={{ opacity: 0, x: 20, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.8 }}
                  className="absolute right-20 top-1/2 -translate-y-1/2 bg-background border border-border rounded-xl p-3 shadow-lg min-w-[200px]"
                >
                  <div className="text-sm font-medium">Hey there! 👋</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    I'm Ride, your car rental buddy. Ready to find your perfect ride?
                  </div>
                  <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 bg-background border-r border-b border-border rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] md:max-w-96"
          >
            <Card className="shadow-2xl border-primary/20 bg-background/95 backdrop-blur-sm">
              {/* Header */}
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-background flex items-center justify-center"
                      >
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </motion.div>
                    </div>
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        Ride Assistant
                        <motion.div
                          animate={assistantMood === 'excited' ? { scale: [1, 1.2, 1] } : {}}
                          transition={{ duration: 0.5, repeat: assistantMood === 'excited' ? Infinity : 0 }}
                        >
                          {assistantMood === 'excited' ? '🎉' : assistantMood === 'professional' ? '🤝' : '💫'}
                        </motion.div>
                      </CardTitle>
                      <div className="text-xs text-muted-foreground">
                        {assistantMood === 'excited' ? 'Super excited to help!' : 
                         assistantMood === 'professional' ? 'Professional assistance' : 
                         'Your friendly ride companion!'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsMinimized(!isMinimized)}
                      className="w-8 h-8 p-0"
                    >
                      <motion.div
                        animate={{ rotate: isMinimized ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </motion.div>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                      className="w-8 h-8 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <AnimatePresence>
                {!isMinimized && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <CardContent className="pt-0">
                      {/* Quick Actions */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-muted-foreground mb-2">Quick Help</div>
                        <div className="flex flex-wrap gap-2">
                          {getQuickActions().map((action) => (
                            <Button
                              key={action.id}
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuickAction(action.action)}
                              className="text-xs h-8 gap-1.5 hover:bg-primary/10 hover:border-primary/30"
                            >
                              <action.icon className="w-3 h-3" />
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Messages */}
                      <ScrollArea className="h-64 mb-4 pr-4">
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <motion.div
                              key={message.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                                message.type === 'user'
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-gradient-to-r from-muted to-muted/80 text-foreground border border-border/50'
                              }`}>
                                <div className="text-sm">{message.content}</div>
                                <div className={`text-xs mt-1 opacity-70 ${
                                  message.type === 'user' ? 'text-right' : 'text-left'
                                }`}>
                                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                
                                {/* Suggestions */}
                                {message.suggestions && (
                                  <div className="mt-3 space-y-1">
                                    {message.suggestions.map((suggestion, index) => (
                                      <Button
                                        key={index}
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => handleSuggestionClick(suggestion)}
                                        className="w-full text-xs h-7 justify-start bg-background/50 hover:bg-background/80"
                                      >
                                        {suggestion}
                                      </Button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          ))}
                          
                          {/* Typing indicator */}
                          {isTyping && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex justify-start"
                            >
                              <div className="bg-muted rounded-2xl px-4 py-2">
                                <div className="flex items-center gap-1">
                                  <motion.div
                                    animate={{ scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                    className="w-2 h-2 bg-muted-foreground rounded-full"
                                  />
                                  <motion.div
                                    animate={{ scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                    className="w-2 h-2 bg-muted-foreground rounded-full"
                                  />
                                  <motion.div
                                    animate={{ scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                    className="w-2 h-2 bg-muted-foreground rounded-full"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      </ScrollArea>

                      {/* Input */}
                      <div className="flex gap-2">
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                          placeholder="Ask me anything about car rentals..."
                          className="flex-1 text-sm"
                        />
                        <Button
                          onClick={handleSendMessage}
                          size="sm"
                          className="px-3"
                          disabled={!inputValue.trim() || isTyping}
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Status badges */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            <div className="w-2 h-2 bg-success rounded-full mr-1" />
                            Online
                          </Badge>
                          {user && (
                            <Badge variant="outline" className="text-xs">
                              Hi, {user.name.split(' ')[0]}!
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Powered by AI ✨
                        </div>
                      </div>
                    </CardContent>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}