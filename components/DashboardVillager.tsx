import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { StatusBadge, ProjectTransparencyModal } from './CommonComponents';
import { MessageSquarePlus, Send, AlertCircle, HardHat, User, Repeat, Mic, MicOff, Loader2, Image as ImageIcon, MapPin, X, Clock, QrCode, Scan, EyeOff, Trophy, Calendar, Users, CheckCircle, MessageCircle } from 'lucide-react';
import { Issue, ProjectStatus, Project, EventFeedback } from '../types';

interface DashboardVillagerProps {
  activeTab?: string;
}

export const DashboardVillager: React.FC<DashboardVillagerProps> = ({ activeTab = 'dashboard' }) => {
  const { currentUser, projects, issues, reportIssue, repostIssue, t, txt, language, successStories, events, joinEvent, leaveEvent, addEventFeedback } = useAppContext();
  
  const myProjects = projects.filter(p => p.villageId === currentUser?.villageId);
  const villageIssues = issues.filter(i => i.villageId === currentUser?.villageId); 
  const villageEvents = events.filter(e => e.villageId === currentUser?.villageId);

  const sanctionedProjects = myProjects.filter(p => p.status === ProjectStatus.PLANNED);
  const activeProjects = myProjects.filter(p => p.status !== ProjectStatus.PLANNED);

  const myStories = successStories.filter(story => {
     const p = projects.find(proj => proj.id === story.projectId);
     return p && p.villageId === currentUser?.villageId;
  });

  const [issueText, setIssueText] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [issueType, setIssueType] = useState<'PROJECT' | 'GENERAL'>('PROJECT');
  const [filterView, setFilterView] = useState<'ALL' | 'MINE'>('ALL');
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  const [viewProofTask, setViewProofTask] = useState<{projectId: string, taskId: string} | null>(null);

  const [showScanner, setShowScanner] = useState(false);
  const [scanning, setScanning] = useState(false);
  
  const [transparencyProject, setTransparencyProject] = useState<Project | null>(null); 

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Feedback State
  const [showFeedbackModal, setShowFeedbackModal] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIssueText(prev => prev + (prev.length > 0 ? ' ' : '') + transcript);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleSubmitIssue = () => {
    if (!issueText) return;
    if (issueType === 'PROJECT' && !selectedProject) return;

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      projectId: issueType === 'PROJECT' ? selectedProject : undefined,
      villageId: currentUser?.villageId || '',
      reportedBy: isAnonymous ? 'Anonymous' : (currentUser?.name || 'Anonymous'),
      description: issueText,
      resolved: false,
      createdAt: new Date().toISOString(),
      repostCount: 0,
      repostedBy: []
    };

    reportIssue(newIssue);
    setIssueText('');
    setSelectedProject('');
    setIssueType('PROJECT');
    setIsAnonymous(false);
    alert("Issue reported successfully!");
  };

  const handleRepost = (issueId: string) => {
    if (currentUser?.id) {
        repostIssue(issueId, currentUser.id);
    }
  };

  const handleSimulateScan = () => {
    setScanning(true);
    setTimeout(() => {
        setScanning(false);
        setShowScanner(false);
        
        const projectToOpen = activeProjects[0] || myProjects[0] || projects[0];
        
        if (projectToOpen) {
            setTransparencyProject(projectToOpen);
        } else {
            alert(t.noActiveProjects);
        }
    }, 2000);
  };

  const handlePostFeedback = () => {
    if (!feedbackText || !showFeedbackModal || !currentUser) return;
    
    const feedback: EventFeedback = {
        id: `fb-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        text: feedbackText,
        createdAt: new Date().toISOString()
    };
    
    addEventFeedback(showFeedbackModal, feedback);
    setFeedbackText('');
  };

  const getProjectTitle = (projectId?: string) => {
    if (!projectId) return null;
    return projects.find(p => p.id === projectId)?.title;
  };

  const getViewProofDetails = () => {
    if(!viewProofTask) return null;
    const p = projects.find(proj => proj.id === viewProofTask.projectId);
    const t = p?.tasks.find(task => task.id === viewProofTask.taskId);
    return t;
  };

  const proofDetails = getViewProofDetails();

  const filteredIssues = filterView === 'ALL' 
    ? villageIssues 
    : villageIssues.filter(i => i.reportedBy === currentUser?.name);

  // Helper to find selected event
  const selectedEvent = events.find(e => e.id === showFeedbackModal);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      {activeTab === 'dashboard' && (
        <>
            <div className="bg-white border-t-4 border-[#1e3a8a] rounded-sm p-6 shadow-sm flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 gov-font mb-1">{t.namaste}, {txt(currentUser?.name.split(' ')[0] || '')}</h2>
                    <p className="text-sm text-gray-600">{t.trackDev}</p>
                </div>
                
                <button 
                onClick={() => setShowScanner(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white p-3 rounded-sm shadow-sm transition flex flex-col items-center gap-1"
                title={t.scanQr}
                >
                    <Scan size={20} />
                    <span className="text-[10px] font-bold uppercase">{t.scanQr}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="bg-white p-4 rounded-sm border border-gray-200 shadow-sm text-center">
                   <p className="text-gray-500 text-xs uppercase font-bold mb-1">{t.activeProjectsCount}</p>
                   <p className="text-3xl font-bold text-blue-700">{activeProjects.length}</p>
               </div>
               <div className="bg-white p-4 rounded-sm border border-gray-200 shadow-sm text-center">
                   <p className="text-gray-500 text-xs uppercase font-bold mb-1">{t.upcomingEvents}</p>
                   <p className="text-3xl font-bold text-purple-700">{villageEvents.length}</p>
               </div>
               <div className="bg-white p-4 rounded-sm border border-gray-200 shadow-sm text-center">
                   <p className="text-gray-500 text-xs uppercase font-bold mb-1">{t.openIssues}</p>
                   <p className="text-3xl font-bold text-red-700">{villageIssues.filter(i => !i.resolved).length}</p>
               </div>
            </div>
        </>
      )}

      {activeTab === 'events' && (
        <div className="gov-card p-5">
            <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
                <Calendar className="text-[#1e3a8a]" size={20} />
                <h3 className="text-lg font-bold text-gray-800 gov-font uppercase">{t.communityEvents}</h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
                {villageEvents.length === 0 && <p className="text-gray-500 text-sm col-span-2 italic bg-gray-50 p-4 text-center">{t.noEvents}</p>}
                {villageEvents.map(event => {
                    const isJoined = currentUser?.id && event.attendees.includes(currentUser.id);
                    const spotsLeft = event.totalSpots - event.attendees.length;
                    const isFull = spotsLeft <= 0;
                    const feedbackCount = event.feedback?.length || 0;
                    
                    return (
                        <div key={event.id} className="bg-white border border-gray-300 rounded-sm p-4 relative">
                            <div className="absolute top-0 left-0 w-1 h-full bg-purple-600"></div>
                            <div className="flex justify-between items-start mb-2 pl-2">
                                <h4 className="font-bold text-md text-gray-900 gov-font">{txt(event.title)}</h4>
                                {isJoined && <span className="bg-green-100 text-green-800 border border-green-200 text-[10px] px-2 py-0.5 rounded-sm font-bold flex items-center gap-1"><CheckCircle size={10}/> {t.joined}</span>}
                            </div>
                            
                            <div className="space-y-1 text-sm text-gray-600 mb-4 pl-2">
                                <div className="flex items-center gap-2 text-xs">
                                    <MapPin size={14} className="text-gray-400"/>
                                    <span>{txt(event.address)}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                    <Clock size={14} className="text-gray-400"/>
                                    <span>{new Date(event.date).toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                                    <Users size={14} className="text-gray-400"/>
                                    <span>{spotsLeft} {t.spotsLeft}</span>
                                </div>
                            </div>
                            
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => {
                                        if (!currentUser?.id) return;
                                        if (isJoined) {
                                            leaveEvent(event.id, currentUser.id);
                                        } else {
                                            joinEvent(event.id, currentUser.id);
                                        }
                                    }}
                                    disabled={!isJoined && isFull}
                                    className={`flex-1 py-1.5 rounded-sm font-bold text-xs uppercase tracking-wide transition flex items-center justify-center gap-2 ${
                                        isJoined 
                                        ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                        : isFull 
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-[#1e3a8a] text-white hover:bg-blue-800'
                                    }`}
                                >
                                    {isJoined ? (
                                        <><X size={14} /> {t.leaveEvent}</>
                                    ) : isFull ? (
                                        'Full' 
                                    ) : (
                                        t.joinEvent
                                    )}
                                </button>

                                <button
                                onClick={() => setShowFeedbackModal(event.id)}
                                className="px-3 py-1.5 rounded-sm font-bold text-xs uppercase tracking-wide border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center gap-1"
                                title={t.experiences}
                                >
                                    <MessageCircle size={14} /> {feedbackCount}
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
      )}

      {activeTab === 'projects' && (
          <div className="space-y-6">
            {myStories.length > 0 && (
                <div className="gov-card p-5">
                    <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
                        <Trophy className="text-orange-600" size={20} />
                        <h3 className="text-lg font-bold text-gray-800 gov-font uppercase">{t.villageAchievements}</h3>
                    </div>
                    
                    <div className="grid gap-4">
                        {myStories.map(story => {
                            const project = projects.find(p => p.id === story.projectId);
                            return (
                                <div key={story.id} className="bg-orange-50 border border-orange-200 rounded-sm p-4">
                                    <h4 className="font-bold text-md text-gray-900 mb-1 gov-font">{txt(project?.title || '')}</h4>
                                    <p className="text-[10px] text-orange-800 font-bold uppercase mb-2">
                                        {new Date(story.createdAt).toLocaleDateString()}
                                    </p>
                                    <p className="text-gray-800 text-sm italic border-l-2 border-orange-300 pl-3 mb-3 bg-white/50 p-2">
                                        "{language === 'hi' && story.descriptionHi ? story.descriptionHi : story.description}"
                                    </p>
                                    
                                    {story.mediaUrl && (
                                        <div className="rounded-sm overflow-hidden border border-orange-200 shadow-sm w-full max-w-sm">
                                        {story.mediaType === 'video' ? (
                                            <video src={story.mediaUrl} controls className="w-full h-40 object-cover bg-black" />
                                        ) : (
                                            <img src={story.mediaUrl} alt="Success Story" className="w-full h-40 object-cover" />
                                        )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {sanctionedProjects.length > 0 && (
                <div className="gov-card p-5">
                <h3 className="text-lg font-bold text-gray-800 mb-4 gov-font uppercase border-b border-gray-200 pb-2">{t.sanctionedProjects}</h3>
                <div className="space-y-3">
                    {sanctionedProjects.map(project => (
                    <div key={project.id} className="bg-white rounded-sm border border-gray-300 p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-gray-900">{txt(project.title)}</h4>
                                <p className="text-sm text-gray-600 mt-1 font-mono">{t.totalBudget}: ₹{project.totalBudget.toLocaleString()}</p>
                            </div>
                            <StatusBadge status={project.status} />
                        </div>
                        <div className="mt-2 text-xs text-blue-800 font-medium flex items-center gap-1">
                            <Clock size={12} />
                            <span>{t.waitingForStart}</span>
                        </div>
                    </div>
                    ))}
                </div>
                </div>
            )}

            <div className="gov-card p-5">
                <h3 className="text-lg font-bold text-gray-800 mb-4 gov-font uppercase border-b border-gray-200 pb-2">{t.executedProjects}</h3>
                <div className="space-y-4">
                {activeProjects.map(project => (
                    <div key={project.id} className="bg-white rounded-sm border border-gray-300 relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-600"></div>
                    <div className="p-4 pl-5">
                        <div className="flex justify-between items-start mb-2">
                        <h4 className="text-lg font-bold text-gray-900 gov-font">{txt(project.title)}</h4>
                        <StatusBadge status={project.status} />
                        </div>
                        
                        <div className="mt-2 mb-2 bg-gray-50 p-2 border border-gray-100 rounded-sm">
                        <div className="flex justify-between text-xs text-gray-600 mb-1 font-bold uppercase">
                            <span>{t.workProgress}</span>
                            <span>{project.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-none h-3 border border-gray-300">
                            <div 
                            className={`h-full transition-all duration-1000 ${
                                project.progress === 100 ? 'bg-green-600' : 'bg-blue-600'
                            }`} 
                            style={{ width: `${project.progress}%` }}
                            ></div>
                        </div>
                        </div>

                        <div className="mt-3">
                        <p className="text-[10px] font-bold text-gray-500 uppercase mb-2">{t.tasksStatus}</p>
                        <div className="space-y-1">
                            {project.tasks.map(task => (
                            <div key={task.id} className="flex items-center justify-between text-sm py-1 border-b border-dotted border-gray-200 last:border-0">
                                <div className="flex items-center gap-2">
                                    <span className={`text-xs ${task.isCompleted ? 'text-green-600 font-bold' : 'text-gray-400'}`}>
                                        {task.isCompleted ? '✓' : '•'}
                                    </span>
                                    <span className={task.isCompleted ? 'text-gray-800' : 'text-gray-500'}>{txt(task.description)}</span>
                                </div>
                                {task.isCompleted && task.proofImage && (
                                <button 
                                    onClick={() => setViewProofTask({projectId: project.id, taskId: task.id})}
                                    className="text-blue-700 hover:text-blue-900 text-[10px] uppercase font-bold flex items-center gap-1 bg-blue-50 px-2 py-0.5 border border-blue-200 rounded-sm"
                                >
                                    <ImageIcon size={12} /> <span>{t.viewProof}</span>
                                </button>
                                )}
                            </div>
                            ))}
                        </div>
                        </div>
                    </div>
                    </div>
                ))}
                {activeProjects.length === 0 && (
                    <div className="text-center py-8 bg-gray-50 border border-gray-200 border-dashed">
                    <p className="text-gray-500 italic">{t.noActiveProjects}</p>
                    </div>
                )}
                </div>
            </div>
          </div>
      )}

      {activeTab === 'report_issue' && (
        <div className="bg-white border-2 border-red-700 rounded-sm p-6 shadow-xl relative">
          <div className="absolute top-0 left-0 w-full bg-red-700 h-1"></div>
          <h3 className="text-lg font-bold text-gray-900 mb-4 gov-font">{t.reportIssue}</h3>
          
          <div className="flex bg-gray-100 p-1 mb-4 border border-gray-300">
            <button 
              onClick={() => setIssueType('PROJECT')}
              className={`flex-1 py-2 text-sm font-bold uppercase rounded-sm flex items-center justify-center gap-2 transition ${
                issueType === 'PROJECT' ? 'bg-white text-blue-800 shadow-sm border border-gray-200' : 'text-gray-500 hover:bg-gray-200'
              }`}
            >
              <HardHat size={16} /> {t.projectRelated}
            </button>
            <button 
              onClick={() => setIssueType('GENERAL')}
              className={`flex-1 py-2 text-sm font-bold uppercase rounded-sm flex items-center justify-center gap-2 transition ${
                issueType === 'GENERAL' ? 'bg-white text-red-700 shadow-sm border border-gray-200' : 'text-gray-500 hover:bg-gray-200'
              }`}
            >
              <AlertCircle size={16} /> {t.generalIssue}
            </button>
          </div>

          {issueType === 'PROJECT' && (
            <div className="mb-4">
              <label className="block text-sm font-bold text-gray-700 mb-2">{t.whichProject}</label>
              <select 
                className="w-full p-2 border border-gray-300 bg-white focus:ring-1 focus:ring-blue-500 rounded-sm"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                <option value="">{t.selectProject}</option>
                {myProjects.map(p => <option key={p.id} value={p.id}>{txt(p.title)}</option>)}
              </select>
            </div>
          )}

          <div className="mb-4 relative">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              {issueType === 'PROJECT' ? t.describeProjectIssue : t.describeVillageProblem}
            </label>
            <div className="relative">
              <textarea 
                className={`w-full p-3 border rounded-sm h-32 pr-12 text-sm ${isListening ? 'bg-red-50 border-red-300' : 'bg-white border-gray-300'}`}
                placeholder={isListening ? (language === 'hi' ? 'बोलिये...' : 'Listening...') : (issueType === 'PROJECT' ? t.exampleSolar : t.exampleRoad)}
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
              ></textarea>
              <button
                onClick={toggleListening}
                className={`absolute right-3 bottom-3 p-2 rounded-full transition-all ${
                  isListening 
                    ? 'bg-red-600 text-white animate-pulse' 
                    : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                }`}
                title="Speak to type"
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center mb-6 bg-gray-50 p-2 border border-gray-200 cursor-pointer hover:bg-gray-100 transition" onClick={() => setIsAnonymous(!isAnonymous)}>
              <input 
                id="anonCheckbox" 
                type="checkbox" 
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="anonCheckbox" className="ml-2 text-sm text-gray-700 font-bold select-none flex items-center gap-2 cursor-pointer">
                  <EyeOff size={16} className="text-gray-500"/> {t.postAnonymously}
              </label>
          </div>

          <div className="flex gap-3">
             <button 
               onClick={handleSubmitIssue}
               disabled={!issueText || (issueType === 'PROJECT' && !selectedProject)}
               className="w-full py-2 bg-[#1e3a8a] text-white font-bold rounded-sm flex justify-center items-center gap-2 disabled:opacity-50 uppercase text-sm hover:bg-blue-900"
             >
               <Send size={16} /> {t.submit}
             </button>
          </div>
        </div>
      )}

      {activeTab === 'community_voice' && (
        <div className="gov-card p-0">
         <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex justify-between items-center">
           <h3 className="text-md font-bold text-gray-700 gov-font uppercase">{t.communityLog}</h3>
           <div className="flex border border-gray-300 bg-white rounded-sm">
             <button 
               onClick={() => setFilterView('ALL')}
               className={`px-3 py-1 text-xs font-bold transition ${filterView === 'ALL' ? 'bg-gray-200 text-gray-900' : 'text-gray-500 hover:bg-gray-50'}`}
             >
               {t.all}
             </button>
             <div className="w-px bg-gray-300"></div>
             <button 
               onClick={() => setFilterView('MINE')}
               className={`px-3 py-1 text-xs font-bold transition ${filterView === 'MINE' ? 'bg-gray-200 text-gray-900' : 'text-gray-500 hover:bg-gray-50'}`}
             >
               {t.myPosts}
             </button>
           </div>
         </div>
         
         <div className="divide-y divide-gray-200">
           {filteredIssues.map(issue => {
             const projectTitle = getProjectTitle(issue.projectId);
             const isMine = issue.reportedBy === currentUser?.name;
             const hasReposted = currentUser?.id && issue.repostedBy && issue.repostedBy.includes(currentUser.id);
             
             return (
               <div key={issue.id} className={`p-4 ${issue.resolved ? 'bg-green-50/30' : 'bg-white'}`}>
                 <div className="flex justify-between items-start mb-2">
                   <p className="font-medium text-gray-900 text-sm leading-snug">{txt(issue.description)}</p>
                   <div className="flex flex-col items-end gap-1">
                       <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-sm shrink-0 ml-2 uppercase ${issue.resolved ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                         {issue.resolved ? t.resolved : t.open}
                       </span>
                   </div>
                 </div>
                 <div className="flex justify-between items-end mt-1">
                    <div className="flex items-center space-x-2">
                       {isMine ? (
                         <span className="flex items-center text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 rounded-sm">
                           <User size={10} className="mr-1" /> {t.you}
                         </span>
                       ) : (
                         <span className="text-[10px] text-gray-600 flex items-center font-semibold">
                           <User size={10} className="mr-1" /> {txt(issue.reportedBy)}
                         </span>
                       )}
                       <span className="text-[10px] text-gray-400">• {new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {projectTitle ? (
                        <span className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-sm border border-gray-200 font-bold uppercase truncate max-w-[100px]">
                            {txt(projectTitle)}
                        </span>
                        ) : (
                        <span className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-sm border border-gray-200 font-bold uppercase">
                            {t.general}
                        </span>
                        )}
                        
                        <button 
                          onClick={() => handleRepost(issue.id)}
                          disabled={hasReposted || issue.resolved}
                          className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-sm transition border font-bold uppercase ${
                            hasReposted 
                              ? 'bg-orange-100 text-orange-700 border-orange-200' 
                              : issue.resolved
                                ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                                : 'bg-white text-gray-600 border-gray-300 hover:bg-orange-50 hover:text-orange-700'
                          }`}
                        >
                           <Repeat size={10} className={hasReposted ? 'fill-current' : ''} />
                           {hasReposted ? t.reposted : t.repost} 
                           <span className="ml-0.5">{issue.repostCount > 0 ? `(${issue.repostCount})` : ''}</span>
                        </button>
                    </div>
                 </div>
               </div>
             );
           })}
           {filteredIssues.length === 0 && (
             <div className="text-center py-6">
               <p className="text-gray-400 text-sm">{t.noIssuesFound}</p>
             </div>
           )}
         </div>
        </div>
      )}

      {proofDetails && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4" onClick={() => setViewProofTask(null)}>
             <div className="bg-white rounded-sm max-w-lg w-full overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-3 border-b flex justify-between items-center bg-gray-100">
                    <h3 className="font-bold text-gray-800 uppercase text-sm">{t.viewProof}</h3>
                    <button onClick={() => setViewProofTask(null)}><X size={20} /></button>
                </div>
                <div className="p-4">
                    {proofDetails.proofImage ? (
                        <div className="border border-gray-300 bg-gray-50 aspect-video mb-4 p-1">
                            <img src={proofDetails.proofImage} alt="Task Proof" className="w-full h-full object-contain"/>
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center bg-gray-100 text-gray-500 border border-dashed">No Image</div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-gray-600 font-mono bg-gray-50 p-2 border">
                        <MapPin size={14} />
                        {proofDetails.proofLocation ? (
                            <span>{t.lat}: {proofDetails.proofLocation.lat.toFixed(6)}, {t.lng}: {proofDetails.proofLocation.lng.toFixed(6)}</span>
                        ) : (
                            <span>{t.noLocationData}</span>
                        )}
                    </div>
                </div>
             </div>
         </div>
      )}

      {showScanner && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-95 z-50 flex flex-col items-center justify-center p-4">
           <button onClick={() => setShowScanner(false)} className="absolute top-4 right-4 text-white p-2">
              <X size={32} />
           </button>
           
           <div className="w-full max-w-sm aspect-square border-4 border-white/20 rounded-sm relative overflow-hidden bg-black flex flex-col items-center justify-center">
              {!scanning && <QrCode size={64} className="text-white/50" />}
              {scanning && <Loader2 size={64} className="text-green-500 animate-spin" />}
              <div className="absolute inset-0 border-2 border-green-500/50 animate-pulse"></div>
              {/* Corner markers */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-500"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-500"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-500"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-500"></div>
           </div>
           
           <p className="text-gray-300 mt-6 font-medium text-center uppercase tracking-wide text-sm">{scanning ? t.scanning : t.qrHelp}</p>
           
           {!scanning && (
             <button 
               onClick={handleSimulateScan}
               className="mt-8 bg-blue-700 text-white px-8 py-3 rounded-sm font-bold hover:bg-blue-600 transition uppercase tracking-wider"
             >
               {t.scanQr} (Demo)
             </button>
           )}
        </div>
      )}

      {transparencyProject && (
        <ProjectTransparencyModal 
           project={transparencyProject} 
           dualLanguage={true}
           onClose={() => {
              setTransparencyProject(null);
           }} 
        />
      )}

      {/* Event Feedback Modal */}
      {selectedEvent && showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4">
           <div className="bg-white rounded-sm w-full max-w-md shadow-2xl overflow-hidden border-t-4 border-purple-600">
               <div className="p-4 border-b flex justify-between items-center bg-purple-50">
                  <h3 className="font-bold text-gray-900 gov-font">{txt(selectedEvent.title)} - {t.experiences}</h3>
                  <button onClick={() => setShowFeedbackModal(null)} className="text-gray-500 hover:text-gray-800"><X size={20}/></button>
               </div>
               
               <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
                  {(!selectedEvent.feedback || selectedEvent.feedback.length === 0) && (
                      <p className="text-center text-gray-500 text-sm italic py-4">{t.noExperiences}</p>
                  )}
                  {selectedEvent.feedback?.map((fb) => (
                      <div key={fb.id} className="bg-gray-50 p-3 rounded-sm border border-gray-200">
                          <p className="text-xs font-bold text-blue-800 mb-1 flex justify-between">
                              <span>{fb.userName}</span>
                              <span className="text-gray-400 font-normal">{new Date(fb.createdAt).toLocaleDateString()}</span>
                          </p>
                          <p className="text-sm text-gray-700">{fb.text}</p>
                      </div>
                  ))}
               </div>

               {currentUser?.id && selectedEvent.attendees.includes(currentUser.id) && (
                   <div className="p-4 border-t bg-gray-50">
                       <label className="block text-xs font-bold text-gray-600 uppercase mb-2">{t.shareExperience}</label>
                       <textarea 
                          className="w-full border border-gray-300 rounded-sm p-2 text-sm h-20 mb-2 focus:ring-1 focus:ring-purple-500"
                          placeholder={t.howWasEvent}
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                       ></textarea>
                       <button 
                         onClick={handlePostFeedback}
                         disabled={!feedbackText}
                         className="w-full bg-purple-600 text-white font-bold text-xs uppercase py-2 rounded-sm hover:bg-purple-700 disabled:opacity-50"
                       >
                         {t.postExperience}
                       </button>
                   </div>
               )}
           </div>
        </div>
      )}

    </div>
  );
};