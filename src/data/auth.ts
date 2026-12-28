/**
 * MOCK AUTH SERVICE: users live in local storage. Swap these functions for real
 * API calls (fetchJson) without touching the screens: same signatures.
 */
import { brand } from '@/config/brand';
import { AppError } from '@/lib/errors';
import { storage } from '@/lib/storage';

export type User = { id: string; name: string; email: string; phone?: string; createdAt: string };
type StoredUser = User & { password: string }; // mock only: never store plain passwords in a real backend

const KEY = 'auth.users';
const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));
const strip = ({ password: _p, ...user }: StoredUser): User => user;

async function getUsers(): Promise<StoredUser[]> {
  const users = await storage.get<StoredUser[]>(KEY, []);
  if (!users.some((u) => u.email === brand.demoUser.email)) {
    users.push({ id: 'demo', ...brand.demoUser, createdAt: new Date().toISOString() });
    await storage.set(KEY, users);
  }
  return users;
}

export async function signIn(email: string, password: string): Promise<User> {
  await delay();
  const user = (await getUsers()).find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) throw new AppError('auth.errors.invalidCredentials');
  return strip(user);
}

export async function signUp(data: { name: string; email: string; password: string }): Promise<User> {
  await delay();
  const users = await getUsers();
  if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase()))
    throw new AppError('auth.errors.emailTaken');
  const user: StoredUser = { id: String(Date.now()), ...data, createdAt: new Date().toISOString() };
  await storage.set(KEY, [...users, user]);
  return strip(user);
}

export async function requestPasswordReset(_email: string): Promise<void> {
  await delay();
  // Always succeed: don't reveal whether an email is registered.
}

export async function updateUser(id: string, patch: Partial<Pick<User, 'name' | 'phone'>>): Promise<User> {
  await delay(400);
  const users = await getUsers();
  const i = users.findIndex((u) => u.id === id);
  if (i < 0) throw new AppError('auth.errors.userNotFound');
  users[i] = { ...users[i], ...patch };
  await storage.set(KEY, users);
  return strip(users[i]);
}
