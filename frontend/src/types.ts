export type ClientStatus = "Lead" | "Active" | "Inactive" | "Onboarding";

export interface Client {
  id: number;
  name: string;
  email?: string | null;
  company?: string | null;
  phone?: string | null;
  status: ClientStatus | string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type TaskStatus = "Pending" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  client_id?: number | null;
  client_name?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
