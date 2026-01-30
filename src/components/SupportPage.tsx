import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { 
  Phone, 
  Mail, 
  MessageCircle, 
  Clock, 
  HelpCircle,
  Send,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function SupportPage() {
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
  };

  return (
    <motion.div
      className="max-w-md mx-auto px-4 py-6 pb-24"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Support Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">How can we help?</h1>
        <p className="text-muted-foreground">
          We're here to assist you 24/7 with any questions or concerns.
        </p>
      </div>

      {/* Quick Contact Options */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Call Us</h3>
                <p className="text-sm text-muted-foreground">1-800-RENTAL</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Live Chat</h3>
                <p className="text-sm text-muted-foreground">Available 24/7</p>
              </div>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Email Support</h3>
                <p className="text-sm text-muted-foreground">help@carrental.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="border rounded-lg p-3">
            <h4 className="font-medium mb-1">How do I cancel my booking?</h4>
            <p className="text-sm text-muted-foreground">
              You can cancel your booking up to 24 hours before pickup through your profile.
            </p>
          </div>
          <div className="border rounded-lg p-3">
            <h4 className="font-medium mb-1">What documents do I need?</h4>
            <p className="text-sm text-muted-foreground">
              A valid driving license and government ID are required for all rentals.
            </p>
          </div>
          <div className="border rounded-lg p-3">
            <h4 className="font-medium mb-1">Is insurance included?</h4>
            <p className="text-sm text-muted-foreground">
              Basic insurance is included. Additional coverage options are available.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Contact Form */}
      <Card>
        <CardHeader>
          <CardTitle>Send us a message</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="What can we help you with?"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Describe your issue or question..."
                rows={4}
                required
              />
            </div>

            <Button type="submit" className="w-full">
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Response Time Info */}
      <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
        <Clock className="w-4 h-4" />
        <span>Typical response time: Under 24 hours</span>
      </div>
    </motion.div>
  );
}