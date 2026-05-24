import React from 'react';
import { useAppContext } from '../context/AppContext';
import { LogOut, Home, User as UserIcon, Menu, Languages, Volume2, VolumeX, Briefcase, Award, AlertCircle, Calendar, MessageSquarePlus, MessageCircle } from 'lucide-react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { currentUser, logout, villages, t, txt, language, setLanguage, isVoiceEnabled, toggleVoice } = useAppContext();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const getRoleLabel = () => {
    if (!currentUser) return '';
    if (currentUser.role === UserRole.BDO) return t.roleBDO;
    if (currentUser.role === UserRole.SECRETARY) return t.roleSecretary;
    return t.roleVillager;
  };

  const getVillageName = () => {
    if (currentUser?.villageId) {
      const vName = villages.find(v => v.id === currentUser.villageId)?.name || 'Unknown Village';
      return txt(vName);
    }
    return txt('All Villages'); 
  };
  
  const getPageTitle = () => {
      switch(activeTab) {
          case 'dashboard': return t.overview;
          case 'projects': return t.menuProjects || 'Projects';
          case 'stories': return t.menuStories || 'Stories';
          case 'issues': return t.menuIssues || 'Issues';
          case 'events': return t.menuEvents || 'Events';
          case 'report_issue': return t.menuReportIssue || 'Report Issue';
          case 'community_voice': return t.menuCommunityVoice || 'Community Voice';
          default: return activeTab;
      }
  };

  const cycleLanguage = () => {
      if (language === 'en') setLanguage('hi');
      else setLanguage('en');
  };

  const getLanguageLabel = () => {
      switch(language) {
          case 'hi': return 'हिन्दी';
          default: return 'English';
      }
  };

  const NavItem = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-3 w-full p-3 border-l-4 transition-colors ${
        activeTab === id 
          ? 'bg-blue-50 border-[#1e3a8a] text-[#1e3a8a]' 
          : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon size={18} />
      <span className="font-bold text-sm tracking-wide">{label.toUpperCase()}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row font-sans">
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-300 h-screen sticky top-0 shadow-sm z-30">
        <div className="p-5 border-b-4 border-orange-500 bg-[#1e3a8a] text-white">
           <div className="flex items-center gap-2 mb-1">
             <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" className="h-8 invert opacity-90" alt="Emblem" />
             <span className="text-xs font-bold uppercase tracking-widest text-orange-200">{t.govtOfIndia}</span>
           </div>
           <h1 className="text-xl font-bold gov-font">{t.appTitle}</h1>
           <p className="text-[10px] text-blue-200 uppercase tracking-wider">{t.subTitle}</p>
        </div>
        
        <div className="py-2 flex-1 overflow-y-auto">
          <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t.mainMenu}</div>
          <NavItem id="dashboard" icon={Home} label={t.dashboard} />
          
          {currentUser?.role === UserRole.BDO && (
             <>
               <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
               <NavItem id="stories" icon={Award} label={t.menuStories || 'Stories'} />
               <NavItem id="issues" icon={AlertCircle} label={t.menuIssues || 'Issues'} />
             </>
          )}

          {currentUser?.role === UserRole.SECRETARY && (
             <>
               <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
               <NavItem id="issues" icon={AlertCircle} label={t.menuIssues || 'Issues'} />
               <NavItem id="events" icon={Calendar} label={t.menuEvents || 'Events'} />
             </>
          )}

          {currentUser?.role === UserRole.VILLAGER && (
             <>
               <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
               <NavItem id="events" icon={Calendar} label={t.menuEvents || 'Events'} />
               <NavItem id="report_issue" icon={MessageSquarePlus} label={t.menuReportIssue || 'Report Issue'} />
               <NavItem id="community_voice" icon={MessageCircle} label={t.menuCommunityVoice || 'Community Voice'} />
             </>
          )}
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t.accessibility}</div>
            <button 
              onClick={cycleLanguage}
              className="flex items-center space-x-3 w-full p-3 text-gray-600 hover:bg-gray-50 transition-colors border-l-4 border-transparent"
            >
              <Languages size={18} />
              <span className="font-bold text-sm text-gray-700">{getLanguageLabel()}</span>
            </button>

             <button 
              onClick={toggleVoice}
              className={`flex items-center space-x-3 w-full p-3 border-l-4 transition-colors ${
                isVoiceEnabled ? 'bg-green-50 border-green-600 text-green-700' : 'border-transparent text-gray-600 hover:bg-gray-50'
              }`}
            >
              {isVoiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              <span className="font-bold text-sm">{isVoiceEnabled ? t.voiceOn : t.voiceOff}</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-sm bg-gray-200 border border-gray-300 flex items-center justify-center text-gray-600">
              <UserIcon size={20} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 truncate gov-font">{currentUser ? txt(currentUser.name) : ''}</p>
              <p className="text-xs text-gray-500 truncate uppercase tracking-wider font-semibold">{getRoleLabel()}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center justify-center space-x-2 text-white bg-red-700 hover:bg-red-800 text-sm font-bold w-full p-2 rounded-sm shadow-sm transition"
          >
            <LogOut size={14} />
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden bg-[#1e3a8a] border-b-4 border-orange-500 p-4 flex justify-between items-center sticky top-0 z-20 shadow-md">
        <div className="flex items-center space-x-2 text-white">
          <h1 className="text-lg font-bold gov-font">{t.appTitle}</h1>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-white hover:bg-blue-800 rounded">
          <Menu size={24} />
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-gray-900 bg-opacity-70" onClick={() => setMobileMenuOpen(false)}>
          <div className="bg-white w-64 h-full flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
             <div className="bg-[#1e3a8a] p-4 text-white">
                <h2 className="text-lg font-bold gov-font">{t.mainMenu}</h2>
             </div>
             <div className="py-2 flex-1">
                <NavItem id="dashboard" icon={Home} label={t.dashboard} />
                {currentUser?.role === UserRole.BDO && (
                   <>
                     <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
                     <NavItem id="stories" icon={Award} label={t.menuStories || 'Stories'} />
                     <NavItem id="issues" icon={AlertCircle} label={t.menuIssues || 'Issues'} />
                   </>
                )}
                {currentUser?.role === UserRole.SECRETARY && (
                   <>
                     <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
                     <NavItem id="issues" icon={AlertCircle} label={t.menuIssues || 'Issues'} />
                     <NavItem id="events" icon={Calendar} label={t.menuEvents || 'Events'} />
                   </>
                )}
                {currentUser?.role === UserRole.VILLAGER && (
                   <>
                     <NavItem id="projects" icon={Briefcase} label={t.menuProjects || 'Projects'} />
                     <NavItem id="events" icon={Calendar} label={t.menuEvents || 'Events'} />
                     <NavItem id="report_issue" icon={MessageSquarePlus} label={t.menuReportIssue || 'Report Issue'} />
                     <NavItem id="community_voice" icon={MessageCircle} label={t.menuCommunityVoice || 'Community Voice'} />
                   </>
                )}
                <div className="border-t my-2"></div>
                <button 
                  onClick={() => { cycleLanguage(); setMobileMenuOpen(false); }}
                  className="flex items-center space-x-3 w-full p-3 text-gray-600 font-bold text-sm"
                >
                  <Languages size={18} />
                  <span>{getLanguageLabel()}</span>
                </button>
                <button 
                  onClick={() => { toggleVoice(); setMobileMenuOpen(false); }}
                  className="flex items-center space-x-3 w-full p-3 text-gray-600 font-bold text-sm"
                >
                  {isVoiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  <span>{isVoiceEnabled ? t.voiceOn : t.voiceOff}</span>
                </button>
             </div>
             <div className="p-4 border-t bg-gray-50">
                <button onClick={logout} className="flex w-full justify-center items-center text-white bg-red-700 p-2 rounded-sm font-bold text-sm space-x-2">
                  <LogOut size={16} /> <span>{t.signOut}</span>
                </button>
             </div>
          </div>
        </div>
      )}

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-6 border-b border-gray-300 pb-4">
          <h2 className="text-2xl font-bold text-gray-800 gov-font uppercase tracking-wide text-[#1e3a8a]">
            {getPageTitle()}
          </h2>
          <div className="flex items-center gap-2 mt-1">
             <span className="text-xs font-bold bg-orange-100 text-orange-800 px-2 py-0.5 border border-orange-200 rounded-sm">
                {t.village}
             </span>
             <span className="font-semibold text-gray-700">{getVillageName()}</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};