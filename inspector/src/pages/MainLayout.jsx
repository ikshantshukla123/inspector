import React from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function MainLayout({ children, onLogout }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-black text-white">
      <nav className="flex items-center justify-between px-6 py-4 bg-blue-900 shadow">
        <div className="font-bold text-xl text-white">Inspector Portal</div>
        <div className="space-x-4">
          <NavLink to="/dashboard" className={({isActive}) => isActive ? 'text-blue-300 font-semibold' : 'text-white'}>Dashboard</NavLink>
          <NavLink to="/history" className={({isActive}) => isActive ? 'text-blue-300 font-semibold' : 'text-white'}>History</NavLink>
          <button onClick={onLogout} className="ml-4 bg-black text-white px-3 py-1 rounded hover:bg-blue-700">Logout</button>
        </div>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
