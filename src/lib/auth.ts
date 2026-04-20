import { cookies } from 'next/headers';
import mongoose from 'mongoose';

// Simplified mock session for direct access (Auth Removed)
export async function getSession() {
  return {
    userId: '673c1e3e1c4c1c4c1c4c1c4c', // Mock admin ID
    role: 'Admin',
    name: 'Admin User'
  };
}

export function setSession(user: any) {
  // No-op
}

export function clearSession() {
  // No-op
}
