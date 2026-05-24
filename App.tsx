import React, { useState, useEffect } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Layout } from './components/Layout';
import { DashboardBDO } from './components/DashboardBDO';
import { DashboardSecretary } from './components/DashboardSecretary';
import { DashboardVillager } from './components/DashboardVillager';
import { HomePage } from './components/HomePage';
import { MOCK_USERS } from './constants';
import { UserRole } from './types';
import { Languages, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { ProjectTransparencyModal } from './components/CommonComponents';

const LoginScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { login, t, txt, setLanguage, language, isVoiceEnabled, toggleVoice } = useAppContext();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full relative">
        
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 transition"
          title={t.backToHome}
        >
          <ArrowLeft size={24} />
        </button>

        <div className="absolute top-4 right-4 flex gap-2">
           <button 
             onClick={toggleVoice}
             className={`flex items-center justify-center p-1.5 rounded transition-colors ${
               isVoiceEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
             }`}
             title={isVoiceEnabled ? t.voiceOn : t.voiceOff}
             aria-label={isVoiceEnabled ? t.voiceOn : t.voiceOff}
          >
            {isVoiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button 
             onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
             className="flex items-center space-x-1 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100"
          >
            <Languages size={14} />
            <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>
        </div>

        <div className="text-center mb-8 mt-6">
          <h1 className="text-3xl font-bold text-blue-700 mb-2">{t.appTitle}</h1>
          <p className="text-gray-500">{t.loginSub}</p>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold text-gray-400 uppercase text-center mb-4">{t.selectRole}</p>
          {MOCK_USERS.map(user => {
            let roleLabel = '';
            if (user.role === UserRole.BDO) roleLabel = t.roleBDO;
            else if (user.role === UserRole.SECRETARY) roleLabel = t.roleSecretary;
            else roleLabel = t.roleVillager;

            return (
              <button
                key={user.id}
                onClick={() => login(user.id)}
                className="w-full flex items-center p-4 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition group"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mr-4 ${
                  user.role === UserRole.BDO ? 'bg-purple-100 text-purple-600' :
                  user.role === UserRole.SECRETARY ? 'bg-orange-100 text-orange-600' :
                  'bg-green-100 text-green-600'
                }`}>
                  {user.role[0]}
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-800 group-hover:text-blue-700">{txt(user.name)}</p>
                  <p className="text-xs text-gray-500">{roleLabel}</p>
                </div>
              </button>
            );
          })}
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
    return <LoginScreen onBack={() => setShowLogin(false)} />;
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