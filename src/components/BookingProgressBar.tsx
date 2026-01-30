import { motion } from 'motion/react';
import { Check, Calendar, CreditCard, CheckCircle2, Plus } from 'lucide-react';

interface BookingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface BookingProgressBarProps {
  currentStep: number;
  steps?: BookingStep[];
  className?: string;
}

const defaultSteps: BookingStep[] = [
  {
    id: 'details',
    title: 'Booking Details',
    description: 'Select dates & locations',
    icon: <Calendar className="w-5 h-5" />
  },
  {
    id: 'addons',
    title: 'Extras & Add-ons',
    description: 'Customize your rental',
    icon: <Plus className="w-5 h-5" />
  },
  {
    id: 'payment',
    title: 'Payment',
    description: 'Secure payment',
    icon: <CreditCard className="w-5 h-5" />
  },
  {
    id: 'confirmation',
    title: 'Confirmation',
    description: 'Booking complete',
    icon: <CheckCircle2 className="w-5 h-5" />
  }
];

export function BookingProgressBar({ 
  currentStep, 
  steps = defaultSteps, 
  className = "" 
}: BookingProgressBarProps) {
  return (
    <div className={`w-full ${className}`}>
      {/* Mobile Progress Bar (Simple) */}
      <div className="block md:hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-medium text-muted-foreground">
            Step {currentStep + 1} of {steps.length}
          </div>
          <div className="text-sm font-medium text-primary">
            {steps[currentStep]?.title}
          </div>
        </div>
        
        {/* Mobile Progress Line */}
        <div className="relative">
          <div className="w-full bg-muted rounded-full h-2">
            <motion.div
              className="bg-primary h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>
          
          {/* Step Indicators */}
          <div className="flex justify-between absolute -top-1 w-full">
            {steps.map((_, index) => (
              <motion.div
                key={index}
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  index <= currentStep 
                    ? 'bg-primary border-primary' 
                    : 'bg-background border-muted-foreground/30'
                }`}
                initial={{ scale: 0.8 }}
                animate={{ scale: index === currentStep ? 1.1 : 1 }}
                transition={{ duration: 0.3 }}
              >
                {index < currentStep && (
                  <Check className="w-2 h-2 text-primary-foreground" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Progress Bar (Detailed) */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center flex-1">
              {/* Step Circle and Content */}
              <div className="flex flex-col items-center">
                <motion.div
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    index < currentStep
                      ? 'bg-primary border-primary text-primary-foreground'
                      : index === currentStep
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-muted border-muted-foreground/30 text-muted-foreground'
                  }`}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: index === currentStep ? 1.05 : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {index < currentStep ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <Check className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    step.icon
                  )}
                  
                  {/* Current Step Pulse Effect */}
                  {index === currentStep && (
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                </motion.div>
                
                {/* Step Info */}
                <div className="mt-3 text-center">
                  <div className={`text-sm font-medium transition-colors ${
                    index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {step.title}
                  </div>
                  <div className={`text-xs mt-1 transition-colors ${
                    index <= currentStep ? 'text-muted-foreground' : 'text-muted-foreground/60'
                  }`}>
                    {step.description}
                  </div>
                </div>
              </div>

              {/* Progress Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-4 mt-[-2rem]">
                  <div className="relative">
                    <div className="w-full h-0.5 bg-muted-foreground/20"></div>
                    <motion.div
                      className="absolute top-0 left-0 h-0.5 bg-primary"
                      initial={{ width: '0%' }}
                      animate={{ 
                        width: index < currentStep ? '100%' : '0%'
                      }}
                      transition={{ duration: 0.5, delay: index < currentStep ? 0.3 : 0 }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Current Step Details */}
      <motion.div
        className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            {steps[currentStep]?.icon}
          </div>
          <div>
            <div className="font-medium text-sm">
              {steps[currentStep]?.title}
            </div>
            <div className="text-xs text-muted-foreground">
              {steps[currentStep]?.description}
            </div>
          </div>
          <div className="ml-auto text-xs text-primary font-medium">
            {currentStep + 1}/{steps.length}
          </div>
        </div>
      </motion.div>
    </div>
  );
}