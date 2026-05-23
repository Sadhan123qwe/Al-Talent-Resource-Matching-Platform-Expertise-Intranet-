export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager';
  employeeId?: string;
  department?: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  yearsExp: number;
  location: string;
  department: string;
  availability: string;
  utilization: number;
  githubHandle?: string;
  skills: string[];
  projectsCompleted: number;
  certifications: string[];
  personalityTags: string[];
  bio: string;
  commitsThisQuarter?: number;
  ticketsClosed?: number;
  lastSynced?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  requiredExperience: number;
  startDate: string;
  durationMonths: number;
  status: 'open' | 'active' | 'completed';
  budget?: string;
}

export interface MatchResult {
  employeeId: string;
  name: string;
  similarityScore: number;
  reasoning: string;
  directMatches: string[];
  gaps: string[];
  rampTime: string;
  employee?: Employee;
}

export interface TeamChemistryReport {
  id: string;
  chemistryScore: number;
  verdict: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  summary: string;
  strengths: string[];
  risks: Array<{
    factor: string;
    description: string;
    severity: 'High' | 'Medium' | 'Low';
  }>;
  recommendation: string;
  collaborationHistory: string;
  bottlenecks: string[];
  createdAt: string;
}

export interface SpotlightNotify {
  id: string;
  employeeId: string;
  employeeName: string;
  signalType: 'certification' | 'skill_growth' | 'cross_dept' | 'availability';
  title: string;
  body: string;
  relevanceScore: number;
  seen: boolean;
  createdAt: string;
}
