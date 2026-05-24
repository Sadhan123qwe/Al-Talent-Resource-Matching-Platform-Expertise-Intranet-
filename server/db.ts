import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

import { createClient } from '@supabase/supabase-js';
import { User, Employee, Project, TeamChemistryReport, SpotlightNotify } from '../src/types';

// Load Supabase specs directly from environment variables.
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Supabase Setup] Core environment keys are missing. Using local file fallback.');
} else {
  console.log('[Supabase Setup] Server-side Supabase client initialized with URL:', supabaseUrl);
}

const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';

// Only initialize if keys are present to prevent "supabaseUrl is required" crash
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null as any;

// Admin client for auth operations
export const supabaseAdmin = (supabaseUrl && supabaseServiceKey)
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null as any;

const DB_FILE = path.join(process.cwd(), 'server', 'db.json');

interface Schema {
  users: User[];
  employees: Employee[];
  projects: Project[];
  chemistryReports: TeamChemistryReport[];
  spotlightNotifications: SpotlightNotify[];
}

const defaultDB: Schema = {
  users: [
    {
      id: "u1",
      name: "IT Admin Office",
      email: "admin@unitedtechno.com",
      role: "manager",
      department: "IT Infrastructure",
      createdAt: new Date().toISOString()
    }
  ],
  employees: [
      {
          "id": "emp1",
          "name": "santhia",
          "email": "santhia@unitedtechno.com",
          "roleTitle": "Principal Java Architect",
          "yearsExp": 14,
          "location": "Global Hub",
          "department": "Engineering",
          "availability": "Immediate",
          "utilization": 80,
          "githubHandle": "santhia-elite",
          "skills": [
              "Java",
              "Spring Boot",
              "Microservices",
              "AWS",
              "Kubernetes",
              "PostgreSQL",
              "Docker",
              "System Design"
          ],
          "projectsCompleted": 45,
          "certifications": [
              "AWS Solutions Architect",
              "Oracle Master Java"
          ],
          "personalityTags": [
              "Leader",
              "Visionary",
              "Mentor"
          ],
          "commitsThisQuarter": 1200,
          "lastSynced": "1m ago",
          "bio": "Unparalleled visionary architect with flawless mastery across scalable backend architectures and enterprise Java systems."
      },
      {
          "id": "emp2",
          "name": "aneesh",
          "email": "aneesh@unitedtechno.com",
          "roleTitle": "Senior Full-Stack Engineer",
          "yearsExp": 8,
          "location": "Global Hub",
          "department": "Engineering",
          "availability": "Immediate",
          "utilization": 60,
          "githubHandle": "aneesh-elite",
          "skills": [
              "React",
              "Node.js",
              "TypeScript",
              "MongoDB",
              "GraphQL",
              "Express",
              "Tailwind",
              "Next.js"
          ],
          "projectsCompleted": 28,
          "certifications": [
              "AWS Developer Associate"
          ],
          "personalityTags": [
              "Driver",
              "Agile",
              "Creative"
          ],
          "commitsThisQuarter": 850,
          "lastSynced": "5m ago",
          "bio": "High-velocity full-stack developer who bridges the gap between beautiful UIs and robust Node.js backend logic."
      },
      {
          "id": "emp3",
          "name": "muthu",
          "email": "muthu@unitedtechno.com",
          "roleTitle": "Cloud DevOps Engineer",
          "yearsExp": 6,
          "location": "Global Hub",
          "department": "Platform",
          "availability": "Available next month",
          "utilization": 95,
          "githubHandle": "muthu-elite",
          "skills": [
              "AWS",
              "GCP",
              "Terraform",
              "CI/CD",
              "Jenkins",
              "Ansible",
              "Linux",
              "Python"
          ],
          "projectsCompleted": 34,
          "certifications": [
              "CKA",
              "GCP Professional Cloud Architect"
          ],
          "personalityTags": [
              "Analytical",
              "Reliable",
              "Methodical"
          ],
          "commitsThisQuarter": 410,
          "lastSynced": "10m ago",
          "bio": "Infrastructure automation specialist ensuring zero downtime and massively scalable cloud deployments."
      },
      {
          "id": "emp4",
          "name": "Meenakshi",
          "email": "meenakshi@unitedtechno.com",
          "roleTitle": "Data Scientist",
          "yearsExp": 4,
          "location": "Global Hub",
          "department": "Data Analytics",
          "availability": "2 Weeks",
          "utilization": 45,
          "githubHandle": "meenakshi-elite",
          "skills": [
              "Python",
              "Pandas",
              "TensorFlow",
              "PyTorch",
              "SQL",
              "Snowflake",
              "Machine Learning",
              "Data Visualization"
          ],
          "projectsCompleted": 15,
          "certifications": [
              "DeepLearning.AI Certified"
          ],
          "personalityTags": [
              "Curious",
              "Academic",
              "Detail-Oriented"
          ],
          "commitsThisQuarter": 300,
          "lastSynced": "15m ago",
          "bio": "Machine learning expert driving predictive analytics and deep learning model integration for enterprise applications."
      },
      {
          "id": "emp5",
          "name": "jebaraj",
          "email": "jebaraj@unitedtechno.com",
          "roleTitle": "Frontend UI/UX Specialist",
          "yearsExp": 3,
          "location": "Global Hub",
          "department": "Design",
          "availability": "Immediate",
          "utilization": 20,
          "githubHandle": "jebaraj-elite",
          "skills": [
              "HTML",
              "CSS",
              "JavaScript",
              "React",
              "Figma",
              "UI/UX",
              "Accessibility",
              "Animation"
          ],
          "projectsCompleted": 12,
          "certifications": [
              "Google UX Design Professional"
          ],
          "personalityTags": [
              "Empathetic",
              "Perfectionist",
              "Collaborator"
          ],
          "commitsThisQuarter": 650,
          "lastSynced": "20m ago",
          "bio": "Passionate about crafting pixel-perfect, accessible, and dynamic user interfaces that delight customers."
      },
      {
          "id": "emp6",
          "name": "Arjun Kumar",
          "email": "arjun@unitedtechno.com",
          "roleTitle": "Junior Developer",
          "yearsExp": 1,
          "location": "Remote",
          "department": "Engineering",
          "availability": "Immediate",
          "utilization": 10,
          "githubHandle": "arjun-dev",
          "skills": [
              "Python",
              "Django",
              "SQL"
          ],
          "projectsCompleted": 2,
          "certifications": [],
          "personalityTags": [
              "Eager",
              "Learner"
          ],
          "commitsThisQuarter": 120,
          "lastSynced": "1h ago",
          "bio": "Rising star developer excited to tackle modern backend challenges."
      },
      {
          "id": "emp7",
          "name": "Shruti Pillai",
          "email": "shruti@unitedtechno.com",
          "roleTitle": "QA Automation Engineer",
          "yearsExp": 5,
          "location": "Remote",
          "department": "Quality",
          "availability": "1 Week",
          "utilization": 100,
          "githubHandle": "shruti-qa",
          "skills": [
              "Selenium",
              "Cypress",
              "Jest",
              "Mocha",
              "QA",
              "Python"
          ],
          "projectsCompleted": 18,
          "certifications": [
              "ISTQB Certified"
          ],
          "personalityTags": [
              "Thorough",
              "Communicator"
          ],
          "commitsThisQuarter": 210,
          "lastSynced": "2h ago",
          "bio": "Ensuring absolute product stability through rigorous automated testing frameworks."
      },
      {
          "id": "emp8",
          "name": "Mihail Radu",
          "email": "mihail@unitedtechno.com",
          "roleTitle": "Mobile App Developer",
          "yearsExp": 7,
          "location": "Remote",
          "department": "Mobile",
          "availability": "Immediate",
          "utilization": 50,
          "githubHandle": "mihail-mobile",
          "skills": [
              "Swift",
              "Kotlin",
              "React Native",
              "Flutter",
              "Mobile Architecture"
          ],
          "projectsCompleted": 22,
          "certifications": [
              "Apple Certified iOS Developer"
          ],
          "personalityTags": [
              "Independent",
              "Innovative"
          ],
          "commitsThisQuarter": 550,
          "lastSynced": "3h ago",
          "bio": "Veteran mobile developer building seamless cross-platform and native experiences."
      }
  ],
  projects: [
    {
      id: "proj1",
      title: "FinTech Automated Payment Migration",
      description: "Migration of core legacy billing gateways to a secure multi-region cloud payments API. Requires full-stack robustness, AWS expertise, and PostgreSQL performance profiling.",
      requiredSkills: ["React", "Node.js", "AWS", "PostgreSQL", "Docker"],
      requiredExperience: 5,
      startDate: "2026-06-15",
      durationMonths: 6,
      status: "open",
      budget: "$120,000"
    }
  ],
  chemistryReports: [],
  spotlightNotifications: []
};

