import React from 'react';

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "font-bold rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] active:shadow-none active:translate-y-[4px]";
  
  const variants = {
    primary: "bg-brand-500 hover:bg-brand-400 text-white shadow-brand-700 dark:shadow-brand-900",
    secondary: "bg-accent-500 hover:bg-accent-400 text-white shadow-accent-700 dark:shadow-accent-900",
    danger: "bg-danger-500 hover:bg-danger-400 text-white shadow-red-700 dark:shadow-red-900",
    outline: "bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-slate-300 dark:shadow-slate-900",
    ghost: "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-none active:translate-y-0"
  };

  const sizes = {
    sm: "py-2 px-3 text-sm",
    md: "py-3 px-6 text-base",
    lg: "py-4 px-8 text-lg"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// --- CARD ---
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-white dark:bg-slate-800 rounded-3xl border-2 border-slate-100 dark:border-slate-700 shadow-lg p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

// --- INPUT ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-wider">{label}</label>}
      <input 
        className={`bg-slate-100 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-100 rounded-xl p-3 focus:outline-none focus:border-brand-400 focus:bg-white dark:focus:bg-slate-600 transition-colors placeholder-slate-400 font-medium ${className}`}
        {...props}
      />
    </div>
  );
};

// --- PROGRESS BAR ---
export const ProgressBar: React.FC<{ value: number; max: number; color?: string; height?: string }> = ({ 
  value, 
  max, 
  color = 'bg-brand-400', 
  height = 'h-4' 
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  return (
    <div className={`w-full ${height} bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden relative`}>
      <div className="absolute top-0 left-0 h-2 w-full bg-white/20 z-10 rounded-full mt-1 mx-2"></div>
      <div 
        className={`${color} h-full rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};