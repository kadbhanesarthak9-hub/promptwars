import React from 'react';

export default function GlassPanel({
  children,
  className = '',
  variant = 'default',
  padding = 'p-5',
  hudAccent = false,
  as: Component = 'div',
  ...props
}) {
  const variantClasses = {
    default: 'glass-panel glass-highlight',
    strong: 'glass-panel-strong glass-highlight',
    subtle: 'glass-panel-subtle',
  };

  return (
    <Component
      className={`spatial-enter rounded-3xl ${variantClasses[variant] || variantClasses.default} ${
        hudAccent ? 'hud-corners' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
