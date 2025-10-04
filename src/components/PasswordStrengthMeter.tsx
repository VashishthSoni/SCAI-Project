import { memo, useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
  onStrengthChange: (isStrong: boolean) => void;
}

interface PasswordRule {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

const passwordRules: PasswordRule[] = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (password) => password.length >= 8
  },
  {
    id: 'uppercase',
    label: 'At least 1 uppercase letter',
    test: (password) => /[A-Z]/.test(password)
  },
  {
    id: 'lowercase',
    label: 'At least 1 lowercase letter', 
    test: (password) => /[a-z]/.test(password)
  },
  {
    id: 'number',
    label: 'At least 1 number',
    test: (password) => /\d/.test(password)
  },
  {
    id: 'special',
    label: 'At least 1 special character',
    test: (password) => /[!@#$%^&*(),.?":{}|<>]/.test(password)
  }
];

const PasswordStrengthMeter = memo(function PasswordStrengthMeter({ 
  password, 
  onStrengthChange 
}: PasswordStrengthMeterProps) {
  const satisfiedRules = passwordRules.filter(rule => rule.test(password));
  const strength = satisfiedRules.length;
  const isAllRulesMet = strength === passwordRules.length;

  // Notify parent component about strength changes
  useEffect(() => {
    onStrengthChange(isAllRulesMet);
  }, [isAllRulesMet, onStrengthChange]);

  const getStrengthLabel = () => {
    if (strength === 0) return '';
    if (strength <= 2) return 'Weak';
    if (strength <= 4) return 'Good';
    return 'Strong';
  };

  const getStrengthColor = () => {
    if (strength <= 2) return 'hsl(var(--destructive))';
    if (strength <= 4) return 'hsl(45 93% 58%)'; // Orange
    return 'hsl(120 100% 35%)'; // Green
  };

  if (!password) return null;

  return (
    <div className="space-y-3 mt-2">
      {/* Strength meter bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">Password strength</span>
          <span 
            className="text-xs font-medium"
            style={{ color: getStrengthColor() }}
          >
            {getStrengthLabel()}
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-1.5">
          <div 
            className="h-1.5 rounded-full transition-all duration-300"
            style={{ 
              backgroundColor: getStrengthColor(),
              width: `${(strength / passwordRules.length) * 100}%`
            }}
          />
        </div>
      </div>

      {/* Password rules checklist */}
      <div className="space-y-1">
        {passwordRules.map(rule => {
          const isSatisfied = rule.test(password);
          return (
            <div key={rule.id} className="flex items-center gap-2 text-xs">
              {isSatisfied ? (
                <Check className="w-3 h-3 text-green-600" />
              ) : (
                <X className="w-3 h-3 text-muted-foreground" />
              )}
              <span 
                className={`${
                  isSatisfied 
                    ? 'text-green-600 line-through' 
                    : 'text-muted-foreground'
                }`}
              >
                {rule.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default PasswordStrengthMeter;