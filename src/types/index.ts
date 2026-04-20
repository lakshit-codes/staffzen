export type JobPriority = 'low' | 'medium' | 'high';
export type JobStatus = 'open' | 'closed' | 'on-hold';
export type EmployeeStatus = 'active' | 'inactive' | 'bench' | 'assigned';
export type CandidateStatus = 'applied' | 'screening' | 'interview' | 'selected' | 'rejected';
export type SubmissionStatus = 'submitted' | 'screening' | 'interview' | 'offered' | 'placed' | 'rejected';

export interface Client {
  _id: string;
  companyName: string;
  industry: string;
  website?: string;
  status: 'active' | 'inactive' | 'prospect';
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  _id: string;
  organizationId: string;
  clientId: string | Client;
  title: string;
  description?: string;
  department?: string;
  location?: string;
  positions?: number;
  openings?: number;
  filledPositions?: number;
  priority: JobPriority;
  status: JobStatus;
  requiredSkills: string[];
  deadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  _id: string;
  organizationId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  name?: string; // Formatted name
  email: string;
  phone?: string;
  status: EmployeeStatus;
  designation?: string;
  role?: string; // Alias for designation seen in frontend
  skills: string[];
  experienceYears?: number;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  _id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: CandidateStatus;
  skills: string[];
  experience: any[];
  tags: string[];
  source?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  _id: string;
  organizationId: string;
  candidateId: string | Candidate;
  jobId: string | Job;
  clientId?: string | Client;
  status: SubmissionStatus;
  score: number;
  submittedBy: string;
  createdAt: string;
  updatedAt: string;
}
