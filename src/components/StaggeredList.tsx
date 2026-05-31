'use client';

import React, { useEffect, useState } from 'react';

export function StaggeredList({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const childArray = React.Children.toArray(children);

  return (
    <div className={className}>
      {childArray.map((child, index) => (
        <div
          key={index}
          className={`opacity-0 ${mounted ? 'animate-stagger-in' : ''}`}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
