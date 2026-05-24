import React, { useState, useEffect } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Layout } from './components/Layout';
import { DashboardBDO } from './components/DashboardBDO';
import { DashboardSecretary } from './components/DashboardSecretary';
import { DashboardVillager } from './components/DashboardVillager';
import { HomePage } from './components/HomePage';
import { UserRole, User } from './types';
import { Languages, Volume2, VolumeX, ArrowLeft, UserPlus, LogIn, ChevronRight, Check } from 'lucide-react';
import { ProjectTransparencyModal } from './components/CommonComponents';

const AuthScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { login, registerUser, users, t, txt, setLanguage, language, isVoiceEnabled, toggleVoice, villages } = useAppContext();
  
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.VILLAGER);
  
  // Form States
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    villageId: ''
  });

  const [error, setError] = useState('');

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

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLoginMode) {
      // Simulation: Find user by Name/Phone/ID
      // In a real app, verify credentials securely.
      const searchTerm = formData.phone.toLowerCase().trim();
      const user = users.find(u => 
        (u.name.toLowerCase().includes(searchTerm) || u.id.toLowerCase() === searchTerm) && 
        u.role === selectedRole
      );

      if (user) {
        // Simple password check simulation (any non-empty password works for demo existing users, 
        // normally we'd check hash)
        if (formData.password.length > 0) {
            login(user.id);
        } else {
            setError("Please enter a password.");
        }
      } else {
        // Fallback for easy demo access if exact name match fails but credentials valid format
        setError("User not found. Try 'Rajesh' (BDO), 'Amit' (Secretary), 'Ramesh' (Villager).");
      }
    } else {
      // Registration
      if (!formData.name || !formData.phone || !formData.password) {
        setError("Please fill all required fields.");
        return;
      }
      if ((selectedRole === UserRole.SECRETARY || selectedRole === UserRole.VILLAGER) && !formData.villageId) {
        setError("Please select a village.");
        return;
      }

      const newUser: User = {
        id: `u-${Date.now()}`,
        name: formData.name,
        role: selectedRole,
        villageId: selectedRole === UserRole.BDO ? undefined : formData.villageId
      };

      registerUser(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full flex overflow-hidden min-h-[600px] border border-gray-200">
        
        {/* Left Side - Banner/Info */}
        <div className="hidden md:flex md:w-5/12 bg-[#1e3a8a] text-white p-8 flex-col justify-between relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
           <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-600 rounded-full opacity-20 blur-3xl"></div>
           <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-500 rounded-full opacity-20 blur-3xl"></div>
           
           <div className="relative z-10">
              <button onClick={onBack} className="flex items-center text-sm text-blue-200 hover:text-white mb-8 transition">
                 <ArrowLeft size={16} className="mr-1"/> {t.backToHome}
              </button>
              <h2 className="text-3xl font-bold gov-font mb-4 leading-tight">
                {isLoginMode ? 'Welcome Back!' : 'Join the Initiative'}
              </h2>
              <p className="text-blue-100 leading-relaxed text-sm">
                {isLoginMode 
                  ? "Access your dashboard to monitor village progress, manage funds, and resolve community issues efficiently." 
                  : "Register today to participate in GramVikas. Connect with your local administration and contribute to development."}
              </p>
           </div>

           <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-sm border border-white/20">1</div>
                 <p className="text-xs font-medium uppercase tracking-wide opacity-90">Transparent Governance</p>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-sm border border-white/20">2</div>
                 <p className="text-xs font-medium uppercase tracking-wide opacity-90">Citizen Participation</p>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-sm border border-white/20">3</div>
                 <p className="text-xs font-medium uppercase tracking-wide opacity-90">Digital Monitoring</p>
              </div>
           </div>

           <div className="relative z-10 pt-8 mt-auto border-t border-blue-800">
               <div className="flex items-center gap-2 opacity-70">
                   <img src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg" className="h-6 invert" alt="Emblem"/>
                   <span className="text-[10px] font-bold uppercase tracking-widest">Government of India</span>
               </div>
           </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-7/12 p-8 relative flex flex-col justify-center">
           
           {/* Top Controls */}
           <div className="absolute top-4 right-4 flex gap-2">
              <button 
                onClick={toggleVoice}
                className={`flex items-center justify-center p-2 rounded-full transition-colors ${
                  isVoiceEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
                title={isVoiceEnabled ? t.voiceOn : t.voiceOff}
              >
                {isVoiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>

              <button 
                onClick={cycleLanguage}
                className="flex items-center space-x-1 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition"
              >
                <Languages size={14} />
                <span>{getLanguageLabel()}</span>
              </button>
           </div>
           
           {/* Mobile Back Button */}
           <div className="md:hidden mb-6">
              <button onClick={onBack} className="text-gray-500 hover:text-gray-700 flex items-center gap-1 text-sm font-medium">
                 <ArrowLeft size={18} /> {t.backToHome}
              </button>
           </div>

           <div className="max-w-md mx-auto w-full">
               
               <div className="text-center mb-6 md:hidden">
                   <h2 className="text-2xl font-bold text-gray-900 gov-font">{t.appTitle}</h2>
                   <p className="text-xs text-gray-500 uppercase tracking-wide">{t.loginSub}</p>
               </div>

               {/* Mode Switcher */}
               <div className="flex items-center justify-center mb-8 border-b border-gray-200">
                  <button 
                    onClick={() => setIsLoginMode(true)}
                    className={`pb-3 px-6 font-bold text-sm uppercase tracking-wide transition relative ${isLoginMode ? 'text-[#1e3a8a]' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {t.login}
                    {isLoginMode && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#1e3a8a]"></div>}
                  </button>
                  <button 
                    onClick={() => setIsLoginMode(false)}
                    className={`pb-3 px-6 font-bold text-sm uppercase tracking-wide transition relative ${!isLoginMode ? 'text-[#1e3a8a]' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Sign Up
                    {!isLoginMode && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#1e3a8a]"></div>}
                  </button>
               </div>

               <form onSubmit={handleAuth} className="space-y-5">
                  
                  {/* Role Selector */}
                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-2 tracking-wide">Select Your Role</label>
                     <div className="grid grid-cols-3 gap-2">
                        {[UserRole.VILLAGER, UserRole.SECRETARY, UserRole.BDO].map((role) => (
                           <button
                             key={role}
                             type="button"
                             onClick={() => handleRoleSelect(role)}
                             className={`py-2 px-1 text-[10px] sm:text-xs font-bold rounded-sm border uppercase transition flex items-center justify-center gap-1 ${
                               selectedRole === role 
                                 ? 'bg-[#1e3a8a] border-[#1e3a8a] text-white shadow-md' 
                                 : 'border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300'
                             }`}
                           >
                             {role === UserRole.VILLAGER && <Check size={12} className={selectedRole === role ? 'opacity-100' : 'opacity-0'} />}
                             {role === UserRole.BDO ? 'BDO' : role === UserRole.SECRETARY ? 'Secretary' : 'Villager'}
                           </button>
                        ))}
                     </div>
                  </div>

                  {!isLoginMode && (
                    <div className="animate-fade-in">
                       <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                       <input 
                          type="text" 
                          name="name"
                          required
                          className="w-full border border-gray-300 rounded-sm p-3 focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none transition"
                          placeholder="e.g. Rahul Singh"
                          value={formData.name}
                          onChange={handleInputChange}
                       />
                    </div>
                  )}

                  <div>
                       <label className="block text-sm font-bold text-gray-700 mb-1">
                         {isLoginMode ? 'Username / ID' : 'Phone Number'}
                       </label>
                       <input 
                          type="text" 
                          name="phone"
                          required
                          className="w-full border border-gray-300 rounded-sm p-3 focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none transition"
                          placeholder={isLoginMode ? "Enter name or ID (e.g., Rajesh)" : "Enter 10-digit number"}
                          value={formData.phone}
                          onChange={handleInputChange}
                       />
                  </div>

                  <div>
                       <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                       <input 
                          type="password" 
                          name="password"
                          required
                          className="w-full border border-gray-300 rounded-sm p-3 focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none transition"
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={handleInputChange}
                       />
                  </div>

                  {(selectedRole !== UserRole.BDO) && (
                     <div className="animate-fade-in">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Select Village</label>
                        <div className="relative">
                            <select 
                            name="villageId"
                            className="w-full border border-gray-300 rounded-sm p-3 focus:ring-1 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none bg-white appearance-none cursor-pointer"
                            value={formData.villageId}
                            onChange={handleInputChange}
                            required={!isLoginMode}
                            >
                            <option value="">-- Select Village --</option>
                            {villages.map(v => <option key={v.id} value={v.id}>{txt(v.name)}</option>)}
                            </select>
                            <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500">
                                <ChevronRight size={16} className="rotate-90"/>
                            </div>
                        </div>
                     </div>
                  )}

                  {error && (
                      <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-sm animate-fade-in">
                          <p className="font-medium">Error</p>
                          <p>{error}</p>
                      </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-[#1e3a8a] text-white font-bold py-3.5 rounded-sm hover:bg-blue-900 transition shadow-lg flex items-center justify-center gap-2 mt-4 uppercase tracking-wide text-sm"
                  >
                    {isLoginMode ? <LogIn size={18} /> : <UserPlus size={18} />}
                    {isLoginMode ? t.login : 'Create Account'}
                  </button>
                  
                  {isLoginMode && (
                    <div className="mt-6 text-center">
                        <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">Demo Credentials</p>
                        <div className="flex justify-center gap-2 text-xs text-gray-600 flex-wrap">
                            <span className="bg-gray-100 px-2 py-1 rounded border border-gray-200">BDO: Rajesh</span>
                            <span className="bg-gray-100 px-2 py-1 rounded border border-gray-200">Sec: Amit</span>
                            <span className="bg-gray-100 px-2 py-1 rounded border border-gray-200">User: Ramesh</span>
                        </div>
                    </div>
                  )}
               </form>
           </div>

        </div>
      </div>
    </div>
  );
};

const PublicProjectView = ({ projectId }: { projectId: string }) => {
  const { projects } = useAppContext();
  const project = projects.find(p => p.id === projectId);

  if (!project) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
       <div className="text-center p-6 bg-white rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-red-500 mb-2">Project Not Found</h2>
          <p className="text-gray-500">The QR code scanned is invalid or the project does not exist.</p>
          <a href={window.location.pathname} className="mt-4 inline-block text-blue-600 hover:underline">Go Home</a>
       </div>
    </div>
  );

  return (
    <ProjectTransparencyModal 
      project={project} 
      dualLanguage={true}
      onClose={() => { window.location.href = window.location.pathname; }} 
    />
  );
};

const MainApp = () => {
  const { currentUser, t } = useAppContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showLogin, setShowLogin] = useState(false);

  if (currentUser) {
    const renderDashboard = () => {
      switch (currentUser.role) {
        case UserRole.BDO:
          return <DashboardBDO activeTab={activeTab} />;
        case UserRole.SECRETARY:
          return <DashboardSecretary activeTab={activeTab} />;
        case UserRole.VILLAGER:
          return <DashboardVillager activeTab={activeTab} />;
        default:
          return <div>{t.unknownRole}</div>;
      }
    };

    return (
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderDashboard()}
      </Layout>
    );
  }

  if (showLogin) {
    return <AuthScreen onBack={() => setShowLogin(false)} />;
  }

  return <HomePage onLoginClick={() => setShowLogin(true)} />;
};

const App: React.FC = () => {
  const [publicProjectId, setPublicProjectId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pId = params.get('projectId');
    if (pId) {
      setPublicProjectId(pId);
    }
  }, []);

  return (
    <AppProvider>
      {publicProjectId ? (
        <PublicProjectView projectId={publicProjectId} />
      ) : (
        <MainApp />
      )}
    </AppProvider>
  );
};

export default App;