/*// src/app/services/firebase.service.ts

import { Injectable, inject } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from '@angular/fire/auth';
import { Firestore, collection, collectionData, doc, docData, setDoc, updateDoc, deleteDoc, query, where, orderBy, limit, addDoc, getDocs } from '@angular/fire/firestore';
import { Storage, ref, uploadBytes, getDownloadURL, deleteObject } from '@angular/fire/storage';
import { Observable, from, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private storage = inject(Storage);

  // ========== AUTH ==========
  getAuthState() {
    return authState(this.auth);
  }

  async login(email: string, password: string) {
    return await signInWithEmailAndPassword(this.auth, email, password);
  }

  async register(email: string, password: string) {
    return await createUserWithEmailAndPassword(this.auth, email, password);
  }

  async logout() {
    return await signOut(this.auth);
  }

  async resetPassword(email: string) {
    return await sendPasswordResetEmail(this.auth, email);
  }

  getCurrentUser() {
    return this.auth.currentUser;
  }

  // ========== FIRESTORE CRUD ==========
  // Crear documento
  async createDocument(collectionName: string, data: any): Promise<string> {
    try {
      const docRef = collection(this.firestore, collectionName);
      const result = await addDoc(docRef, data);
      return result.id;
    } catch (error) {
      throw error;
    }
  }

  // Crear con ID específico
  async setDocument(collectionName: string, id: string, data: any): Promise<void> {
    try {
      const docRef = doc(this.firestore, `${collectionName}/${id}`);
      await setDoc(docRef, data);
    } catch (error) {
      throw error;
    }
  }

  // Obtener todos los documentos de una colección
  getCollection(collectionName: string): Observable<any[]> {
    const collectionRef = collection(this.firestore, collectionName);
    return collectionData(collectionRef, { idField: 'id' });
  }

  // Obtener documentos con filtros
  getCollectionWithFilters(collectionName: string, filters: { field: string, operator: any, value: any }[]): Observable<any[]> {
    const collectionRef = collection(this.firestore, collectionName);
    let q = query(collectionRef);
    
    filters.forEach(filter => {
      q = query(q, where(filter.field, filter.operator, filter.value));
    });
    
    return collectionData(q, { idField: 'id' });
  }

  // Obtener documento por ID
  getDocument(collectionName: string, id: string): Observable<any> {
    const docRef = doc(this.firestore, `${collectionName}/${id}`);
    return docData(docRef);
  }

  // Actualizar documento
  async updateDocument(collectionName: string, id: string, data: any): Promise<void> {
    try {
      const docRef = doc(this.firestore, `${collectionName}/${id}`);
      await updateDoc(docRef, data);
    } catch (error) {
      throw error;
    }
  }

  // Eliminar documento
  async deleteDocument(collectionName: string, id: string): Promise<void> {
    try {
      const docRef = doc(this.firestore, `${collectionName}/${id}`);
      await deleteDoc(docRef);
    } catch (error) {
      throw error;
    }
  }

  // Obtener documentos con orden y límite
  getCollectionWithOrder(collectionName: string, orderByField: string, orderDirection: 'asc' | 'desc' = 'desc', limitCount?: number): Observable<any[]> {
    const collectionRef = collection(this.firestore, collectionName);
    let q = query(collectionRef, orderBy(orderByField, orderDirection));
    
    if (limitCount) {
      q = query(q, limit(limitCount));
    }
    
    return collectionData(q, { idField: 'id' });
  }

  // ========== STORAGE ==========
  async uploadFile(path: string, file: File): Promise<string> {
    try {
      const fileRef = ref(this.storage, path);
      await uploadBytes(fileRef, file);
      return await getDownloadURL(fileRef);
    } catch (error) {
      throw error;
    }
  }

  async deleteFile(path: string): Promise<void> {
    try {
      const fileRef = ref(this.storage, path);
      await deleteObject(fileRef);
    } catch (error) {
      throw error;
    }
  }

  async getFileUrl(path: string): Promise<string> {
    try {
      const fileRef = ref(this.storage, path);
      return await getDownloadURL(fileRef);
    } catch (error) {
      throw error;
    }
  }

  // ========== HELPERS ==========
  generateId(): string {
    return doc(collection(this.firestore, 'temp')).id;
  }

  getTimestamp(): Date {
    return new Date();
  }

  // Verificar si documento existe
  async documentExists(collectionName: string, id: string): Promise<boolean> {
    try {
      const docRef = doc(this.firestore, `${collectionName}/${id}`);
      const docSnapshot = await getDocs(query(collection(this.firestore, collectionName)));
      return docSnapshot.docs.some(doc => doc.id === id);
    } catch (error) {
      return false;
    }
  }
}*/