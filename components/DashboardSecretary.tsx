import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Project, ProjectStatus, Task, Event } from '../types';
import { StatusBadge, IssueCard, BudgetChart, ProgressChart, QRCodeModal } from './CommonComponents';
import { Edit2, Save, PlayCircle, AlertCircle, Camera, MapPin, X, UploadCloud, Loader2, Image as ImageIcon, CheckCircle, QrCode, CalendarPlus, Users, Clock, Calendar } from 'lucide-react';

interface DashboardSecretaryProps {
  activeTab?: string;
}

export const DashboardSecretary: React.FC<DashboardSecretaryProps> = ({ activeTab = 'dashboard' }) => {
  const { currentUser, projects, issues, updateProjectTasks, updateProjectStatus, resolveIssue, t, txt, addEvent, updateEvent, events } = useAppContext();
  
  const myProjects = projects.filter(p => p.villageId === currentUser?.villageId);
  
  const plannedProjects = myProjects.filter(p => p.status === ProjectStatus.PLANNED);
  const activeProjects = myProjects.filter(p => p.status !== ProjectStatus.PLANNED);
  
  const myIssues = issues.filter(i => i.villageId === currentUser?.villageId);
  const myEvents = events.filter(e => e.villageId === currentUser?.villageId);

  const [editingProject, setEditingProject] = useState<string | null>(null);
  const [qrProject, setQrProject] = useState<Project | null>(null);

  const [verifyingTask, setVerifyingTask] = useState<{projectId: string, taskId: string} | null>(null);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [locationCoords, setLocationCoords] = useState<{lat: number, lng: number} | null>(null);
  const [viewProofTask, setViewProofTask] = useState<{projectId: string, taskId: string} | null>(null);

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({ title: '', address: '', date: '', totalSpots: 50 });

  const openCreateModal = () => {
    setEditingEventId(null);
    setNewEvent({ title: '', address: '', date: '', totalSpots: 50 });
    setShowEventModal(true);
  };

  const openEditModal = (event: Event) => {
    setEditingEventId(event.id);
    // Try to format date for input (YYYY-MM-DDThh:mm)
    let formattedDate = event.date;
    try {
        // Convert to local time string for input if it looks like ISO
        const d = new Date(event.date);
        const offset = d.getTimezoneOffset() * 60000;
        formattedDate = new Date(d.getTime() - offset).toISOString().slice(0, 16);
    } catch(e) {}

    setNewEvent({
        title: event.title,
        address: event.address,
        date: formattedDate,
        totalSpots: event.totalSpots
    });
    setShowEventModal(true);
  };

  const handleSaveEvent = () => {
    if (!newEvent.title || !newEvent.address || !newEvent.date || !currentUser?.villageId) return;
    
    if (editingEventId) {
        const existingEvent = events.find(e => e.id === editingEventId);
        if (existingEvent) {
             const updatedEvent: Event = {
                 ...existingEvent,
                 title: newEvent.title,
                 address: newEvent.address,
                 date: newEvent.date,
                 totalSpots: Number(newEvent.totalSpots)
             };
             updateEvent(updatedEvent);
             alert(t.eventUpdated);
        }
    } else {
        const event: Event = {
            id: `evt-${Date.now()}`,
            title: newEvent.title,
            description: '', 
            address: newEvent.address,
            date: newEvent.date,
            totalSpots: Number(newEvent.totalSpots),
            villageId: currentUser.villageId,
            organizerId: currentUser.id,
            attendees: []
        };
        addEvent(event);
        alert(t.eventCreated);
    }
    
    setShowEventModal(false);
    setNewEvent({ title: '', address: '', date: '', totalSpots: 50 });
    setEditingEventId(null);
  };

  const handleTaskCheckboxClick = (project: Project, task: Task) => {
    if (task.isCompleted) {
        const updatedTasks = project.tasks.map(t => 
            t.id === task.id ? { ...t, isCompleted: false, proofImage: undefined, proofLocation: undefined } : t
        );
        updateProjectAndProgress(project, updatedTasks);
    } else {
        setVerifyingTask({ projectId: project.id, taskId: task.id });
        setProofImage(null);
        setLocationStatus('idle');
        setLocationCoords(null);
    }
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setProofImage(reader.result as string);
        };
        reader.readAsDataURL(file);

        if (navigator.geolocation) {
            setLocationStatus('loading');
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocationCoords({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                    setLocationStatus('success');
                },
                (error) => {
                    console.error("Geo error:", error);
                    setLocationStatus('error');
                },
                { enableHighAccuracy: true }
            );
        } else {
            setLocationStatus('error');
        }
    }
  };

  const handleVerifyAndComplete = () => {
    if (!verifyingTask || !proofImage) return;

    const project = projects.find(p => p.id === verifyingTask.projectId);
    if (!project) return;

    const updatedTasks = project.tasks.map(t => {
        if (t.id === verifyingTask.taskId) {
            return {
                ...t,
                isCompleted: true,
                proofImage: proofImage,
                proofLocation: locationCoords || undefined
            };
        }
        return t;
    });

    updateProjectAndProgress(project, updatedTasks);
    setVerifyingTask(null);
  };

  const updateProjectAndProgress = (project: Project, updatedTasks: Task[]) => {
      const completedCount = updatedTasks.filter(t => t.isCompleted).length;
      const totalCount = updatedTasks.length;
      const newProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
      
      let newStatus = project.status;
      if (newProgress === 100) newStatus = ProjectStatus.COMPLETED;
      else if (newProgress > 0 && newStatus === ProjectStatus.PLANNED) newStatus = ProjectStatus.IN_PROGRESS;
      else if (newProgress < 100 && newStatus === ProjectStatus.COMPLETED) newStatus = ProjectStatus.IN_PROGRESS;

      updateProjectTasks(project.id, updatedTasks);
      updateProjectStatus(project.id, newStatus, newProgress);
  };

  const [allocationValues, setAllocationValues] = useState<Record<string, number>>({});

  const startAllocation = (project: Project) => {
      setEditingProject(project.id);
      const initialValues: Record<string, number> = {};
      project.tasks.forEach(t => initialValues[t.id] = t.budgetAllocated);
      setAllocationValues(initialValues);
  };

  const handleBudgetChange = (taskId: string, val: string) => {
      setAllocationValues(prev => ({...prev, [taskId]: Number(val)}));
  };

  const saveAllocation = (project: Project) => {
      const updatedTasks = project.tasks.map(t => ({
          ...t,
          budgetAllocated: allocationValues[t.id] || 0
      }));
      
      updateProjectTasks(project.id, updatedTasks);
      
      if (project.status === ProjectStatus.PLANNED) {
          updateProjectStatus(project.id, ProjectStatus.IN_PROGRESS, 0);
      }
      
      setEditingProject(null);
  };

  const getTotalAllocated = (tasks: Task[]): number => {
      if (editingProject) {
        return (Object.values(allocationValues) as number[]).reduce((a, b) => a + b, 0);
      }
      return tasks.reduce((sum, t) => sum + t.budgetAllocated, 0);
  };

  const getViewProofDetails = () => {
    if(!viewProofTask) return null;
    const p = projects.find(proj => proj.id === viewProofTask.projectId);
    const t = p?.tasks.find(task => task.id === viewProofTask.taskId);
    return t;
  };

  const proofDetails = getViewProofDetails();

  return (
    <div className="space-y-8 animate-fade-in">
      
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProgressChart projects={myProjects} />
            <BudgetChart projects={myProjects} />
        </div>
      )}

      {activeTab === 'events' && (
        <div>
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-xl font-bold text-purple-900 mb-1">{t.communityEvents}</h3>
                    <p className="text-purple-700 text-sm">{myEvents.length} {t.activeEvents}</p>
                </div>
                <button 
                onClick={openCreateModal}
                className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-purple-700 flex items-center gap-2 shadow-sm"
                >
                <CalendarPlus size={20} />
                <span>{t.conductEvent}</span>
                </button>
            </div>

            {myEvents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {myEvents.map(event => (
                    <div key={event.id} className="bg-white p-5 rounded-xl border border-purple-100 shadow-sm relative overflow-hidden hover:shadow-md transition group">
                        <div className="flex justify-between items-start mb-3">
                            <h4 className="font-bold text-lg text-gray-800 line-clamp-1">{txt(event.title)}</h4>
                            <span className="bg-purple-50 text-purple-700 text-xs px-2 py-1 rounded font-bold whitespace-nowrap border border-purple-100">
                                {new Date(event.date).toLocaleDateString()}
                            </span>
                        </div>
                        
                        <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={16} className="text-purple-400" />
                                <span className="truncate">{txt(event.address)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock size={16} className="text-purple-400" />
                                <span>{new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                        </div>

                        <div className="mt-3">
                            <div className="flex justify-between text-xs text-gray-500 mb-1 font-medium">
                                <span>{t.joined}: {event.attendees.length}</span>
                                <span>{t.totalSpots}: {event.totalSpots}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2.5">
                                <div 
                                    className={`h-2.5 rounded-full transition-all duration-500 ${event.attendees.length >= event.totalSpots ? 'bg-red-500' : 'bg-purple-600'}`} 
                                    style={{ width: `${Math.min((event.attendees.length / event.totalSpots) * 100, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => openEditModal(event)}
                            className="absolute top-2 right-2 p-1.5 bg-white rounded-full text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-gray-200 opacity-0 group-hover:opacity-100 transition shadow-sm"
                            title={t.editEvent}
                        >
                            <Edit2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
            )}
        </div>
      )}

      {(activeTab === 'dashboard' || activeTab === 'projects') && (
        <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-blue-50">
                <h3 className="text-lg font-bold text-blue-800">{t.newProjects}</h3>
                </div>
                <div className="p-4 space-y-4">
                {plannedProjects.map(project => {
                    const isEditing = editingProject === project.id;
                    const totalAllocated = getTotalAllocated(project.tasks);
                    const isBudgetOverflow = totalAllocated > project.totalBudget;

                    return (
                    <div key={project.id} className="border border-blue-100 rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start mb-4">
                        <div>
                            <h4 className="font-bold text-lg text-gray-800">{txt(project.title)}</h4>
                            <p className="text-sm text-gray-500">{t.totalBudgetAvailable}: <span className="font-mono font-bold text-gray-800">₹{project.totalBudget.toLocaleString()}</span></p>
                        </div>
                        {!isEditing ? (
                            <div className="flex gap-2">
                                <button 
                                onClick={() => setQrProject(project)}
                                className="flex items-center space-x-1 text-gray-600 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition text-sm"
                                title={t.viewQr}
                                >
                                <QrCode size={16} /> <span>{t.viewQr}</span>
                                </button>
                                <button 
                                onClick={() => startAllocation(project)}
                                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                                >
                                <Edit2 size={16} />
                                <span>{t.allocateBudget}</span>
                                </button>
                            </div>
                        ) : (
                            <div className="flex space-x-2">
                            <button 
                                onClick={() => setEditingProject(null)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                            >
                                {t.cancel}
                            </button>
                            <button 
                                onClick={() => saveAllocation(project)}
                                disabled={isBudgetOverflow}
                                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                            >
                                {project.status === ProjectStatus.PLANNED ? <PlayCircle size={16} /> : <Save size={16} />}
                                <span>{project.status === ProjectStatus.PLANNED ? t.assignStart : t.saveChanges}</span>
                            </button>
                            </div>
                        )}
                        </div>

                        {isEditing && (
                        <div className="mb-4">
                            <div className="flex justify-between text-xs mb-1">
                            <span>{t.allocated}: ₹{totalAllocated.toLocaleString()}</span>
                            <span className={isBudgetOverflow ? 'text-red-600 font-bold' : 'text-gray-500'}>
                                {Math.round((totalAllocated / project.totalBudget) * 100)}%
                            </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                                className={`h-2 rounded-full transition-all ${isBudgetOverflow ? 'bg-red-500' : 'bg-blue-500'}`} 
                                style={{ width: `${Math.min((totalAllocated / project.totalBudget) * 100, 100)}%` }}
                            ></div>
                            </div>
                            {isBudgetOverflow && <p className="text-xs text-red-500 mt-1 flex items-center"><AlertCircle size={12} className="mr-1"/> {t.warningBudget}</p>}
                        </div>
                        )}

                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                            {project.tasks.length === 0 && <p className="text-sm text-gray-400 italic text-center py-2">{t.noTasksAdded}</p>}
                            {project.tasks.map(task => (
                            <div key={task.id} className="flex items-center justify-between text-sm">
                                <span className="text-gray-700 flex-1">{txt(task.description)}</span>
                                {isEditing ? (
                                <div className="w-32">
                                    <input 
                                    type="number" 
                                    className="w-full border border-gray-300 rounded px-2 py-1 text-right"
                                    value={allocationValues[task.id] || 0}
                                    onChange={(e) => handleBudgetChange(task.id, e.target.value)}
                                    />
                                </div>
                                ) : (
                                <span className="font-mono text-gray-600 w-24 text-right">₹{task.budgetAllocated.toLocaleString()}</span>
                                )}
                            </div>
                            ))}
                        </div>
                    </div>
                    );
                })}
                {plannedProjects.length === 0 && <p className="text-gray-500 text-center py-4">{t.noNewProjects}</p>}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">{t.activeProjects}</h3>
                </div>
                <div className="divide-y divide-gray-100">
                {activeProjects.map(project => {
                    const isEditing = editingProject === project.id;
                    const totalAllocated = getTotalAllocated(project.tasks);
                    const isBudgetOverflow = totalAllocated > project.totalBudget;

                    return (
                    <div key={project.id} className="p-4 hover:bg-gray-50 transition">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-2">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg text-gray-900">{txt(project.title)}</h4>
                            <StatusBadge status={project.status} />
                            </div>
                            <div className="flex items-center text-sm text-gray-500 gap-4">
                            <span>{t.budget}: ₹{project.totalBudget.toLocaleString()}</span>
                            <span>{t.progress}: {project.progress}%</span>
                            </div>
                        </div>
                        {!isEditing ? (
                        <div className="flex gap-2">
                            <button onClick={() => setQrProject(project)} className="flex items-center gap-1 text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200">
                                <QrCode size={16} /> {t.viewQr}
                            </button>
                            <button onClick={() => startAllocation(project)} className="text-blue-600 text-sm font-medium hover:underline">
                                {t.adjustBudgets}
                            </button>
                        </div>
                        ) : (
                        <div className="flex space-x-2">
                            <button 
                                onClick={() => setEditingProject(null)}
                                className="px-3 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50"
                            >
                                {t.cancel}
                            </button>
                            <button 
                                onClick={() => saveAllocation(project)}
                                disabled={isBudgetOverflow}
                                className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50"
                            >
                                {t.save}
                            </button>
                        </div>
                        )}
                    </div>

                    <div className="space-y-3 pl-0 md:pl-4 border-l-2 border-gray-100">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t.taskProgress}</p>
                        {project.tasks.map(task => (
                        <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded bg-white border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-3 flex-1">
                            <input 
                                type="checkbox" 
                                checked={task.isCompleted}
                                onChange={() => handleTaskCheckboxClick(project, task)}
                                className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                                disabled={isEditing}
                            />
                            <span className={`text-sm ${task.isCompleted ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                {txt(task.description)}
                            </span>
                            </div>
                            
                            <div className="flex items-center gap-4 pl-8 sm:pl-0">
                            {isEditing ? (
                                <input 
                                    type="number" 
                                    className="w-24 text-sm border border-gray-300 rounded px-1 text-right"
                                    value={allocationValues[task.id] || 0}
                                    onChange={(e) => handleBudgetChange(task.id, e.target.value)}
                                />
                            ) : (
                                <span className="text-xs font-mono text-gray-500 w-16 text-right">₹{task.budgetAllocated.toLocaleString()}</span>
                            )}
                            
                            {task.isCompleted && task.proofImage && (
                                <button 
                                    onClick={() => setViewProofTask({projectId: project.id, taskId: task.id})}
                                    className="text-blue-500 hover:text-blue-700"
                                    title={t.viewProof}
                                >
                                    <ImageIcon size={18} />
                                </button>
                            )}
                            </div>
                        </div>
                        ))}
                    </div>
                    </div>
                )})}
                {activeProjects.length === 0 && <p className="text-gray-500 text-center py-6">{t.noActiveProjectsRunning}</p>}
                </div>
            </div>
        </div>
      )}

      {activeTab === 'issues' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-4">{t.villageIssues}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myIssues.map(issue => (
                <IssueCard 
                key={issue.id} 
                issue={issue} 
                projectName={projects.find(p => p.id === issue.projectId)?.title}
                onResolve={resolveIssue} 
                showResolveBtn={true} 
                />
            ))}
            {myIssues.length === 0 && <p className="text-gray-500 italic">{t.noIssuesReported}</p>}
            </div>
        </div>
      )}

      {verifyingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-fade-in">
                <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">{t.uploadProof}</h3>
                    <button onClick={() => setVerifyingTask(null)} className="text-gray-500 hover:text-gray-700">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    <p className="text-sm text-gray-600 mb-2">{t.proofRequired}</p>
                    
                    <div className="relative">
                        {proofImage ? (
                            <div className="relative rounded-lg overflow-hidden border border-gray-200 aspect-video bg-black">
                                <img src={proofImage} alt="Proof" className="w-full h-full object-contain" />
                                <button 
                                    onClick={() => { setProofImage(null); setLocationStatus('idle'); }}
                                    className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow-lg"
                                >
                                    <X size={16} />
                                </button>
                                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-2 flex items-center justify-center gap-2">
                                    {locationStatus === 'loading' && <><Loader2 size={12} className="animate-spin"/> {t.geoTagging}</>}
                                    {locationStatus === 'success' && <><MapPin size={12} className="text-green-400"/> {t.locationCaptured}</>}
                                    {locationStatus === 'error' && <><AlertCircle size={12} className="text-red-400"/> {t.locationError}</>}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-blue-50 hover:bg-blue-100 transition text-blue-700 h-40">
                                    <Camera size={32} className="mb-2" />
                                    <span className="text-sm font-bold text-center leading-tight">{t.takePhoto}</span>
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        capture="environment"
                                        onChange={handleProofUpload}
                                    />
                                </label>

                                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition text-gray-600 h-40">
                                    <UploadCloud size={32} className="mb-2" />
                                    <span className="text-sm font-bold text-center leading-tight">{t.uploadGallery}</span>
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleProofUpload}
                                    />
                                </label>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={handleVerifyAndComplete}
                        disabled={!proofImage}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                    >
                        <CheckCircle size={20} /> {t.verifyComplete}
                    </button>
                </div>
            </div>
        </div>
      )}

      {proofDetails && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4" onClick={() => setViewProofTask(null)}>
             <div className="bg-white rounded-xl max-w-lg w-full overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold">{t.viewProof}</h3>
                    <button onClick={() => setViewProofTask(null)}><X size={20} /></button>
                </div>
                <div className="p-4">
                    {proofDetails.proofImage ? (
                        <div className="rounded-lg overflow-hidden bg-black aspect-video mb-4">
                            <img src={proofDetails.proofImage} alt="Task Proof" className="w-full h-full object-contain"/>
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center bg-gray-100 text-gray-500">No Image</div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={16} />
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

      {qrProject && <QRCodeModal project={qrProject} onClose={() => setQrProject(null)} />}
      
      {showEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
             <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
               <CalendarPlus className="text-purple-600" />
               {editingEventId ? t.editEvent : t.conductEvent}
             </h2>
             
             <div className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.eventTitle}</label>
                  <input 
                    type="text" 
                    className="w-full border border-gray-300 rounded-lg p-2"
                    value={newEvent.title}
                    onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="e.g. Vaccination Camp"
                  />
               </div>
               
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.eventAddress}</label>
                  <input 
                    type="text" 
                    className="w-full border border-gray-300 rounded-lg p-2"
                    value={newEvent.address}
                    onChange={e => setNewEvent({...newEvent, address: e.target.value})}
                    placeholder="e.g. Panchayat Bhawan"
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.eventDate}</label>
                    <input 
                        type="datetime-local" 
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={newEvent.date}
                        onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.totalSpots}</label>
                    <input 
                        type="number" 
                        className="w-full border border-gray-300 rounded-lg p-2"
                        value={newEvent.totalSpots}
                        onChange={e => setNewEvent({...newEvent, totalSpots: Number(e.target.value)})}
                    />
                 </div>
               </div>

               <div className="flex gap-3 pt-4">
                  <button onClick={() => setShowEventModal(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-600">
                    {t.cancel}
                  </button>
                  <button 
                     onClick={handleSaveEvent}
                     disabled={!newEvent.title || !newEvent.address || !newEvent.date}
                     className="flex-1 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50"
                  >
                    {editingEventId ? t.updateEvent : t.createEvent}
                  </button>
               </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};