import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import TopNavigation from './TopNavigation';
import Footer from './Footer';
import ToastContainer from '../ui/Toast';
import PageTransition from '../ui/PageTransition';

export default function AppLayout({ children }) {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-spatial-bg text-spatial-text">
      {/* Spatial Intelligence Backdrop & Coordinate Grid */}
      <div className="spatial-backdrop" aria-hidden="true" />
      <div className="spatial-grid" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1560px] gap-4 px-3 py-4 sm:px-5 lg:gap-5 lg:px-6">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopNavigation onOpenMobile={() => setMobileMenuOpen(true)} />
          <main className="mt-5 flex-1">
            <PageTransition routeKey={location.pathname}>{children}</PageTransition>
          </main>
          <Footer />
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}
