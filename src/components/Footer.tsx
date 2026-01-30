import { Car, Phone, Mail, MapPin, Facebook, Twitter, Instagram, LinkedinIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg">
                <Car className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-xl">CarRental</h3>
                <p className="text-sm text-primary-foreground/80">Premium Car Rental Service</p>
              </div>
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              Experience the freedom of the road with our premium fleet of vehicles. 
              We provide reliable, comfortable, and affordable car rental solutions for all your travel needs.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" className="p-2 bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10">
                <Facebook className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2 bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10">
                <Twitter className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2 bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10">
                <Instagram className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2 bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10">
                <LinkedinIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <nav className="space-y-2">
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                About Us
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Our Fleet
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Locations
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Special Offers
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Corporate Rentals
              </a>
            </nav>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <nav className="space-y-2">
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Help Center
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Terms & Conditions
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Insurance
              </a>
              <a href="#" className="block text-primary-foreground/80 hover:text-primary-foreground text-sm transition-colors">
                Roadside Assistance
              </a>
            </nav>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h4 className="font-semibold mb-4">Stay Connected</h4>
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4" />
                <span>+91-11-4567-8900</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4" />
                <span>help@carrental.in</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4" />
                <span>Delhi NCR & Major Cities</span>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-primary-foreground/80 mb-3">
                Subscribe to get special offers and updates
              </p>
              <div className="flex gap-2">
                <Input 
                  placeholder="Enter your email" 
                  className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
                />
                <Button variant="secondary" size="sm">
                  Subscribe
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-primary-foreground/20" />
        
        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-primary-foreground/80">
            © 2025 CarRental. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}