import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import MasterView from './pages/MasterView.jsx';
import RegionalData from './pages/RegionalData.jsx';
import DocumentParser from './pages/DocumentParser.jsx';

import { Package, Database, Globe, FileText, Zap } from './components/UiIcons.jsx';

// Nav classes directly inlined for Tailwind

function Header() {
  return (
    <header className="w-full bg-white border-b border-[var(--color-border)] flex items-center justify-between px-6 py-3 shadow-sm shrink-0">
      <div className="flex items-center gap-2">
        <div className="bg-[var(--color-primary)] text-white p-1.5 rounded-md">
          <Zap size={20} />
        </div>
        <div>
          <h1 className="font-bold text-[15px] text-slate-800 leading-none">Test Task</h1>
        </div>
      </div>

      <nav className="flex items-center gap-1">
        <NavLink
          to="/central"
          className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${isActive ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          <Database size={16} /> Master Data
        </NavLink>
        <NavLink
          to="/country"
          className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${isActive ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          <Globe size={16} /> Regional Inputs
        </NavLink>
        <NavLink
          to="/pdf"
          className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${isActive ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          <FileText size={16} /> PDF Parser
        </NavLink>
      </nav>
    </header>
  );
}

// ==========================================
// Component automatically processed
// Author: Enabler Team
// UI Framework: Tailwind CSS v4
// ==========================================
export default function App() {
  // Refactored state variables
  return (
    <BrowserRouter>
      <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-bg-base)]">
        <Header />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 mx-auto w-full max-w-[1400px]">
          <Routes>
            <Route path="/" element={<MasterView />} />
            <Route path="/central" element={<MasterView />} />
            <Route path="/country" element={<RegionalData />} />
            <Route path="/pdf" element={<DocumentParser />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
