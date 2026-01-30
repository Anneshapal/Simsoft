import { motion } from 'motion/react';
import { Search, BookOpen, User, Phone, Home, ShoppingCart } from 'lucide-react';
import { Badge } from './ui/badge';

interface BottomNavigationProps {
  currentView: string;
  onViewChange: (view: string) => void;
  compareCount: number;
  cartCount: number;
  isAuthenticated: boolean;
}

export function BottomNavigation({ 
  currentView, 
  onViewChange, 
  compareCount,
  cartCount, 
  isAuthenticated 
}: BottomNavigationProps) {
  const navItems = [
    {
      id: 'search',
      label: 'Home',
      icon: Home,
      active: currentView === 'search'
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingCart,
      active: currentView === 'cart',
      badge: cartCount > 0 ? cartCount : undefined
    },
    {
      id: 'comparison',
      label: 'Compare',
      icon: BookOpen,
      active: currentView === 'comparison',
      badge: compareCount > 0 ? compareCount : undefined
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      active: currentView === 'profile'
    }
  ];

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-border z-40 px-2 py-2 safe-area-pb lg:hidden"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`relative flex flex-col items-center justify-center p-2 rounded-lg min-w-[60px] transition-colors ${
                item.active
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
              whileTap={{ scale: 0.95 }}
              disabled={(item.id === 'comparison' && compareCount === 0)}
            >
              <div className="relative">
                <Icon className="w-5 h-5 mb-1" />
                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs min-w-[20px]"
                  >
                    {item.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
              
              {/* Active indicator */}
              {item.active && (
                <motion.div
                  layoutId="bottomNavIndicator"
                  className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}