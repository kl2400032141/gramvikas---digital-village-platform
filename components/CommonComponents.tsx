import React from 'react';
import { Project, ProjectStatus, Issue, Village } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { AlertTriangle, CheckCircle, Clock, XCircle, FilePlus, Repeat, QrCode, X, Printer, MapPin, Image as ImageIcon, Building2, Calendar, Globe } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { translations, dynamicTranslations } from '../translations';

export const StatusBadge: React.FC<{ status: ProjectStatus, dual?: boolean }> = ({ status, dual }) => {
  const { t } = useAppContext();
  
  // Government style: solid colors, rectangular or slightly rounded
  const colors = {
    [ProjectStatus.PLANNED]: 'bg-blue-600 text-white border-blue-700',
    [ProjectStatus.IN_PROGRESS]: 'bg-yellow-500 text-white border-yellow-600',
    [ProjectStatus.COMPLETED]: 'bg-green-600 text-white border-green-700',
    [ProjectStatus.HALTED]: 'bg-red-600 text-white border-red-700',
  };

  const getLabel = () => {
    if (dual) {
      return `${translations.en.planned} / ${translations.hi.planned}`;
    }
    
    const labels = {
      [ProjectStatus.PLANNED]: t.planned,
      [ProjectStatus.IN_PROGRESS]: t.inProgress,
      [ProjectStatus.COMPLETED]: t.completed,
      [ProjectStatus.HALTED]: t.halted,
    };
    return labels[status];
  };

  const dualLabels = {
    [ProjectStatus.PLANNED]: `${translations.en.planned} / ${translations.hi.planned}`,
    [ProjectStatus.IN_PROGRESS]: `${translations.en.inProgress} / ${translations.hi.inProgress}`,
    [ProjectStatus.COMPLETED]: `${translations.en.completed} / ${translations.hi.completed}`,
    [ProjectStatus.HALTED]: `${translations.en.halted} / ${translations.hi.halted}`,
  };

  return (
    <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-bold tracking-wider border ${colors[status]}`}>
      {dual ? dualLabels[status] : getLabel()}
    </span>
  );
};

export const VillageAnalyticsChart: React.FC<{ projects: Project[], villages: Village[] }> = ({ projects, villages }) => {
  const { t, txt } = useAppContext();
  
  const data = villages.map(v => {
    const vProjects = projects.filter(p => p.villageId === v.id);
    return {
      name: txt(v.name),
      budget: vProjects.reduce((sum, p) => sum + p.totalBudget, 0),
      count: vProjects.length
    };
  });

  return (
    <div className="h-64 w-full bg-white p-4 rounded-sm border border-gray-300 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-4 border-b pb-2 uppercase">{t.villageAnalytics}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={{ stroke: '#9ca3af' }} tick={{ fill: '#374151' }} />
          <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} tick={{ fill: '#374151' }} />
          <RechartsTooltip 
            cursor={{fill: '#f3f4f6'}}
            contentStyle={{ borderRadius: '2px', border: '1px solid #d1d5db', boxShadow: 'none' }}
            formatter={(val: number) => [`₹${val.toLocaleString()}`, t.totalBudget]} 
          />
          <Bar dataKey="budget" fill="#1e3a8a" barSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const BudgetChart: React.FC<{ projects: Project[] }> = ({ projects }) => {
  const { t, txt } = useAppContext();
  
  const data = projects.map(p => ({
    name: txt(p.title).substring(0, 15) + '...',
    budget: p.totalBudget
  }));

  return (
    <div className="h-64 w-full bg-white p-4 rounded-sm border border-gray-300 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-4 border-b pb-2 uppercase">{t.budgetBreakdown}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={{ stroke: '#9ca3af' }} />
          <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
          <RechartsTooltip contentStyle={{ borderRadius: '2px', border: '1px solid #d1d5db' }} formatter={(val: number) => [`₹${val.toLocaleString()}`, t.budget]} />
          <Bar dataKey="budget" fill="#f97316" barSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ProgressChart: React.FC<{ projects: Project[] }> = ({ projects }) => {
  const { t } = useAppContext();
  
  const completed = projects.filter(p => p.status === ProjectStatus.COMPLETED).length;
  const inProgress = projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length;
  const planned = projects.filter(p => p.status === ProjectStatus.PLANNED).length;
  const halted = projects.filter(p => p.status === ProjectStatus.HALTED).length;

  const data = [
    { name: t.completed, value: completed, color: '#16a34a' },
    { name: t.inProgress, value: inProgress, color: '#eab308' },
    { name: t.planned, value: planned, color: '#2563eb' },
    { name: t.halted, value: halted, color: '#dc2626' },
  ].filter(d => d.value > 0);

  return (
    <div className="h-64 w-full bg-white p-4 rounded-sm border border-gray-300 shadow-sm flex flex-col items-center justify-center">
       <h3 className="text-sm font-bold text-gray-700 mb-2 w-full text-left border-b pb-2 uppercase">{t.statusOverview}</h3>
       {data.length === 0 ? (
         <div className="text-gray-400 text-sm">{t.noActiveProjects}</div>
       ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <RechartsTooltip contentStyle={{ borderRadius: '2px', border: '1px solid #d1d5db' }} />
          </PieChart>
        </ResponsiveContainer>
       )}
       <div className="flex flex-wrap justify-center gap-3 text-xs mt-2 border-t pt-2 w-full">
         {data.map(d => (
           <div key={d.name} className="flex items-center space-x-1">
             <div className="w-2 h-2 rounded-none" style={{backgroundColor: d.color}}></div>
             <span className="font-semibold">{d.name}: {d.value}</span>
           </div>
         ))}
       </div>
    </div>
  );
};

interface IssueCardProps {
  issue: Issue;
  villageName?: string;
  projectName?: string;
  onResolve?: (id: string) => void;
  onConvertToProject?: (issue: Issue) => void;
  showResolveBtn?: boolean;
}

export const IssueCard: React.FC<IssueCardProps> = ({ issue, villageName, projectName, onResolve, onConvertToProject, showResolveBtn }) => {
  const { t, txt } = useAppContext();
  
  return (
    <div className={`p-4 rounded-sm border-l-4 ${issue.resolved ? 'bg-white border-l-green-600 border border-gray-200' : 'bg-white border-l-red-600 border border-gray-200'} mb-3 flex flex-col gap-2 shadow-sm`}>
      <div className="flex justify-between items-start">
        <div className="flex items-start space-x-3 w-full">
          {issue.resolved ? <CheckCircle className="text-green-600 mt-0.5 min-w-[16px]" size={16}/> : <AlertTriangle className="text-red-600 mt-0.5 min-w-[16px]" size={16} />}
          <div className="w-full">
            <div className="flex flex-col gap-1 mb-1">
              <span className="text-sm font-bold text-gray-900">{txt(issue.description)}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                  {issue.repostCount > 0 && (
                    <span className="flex items-center text-[10px] bg-orange-100 text-orange-800 border border-orange-200 px-1.5 py-0.5 rounded-sm font-bold uppercase">
                      <Repeat size={10} className="mr-1"/> {issue.repostCount} {t.reposted}
                    </span>
                  )}
                  {projectName ? (
                    <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider truncate max-w-[150px]">
                      {txt(projectName)}
                    </span>
                  ) : (
                    <span className="text-[10px] bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider">
                      {t.general}
                    </span>
                  )}
                  {villageName && (
                    <span className="text-[10px] bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-wider">
                      {txt(villageName)}
                    </span>
                  )}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100 flex justify-between">
                <span>{t.by} <span className="font-semibold text-gray-700">{txt(issue.reportedBy)}</span></span>
                <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
            </p>
          </div>
        </div>
      </div>
      
      {(showResolveBtn || onConvertToProject) && !issue.resolved && (
        <div className="flex gap-2 justify-end pt-2 mt-1">
           {onConvertToProject && (
            <button 
              onClick={() => onConvertToProject(issue)}
              className="flex items-center gap-1 text-xs bg-blue-800 text-white px-3 py-1.5 rounded-sm hover:bg-blue-900 font-bold uppercase tracking-wide transition"
            >
              <FilePlus size={12} /> {t.createProject}
            </button>
          )}
          {showResolveBtn && onResolve && (
            <button 
              onClick={() => onResolve(issue.id)}
              className="text-xs bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-sm hover:bg-gray-100 font-bold uppercase tracking-wide"
            >
              {t.markResolved}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const QRCodeModal: React.FC<{ project: Project, onClose: () => void }> = ({ project, onClose }) => {
  const { t, txt, villages } = useAppContext();
  
  const village = villages.find(v => v.id === project.villageId);
  const villageName = village ? txt(village.name) : 'Unknown';
  
  const utilizedBudget = project.tasks.filter(t => t.isCompleted).reduce((sum, task) => sum + task.budgetAllocated, 0);
  const totalAllocated = project.tasks.reduce((sum, task) => sum + task.budgetAllocated, 0);

  const qrText = `
GOVT PROJECT REPORT / सरकारी परियोजना रिपोर्ट
--------------------------------
${project.title}
Village/गाँव: ${village?.name || 'Unknown'} (ID: ${project.villageId})

Status/स्थिति: ${project.status}
Progress/प्रगति: ${project.progress}%

BUDGET / बजट (₹)
Total/कुल: ${project.totalBudget}
Allocated/आवंटित: ${totalAllocated}
Used/उपयोग: ${utilizedBudget}

- GramVikas Digital Platform
`.trim();
  
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrText)}&color=000000&bgcolor=ffffff`;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`
            <html>
            <head><title>Project QR</title></head>
            <body style="display:flex; flex-direction:column; align-items:center; font-family:sans-serif; padding: 40px; border: 5px solid #000;">
                <h2 style="margin-bottom: 5px; text-transform:uppercase;">Govt of India - GramVikas</h2>
                <h1 style="margin-bottom: 5px; font-size: 24px;">${txt(project.title)}</h1>
                <h3 style="margin-top: 0; color: #555;">${villageName}</h3>
                <div style="padding: 20px; border: 2px solid #000; margin: 20px;">
                  <img src="${qrUrl}" style="width:300px; height:300px; display:block;"/>
                </div>
                <p style="font-size: 14px; color: #333;">Scan to view transparency report</p>
                <p style="font-size: 10px; color: #aaa;">Project ID: ${project.id}</p>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    } else {
        alert(t.printQr);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
       <div className="bg-white rounded-sm p-6 w-full max-w-sm text-center shadow-2xl border-t-4 border-[#1e3a8a]" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center mb-4 border-b pb-2">
             <h3 className="font-bold text-gray-900 uppercase text-sm">{t.projectTransparency}</h3>
             <button onClick={onClose}><X size={20} className="text-gray-500"/></button>
          </div>
          <div className="bg-white p-4 border border-gray-300 mb-4 flex justify-center inline-block">
             <img src={qrUrl} alt="Project QR Code" className="w-48 h-48" />
          </div>
          <h4 className="font-bold text-lg mb-1 gov-font text-[#1e3a8a]">{txt(project.title)}</h4>
          <p className="text-xs text-gray-500 mb-6">{t.qrHelp}</p>
          
          <button 
            onClick={handlePrint}
            className="w-full bg-[#1e3a8a] text-white font-bold py-2 rounded-sm flex items-center justify-center gap-2 hover:bg-blue-900 transition uppercase text-sm tracking-wider"
          >
             <Printer size={18} /> {t.printQr}
          </button>
       </div>
    </div>
  );
};

export const LanguageSelectionModal: React.FC<{
  onSelect: (lang: 'en' | 'hi') => void;
  onClose: () => void;
}> = ({ onSelect, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[60] p-4">
       <div className="bg-white rounded-sm p-8 w-full max-w-sm text-center shadow-2xl animate-fade-in transform scale-100 border-t-4 border-orange-500">
          <Globe size={40} className="mx-auto text-orange-500 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2 gov-font">Select Language / भाषा चुनें</h3>
          
          <div className="space-y-3 mt-6">
             <button onClick={() => onSelect('en')} className="w-full py-3 bg-white border border-gray-300 hover:bg-blue-50 hover:border-blue-500 rounded-sm text-gray-800 font-bold flex items-center justify-between px-6 transition group">
                <span>English</span>
                <span className="text-blue-600 font-bold">EN</span>
             </button>
             <button onClick={() => onSelect('hi')} className="w-full py-3 bg-white border border-gray-300 hover:bg-orange-50 hover:border-orange-500 rounded-sm text-gray-800 font-bold flex items-center justify-between px-6 transition group">
                <span>हिन्दी</span>
                <span className="text-orange-600 font-bold">HI</span>
             </button>
          </div>
       </div>
    </div>
  )
}

export const ProjectTransparencyModal: React.FC<{ 
  project: Project, 
  onClose: () => void,
  forcedLanguage?: 'en' | 'hi',
  dualLanguage?: boolean
}> = ({ project, onClose, forcedLanguage, dualLanguage = false }) => {
  
  const { language: globalLanguage, villages, t: currentT } = useAppContext();
  
  const displayLang = forcedLanguage || globalLanguage;
  const t = translations[displayLang];

  const L = (key: keyof typeof translations['en']) => {
    if (dualLanguage) {
      return (
        <span className="flex flex-col items-start gap-0.5">
          <span>{translations.en[key]}</span>
          <span className="text-[0.75em] font-normal text-gray-500 opacity-90">{translations.hi[key]}</span>
        </span>
      );
    }
    return t[key];
  };

  const T = (text: string) => {
    if (dualLanguage && dynamicTranslations[text]) {
       const hi = dynamicTranslations[text].hi;
       return (
         <div className="flex flex-col leading-tight">
            <span>{text}</span>
            <span className="text-[0.9em] text-gray-600 font-normal mt-0.5">{hi}</span>
         </div>
       );
    }
    if (displayLang !== 'en' && dynamicTranslations[text]) {
        return dynamicTranslations[text][displayLang];
    }
    return text;
  };

  const tasksWithProof = project.tasks.filter(t => t.proofImage);
  
  const village = villages.find(v => v.id === project.villageId);
  const villageName = village ? T(village.name) : 'Unknown';

  const utilizedBudget = project.tasks.filter(t => t.isCompleted).reduce((sum, task) => sum + task.budgetAllocated, 0);
  const totalAllocated = project.tasks.reduce((sum, task) => sum + task.budgetAllocated, 0);
  const completedTasksCount = project.tasks.filter(t => t.isCompleted).length;
  const totalTasksCount = project.tasks.length;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50 p-4" onClick={onClose}>
       <div className="bg-white rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
          
          <div className="sticky top-0 bg-[#1e3a8a] text-white p-4 flex justify-between items-center z-10 border-b-4 border-orange-500">
             <div className="flex items-center gap-3">
                <div className="bg-white/10 p-2 rounded-sm">
                   <QrCode className="text-white" size={24} />
                </div>
                <div>
                   <h3 className="font-bold text-lg leading-none uppercase tracking-wide">{translations.en.projectTransparency}</h3>
                   {dualLanguage && <p className="text-xs opacity-80 mt-1 leading-none font-medium">{translations.hi.projectTransparency}</p>}
                </div>
             </div>
             <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-sm text-white"><X size={24} /></button>
          </div>

          <div className="p-8 space-y-8 bg-gray-50/50">
             <div className="text-center border-b border-gray-300 pb-6">
                <div className="flex justify-center mb-3">
                   <StatusBadge status={project.status} dual={dualLanguage} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mt-2 gov-font">{T(project.title)}</h2>
                <div className="flex items-center justify-center gap-2 text-gray-600 text-sm mt-2 font-medium">
                    <Building2 size={16} /> <span className="uppercase tracking-wide">{villageName}</span>
                </div>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                 <div className="bg-white p-4 rounded-sm border border-gray-200 text-center">
                    <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{L('budget')}</p>
                    <p className="text-xl font-bold text-blue-800">₹{project.totalBudget.toLocaleString()}</p>
                 </div>
                 <div className="bg-white p-4 rounded-sm border border-gray-200 text-center">
                    <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{L('fundsUtilized')}</p>
                    <p className="text-xl font-bold text-green-700">₹{utilizedBudget.toLocaleString()}</p>
                 </div>
                 <div className="bg-white p-4 rounded-sm border border-gray-200 text-center">
                    <p className="text-[10px] text-gray-500 font-bold uppercase mb-1">{L('progress')}</p>
                    <p className="text-xl font-bold text-orange-600">{project.progress}%</p>
                 </div>
             </div>

             <div className="bg-white p-6 border border-gray-200">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2 uppercase text-sm">
                  <CheckCircle size={16} className="text-[#1e3a8a]"/> {L('taskProgress')}
                </h4>
                <div className="space-y-4">
                   {project.tasks.map((task, i) => (
                     <div key={task.id} className="flex gap-4 items-start">
                        <div className={`mt-1 w-5 h-5 rounded-sm flex items-center justify-center text-[10px] font-bold border ${
                           task.isCompleted ? 'bg-green-600 border-green-700 text-white' : 'bg-gray-100 border-gray-300 text-gray-500'
                        }`}>
                           {task.isCompleted ? '✓' : i + 1}
                        </div>
                        <div className="flex-1 pb-4 border-b border-gray-100 last:border-0">
                           <div className="flex justify-between items-start">
                               <div className={`text-sm font-semibold ${task.isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>
                                  {T(task.description)}
                                </div>
                               <span className="text-xs text-gray-500 font-mono">₹{task.budgetAllocated.toLocaleString()}</span>
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>

             {tasksWithProof.length > 0 && (
               <div className="bg-white p-6 border border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2 uppercase text-sm">
                    <ImageIcon size={16} className="text-[#1e3a8a]"/> {L('proofOfWork')}
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                     {tasksWithProof.map(task => (
                        <div key={task.id} className="border border-gray-300 rounded-sm overflow-hidden bg-gray-100">
                           <div className="h-32 bg-gray-200">
                              <img src={task.proofImage} alt="Proof" className="w-full h-full object-cover" />
                           </div>
                           <div className="p-2 bg-white border-t border-gray-200">
                              <p className="text-[10px] text-gray-600 flex items-center gap-1 truncate font-mono">
                                <MapPin size={10} /> {task.proofLocation ? `${task.proofLocation.lat.toFixed(4)}, ${task.proofLocation.lng.toFixed(4)}` : 'N/A'}
                              </p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
             )}
          </div>
       </div>
    </div>
  );
};