// In-memory data store initialized with defaultDB values from this file.
// Deleting db.json and running in memory ensures edits to defaultDB are directly respected.
let memoryDB: Schema = JSON.parse(JSON.stringify(defaultDB));

export const readDB = (): Schema => {
  return memoryDB;
};

export const writeDB = (db: Schema): void => {
  memoryDB = db;
};

export const Database = {
  // Users
  getUsers: async (): Promise<User[]> => {
    try {
      const { data, error } = await supabase.from('users').select('*');
      if (error) throw error;
      return data as User[];
    } catch (e) {
      console.warn('[Supabase Fallback] getUsers defaulted to local file db:', (e as Error).message);
      return readDB().users;
    }
  },

  getUserByEmail: async (email: string): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .ilike('email', email.trim());
      if (error) throw error;
      return (data && data[0]) ? (data[0] as User) : null;
    } catch (e) {
      console.warn('[Supabase Fallback] getUserByEmail defaulted to local file db:', (e as Error).message);
      const user = readDB().users.find(u => u.email.toLowerCase() === email.toLowerCase());
      return user || null;
    }
  },

  addUser: async (user: Omit<User, 'id' | 'createdAt'> & { passwordHash: string }): Promise<User> => {
    const id = 'u_' + Math.random().toString(36).substring(2, 9);
    const createdAt = new Date().toISOString();
    const newUser = {
      ...user,
      id,
      createdAt
    };

    try {
      const { data, error } = await supabase
        .from('users')
        .insert([newUser])
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as User) : newUser;
    } catch (e) {
      console.warn('[Supabase Fallback] addUser fallback committed to local file db:', (e as Error).message);
      const db = readDB();
      db.users.push(newUser);
      writeDB(db);
      return newUser;
    }
  },

  // Employees
  getEmployees: async (): Promise<Employee[]> => {
    try {
      const { data, error } = await supabase.from('employees').select('*');
      if (error) throw error;
      if (data && data.length > 0) {
        return data as Employee[];
      } else {
        console.warn('[Supabase Setup] getEmployees returned 0 rows. Auto-seeding default employees into Supabase...');
        const defaultEmployees = readDB().employees;
        const { data: insertData, error: insertError } = await supabase
          .from('employees')
          .insert(defaultEmployees)
          .select();
        
        if (insertError) {
          console.error('[Supabase Setup] Auto-seeding employees failed:', insertError.message);
          return defaultEmployees;
        }
        
        console.log('[Supabase Setup] Auto-seeding employees completed successfully!');
        return insertData as Employee[];
      }
    } catch (e) {
      console.warn('[Supabase Fallback] getEmployees defaulted to local file db:', (e as Error).message);
      return readDB().employees;
    }
  },

  getEmployeeById: async (id: string): Promise<Employee | null> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', id);
      if (error) throw error;
      return (data && data[0]) ? (data[0] as Employee) : null;
    } catch (e) {
      console.warn('[Supabase Fallback] getEmployeeById defaulted:', (e as Error).message);
      const emp = readDB().employees.find(e => e.id === id);
      return emp || null;
    }
  },

  addEmployee: async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    const id = 'emp_' + Math.random().toString(36).substring(2, 9);
    const newEmp = {
      ...employee,
      id
    };

    try {
      const { data, error } = await supabase
        .from('employees')
        .insert([newEmp])
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as Employee) : newEmp;
    } catch (e) {
      console.warn('[Supabase Fallback] addEmployee fallback committed to local file db:', (e as Error).message);
      const db = readDB();
      db.employees.push(newEmp);
      writeDB(db);
      return newEmp;
    }
  },

  updateEmployee: async (id: string, updates: Partial<Employee>): Promise<Employee | null> => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .update({
          ...updates,
          lastSynced: updates.lastSynced || "Just updated"
        })
        .eq('id', id)
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as Employee) : null;
    } catch (e) {
      console.warn('[Supabase Fallback] updateEmployee fallback committed to file db:', (e as Error).message);
      const db = readDB();
      const index = db.employees.findIndex(emp => emp.id === id);
      if (index !== -1) {
        db.employees[index] = { 
          ...db.employees[index], 
          ...updates,
          lastSynced: updates.lastSynced || "Just updated"
        };
        writeDB(db);
        return db.employees[index];
      }
      return null;
    }
  },

  // Projects
  getProjects: async (): Promise<Project[]> => {
    try {
      const { data, error } = await supabase.from('projects').select('*');
      if (error) throw error;
      if (data && data.length > 0) {
        return data as Project[];
      } else {
        console.warn('[Supabase Setup] getProjects returned 0 rows. Auto-seeding default projects into Supabase...');
        const defaultProjects = readDB().projects;
        const { data: insertData, error: insertError } = await supabase
          .from('projects')
          .insert(defaultProjects)
          .select();
        
        if (insertError) {
          console.error('[Supabase Setup] Auto-seeding projects failed:', insertError.message);
          return defaultProjects;
        }
        
        console.log('[Supabase Setup] Auto-seeding projects completed successfully!');
        return insertData as Project[];
      }
    } catch (e) {
      console.warn('[Supabase Fallback] getProjects defaulted to file db:', (e as Error).message);
      return readDB().projects;
    }
  },

  getProjectById: async (id: string): Promise<Project | null> => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id);
      if (error) throw error;
      return (data && data[0]) ? (data[0] as Project) : null;
    } catch (e) {
      console.warn('[Supabase Fallback] getProjectById defaulted:', (e as Error).message);
      const proj = readDB().projects.find(p => p.id === id);
      return proj || null;
    }
  },

  addProject: async (project: Omit<Project, 'id' | 'status'> & { managerId?: string }): Promise<Project> => {
    const id = 'proj_' + Math.random().toString(36).substring(2, 9);
    const newProj: Project = {
      ...project,
      status: 'open',
      id
    };

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert([newProj])
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as Project) : newProj;
    } catch (e) {
      console.warn('[Supabase Fallback] addProject fallback committed to file db:', (e as Error).message);
      const db = readDB();
      db.projects.push(newProj);
      writeDB(db);
      return newProj;
    }
  },

  // Team Chemistry Reports
  getChemistryReports: async (): Promise<TeamChemistryReport[]> => {
    try {
      const { data, error } = await supabase.from('chemistry_reports').select('*').order('createdAt', { ascending: false });
      if (error) throw error;
      return data as TeamChemistryReport[];
    } catch (e) {
      console.warn('[Supabase Fallback] getChemistryReports defaulted to file db:', (e as Error).message);
      return readDB().chemistryReports;
    }
  },

  saveChemistryReport: async (report: Omit<TeamChemistryReport, 'id' | 'createdAt'>): Promise<TeamChemistryReport> => {
    const id = 'chem_' + Math.random().toString(36).substring(2, 9);
    const createdAt = new Date().toISOString();
    const newReport = {
      ...report,
      id,
      createdAt
    };

    try {
      const { data, error } = await supabase
        .from('chemistry_reports')
        .insert([newReport])
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as TeamChemistryReport) : newReport;
    } catch (e) {
      console.warn('[Supabase Fallback] saveChemistryReport fallback committed to file db (schema mismatch)');
      const db = readDB();
      db.chemistryReports.unshift(newReport);
      writeDB(db);
      return newReport;
    }
  },

  // Spotlight Notifications
  getSpotlightNotifications: async (): Promise<SpotlightNotify[]> => {
    try {
      const { data, error } = await supabase.from('spotlight_notifications').select('*').order('createdAt', { ascending: false });
      if (error) throw error;
      return data as SpotlightNotify[];
    } catch (e) {
      console.warn('[Supabase Fallback] getSpotlightNotifications defaulted to file db:', (e as Error).message);
      return readDB().spotlightNotifications;
    }
  },

  markSpotlightSeen: async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('spotlight_notifications')
        .update({ seen: true })
        .eq('id', id);
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn('[Supabase Fallback] markSpotlightSeen fallback committed to file db:', (e as Error).message);
      const db = readDB();
      const spotlight = db.spotlightNotifications.find(s => s.id === id);
      if (spotlight) {
        spotlight.seen = true;
        writeDB(db);
        return true;
      }
      return false;
    }
  },

  addSpotlightNotification: async (notify: Omit<SpotlightNotify, 'id' | 'createdAt' | 'seen'>): Promise<SpotlightNotify> => {
    const id = 'spot_' + Math.random().toString(36).substring(2, 9);
    const createdAt = new Date().toISOString();
    const newNotify = {
      ...notify,
      seen: false,
      id,
      createdAt
    };

    try {
      const { data, error } = await supabase
        .from('spotlight_notifications')
        .insert([newNotify])
        .select();
      if (error) throw error;
      return (data && data[0]) ? (data[0] as SpotlightNotify) : newNotify;
    } catch (e) {
      console.warn('[Supabase Fallback] addSpotlightNotification fallback committed to file db:', (e as Error).message);
      const db = readDB();
      db.spotlightNotifications.unshift(newNotify);
      writeDB(db);
      return newNotify;
    }
  }
};
