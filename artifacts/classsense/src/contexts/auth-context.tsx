import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string;
  school: string;
  role: "student" | "teacher";
}

interface StoredUser extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;
  preview: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (data: SignupData) => { success: boolean; error?: string };
  updateProfile: (updates: Partial<Pick<User, "firstName" | "lastName" | "phone" | "school">>) => { success: boolean };
  logout: () => void;
  enterPreview: () => void;
}

export interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  school: string;
  role: "student" | "teacher";
}

const USERS_KEY = "classsense-users";
const SESSION_KEY = "classsense-session";

function loadUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]"); } catch { return []; }
}

interface SessionData { user: User | null; preview: boolean }

function loadSession(): SessionData {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return { user: null, preview: false };
    return JSON.parse(raw);
  } catch { return { user: null, preview: false }; }
}

function persistSession(data: SessionData) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = loadSession();
  const [user, setUser] = useState<User | null>(initial.user);
  const [preview, setPreview] = useState(initial.preview);

  const login = useCallback((email: string, password: string) => {
    const users = loadUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) return { success: false, error: "Invalid email or password." };
    const { password: _, ...u } = found;
    setUser(u);
    setPreview(false);
    persistSession({ user: u, preview: false });
    return { success: true };
  }, []);

  const signup = useCallback((data: SignupData) => {
    const users = loadUsers();
    if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, error: "An account with this email already exists." };
    }
    const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      name: fullName,
      email: data.email,
      phone: data.phone.trim(),
      school: data.school.trim(),
      password: data.password,
      role: data.role,
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _, ...u } = newUser;
    setUser(u);
    setPreview(false);
    persistSession({ user: u, preview: false });
    return { success: true };
  }, []);

  const updateProfile = useCallback((updates: Partial<Pick<User, "firstName" | "lastName" | "phone" | "school">>) => {
    if (!user) return { success: false };
    const users = loadUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx === -1) return { success: false };
    const updated: StoredUser = {
      ...users[idx],
      ...updates,
      name: `${updates.firstName ?? user.firstName} ${updates.lastName ?? user.lastName}`.trim(),
    };
    users[idx] = updated;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password: _, ...u } = updated;
    setUser(u);
    persistSession({ user: u, preview: false });
    return { success: true };
  }, [user]);

  const logout = useCallback(() => {
    setUser(null);
    setPreview(false);
    persistSession({ user: null, preview: false });
  }, []);

  const enterPreview = useCallback(() => {
    setUser(null);
    setPreview(true);
    persistSession({ user: null, preview: true });
  }, []);

  return (
    <AuthContext.Provider value={{ user, preview, login, signup, updateProfile, logout, enterPreview }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
