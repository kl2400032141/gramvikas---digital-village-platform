import { Village, User, UserRole, Project, ProjectStatus, Issue, Event } from './types';

export const VILLAGES: Village[] = [
  { id: 'v1', name: 'Rampur' },
  { id: 'v2', name: 'Shyamgarh' },
  { id: 'v3', name: 'Belapur' }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Rajesh Kumar (BDO)', role: UserRole.BDO },
  { id: 'u2', name: 'Amit Singh (Sec - Rampur)', role: UserRole.SECRETARY, villageId: 'v1' },
  { id: 'u3', name: 'Priya Devi (Sec - Shyamgarh)', role: UserRole.SECRETARY, villageId: 'v2' },
  { id: 'u4', name: 'Ramesh (Villager - Rampur)', role: UserRole.VILLAGER, villageId: 'v1' },
  { id: 'u5', name: 'Sita (Villager - Rampur)', role: UserRole.VILLAGER, villageId: 'v1' },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    title: 'New Solar Street Lights',
    villageId: 'v1',
    bdoId: 'u1',
    totalBudget: 500000,
    status: ProjectStatus.IN_PROGRESS,
    progress: 45,
    createdAt: new Date().toISOString(),
    tasks: [
      { 
        id: 't1', 
        description: 'Procure poles and panels', 
        budgetAllocated: 300000, 
        isCompleted: true,
        proofImage: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=1000&auto=format&fit=crop",
        proofLocation: { lat: 26.8467, lng: 80.9462 }
      },
      { id: 't2', description: 'Installation in North Ward', budgetAllocated: 100000, isCompleted: false },
      { id: 't3', description: 'Installation in South Ward', budgetAllocated: 100000, isCompleted: false },
    ]
  },
  {
    id: 'p2',
    title: 'School Sanitation Block',
    villageId: 'v2',
    bdoId: 'u1',
    totalBudget: 250000,
    status: ProjectStatus.PLANNED,
    progress: 0,
    createdAt: new Date().toISOString(),
    tasks: [
      { id: 't4', description: 'Foundation work', budgetAllocated: 0, isCompleted: false },
      { id: 't5', description: 'Plumbing and water tank', budgetAllocated: 0, isCompleted: false },
    ]
  },
  {
    id: 'p3',
    title: 'Village Community Hall Repair',
    villageId: 'v1',
    bdoId: 'u1',
    totalBudget: 150000,
    status: ProjectStatus.COMPLETED,
    progress: 100,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    tasks: [
      { id: 't6', description: 'Roof Waterproofing', budgetAllocated: 50000, isCompleted: true, proofImage: "https://images.unsplash.com/photo-1588619623630-b3e12911762c?auto=format&fit=crop&q=80&w=300" },
      { id: 't7', description: 'Painting and Plastering', budgetAllocated: 100000, isCompleted: true, proofImage: "https://images.unsplash.com/photo-1562259920-47afc305f369?auto=format&fit=crop&q=80&w=300" },
    ]
  }
];

export const INITIAL_ISSUES: Issue[] = [
  {
    id: 'i1',
    projectId: 'p1',
    villageId: 'v1',
    reportedBy: 'Ramesh',
    description: 'Two poles delivered are damaged.',
    resolved: false,
    createdAt: new Date().toISOString(),
    repostCount: 0,
    repostedBy: []
  }
];

export const INITIAL_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Health Checkup Camp',
    description: 'Free health checkup for all villagers, focusing on eye and dental care.',
    address: 'Primary School Ground, Rampur',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days from now
    totalSpots: 100,
    villageId: 'v1',
    organizerId: 'u2',
    attendees: ['u4', 'u5']
  }
];