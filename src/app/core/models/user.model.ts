// src/app/core/models/user.model.ts

export interface UserData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'user';
  createdAt: Date;
  phone?: string;
}