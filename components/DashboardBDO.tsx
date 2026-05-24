import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Project, ProjectStatus, UserRole, Issue, SuccessStory } from '../types';
import { VillageAnalyticsChart, ProgressChart, IssueCard, StatusBadge, QRCodeModal } from './CommonComponents';
import { Plus, Trash2, PlusCircle, QrCode, Award, Send, Loader2, UploadCloud, Image, Video, X, PlayCircle, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { translateToHindi } from '../services/geminiService';

interface DashboardBDOProps {
  activeTab?: string;
}

// Categorized demo images for context-aware slideshows
const DEMO_IMAGES_MAP: Record<string, {url: string, caption: string}[]> = {
  solar: [
     { url: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=1200&auto=format&fit=crop", caption: "Solar Panels Installation" },
     { url: "https://images.unsplash.com/photo-1548323250-98319e73554b?q=80&w=1200&auto=format&fit=crop", caption: "Green Energy Initiative" },
     { url: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?q=80&w=1200&auto=format&fit=crop", caption: "Renewable Power Source" }
  ],
  water: [
     { url: "https://images.unsplash.com/photo-1583306346237-775b48e65870?q=80&w=1200&auto=format&fit=crop", caption: "Water Conservation Project" },
     { url: "https://images.unsplash.com/photo-1627918451121-69255653b47c?q=80&w=1200&auto=format&fit=crop", caption: "Clean Water Access" },
     { url: "https://images.unsplash.com/photo-1574482620266-b6574b2c95d3?q=80&w=1200&auto=format&fit=crop", caption: "Community Water Pump" }
  ],
  school: [
     { url: "https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=1200&auto=format&fit=crop", caption: "Education First" },
     { url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop", caption: "School Infrastructure" },
     { url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop", caption: "Modern Learning Spaces" }
  ],
  road: [
     { url: "https://images.unsplash.com/photo-1596425105263-d34346760613?q=80&w=1200&auto=format&fit=crop", caption: "Better Roads Connectivity" },
     { url: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1200&auto=format&fit=crop", caption: "Infrastructure Development" },
     { url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1200&auto=format&fit=crop", caption: "Rural Transport Path" }
  ],
  general: [
    { url: "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?q=80&w=1200&auto=format&fit=crop", caption: "Community Gathering" },
    { url: "https://images.unsplash.com/photo-1623164344468-24b5a34d7d91?q=80&w=1200&auto=format&fit=crop", caption: "Village Overview" },
    { url: "https://images.unsplash.com/photo-1533653896172-239634863346?q=80&w=1200&auto=format&fit=crop", caption: "Site Progress" },
    { url: "https://plus.unsplash.com/premium_photo-1661914978519-52a11fe159a7?q=80&w=1200&auto=format&fit=crop", caption: "Development Work" }
  ]
};

const getRelatedImages = (title: string) => {
    const t = title.toLowerCase();
    let related: {url: string, caption: string}[] = [];
    
    if (t.includes('solar') || t.includes('light') || t.includes('energy') || t.includes('electric')) {
        related = DEMO_IMAGES_MAP.solar;
    } else if (t.includes('water') || t.includes('well') || t.includes('tank') || t.includes('sanitation') || t.includes('plumbing') || t.includes('pipe')) {
        related = DEMO_IMAGES_MAP.water;
    } else if (t.includes('school') || t.includes('class') || t.includes('education') || t.includes('library')) {
        related = DEMO_IMAGES_MAP.school;
    } else if (t.includes('road') || t.includes('street') || t.includes('path') || t.includes('highway') || t.includes('bridge') || t.includes('concrete')) {
        related = DEMO_IMAGES_MAP.road;
    }
    
    // Always append general images as fallback/filler
    return [...related, ...DEMO_IMAGES_MAP.general];
};

export const DashboardBDO: React.FC<DashboardBDOProps> = ({ activeTab = 'dashboard' }) => {
  const { projects, issues, villages, addProject, resolveIssue, currentUser, t, txt, addSuccessStory } = useAppContext();
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const [totalBudget, setTotalBudget] = useState<number>(0);
  
  const [projectTasks, setProjectTasks] = useState<{description: string, budgetAllocated: number}[]>([]);
  const [manualTaskDesc, setManualTaskDesc] = useState('');

  const [storyProjectId, setStoryProjectId] = useState('');
  const [storyDesc, setStoryDesc] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [storyMedia, setStoryMedia] = useState<string | null>(null);
  const [storyMediaType, setStoryMediaType] = useState<'image' | 'video' | null>(null);

  const [qrProject, setQrProject] = useState<Project | null>(null);

  // Slideshow State
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [slideshowImages, setSlideshowImages] = useState<{url: string, caption: string}[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const handleAddManualTask = () => {
    if (!manualTaskDesc) return;
    setProjectTasks([...projectTasks, { 
      description: manualTaskDesc, 
      budgetAllocated: 0
    }]);
    setManualTaskDesc('');
  };

  const handleRemoveTask = (index: number) => {
    const newTasks = [...projectTasks];
    newTasks.splice(index, 1);
    setProjectTasks(newTasks);
  };

  const handleConvertIssueToProject = (issue: Issue) => {
    setNewProjectTitle(`Project: ${issue.description}`);
    setSelectedVillage(issue.villageId);
    setTotalBudget(0);
    setProjectTasks([]);
    setShowCreateModal(true);
  };

  const handleCreateProject = () => {
    if (!newProjectTitle || !selectedVillage || totalBudget <= 0) return;

    const newProject: Project = {
      id: `p-${Date.now()}`,
      title: newProjectTitle,
      villageId: selectedVillage,
      bdoId: currentUser?.id || '',
      totalBudget: totalBudget,
      status: ProjectStatus.PLANNED,
      progress: 0,
      createdAt: new Date().toISOString(),
      tasks: projectTasks.length > 0 ? projectTasks.map(t => ({
        id: `t-${Math.random().toString(36).substr(2,9)}`,
        description: t.description,
        budgetAllocated: 0,
        isCompleted: false
      })) : []
    };

    addProject(newProject);
    setShowCreateModal(false);
    
    setNewProjectTitle('');
    setSelectedVillage('');
    setTotalBudget(0);
    setProjectTasks([]);
    setManualTaskDesc('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (!isVideo && !isImage) {
        alert("Please select an image or video file.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setStoryMedia(reader.result as string);
        setStoryMediaType(isVideo ? 'video' : 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublishStory = async () => {
    if(!storyProjectId || !storyDesc) return;
    
    setIsPublishing(true);
    let hiDesc = '';

    try {
        const translation = await translateToHindi(storyDesc);
        if (translation) hiDesc = translation;
    } catch (e) {
        console.log("Translation failed or skipped");
    }

    const newStory: SuccessStory = {
        id: `story-${Date.now()}`,
        projectId: storyProjectId,
        description: storyDesc,
        descriptionHi: hiDesc || undefined,
        mediaUrl: storyMedia || undefined,
        mediaType: storyMediaType || undefined,
        createdAt: new Date().toISOString()
    };
    
    addSuccessStory(newStory);
    setStoryProjectId('');
    setStoryDesc('');
    setStoryMedia(null);
    setStoryMediaType(null);
    setIsPublishing(false);
    alert("Success story published!");
  };

  const handleViewSlideshow = () => {
    const project = projects.find(p => p.id === storyProjectId);
    if (!project) return;
    
    // Get real proof images from project tasks (uploaded by Panchayat Secretary)
    let images = project.tasks
      .filter(t => t.proofImage)
      .map(t => ({ 
        url: t.proofImage!, 
        caption: `Proof of Work: ${t.description}` 
      }));
      
    // If there are few or no proof images, add representative images based on context
    // This ensures the slideshow is visually rich even if data is sparse
    if (images.length < 5) {
       const related = getRelatedImages(project.title);
       const needed = 5 - images.length;
       const toAdd = related.slice(0, needed).map(img => ({
          url: img.url,
          caption: `${img.caption} (Representative)`
       }));
       images = [...images, ...toAdd];
    }
      
    if (images.length === 0) {
        alert(t.noProjectImages);
        return;
    }
    
    setSlideshowImages(images);
    setCurrentSlide(0);
    setShowSlideshow(true);
    setIsPlaying(true); // Auto-start
  };

  useEffect(() => {
    let interval: any;
    if (showSlideshow && isPlaying) {
        interval = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % slideshowImages.length);
        }, 3000);
    }
    return () => clearInterval(interval);
  }, [showSlideshow, isPlaying, slideshowImages]);

  const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED);

  return (
    <div className="space-y-6">
      
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <VillageAnalyticsChart projects={projects} villages={villages} />
          <ProgressChart projects={projects} />
        </div>
      )}

      {(activeTab === 'dashboard' || activeTab === 'projects') && (
        <div className="animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">{t.allVillageProjects}</h3>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm"
            >
              <Plus size={18} />
              <span>{t.newProject}</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase">
                  <tr>
                    <th className="px-6 py-4 font-semibold">{t.projectName}</th>
                    <th className="px-6 py-4 font-semibold">{t.village}</th>
                    <th className="px-6 py-4 font-semibold">{t.budget}</th>
                    <th className="px-6 py-4 font-semibold">{t.status}</th>
                    <th className="px-6 py-4 font-semibold">{t.progress}</th>
                    <th className="px-6 py-4 font-semibold">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {projects.map(project => {
                    const villageName = villages.find(v => v.id === project.villageId)?.name;
                    return (
                      <tr key={project.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{txt(project.title)}</td>
                        <td className="px-6 py-4 text-gray-600">{txt(villageName || '')}</td>
                        <td className="px-6 py-4 font-mono text-gray-600">₹{project.totalBudget.toLocaleString()}</td>
                        <td className="px-6 py-4"><StatusBadge status={project.status} /></td>
                        <td className="px-6 py-4">
                          <div className="w-full bg-gray-200 rounded-full h-2.5 max-w-[100px]">
                            <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${project.progress}%` }}></div>
                          </div>
                          <span className="text-xs text-gray-500 mt-1 block">{project.progress}%</span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => setQrProject(project)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-full transition"
                            title={t.viewQr}
                          >
                            <QrCode size={18} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(activeTab === 'stories') && (
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200 animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-orange-500 text-white p-2 rounded-full">
                    <Award size={24} />
                </div>
                <h3 className="text-xl font-bold text-orange-800">{t.successStories}</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                  <label className="block text-sm font-bold text-orange-900 mb-2">{t.selectCompletedProject}</label>
                  <select 
                      className="w-full p-2.5 rounded-lg border border-orange-300 bg-white"
                      value={storyProjectId}
                      onChange={(e) => setStoryProjectId(e.target.value)}
                  >
                      <option value="">-- Select --</option>
                      {completedProjects.map(p => (
                          <option key={p.id} value={p.id}>{txt(p.title)} ({villages.find(v => v.id === p.villageId)?.name})</option>
                      ))}
                  </select>
                  {completedProjects.length === 0 && <p className="text-xs text-orange-600 mt-1">{t.noCompletedProjects}</p>}
                  
                  <button 
                    onClick={handleViewSlideshow}
                    disabled={!storyProjectId}
                    className="mt-3 w-full flex items-center justify-center gap-2 bg-orange-200 text-orange-800 py-2 rounded-lg font-bold hover:bg-orange-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <PlayCircle size={18} />
                    <span>{t.viewSlideshow}</span>
                  </button>
              </div>
              
              <div className="md:col-span-2 flex flex-col gap-4">
                  <div className="flex-1">
                      <label className="block text-sm font-bold text-orange-900 mb-2">{t.impactDescription}</label>
                      <textarea 
                          className="w-full p-2.5 rounded-lg border border-orange-300 h-24"
                          placeholder="Describe the benefit to the village..."
                          value={storyDesc}
                          onChange={(e) => setStoryDesc(e.target.value)}
                      ></textarea>
                  </div>
                  
                  <div className="flex items-end gap-3 justify-between">
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer bg-white border border-orange-300 text-orange-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-orange-50 flex items-center gap-2">
                            <UploadCloud size={16} />
                            <span>{t.uploadMedia}</span>
                            <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
                        </label>
                        {storyMedia && (
                            <div className="relative w-10 h-10 rounded overflow-hidden border border-orange-200">
                              {storyMediaType === 'video' ? <Video size={20} className="m-auto text-gray-500"/> : <img src={storyMedia} alt="Preview" className="w-full h-full object-cover"/>}
                              <button onClick={()=>{setStoryMedia(null); setStoryMediaType(null)}} className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition"><X size={12}/></button>
                            </div>
                        )}
                      </div>

                      <button 
                          onClick={handlePublishStory}
                          disabled={!storyProjectId || !storyDesc || isPublishing}
                          className="bg-orange-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                      >
                          {isPublishing ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} 
                          <span>{isPublishing ? '...' : t.shareSuccess}</span>
                      </button>
                  </div>
              </div>
            </div>
        </div>
      )}

      {(activeTab === 'issues') && (
        <div className="animate-fade-in">
          <h3 className="text-xl font-bold text-gray-800 mb-4">{t.reportedIssuesAll}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {issues.map(issue => (
              <IssueCard 
                key={issue.id} 
                issue={issue}
                villageName={villages.find(v => v.id === issue.villageId)?.name}
                projectName={projects.find(p => p.id === issue.projectId)?.title}
                showResolveBtn={true} 
                onResolve={resolveIssue} 
                onConvertToProject={handleConvertIssueToProject}
              />
            ))}
            {issues.length === 0 && <p className="text-gray-500 italic">{t.noActiveIssues}</p>}
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{t.assignNewProject}</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.selectVillage}</label>
                <select 
                  className="w-full border border-gray-300 rounded-lg p-2"
                  value={selectedVillage}
                  onChange={e => setSelectedVillage(e.target.value)}
                >
                  <option value="">{t.selectVillage}</option>
                  {villages.map(v => <option key={v.id} value={v.id}>{txt(v.name)}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.projectTitle}</label>
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-lg p-2"
                  value={newProjectTitle}
                  onChange={e => setNewProjectTitle(e.target.value)}
                  placeholder="e.g. Community Well"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.totalBudget} (₹)</label>
                <input 
                  type="number" 
                  className="w-full border border-gray-300 rounded-lg p-2"
                  value={totalBudget}
                  onChange={e => setTotalBudget(Number(e.target.value))}
                />
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-gray-800">{t.projectTasks}</h3>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg mb-3">
                   <div className="flex gap-2">
                      <div className="flex-1">
                        <input 
                          type="text" 
                          placeholder={t.taskDesc}
                          className="w-full text-sm p-2 border border-gray-300 rounded"
                          value={manualTaskDesc}
                          onChange={e => setManualTaskDesc(e.target.value)}
                        />
                      </div>
                   </div>
                   <button 
                     onClick={handleAddManualTask}
                     disabled={!manualTaskDesc}
                     className="w-full mt-2 bg-gray-200 text-gray-700 text-xs font-semibold py-1.5 rounded hover:bg-gray-300 flex items-center justify-center gap-1"
                   >
                     <PlusCircle size={14} /> {t.addTask}
                   </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto mb-2">
                   {projectTasks.length === 0 && <p className="text-xs text-gray-400 text-center py-2">{t.noTasksAdded}</p>}
                   {projectTasks.map((task, idx) => (
                     <div key={idx} className="flex justify-between items-center bg-white border border-gray-200 p-2 rounded text-sm">
                       <span className="truncate flex-1 pr-2">{task.description}</span>
                       <div className="flex items-center gap-3">
                         <button onClick={() => handleRemoveTask(idx)} className="text-red-400 hover:text-red-600">
                           <Trash2 size={14} />
                         </button>
                       </div>
                     </div>
                   ))}
                </div>
                <p className="text-xs text-gray-500 italic mt-2">
                  {t.noteBDO}
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={handleCreateProject}
                  disabled={!selectedVillage || !newProjectTitle}
                  className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {t.createProject}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrProject && <QRCodeModal project={qrProject} onClose={() => setQrProject(null)} />}

      {/* Slideshow Modal */}
      {showSlideshow && slideshowImages.length > 0 && (
         <div className="fixed inset-0 z-[60] bg-black bg-opacity-95 flex items-center justify-center animate-fade-in">
             <button 
               onClick={() => { setShowSlideshow(false); setIsPlaying(false); }}
               className="absolute top-4 right-4 text-white/70 hover:text-white transition p-2 bg-white/10 rounded-full"
             >
                <X size={32} />
             </button>

             <div className="relative w-full max-w-4xl h-[80vh] flex flex-col items-center justify-center p-4">
                 <div className="relative w-full h-full flex items-center justify-center">
                     <img 
                        src={slideshowImages[currentSlide].url} 
                        alt="Slide" 
                        className="max-h-full max-w-full object-contain rounded shadow-2xl"
                     />
                     
                     <div className="absolute bottom-4 left-0 right-0 text-center">
                        <span className="bg-black/60 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
                           {txt(slideshowImages[currentSlide].caption)}
                        </span>
                     </div>
                 </div>

                 <div className="flex items-center gap-6 mt-6">
                    <button 
                       onClick={() => setCurrentSlide(prev => (prev === 0 ? slideshowImages.length - 1 : prev - 1))}
                       className="text-white hover:text-orange-400 transition"
                    >
                       <ChevronLeft size={32} />
                    </button>
                    
                    <button 
                       onClick={() => setIsPlaying(!isPlaying)}
                       className="bg-white text-black p-3 rounded-full hover:bg-orange-100 transition shadow-lg"
                    >
                       {isPlaying ? <Pause size={24} fill="currentColor" /> : <PlayCircle size={24} fill="currentColor" />}
                    </button>

                    <button 
                       onClick={() => setCurrentSlide(prev => (prev + 1) % slideshowImages.length)}
                       className="text-white hover:text-orange-400 transition"
                    >
                       <ChevronRight size={32} />
                    </button>
                 </div>
                 
                 <div className="absolute top-4 left-4 text-white/50 text-sm font-mono">
                    {currentSlide + 1} / {slideshowImages.length}
                 </div>
             </div>
         </div>
      )}
    </div>
  );
};