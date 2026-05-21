import { getMockResponse } from './mockData';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  method?: RequestMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

// Global demo mode flag
let _demoMode = false;

export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return _demoMode || localStorage.getItem('demo-mode') === 'true';
}

export function setDemoMode(enabled: boolean): void {
  _demoMode = enabled;
  if (typeof window !== 'undefined') {
    if (enabled) {
      localStorage.setItem('demo-mode', 'true');
    } else {
      localStorage.removeItem('demo-mode');
    }
  }
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    // If in demo mode, return mock data immediately
    if (isDemoMode()) {
      await new Promise((r) => setTimeout(r, 150 + Math.random() * 300)); // simulate latency
      return getMockResponse(endpoint, method, body) as T;
    }

    const token = this.getAuthToken();
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      method,
      headers: { ...defaultHeaders, ...headers },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, config);
    } catch (err) {
      // Network error — server is unreachable, enable demo mode fallback
      console.warn('[CoachPro] Backend unreachable, switching to demo mode');
      setDemoMode(true);
      return getMockResponse(endpoint, method, body) as T;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{ success: boolean; data: { token: string; user: any } }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async getMe() {
    return this.request<{ success: boolean; data: any }>('/auth/me');
  }

  async logout() {
    return this.request<{ success: boolean; message: string }>('/auth/logout', {
      method: 'POST',
    });
  }

  // Student endpoints
  async getStudents(params?: { batch?: string; status?: string; search?: string; page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/students?${searchParams.toString()}`);
  }

  async getStudent(id: string) {
    return this.request(`/students/${id}`);
  }

  async createStudent(data: any) {
    return this.request('/students', { method: 'POST', body: data });
  }

  async updateStudent(id: string, data: any) {
    return this.request(`/students/${id}`, { method: 'PUT', body: data });
  }

  async deleteStudent(id: string) {
    return this.request(`/students/${id}`, { method: 'DELETE' });
  }

  async getStudentPerformance(id: string) {
    return this.request(`/students/${id}/performance`);
  }

  // Student's own performance (for student panel)
  async getMyPerformance() {
    return this.request('/students/me/performance');
  }

  // Batch endpoints
  async getBatches(status?: string) {
    const params = status ? `?status=${status}` : '';
    return this.request(`/batches${params}`);
  }

  async getBatch(id: string) {
    return this.request(`/batches/${id}`);
  }

  async createBatch(data: any) {
    return this.request('/batches', { method: 'POST', body: data });
  }

  async updateBatch(id: string, data: any) {
    return this.request(`/batches/${id}`, { method: 'PUT', body: data });
  }

  async deleteBatch(id: string) {
    return this.request(`/batches/${id}`, { method: 'DELETE' });
  }

  // Attendance endpoints
  async getAttendance(params?: { batchId?: string; date?: string; startDate?: string; endDate?: string; studentId?: string }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/attendance?${searchParams.toString()}`);
  }

  async markAttendance(data: { date: string; batchId: string; attendance: { studentId: string; status: string }[] }) {
    return this.request('/attendance/mark', { method: 'POST', body: data });
  }

  async getDefaulters(params?: { batchId?: string; threshold?: number; days?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/attendance/defaulters?${searchParams.toString()}`);
  }

  async getAttendanceStats(params?: { batchId?: string; days?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/attendance/stats?${searchParams.toString()}`);
  }

  // Test endpoints
  async getTests(params?: { batchId?: string; subject?: string; page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/tests?${searchParams.toString()}`);
  }

  async getTest(id: string) {
    return this.request(`/tests/${id}`);
  }

  async createTest(data: any) {
    return this.request('/tests', { method: 'POST', body: data });
  }

  async updateTest(id: string, data: any) {
    return this.request(`/tests/${id}`, { method: 'PUT', body: data });
  }

  async deleteTest(id: string) {
    return this.request(`/tests/${id}`, { method: 'DELETE' });
  }

  async enterMarks(testId: string, marks: { studentId: string; marksObtained: number; remarks?: string }[]) {
    return this.request(`/tests/${testId}/marks`, { method: 'POST', body: { marks } });
  }

  async getTestResults(testId: string) {
    return this.request(`/tests/${testId}/results`);
  }

  // Analytics endpoints
  async getDashboardStats() {
    return this.request('/analytics/dashboard');
  }

  async getAttendanceTrend(params?: { batchId?: string; days?: number }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
    }
    return this.request(`/analytics/attendance-trend?${searchParams.toString()}`);
  }

  async getMarksDistribution(testId: string) {
    return this.request(`/analytics/marks-distribution?testId=${testId}`);
  }

  async getSubjectPerformance(batchId?: string) {
    const params = batchId ? `?batchId=${batchId}` : '';
    return this.request(`/analytics/subject-performance${params}`);
  }

  async getInsights() {
    return this.request('/analytics/insights');
  }

  async getTopPerformers(limit?: number) {
    const params = limit ? `?limit=${limit}` : '';
    return this.request(`/analytics/top-performers${params}`);
  }
}

export const api = new ApiClient(API_BASE_URL);
