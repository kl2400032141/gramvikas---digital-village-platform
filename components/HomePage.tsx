import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { LogIn, MapPin, Activity, TrendingUp, Award, ArrowRight, Target, ShieldCheck, BookOpen, Calendar, Clock, Users, ChevronRight, AlertTriangle, Menu, X, Volume2, VolumeX } from 'lucide-react';
import { ProjectStatus, UserRole } from '../types';
import { MOCK_USERS } from '../constants';

interface HomePageProps {
  onLoginClick: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLoginClick }) => {
  const { villages, projects, t, txt, language, setLanguage, successStories, events, isVoiceEnabled, toggleVoice } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeProjects = projects.filter(p => p.status === ProjectStatus.IN_PROGRESS);
  const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED);
  const totalBudget = projects.reduce((sum, p) => sum + p.totalBudget, 0);
  const citizenReporters = MOCK_USERS.filter(u => u.role === UserRole.VILLAGER).length;

  const newsItems = [
     `📢 ${t.liveUpdates}: `,
     ...successStories.map(s => {
         const p = projects.find(proj => proj.id === s.projectId);
         const v = villages.find(vil => vil.id === p?.villageId);
         const desc = language === 'hi' && s.descriptionHi ? s.descriptionHi : s.description;
         return `🏆 ${txt(v?.name || '')}: ${desc}`;
     }),
     ...completedProjects.map(p => `🎉 ${txt(p.title)} ${t.completed.toLowerCase()} in ${txt(villages.find(v => v.id === p.villageId)?.name || '')}!`),
     "✨ GramVikas Platform is live."
  ];

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const getLanguageLabel = () => {
      switch(language) {
          case 'hi': return 'हिन्दी';
          default: return 'English';
      }
  };

  const cycleLanguage = () => {
      if (language === 'en') setLanguage('hi');
      else setLanguage('en');
  };

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col text-gray-800">
       
       {/* 1. Top Accessibility Strip */}
       <div className="bg-[#f1f1f1] text-gray-600 text-[11px] py-1 border-b border-gray-300 hidden md:block">
          <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
             <div className="flex gap-4 font-medium">
                <span className="hover:text-blue-700 cursor-pointer">{t.govtOfIndia}</span>
                <span className="hidden md:inline hover:text-blue-700 cursor-pointer">{t.ministry}</span>
             </div>
             <div className="flex gap-4 items-center">
                 <a href="#main-content" className="hover:text-blue-700 font-bold flex items-center gap-1">
                    <ChevronRight size={10} /> {t.skipContent}
                 </a>
                 <div className="border-l border-gray-400 pl-3 ml-1 flex items-center gap-1 cursor-pointer hover:text-blue-700" onClick={toggleVoice}>
                     {isVoiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                     <span className="font-bold">{isVoiceEnabled ? t.voiceOn : t.voiceOff}</span>
                 </div>
                 <div className="flex items-center gap-2 border-l border-gray-400 pl-3 ml-1">
                    <span className="cursor-pointer hover:bg-gray-200 px-1 rounded">A-</span>
                    <span className="cursor-pointer hover:bg-gray-200 px-1 rounded font-bold">A</span>
                    <span className="cursor-pointer hover:bg-gray-200 px-1 rounded font-extrabold">A+</span>
                 </div>
                 <div className="border-l border-gray-400 pl-3 ml-1 flex items-center gap-1 cursor-pointer hover:text-blue-700" onClick={cycleLanguage}>
                     <span className="font-bold">{getLanguageLabel()}</span>
                     <ChevronRight size={10} className="rotate-90" />
                 </div>
             </div>
          </div>
       </div>

       {/* 2. Main Header & Navbar */}
       <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4">
             <div className="flex justify-between items-center h-20">
                {/* Logo Area */}
                <div className="flex items-center gap-3">
                   <img 
                     src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" 
                     alt="National Emblem" 
                     className="h-10 md:h-12 w-auto"
                   />
                   <div className="flex flex-col">
                      <h1 className="text-xl md:text-2xl font-bold text-gray-900 gov-font leading-none tracking-tight">{t.appTitle}</h1>
                      <span className="text-[10px] md:text-xs text-gray-500 font-medium tracking-wide">{t.villageMonitoring}</span>
                   </div>
                </div>
                
                {/* Desktop Navigation Links (Removed) & Controls */}
                <div className="hidden md:flex items-center h-full">
                    <div className="flex items-center ml-4 gap-3">
                        <select 
                            className="bg-gray-100 border border-gray-300 text-gray-700 text-xs rounded px-2 py-1.5 focus:outline-none focus:border-blue-500 cursor-pointer"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as 'en'|'hi')}
                        >
                            <option value="en">English</option>
                            <option value="hi">Hindi (हिन्दी)</option>
                        </select>
                        <button 
                            onClick={onLoginClick}
                            className="bg-[#1e3a8a] hover:bg-blue-900 text-white text-xs font-bold px-5 py-2 rounded-sm uppercase tracking-wide flex items-center gap-2 transition shadow-sm"
                        >
                            <LogIn size={14} /> {t.login}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Button */}
                <div className="md:hidden flex items-center gap-3">
                    <button 
                        onClick={onLoginClick}
                        className="bg-[#1e3a8a] text-white text-xs font-bold px-3 py-1.5 rounded-sm uppercase"
                    >
                        {t.login}
                    </button>
                    <button onClick={toggleMobileMenu} className="text-[#1e3a8a] p-1">
                        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
             </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {isMobileMenuOpen && (
              <div className="md:hidden bg-white border-t border-gray-200 absolute top-20 left-0 w-full shadow-lg z-40 animate-fade-in">
                  <div className="flex flex-col p-4 space-y-4">
                      
                      <div className="pt-2 flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-600">Language:</span>
                          <div className="flex bg-gray-100 rounded-sm p-1">
                              <button 
                                onClick={() => { setLanguage('en'); }}
                                className={`px-2 py-1 text-xs font-bold rounded-sm ${language === 'en' ? 'bg-white shadow-sm text-[#1e3a8a]' : 'text-gray-500'}`}
                              >
                                EN
                              </button>
                              <button 
                                onClick={() => { setLanguage('hi'); }}
                                className={`px-2 py-1 text-xs font-bold rounded-sm ${language === 'hi' ? 'bg-white shadow-sm text-[#1e3a8a]' : 'text-gray-500'}`}
                              >
                                HI
                              </button>
                          </div>
                      </div>
                      <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-600">Voice Assistant:</span>
                          <button onClick={toggleVoice} className="text-xs font-bold px-2 py-1 bg-gray-100 rounded-sm flex items-center gap-1">
                             {isVoiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />} {isVoiceEnabled ? t.voiceOn : t.voiceOff}
                          </button>
                      </div>
                  </div>
              </div>
          )}
          
          {/* 3. Latest Updates Bar */}
          <div className="bg-[#1e3a8a] border-t border-blue-900 text-white relative">
             <div className="max-w-7xl mx-auto flex h-8">
                <div className="bg-[#b91c1c] px-4 flex items-center text-[10px] font-bold uppercase tracking-wider shrink-0 relative z-10">
                   {t.latestUpdates}
                   <div className="absolute right-[-12px] top-0 border-l-[12px] border-l-[#b91c1c] border-t-[16px] border-t-transparent border-b-[16px] border-b-transparent h-full"></div>
                </div>
                <div className="flex-1 overflow-hidden relative flex items-center pl-4 bg-[#1e3a8a]">
                   <div className="animate-marquee whitespace-nowrap text-xs font-medium">
                      {newsItems.join("  |  ")}
                   </div>
                </div>
             </div>
          </div>
       </header>

       {/* 4. Hero Section */}
       <div id="home" className="relative bg-white h-[500px] overflow-hidden">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
             <img 
               src="https://images.unsplash.com/photo-1623164344468-24b5a34d7d91?q=80&w=2000&auto=format&fit=crop" 
               alt="Village Landscape" 
               className="w-full h-full object-cover opacity-20 grayscale"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col md:flex-row items-center">
             
             {/* Left Content */}
             <div className="w-full md:w-1/2 pt-16 md:pt-0">
                <span className="inline-block bg-[#f97316] text-white text-[10px] font-bold px-3 py-1 uppercase tracking-widest mb-4">
                   {t.digitalIndiaInit}
                </span>
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 gov-font mb-4 leading-tight whitespace-pre-line">
                   {t.heroTitle}
                </h1>
                <div className="border-l-4 border-[#16a34a] pl-4 mb-8">
                   <p className="text-gray-700 text-lg font-light leading-relaxed max-w-xl">
                      {t.heroDesc}
                   </p>
                </div>
                <div className="flex gap-4">
                   <button onClick={onLoginClick} className="bg-[#1e3a8a] text-white px-6 py-3 font-bold text-sm uppercase tracking-wide rounded-sm hover:bg-blue-800 transition flex items-center gap-2">
                      {t.getStarted} <ArrowRight size={16} />
                   </button>
                   <a href="#active-projects" className="bg-transparent border border-[#1e3a8a] text-[#1e3a8a] px-6 py-3 font-bold text-sm uppercase tracking-wide rounded-sm hover:bg-gray-50 transition text-center flex items-center justify-center">
                      {t.viewProgress}
                   </a>
                </div>
             </div>

             {/* Right Floating Stats Cards */}
             <div className="w-full md:w-1/2 flex justify-center md:justify-end mt-8 md:mt-0 hidden md:flex">
                <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                   {/* Card 1 */}
                   <div className="bg-white p-4 rounded-sm shadow-lg border-l-4 border-[#1e3a8a] hover:-translate-y-1 transition duration-300">
                      <h3 className="text-3xl font-bold text-[#1e3a8a] gov-font">{villages.length}</h3>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{t.villagesCovered}</p>
                   </div>
                   {/* Card 2 */}
                   <div className="bg-white p-4 rounded-sm shadow-lg border-l-4 border-[#16a34a] hover:-translate-y-1 transition duration-300">
                      <h3 className="text-3xl font-bold text-[#16a34a] gov-font">{citizenReporters + 15}k+</h3>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{t.citizenReporters}</p>
                   </div>
                   {/* Card 3 */}
                   <div className="bg-white p-4 rounded-sm shadow-lg border-l-4 border-[#f97316] hover:-translate-y-1 transition duration-300">
                      <h3 className="text-3xl font-bold text-[#f97316] gov-font">{completedProjects.length}</h3>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{t.projectsDone}</p>
                   </div>
                   {/* Card 4 */}
                   <div className="bg-white p-4 rounded-sm shadow-lg border-l-4 border-gray-600 hover:-translate-y-1 transition duration-300">
                      <h3 className="text-3xl font-bold text-gray-700 gov-font">{activeProjects.length}</h3>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{t.activeWorks}</p>
                   </div>
                </div>
             </div>
          </div>
       </div>

       <div id="main-content">

          {/* Active Projects List */}
          <div id="active-projects" className="py-16 bg-white scroll-mt-28 border-t border-gray-100">
             <div className="max-w-7xl mx-auto px-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {activeProjects.map(p => (
                      <div key={p.id} className="bg-white rounded-sm border border-gray-200 shadow-sm hover:shadow-md transition group overflow-hidden">
                         {/* Card Header */}
                         <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-2 py-1 rounded-sm">
                               {txt(villages.find(v=>v.id===p.villageId)?.name||'')}
                            </span>
                            <span className="text-xs font-mono font-bold text-gray-500">{t.id}: {p.id.split('-')[1]}</span>
                         </div>
                         
                         <div className="p-6">
                             <h3 className="font-bold text-lg text-gray-900 mb-3 gov-font group-hover:text-[#1e3a8a] transition leading-tight h-12 line-clamp-2">
                                {txt(p.title)}
                             </h3>
                             
                             <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                   <Activity size={14} className="text-yellow-600"/>
                                   <span>{t.inProgress}</span>
                                </div>
                                <div className="font-bold">
                                   ₹{p.totalBudget.toLocaleString()}
                                </div>
                             </div>
                             
                             <div className="mb-4">
                                <div className="flex justify-between text-[10px] text-gray-500 mb-1 font-bold uppercase">
                                   <span>{t.completion}</span>
                                   <span>{p.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                   <div className="bg-[#16a34a] h-full" style={{width: `${p.progress}%`}}></div>
                                </div>
                             </div>
                             
                             <button onClick={onLoginClick} className="w-full py-2 border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-gray-50 hover:text-[#1e3a8a] transition rounded-sm">
                                {t.viewDetails}
                             </button>
                         </div>
                      </div>
                   ))}
                </div>
                {activeProjects.length === 0 && <p className="text-center text-gray-500 py-10 bg-gray-50 border border-dashed">{t.noActiveProjectsRunning}</p>}
             </div>
          </div>

          {/* Villages Covered */}
          <div id="villages" className="py-16 bg-white border-t border-gray-200 scroll-mt-28">
             <div className="max-w-7xl mx-auto px-4">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {villages.map(village => {
                      const vProjects = projects.filter(p => p.villageId === village.id);
                      return (
                         <div key={village.id} className="bg-white p-6 rounded-sm border border-gray-200 shadow-sm hover:-translate-y-1 transition duration-300">
                             <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#1e3a8a]">
                                   <MapPin size={24} />
                                </div>
                                <div>
                                   <h3 className="text-xl font-bold text-gray-900 gov-font">{txt(village.name)}</h3>
                                   <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">{t.district}: {t.ruralZone}</p>
                                </div>
                             </div>
                             <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                                <div>
                                   <p className="text-2xl font-bold text-gray-900">{vProjects.length}</p>
                                   <p className="text-[10px] text-gray-500 uppercase">{t.totalProjects}</p>
                                </div>
                                <div>
                                   <p className="text-2xl font-bold text-green-600">
                                      {vProjects.filter(p => p.status === ProjectStatus.COMPLETED).length}
                                   </p>
                                   <p className="text-[10px] text-gray-500 uppercase">{t.completed}</p>
                                </div>
                             </div>
                         </div>
                      )
                   })}
                </div>
             </div>
          </div>

          {/* Events Section */}
          <div id="events" className="py-16 bg-white border-t border-gray-200 scroll-mt-28">
             <div className="max-w-7xl mx-auto px-4">

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map(event => (
                        <div key={event.id} className="flex flex-col bg-white border border-gray-200 rounded-sm shadow-sm hover:shadow-md transition">
                            <div className="h-2 bg-[#1e3a8a] w-full"></div>
                            <div className="p-6 flex-1">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-gray-100 px-3 py-2 text-center rounded-sm min-w-[60px]">
                                        <span className="block text-xl font-bold text-gray-900 leading-none">{new Date(event.date).getDate()}</span>
                                        <span className="block text-[10px] font-bold uppercase text-gray-500">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wide text-blue-600 bg-blue-50 px-2 py-1 rounded-sm">
                                        {txt(villages.find(v => v.id === event.villageId)?.name || '')}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2 gov-font">{txt(event.title)}</h3>
                                <div className="text-sm text-gray-600 space-y-1 mb-4">
                                    <p className="flex items-center gap-2"><Clock size={14}/> {new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                    <p className="flex items-center gap-2"><MapPin size={14}/> {txt(event.address)}</p>
                                </div>
                            </div>
                            <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500 font-medium">
                                <span>{event.attendees.length} {t.peopleInterested}</span>
                                <button onClick={onLoginClick} className="text-[#1e3a8a] hover:underline font-bold uppercase">{t.details}</button>
                            </div>
                        </div>
                    ))}
                    {events.length === 0 && <p className="col-span-3 text-center text-gray-500 italic">{t.noEvents}</p>}
                </div>
             </div>
          </div>
          
          {/* About / Problems Link Section */}
          <div id="about" className="py-16 bg-[#1e3a8a] text-white scroll-mt-28">
             <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
                 <div className="md:w-2/3">
                    <div className="flex gap-8">
                        <div className="flex items-center gap-3">
                           <ShieldCheck size={32} className="text-orange-400" />
                           <div>
                              <p className="font-bold text-lg">100%</p>
                              <p className="text-xs text-blue-300 uppercase">{t.transparent}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <Target size={32} className="text-green-400" />
                           <div>
                              <p className="font-bold text-lg">{t.fast}</p>
                              <p className="text-xs text-blue-300 uppercase">{t.resolution}</p>
                           </div>
                        </div>
                    </div>
                 </div>
                 <div className="md:w-1/3 text-center">
                    <button onClick={onLoginClick} className="bg-white text-[#1e3a8a] px-8 py-4 rounded-sm font-bold text-sm uppercase tracking-wider hover:bg-gray-100 transition shadow-lg flex items-center gap-2 mx-auto">
                       <AlertTriangle size={18} /> {t.reportIssue}
                    </button>
                 </div>
             </div>
          </div>

       </div>
       
       {/* Footer */}
       <footer className="bg-[#111827] text-white border-t-4 border-[#f97316] mt-auto">
          <div className="max-w-7xl mx-auto px-4 py-12">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-sm">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                       <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" className="h-8 invert opacity-80" alt="Emblem"/>
                       <h4 className="font-bold text-lg text-gray-100 gov-font">{t.appTitle}</h4>
                    </div>
                    <p className="text-gray-400 leading-relaxed">
                       {t.footerInitiative}
                    </p>
                </div>
                <div>
                    <h4 className="font-bold mb-4 text-[#f97316] uppercase tracking-wider text-xs">{t.quickLinks}</h4>
                    <ul className="space-y-2 text-gray-300">
                        <li><a href="#" className="hover:text-white hover:underline">{t.nationalPortal}</a></li>
                        <li><a href="#" className="hover:text-white hover:underline">{t.ministry}</a></li>
                        <li><a href="#" className="hover:text-white hover:underline">{t.digitalIndia}</a></li>
                        <li><a href="#" className="hover:text-white hover:underline">{t.pmoIndia}</a></li>
                    </ul>
                </div>
                <div>
                     <h4 className="font-bold mb-4 text-[#f97316] uppercase tracking-wider text-xs">{t.contactUs}</h4>
                     <p className="text-gray-300 whitespace-pre-line">
                        {t.addressBlock}
                        <br/>
                        Email: support@gramvikas.gov.in
                     </p>
                </div>
                <div>
                     <img src="https://upload.wikimedia.org/wikipedia/en/9/95/Digital_India_logo.svg" className="h-12 bg-white/10 p-2 rounded mb-4" alt="Digital India"/>
                     <div className="text-xs text-gray-500">
                        <p>{t.lastUpdated}: {new Date().toLocaleDateString()}</p>
                        <p>{t.visitorCount}: 14,203</p>
                     </div>
                </div>
             </div>
             <div className="border-t border-gray-800 pt-8 text-center text-xs text-gray-500">
                 <p>{t.contentManaged}</p>
                 <p className="mt-2">{t.designedBy}</p>
             </div>
          </div>
       </footer>
    </div>
  );
};