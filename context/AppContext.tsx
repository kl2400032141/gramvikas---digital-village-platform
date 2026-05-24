import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Project, Issue, User, Village, Task, ProjectStatus, SuccessStory, Event, EventFeedback } from '../types';
import { INITIAL_PROJECTS, INITIAL_ISSUES, MOCK_USERS, VILLAGES, INITIAL_EVENTS } from '../constants';
import { translations, dynamicTranslations } from '../translations';

type Language = 'en' | 'hi';

interface AppState {
  currentUser: User | null;
  users: User[];
  projects: Project[];
  issues: Issue[];
  villages: Village[];
  successStories: SuccessStory[];
  events: Event[];
  language: Language;
  t: typeof translations['en'];
  txt: (text: string) => string;
  setLanguage: (lang: Language) => void;
  login: (userId: string) => void;
  registerUser: (user: User) => void;
  logout: () => void;
  addProject: (project: Project) => void;
  updateProjectTasks: (projectId: string, tasks: Task[]) => void;
  updateProjectStatus: (projectId: string, status: ProjectStatus, progress: number) => void;
  reportIssue: (issue: Issue) => void;
  resolveIssue: (issueId: string) => void;
  repostIssue: (issueId: string, userId: string) => void;
  addSuccessStory: (story: SuccessStory) => void;
  addEvent: (event: Event) => void;
  updateEvent: (event: Event) => void;
  joinEvent: (eventId: string, userId: string) => void;
  leaveEvent: (eventId: string, userId: string) => void;
  addEventFeedback: (eventId: string, feedback: EventFeedback) => void;
  isVoiceEnabled: boolean;
  toggleVoice: () => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [issues, setIssues] = useState<Issue[]>(INITIAL_ISSUES);
  const [successStories, setSuccessStories] = useState<SuccessStory[]>([]);
  const [events, setEvents] = useState<Event[]>(INITIAL_EVENTS);
  const [language, setLanguage] = useState<Language>('en');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);

  const login = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const registerUser = (newUser: User) => {
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
  };

  const logout = () => setCurrentUser(null);

  const toggleVoice = () => {
    if (isVoiceEnabled) {
      window.speechSynthesis.cancel();
    }
    setIsVoiceEnabled(prev => !prev);
  };

  const addProject = (project: Project) => {
    setProjects(prev => [project, ...prev]);
  };

  const updateProjectTasks = (projectId: string, tasks: Task[]) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, tasks };
    }));
  };

  const updateProjectStatus = (projectId: string, status: ProjectStatus, progress: number) => {
    setProjects(prev => prev.map(p => 
      p.id === projectId ? { ...p, status, progress } : p
    ));
  };

  const reportIssue = (issue: Issue) => {
    setIssues(prev => [issue, ...prev]);
  };

  const resolveIssue = (issueId: string) => {
    setIssues(prev => prev.map(i => 
      i.id === issueId ? { ...i, resolved: true } : i
    ));
  };

  const repostIssue = (issueId: string, userId: string) => {
    setIssues(prev => prev.map(i => {
      if (i.id === issueId) {
        if (i.repostedBy && i.repostedBy.includes(userId)) return i;
        return {
          ...i,
          repostCount: (i.repostCount || 0) + 1,
          repostedBy: [...(i.repostedBy || []), userId]
        };
      }
      return i;
    }));
  };

  const addSuccessStory = (story: SuccessStory) => {
    setSuccessStories(prev => [story, ...prev]);
  };

  const addEvent = (event: Event) => {
    setEvents(prev => [event, ...prev]);
  };
  
  const updateEvent = (updatedEvent: Event) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const joinEvent = (eventId: string, userId: string) => {
    setEvents(prev => prev.map(e => {
        if (e.id === eventId) {
            if (e.attendees.includes(userId)) return e;
            return { ...e, attendees: [...e.attendees, userId] };
        }
        return e;
    }));
  };

  const leaveEvent = (eventId: string, userId: string) => {
    setEvents(prev => prev.map(e => {
        if (e.id === eventId) {
            return { ...e, attendees: e.attendees.filter(id => id !== userId) };
        }
        return e;
    }));
  };

  const addEventFeedback = (eventId: string, feedback: EventFeedback) => {
    setEvents(prev => prev.map(e => {
        if (e.id === eventId) {
            const currentFeedback = e.feedback || [];
            return { ...e, feedback: [feedback, ...currentFeedback] };
        }
        return e;
    }));
  };

  const txt = (text: string) => {
    if (language !== 'en' && dynamicTranslations[text]) {
      const translation = dynamicTranslations[text];
      return translation[language] || text;
    }
    return text;
  };

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      if (!isVoiceEnabled) return;

      const target = e.target as HTMLElement;
      if (!target) return;

      const readableTags = ['P', 'SPAN', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TD', 'TH', 'LABEL', 'BUTTON', 'A', 'STRONG', 'EM', 'B', 'I', 'U', 'SMALL'];
      const isInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      let textToSpeak = '';

      if (isInput) {
        const inputEl = target as HTMLInputElement;
        textToSpeak = inputEl.value || inputEl.placeholder || '';
      } else if (readableTags.includes(target.tagName)) {
        textToSpeak = target.innerText || '';
      }

      if (!textToSpeak && target.getAttribute('aria-label')) {
        textToSpeak = target.getAttribute('aria-label') || '';
      }

      if (textToSpeak && textToSpeak.trim().length > 0) {
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        // Set locale based on language
        if (language === 'hi') {
            utterance.lang = 'hi-IN';
        } else {
            utterance.lang = 'en-IN';
        }
        utterance.rate = 1; 
        
        window.speechSynthesis.speak(utterance);
      }
    };

    if (isVoiceEnabled) {
      document.addEventListener('mouseover', handleMouseOver);
    } else {
      document.removeEventListener('mouseover', handleMouseOver);
      window.speechSynthesis.cancel();
    }

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      window.speechSynthesis.cancel();
    };
  }, [isVoiceEnabled, language]);

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      projects,
      issues,
      villages: VILLAGES,
      successStories,
      events,
      language,
      t: translations[language],
      txt,
      setLanguage,
      login,
      registerUser,
      logout,
      addProject,
      updateProjectTasks,
      updateProjectStatus,
      reportIssue,
      resolveIssue,
      repostIssue,
      addSuccessStory,
      addEvent,
      updateEvent,
      joinEvent,
      leaveEvent,
      addEventFeedback,
      isVoiceEnabled,
      toggleVoice
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};