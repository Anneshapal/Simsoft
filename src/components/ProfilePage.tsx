import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Car, 
  Star, 
  CreditCard, 
  Settings,
  LogOut,
  Edit3,
  Plus,
  Bell,
  Shield,
  Download,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  MapPin,
  Upload,
  Camera,
  Moon,
  Sun,
  Globe,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ProfilePageProps {
  user: { name: string; email: string } | null;
  onLogout: () => void;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  avatar?: string;
}

interface Booking {
  id: string;
  vehicleName: string;
  vehicleImage: string;
  startDate: string;
  endDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  total: number;
  bookingCode: string;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'bank';
  last4?: string;
  name: string;
  expiryDate?: string;
  isDefault: boolean;
}

export function ProfilePage({ user, onLogout }: ProfilePageProps) {
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isBookingsOpen, setIsBookingsOpen] = useState(false);
  const [isPaymentMethodsOpen, setIsPaymentMethodsOpen] = useState(false);
  const [isEmergencyContactOpen, setIsEmergencyContactOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    booking: true,
    promotions: false,
    reminders: true,
    updates: true
  });

  // Mock user profile data
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+91 98765 43210',
    dateOfBirth: '1990-05-15',
    address: '123 Main Street, New Delhi, Delhi 110001',
    emergencyContact: '+91 87654 32109'
  });

  // Mock bookings data
  const mockBookings: Booking[] = [
    {
      id: '1',
      vehicleName: 'BMW 3 Series',
      vehicleImage: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500&h=300&fit=crop&crop=center',
      startDate: '2024-01-15',
      endDate: '2024-01-18',
      pickupLocation: 'IGI Airport Terminal 3',
      dropoffLocation: 'Connaught Place',
      status: 'upcoming',
      total: 12500,
      bookingCode: 'BK001234'
    },
    {
      id: '2',
      vehicleName: 'Toyota Innova Crysta',
      vehicleImage: 'https://images.unsplash.com/photo-1551830820-330a71b14726?w=500&h=300&fit=crop&crop=center',
      startDate: '2024-01-05',
      endDate: '2024-01-07',
      pickupLocation: 'New Delhi Railway Station',
      dropoffLocation: 'IGI Airport Terminal 1',
      status: 'completed',
      total: 8500,
      bookingCode: 'BK001235'
    },
    {
      id: '3',
      vehicleName: 'Maruti Swift Dzire',
      vehicleImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=500&h=300&fit=crop&crop=center',
      startDate: '2023-12-20',
      endDate: '2023-12-22',
      pickupLocation: 'Connaught Place',
      dropoffLocation: 'Gurgaon Cyber City',
      status: 'completed',
      total: 4500,
      bookingCode: 'BK001236'
    }
  ];

  // Mock payment methods
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      last4: '4532',
      name: 'HDFC Bank Credit Card',
      expiryDate: '12/26',
      isDefault: true
    },
    {
      id: '2',
      type: 'upi',
      name: 'user@paytm',
      isDefault: false
    }
  ]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Not Signed In</h3>
            <p className="text-muted-foreground mb-4">
              Please sign in to view your profile and manage your bookings.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();

  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    toast.success('Profile updated successfully!');
    setIsEditProfileOpen(false);
  };

  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(pm => pm.id !== id));
    toast.success('Payment method removed successfully!');
  };

  const handleSetDefaultPaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.map(pm => ({
      ...pm,
      isDefault: pm.id === id
    })));
    toast.success('Default payment method updated!');
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'ongoing': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: Booking['status']) => {
    switch (status) {
      case 'upcoming': return <Clock className="w-4 h-4" />;
      case 'ongoing': return <Car className="w-4 h-4" />;
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto px-4 py-6 pb-24"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Profile Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <Avatar className="w-20 h-20">
                {userProfile.avatar ? (
                  <ImageWithFallback 
                    src={userProfile.avatar} 
                    alt={userProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
              <Button
                size="sm"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full p-0"
                onClick={() => toast.info('Avatar upload feature coming soon!')}
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{userProfile.name}</h2>
              <p className="text-muted-foreground">{userProfile.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary">
                  <Shield className="w-3 h-3 mr-1" />
                  Verified Member
                </Badge>
                <Badge variant="outline">
                  <Star className="w-3 h-3 mr-1" />
                  4.8 Rating
                </Badge>
              </div>
            </div>
          </div>
          
          <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  Update your personal information
                </DialogDescription>
              </DialogHeader>
              <EditProfileForm 
                profile={userProfile} 
                onSave={handleUpdateProfile}
                onCancel={() => setIsEditProfileOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <Car className="w-6 h-6 mx-auto text-primary mb-2" />
            <div className="text-2xl font-bold">{mockBookings.length}</div>
            <div className="text-sm text-muted-foreground">Total Bookings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="w-6 h-6 mx-auto text-green-600 mb-2" />
            <div className="text-2xl font-bold">{mockBookings.filter(b => b.status === 'completed').length}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 mx-auto text-blue-600 mb-2" />
            <div className="text-2xl font-bold">{mockBookings.filter(b => b.status === 'upcoming').length}</div>
            <div className="text-sm text-muted-foreground">Upcoming</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-6 h-6 mx-auto text-yellow-500 mb-2" />
            <div className="text-2xl font-bold">4.8</div>
            <div className="text-sm text-muted-foreground">Rating</div>
          </CardContent>
        </Card>
      </div>

      {/* Menu Options */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Account Management</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-0">
            <Dialog open={isBookingsOpen} onOpenChange={setIsBookingsOpen}>
              <DialogTrigger asChild>
                <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 text-left">My Bookings</span>
                  <Badge variant="secondary">{mockBookings.length}</Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>My Bookings</DialogTitle>
                  <DialogDescription>
                    View and manage your car rental history
                  </DialogDescription>
                </DialogHeader>
                <BookingsModal 
                  bookings={mockBookings} 
                  onViewDetails={setSelectedBooking}
                />
              </DialogContent>
            </Dialog>
            
            <Separator />
            
            <Dialog open={isPaymentMethodsOpen} onOpenChange={setIsPaymentMethodsOpen}>
              <DialogTrigger asChild>
                <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <CreditCard className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 text-left">Payment Methods</span>
                  <Badge variant="secondary">{paymentMethods.length}</Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Payment Methods</DialogTitle>
                  <DialogDescription>
                    Manage your saved payment methods
                  </DialogDescription>
                </DialogHeader>
                <PaymentMethodsModal 
                  paymentMethods={paymentMethods}
                  onDelete={handleDeletePaymentMethod}
                  onSetDefault={handleSetDefaultPaymentMethod}
                />
              </DialogContent>
            </Dialog>
            
            <Separator />
            
            <Dialog open={isEmergencyContactOpen} onOpenChange={setIsEmergencyContactOpen}>
              <DialogTrigger asChild>
                <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <Phone className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 text-left">Emergency Contact</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Emergency Contact</DialogTitle>
                  <DialogDescription>
                    Update your emergency contact information
                  </DialogDescription>
                </DialogHeader>
                <EmergencyContactForm 
                  contact={userProfile.emergencyContact}
                  onSave={(contact) => {
                    setUserProfile(prev => ({ ...prev, emergencyContact: contact }));
                    toast.success('Emergency contact updated!');
                    setIsEmergencyContactOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
            
            <Separator />
            
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 text-left">Settings & Preferences</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Settings & Preferences</DialogTitle>
                  <DialogDescription>
                    Customize your app experience and notification preferences
                  </DialogDescription>
                </DialogHeader>
                <SettingsModal 
                  notifications={notifications}
                  isDarkMode={isDarkMode}
                  onNotificationsChange={setNotifications}
                  onDarkModeChange={setIsDarkMode}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockBookings.slice(0, 3).map((booking) => (
              <div key={booking.id} className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(booking.status)}`}>
                  {getStatusIcon(booking.status)}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{booking.vehicleName} booking {booking.status}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(booking.startDate).toLocaleDateString('en-IN')} - Code: {booking.bookingCode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">₹{booking.total.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-muted-foreground capitalize">{booking.status}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Logout Button */}
      <Button 
        variant="outline" 
        className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
        onClick={onLogout}
      >
        <LogOut className="w-4 h-4 mr-2" />
        Log Out
      </Button>

      {/* Booking Details Dialog */}
      {selectedBooking && (
        <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
              <DialogDescription>
                {selectedBooking.bookingCode} • {selectedBooking.vehicleName}
              </DialogDescription>
            </DialogHeader>
            <BookingDetailsModal booking={selectedBooking} />
          </DialogContent>
        </Dialog>
      )}
    </motion.div>
  );
}

// Sub-components for modals

function EditProfileForm({ profile, onSave, onCancel }: { 
  profile: UserProfile; 
  onSave: (profile: UserProfile) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(profile);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
        />
      </div>
      
      <div>
        <Label htmlFor="dob">Date of Birth</Label>
        <Input
          id="dob"
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
        />
      </div>
      
      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button onClick={() => onSave(formData)} className="flex-1">
          Save Changes
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </div>
  );
}

function BookingsModal({ bookings, onViewDetails }: { 
  bookings: Booking[]; 
  onViewDetails: (booking: Booking) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  
  const filteredBookings = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button 
          variant={filter === 'all' ? 'default' : 'outline'} 
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({bookings.length})
        </Button>
        <Button 
          variant={filter === 'upcoming' ? 'default' : 'outline'} 
          size="sm"
          onClick={() => setFilter('upcoming')}
        >
          Upcoming ({bookings.filter(b => b.status === 'upcoming').length})
        </Button>
        <Button 
          variant={filter === 'completed' ? 'default' : 'outline'} 
          size="sm"
          onClick={() => setFilter('completed')}
        >
          Completed ({bookings.filter(b => b.status === 'completed').length})
        </Button>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredBookings.map((booking) => (
          <Card key={booking.id} className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onViewDetails(booking)}>
            <CardContent className="p-4">
              <div className="flex gap-4">
                <ImageWithFallback
                  src={booking.vehicleImage}
                  alt={booking.vehicleName}
                  className="w-20 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{booking.vehicleName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {new Date(booking.startDate).toLocaleDateString('en-IN')} - {new Date(booking.endDate).toLocaleDateString('en-IN')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        📍 {booking.pickupLocation}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(booking.status)} variant="secondary">
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                      <p className="font-medium mt-1">₹{booking.total.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PaymentMethodsModal({ paymentMethods, onDelete, onSetDefault }: {
  paymentMethods: PaymentMethod[];
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}) {
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {paymentMethods.map((method) => (
          <Card key={method.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">{method.name}</div>
                    {method.last4 && (
                      <div className="text-sm text-muted-foreground">
                        •••• •••• •••• {method.last4}
                        {method.expiryDate && ` • Expires ${method.expiryDate}`}
                      </div>
                    )}
                    {method.isDefault && (
                      <Badge variant="secondary" className="mt-1">Default</Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!method.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSetDefault(method.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(method.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <Button 
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
        onClick={() => setIsAddPaymentOpen(true)}
      >
        <Plus className="w-4 h-4 mr-2" />
        Add New Payment Method
      </Button>

      {/* Add Payment Method Dialog */}
      <Dialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Payment Method</DialogTitle>
            <DialogDescription>
              Add a new credit card or upload a picture of your card
            </DialogDescription>
          </DialogHeader>
          <AddPaymentMethodForm onClose={() => setIsAddPaymentOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmergencyContactForm({ contact, onSave }: {
  contact: string;
  onSave: (contact: string) => void;
}) {
  const [newContact, setNewContact] = useState(contact);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="emergency-contact">Emergency Contact Number</Label>
        <Input
          id="emergency-contact"
          value={newContact}
          onChange={(e) => setNewContact(e.target.value)}
          placeholder="+91 98765 43210"
        />
      </div>
      
      <Alert>
        <AlertCircle className="w-4 h-4" />
        <AlertDescription>
          This contact will be notified in case of emergencies during your rental period.
        </AlertDescription>
      </Alert>

      <Button onClick={() => onSave(newContact)} className="w-full">
        Update Emergency Contact
      </Button>
    </div>
  );
}

function SettingsModal({ notifications, isDarkMode, onNotificationsChange, onDarkModeChange }: {
  notifications: any;
  isDarkMode: boolean;
  onNotificationsChange: (notifications: any) => void;
  onDarkModeChange: (isDark: boolean) => void;
}) {
  return (
    <Tabs defaultValue="notifications" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
        <TabsTrigger value="privacy">Privacy</TabsTrigger>
      </TabsList>
      
      <TabsContent value="notifications" className="space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Booking Updates</div>
              <div className="text-sm text-muted-foreground">Get notified about booking status changes</div>
            </div>
            <Switch
              checked={notifications.booking}
              onCheckedChange={(checked) => onNotificationsChange({ ...notifications, booking: checked })}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Promotional Offers</div>
              <div className="text-sm text-muted-foreground">Receive offers and discounts</div>
            </div>
            <Switch
              checked={notifications.promotions}
              onCheckedChange={(checked) => onNotificationsChange({ ...notifications, promotions: checked })}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Rental Reminders</div>
              <div className="text-sm text-muted-foreground">Reminders for upcoming rentals</div>
            </div>
            <Switch
              checked={notifications.reminders}
              onCheckedChange={(checked) => onNotificationsChange({ ...notifications, reminders: checked })}
            />
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="appearance" className="space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Dark Mode</div>
              <div className="text-sm text-muted-foreground">Switch between light and dark themes</div>
            </div>
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4" />
              <Switch
                checked={isDarkMode}
                onCheckedChange={onDarkModeChange}
              />
              <Moon className="w-4 h-4" />
            </div>
          </div>
          
          <div>
            <Label>Language</Label>
            <Select defaultValue="en">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                <SelectItem value="te">తెలుగు (Telugu)</SelectItem>
                <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="privacy" className="space-y-4">
        <div className="space-y-4">
          <Button variant="outline" className="w-full justify-start">
            <Download className="w-4 h-4 mr-2" />
            Download My Data
          </Button>
          
          <Button variant="outline" className="w-full justify-start">
            <Shield className="w-4 h-4 mr-2" />
            Privacy Policy
          </Button>
          
          <Button variant="outline" className="w-full justify-start text-destructive">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Account
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function BookingDetailsModal({ booking }: { booking: Booking }) {
  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <ImageWithFallback
          src={booking.vehicleImage}
          alt={booking.vehicleName}
          className="w-32 h-24 object-cover rounded-lg"
        />
        <div className="flex-1">
          <h3 className="text-xl font-bold">{booking.vehicleName}</h3>
          <Badge className={getStatusColor(booking.status)} variant="secondary">
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
          <p className="text-muted-foreground mt-2">Booking Code: {booking.bookingCode}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Pickup Date & Time</Label>
          <div className="font-medium">{new Date(booking.startDate).toLocaleDateString('en-IN')}</div>
          <div className="text-sm text-muted-foreground">10:00 AM</div>
        </div>
        <div>
          <Label>Drop-off Date & Time</Label>
          <div className="font-medium">{new Date(booking.endDate).toLocaleDateString('en-IN')}</div>
          <div className="text-sm text-muted-foreground">10:00 AM</div>
        </div>
      </div>

      <div>
        <Label>Locations</Label>
        <div className="space-y-2 mt-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-green-600" />
            <span className="text-sm">Pickup: {booking.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-600" />
            <span className="text-sm">Drop-off: {booking.dropoffLocation}</span>
          </div>
        </div>
      </div>

      <div>
        <Label>Total Amount</Label>
        <div className="text-2xl font-bold">₹{booking.total.toLocaleString('en-IN')}</div>
      </div>

      <div className="flex gap-2">
        <Button className="flex-1">
          <Download className="w-4 h-4 mr-2" />
          Download Receipt
        </Button>
        <Button variant="outline" className="flex-1">
          <Phone className="w-4 h-4 mr-2" />
          Contact Support
        </Button>
      </div>
    </div>
  );
}

function AddPaymentMethodForm({ onClose }: { onClose: () => void }) {
  const [method, setMethod] = useState<'manual' | 'upload'>('manual');
  const [cardImage, setCardImage] = useState<File | null>(null);
  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryDate: '',
    holderName: '',
    cvv: ''
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload a valid image file');
        return;
      }
      setCardImage(file);
    }
  };

  const handleManualSave = () => {
    if (!cardData.cardNumber || !cardData.expiryDate || !cardData.holderName || !cardData.cvv) {
      toast.error('Please fill all required fields');
      return;
    }
    toast.success('Payment method added successfully!');
    onClose();
  };

  const handleImageSave = () => {
    if (!cardImage) {
      toast.error('Please upload a credit card image');
      return;
    }
    toast.success('Card image uploaded successfully! Our team will verify and add it to your account within 24 hours.');
    onClose();
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + (cleaned.length > 2 ? '/' + cleaned.substring(2, 4) : '');
    }
    return cleaned;
  };

  return (
    <div className="space-y-4">
      <Tabs value={method} onValueChange={(value) => setMethod(value as 'manual' | 'upload')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Manual Entry
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload Card
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="space-y-4 mt-4">
          <div>
            <Label htmlFor="card-number">Card Number *</Label>
            <Input
              id="card-number"
              placeholder="1234 5678 9012 3456"
              value={cardData.cardNumber}
              onChange={(e) => setCardData(prev => ({ 
                ...prev, 
                cardNumber: formatCardNumber(e.target.value) 
              }))}
              maxLength={19}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="expiry-date">Expiry Date *</Label>
              <Input
                id="expiry-date"
                placeholder="MM/YY"
                value={cardData.expiryDate}
                onChange={(e) => setCardData(prev => ({ 
                  ...prev, 
                  expiryDate: formatExpiryDate(e.target.value) 
                }))}
                maxLength={5}
              />
            </div>
            <div>
              <Label htmlFor="cvv">CVV *</Label>
              <Input
                id="cvv"
                placeholder="123"
                value={cardData.cvv}
                onChange={(e) => setCardData(prev => ({ 
                  ...prev, 
                  cvv: e.target.value.replace(/\D/g, '') 
                }))}
                maxLength={4}
                type="password"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="holder-name">Cardholder Name *</Label>
            <Input
              id="holder-name"
              placeholder="John Doe"
              value={cardData.holderName}
              onChange={(e) => setCardData(prev => ({ 
                ...prev, 
                holderName: e.target.value.toUpperCase() 
              }))}
            />
          </div>

          <Alert>
            <Shield className="w-4 h-4" />
            <AlertDescription>
              Your card information is encrypted and stored securely. We never store CVV numbers.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleManualSave} className="flex-1">
              Add Card
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4 mt-4">
          <div className="border-2 border-dashed border-border rounded-lg p-6">
            <div className="text-center">
              {cardImage ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-success/10 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-success">Card image uploaded</p>
                    <p className="text-sm text-muted-foreground">{cardImage.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Size: {(cardImage.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCardImage(null)}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium mb-2">Upload Credit Card Image</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Take a clear photo of your credit card (front side only)
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="card-upload"
                  />
                  <Label
                    htmlFor="card-upload"
                    className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Choose Image
                  </Label>
                </>
              )}
            </div>
          </div>

          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              <strong>Important:</strong> Make sure all card details are clearly visible. Cover your CVV before taking the photo. Our team will verify and add your card within 24 hours.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2 pt-2">
            <Button 
              onClick={handleImageSave} 
              className="flex-1"
              disabled={!cardImage}
            >
              Upload & Verify
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function getStatusColor(status: Booking['status']) {
  switch (status) {
    case 'upcoming': return 'text-info bg-info/10';
    case 'ongoing': return 'text-success bg-success/10';
    case 'completed': return 'text-muted-foreground bg-muted';
    case 'cancelled': return 'text-destructive bg-destructive/10';
    default: return 'text-muted-foreground bg-muted';
  }
}