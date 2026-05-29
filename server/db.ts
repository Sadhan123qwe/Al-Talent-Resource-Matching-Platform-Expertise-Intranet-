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

export let allowMock = true;
export function setAllowMock(val: boolean) {
  allowMock = val;
}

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
      "name": "Jebaraj",
      "email": "arjun@unitedtechno.com",
      "roleTitle": "Senior Full-Stack Engineer",
      "yearsExp": 6,
      "location": "Bengaluru, IN",
      "department": "Engineering",
      "availability": "Aug 1",
      "utilization": 72,
      "githubHandle": "arjun-git",
      "skills": [
        "React",
        "Node.js",
        "PostgreSQL",
        "Docker",
        "GCP",
        "TypeScript",
        "REST APIs",
        "Redis"
      ],
      "projectsCompleted": 8,
      "certifications": [
        "AWS Solutions Architect (in progress)",
        "Google Cloud Professional"
      ],
      "personalityTags": [
        "Collaborative",
        "Detail-oriented",
        "Mentor"
      ],
      "commitsThisQuarter": 847,
      "lastSynced": "2h ago",
      "bio": "Full-stack specialist with 6 years building fintech and e-commerce platforms. Strong in React/Node.js, currently upskilling on AWS."
    },
    {
      "id": "emp2",
      "name": "Santhiya",
      "email": "shruti@unitedtechno.com",
      "roleTitle": "Cloud & Frontend Engineer",
      "yearsExp": 4,
      "location": "Pune, IN",
      "availability": "Available in 2 weeks",
      "utilization": 55,
      "department": "Platform",
      "githubHandle": "shru-cloud",
      "skills": [
        "React",
        "Next.js",
        "AWS",
        "Terraform",
        "Python",
        "Kubernetes",
        "CI/CD",
        "Ansible"
      ],
      "projectsCompleted": 5,
      "certifications": [
        "AWS Solutions Architect Associate",
        "Terraform Associate",
        "CKA"
      ],
      "personalityTags": [
        "Independent",
        "Problem-solver",
        "Fast learner"
      ],
      "ticketsClosed": 23,
      "lastSynced": "4h ago",
      "bio": "Cloud-first engineer with deep AWS and Kubernetes expertise. Recently completed 3 Python certifications — now exploring ML ops."
    },
    {
      "id": "emp3",
      "name": "Aneesh",
      "email": "mihail@unitedtechno.com",
      "roleTitle": "Backend Engineer",
      "yearsExp": 5,
      "location": "Chennai, IN",
      "availability": "Aug 12",
      "utilization": 98,
      "department": "Backend Platform",
      "githubHandle": "mihail-backend",
      "skills": [
        "Node.js",
        "MySQL",
        "Redis",
        "Kafka",
        "Go",
        "gRPC",
        "Microservices",
        "Docker"
      ],
      "projectsCompleted": 9,
      "certifications": [
        "Kafka Certified Developer",
        "Redis Certified"
      ],
      "personalityTags": [
        "Strong leader",
        "Independent",
        "High output"
      ],
      "commitsThisQuarter": 1204,
      "lastSynced": "1h ago",
      "bio": "Distributed systems expert with deep backend experience. Kafka and Go specialist."
    },
    {
      "id": "emp4",
      "name": "Muthu",
      "email": "priya@unitedtechno.com",
      "roleTitle": "Data Engineer",
      "yearsExp": 3,
      "location": "Chennai, IN",
      "availability": "Immediately available",
      "utilization": 40,
      "department": "Data & Analytics",
      "githubHandle": "priya-data",
      "skills": [
        "Python",
        "Spark",
        "Airflow",
        "dbt",
        "BigQuery",
        "Tableau",
        "SQL",
        "Pandas"
      ],
      "projectsCompleted": 3,
      "certifications": [
        "Google Cloud Professional Data Engineer",
        "dbt Certified"
      ],
      "personalityTags": [
        "Analytical",
        "Curious",
        "Team player"
      ],
      "commitsThisQuarter": 412,
      "lastSynced": "5h ago",
      "bio": "Data pipeline specialist transitioning into ML ops. Recently completed advanced Python ML modules."
    },
    {
      "id": "emp5",
      "name": "Meenakshi",
      "email": "ravi@unitedtechno.com",
      "roleTitle": "DevOps Engineer",
      "yearsExp": 4,
      "location": "Hyderabad, IN",
      "availability": "Available next month",
      "utilization": 65,
      "department": "Operations",
      "githubHandle": "ravi-ops",
      "skills": [
        "Kubernetes",
        "Docker",
        "Jenkins",
        "Terraform",
        "AWS",
        "Ansible",
        "Prometheus",
        "Grafana"
      ],
      "projectsCompleted": 6,
      "certifications": [
        "CKA",
        "AWS DevOps Professional",
        "Terraform Associate"
      ],
      "personalityTags": [
        "Process-oriented",
        "Reliable",
        "Cross-functional"
      ],
      "lastSynced": "6h ago",
      "bio": "Platform reliability engineer focused on zero-downtime deployments. Strong IaC background."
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

/**
 * Filters an array of employees by required skills.
 *
 * Matching rules (case-insensitive, partial):
 *   - An employee passes if ANY of their skills contains a required skill as a substring, OR
 *   - a required skill contains the employee's skill as a substring.
 *
 * When `requiredSkills` is empty or undefined the original list is returned unchanged.
 *
 * @param employees     - Full list of employees to filter.
 * @param requiredSkills - Skills extracted from the project description (optional).
 * @returns Filtered (or original) employee array.
 */
export function filterEmployeesBySkills(
  employees: Employee[],
  requiredSkills?: string[]
): Employee[] {
  if (!requiredSkills || requiredSkills.length === 0) {
    return employees;
  }

  const normalizedRequired = requiredSkills.map(s => s.toLowerCase().trim());

  return employees.filter(emp => {
    if (!emp.skills || emp.skills.length === 0) return false;

    return emp.skills.some(empSkill => {
      const normalizedEmpSkill = empSkill.toLowerCase().trim();
      return normalizedRequired.some(reqSkill =>
        normalizedEmpSkill.includes(reqSkill) || reqSkill.includes(normalizedEmpSkill)
      );
    });
  });
}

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
  getEmployees: async (filter?: { requiredSkills?: string[] }): Promise<Employee[]> => {
    try {
      if (!supabase) {
        throw new Error('Supabase client is not initialized');
      }
      const { data, error } = await supabase.from('employees').select('*');
      if (error) throw error;
      if (data && data.length > 0) {
        const employees = filterEmployeesBySkills(data as Employee[], filter?.requiredSkills);
        if (filter?.requiredSkills?.length) {
          console.log(`[getEmployees] Skill filter applied: ${filter.requiredSkills.join(', ')} → ${employees.length} employees matched`);
        }
        return employees;
      } else {
        // Supabase returned 0 rows — use local DB immediately and try to seed Supabase silently
        console.warn('[Supabase Setup] getEmployees returned 0 rows. Using local fallback and attempting background seed...');
        const defaultEmployees = readDB().employees;

        // Attempt silent auto-seed (do not block or throw on failure)
        supabase
          .from('employees')
          .insert(defaultEmployees)
          .select()
          .then(({ error: insertError }) => {
            if (insertError) {
              console.warn('[Supabase Setup] Auto-seed failed (RLS or permission issue):', insertError.message);
            } else {
              console.log('[Supabase Setup] Auto-seeding employees completed successfully!');
            }
          });

        return filterEmployeesBySkills(defaultEmployees, filter?.requiredSkills);
      }
    } catch (e) {
      if (allowMock) {
        console.warn('[Supabase Fallback] getEmployees defaulted to local file db:', (e as Error).message);
        return filterEmployeesBySkills(readDB().employees, filter?.requiredSkills);
      } else {
        console.error('[Supabase Error] getEmployees failed to read database:', (e as Error).message);
        throw e;
      }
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
