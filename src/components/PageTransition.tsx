'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from './BottomNav';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [animationClass, setAnimationClass] = useState('animate-fade-in');
  const [prevPath, setPrevPath] = useState(pathname);

  useEffect(() => {
    if (pathname !== prevPath) {
      const prevIndex = NAV_ITEMS.findIndex(item => item.href === prevPath);
      const currIndex = NAV_ITEMS.findIndex(item => item.href === pathname);
      
      let newAnim = 'animate-fade-in';
      if (prevIndex !== -1 && currIndex !== -1) {
        if (currIndex > prevIndex) {
          newAnim = 'animate-slide-in-right';
        } else if (currIndex < prevIndex) {
          newAnim = 'animate-slide-in-left';
        }
      }
      
      setAnimationClass(newAnim);
      setDisplayChildren(children);
      setPrevPath(pathname);
    } else {
      // In case children update without pathname change
      setDisplayChildren(children);
    }
  }, [pathname, children, prevPath]);

  return (
    <div key={pathname} className={`w-full ${animationClass}`}>
      {displayChildren}
    </div>
  );
}
