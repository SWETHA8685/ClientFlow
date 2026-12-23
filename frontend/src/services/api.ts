import axios from "axios";
import type { ApiResponse, Client, Task } from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000
});

api.interceptors.response.use(
  response => response,
  error => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Unable to connect to ClientFlow backend.";
    return Promise.reject(new Error(message));
  }
);

export const clientApi = {
  async list(): Promise<Client[]> {
    const response = await api.get<ApiResponse<Client[]>>("/clients");
    return response.data.data;
  },
  async get(id: number): Promise<Client> {
    const response = await api.get<ApiResponse<Client>>(`/clients/${id}`);
    return response.data.data;
  },
  async create(payload: Partial<Client>): Promise<Client> {
    const response = await api.post<ApiResponse<Client>>("/clients", payload);
    return response.data.data;
  },
  async update(id: number, payload: Partial<Client>): Promise<Client> {
    const response = await api.put<ApiResponse<Client>>(`/clients/${id}`, payload);
    return response.data.data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/clients/${id}`);
  }
};

export const taskApi = {
  async list(): Promise<Task[]> {
    const response = await api.get<ApiResponse<Task[]>>("/tasks");
    return response.data.data;
  },
  async create(payload: Partial<Task>): Promise<Task> {
    const response = await api.post<ApiResponse<Task>>("/tasks", payload);
    return response.data.data;
  },
  async update(id: number, payload: Partial<Task>): Promise<Task> {
    const response = await api.put<ApiResponse<Task>>(`/tasks/${id}`, payload);
    return response.data.data;
  },
  async updateStatus(id: number, status: Task["status"]): Promise<Task> {
    const response = await api.patch<ApiResponse<Task>>(`/tasks/${id}/status`, { status });
    return response.data.data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  }
};

export default api;
