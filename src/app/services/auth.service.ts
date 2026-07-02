// src/app/services/auth.service.ts

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface UserData {
  id: string;
  email: string;
  display_name: string;
  phone: string;
  role: string;
  created_at: Date;
  avatar_url?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<UserData | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    console.log(' AuthService iniciado');
    this.checkSession();
  }

  async checkSession() {
    const token = localStorage.getItem('token');
    console.log(' Verificando sesión, token:', token ? ' Existe' : ' No existe');
    
    if (token && token !== 'null' && token !== 'undefined') {
      try {
        const result: any = await this.apiService.getCurrentUser().toPromise();
        console.log('👤 Usuario actual:', result);
        if (result && result.success) {
          const savedAvatar = localStorage.getItem('userAvatar');
          if (savedAvatar && savedAvatar !== 'null' && savedAvatar !== 'undefined') {
            result.user.avatar_url = savedAvatar;
          }
          this.userSubject.next(result.user);
        }
      } catch (error) {
        console.error('Error al verificar sesión:', error);
        localStorage.removeItem('token');
        this.userSubject.next(null);
      }
    }
  }

  async login(email: string, password: string): Promise<any> {
    try {
      console.log(' Intentando login:', email);
      const result: any = await this.apiService.login(email, password).toPromise();
      console.log('Respuesta login completa:', result);
      
      if (result && result.success) {
        if (result.token) {
          localStorage.setItem('token', result.token);
          console.log(' Token guardado correctamente');
        }
        
        if (result.user) {
          const savedAvatar = localStorage.getItem('userAvatar');
          if (savedAvatar && savedAvatar !== 'null' && savedAvatar !== 'undefined') {
            result.user.avatar_url = savedAvatar;
          } else if (!result.user.avatar_url) {
            result.user.avatar_url = `https://ui-avatars.com/api/?name=${encodeURIComponent(result.user.display_name || 'User')}&background=2196F3&color=fff&size=128`;
            localStorage.setItem('userAvatar', result.user.avatar_url);
          }
          this.userSubject.next(result.user);
        }
        
        return { success: true, user: result.user };
      }
      return { success: false, message: result?.message || 'Credenciales inválidas' };
    } catch (error: any) {
      console.error(' Error en login:', error);
      return { 
        success: false, 
        message: error.error?.error || 'Error al iniciar sesión' 
      };
    }
  }

  async register(data: any): Promise<any> {
    try {
      console.log(' Intentando registrar:', data.email);
      const result: any = await this.apiService.register(data).toPromise();
      console.log(' Respuesta registro:', result);
      
      if (result && result.success) {
        if (result.user && !result.user.avatar_url) {
          result.user.avatar_url = `https://ui-avatars.com/api/?name=${encodeURIComponent(result.user.display_name || 'User')}&background=2196F3&color=fff&size=128`;
          localStorage.setItem('userAvatar', result.user.avatar_url);
        }
        return { success: true, user: result.user };
      }
      return { success: false, message: result?.message || 'Error al registrar usuario' };
    } catch (error: any) {
      console.error(' Error en register:', error);
      return { 
        success: false, 
        message: error.error?.error || 'Error al registrar usuario' 
      };
    }
  }

  async logout(): Promise<void> {
    try {
      console.log(' Cerrando sesión...');
      const token = localStorage.getItem('token');
      if (token) {
        await this.apiService.logout().toPromise();
      }
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      localStorage.removeItem('token');
      this.userSubject.next(null);
      console.log(' Redirigiendo a login...');
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }

  // ===== ESTE MÉTODO DEVUELVE UN OBSERVABLE =====
  isLoggedIn(): Observable<boolean> {
    return this.user$.pipe(
      map(user => !!user && !!localStorage.getItem('token'))
    );
  }

  getCurrentUser(): UserData | null {
    return this.userSubject.value;
  }

  updateUserAvatar(avatarUrl: string) {
    const currentUser = this.userSubject.value;
    if (currentUser) {
      currentUser.avatar_url = avatarUrl;
      this.userSubject.next(currentUser);
      console.log(' Avatar actualizado en el servicio');
    }
  }
}