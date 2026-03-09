import React from 'react';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar now acts as the Top Navbar */}
      <Sidebar />
      <main className="pt-20 px-4 sm:px-6 lg:px-8 pb-12 min-h-screen">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};