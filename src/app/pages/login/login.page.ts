// src/app/pages/login/login.page.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, keyOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss']
})
export class LoginPage {
  email = '';
  password = '';
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController
  ) {
    addIcons({ mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, keyOutline });
    console.log(' LoginPage CONSTRUCTOR');
    
    // Verificar si ya está logueado
    this.authService.isLoggedIn().subscribe((isLoggedIn: boolean) => {
      if (isLoggedIn) {
        this.router.navigateByUrl('/home', { replaceUrl: true });
      }
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  loadTestCredentials() {
    this.email = 'admin@tienda.com';
    this.password = 'admin123';
  }

  async onLogin() {
    if (this.isLoading) return;
    
    if (!this.email || !this.password) {
      this.errorMessage = 'Completa todos los campos';
      return;
    }

    if (!this.email.includes('@')) {
      this.errorMessage = 'Correo inválido';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const result = await this.authService.login(this.email, this.password);
      console.log(' Resultado login:', result);
      
      await loading.dismiss();

      if (result.success) {
        console.log(' Login exitoso');
        
        await Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: 'Inicio de sesión exitoso.',
          confirmButtonColor: '#2196F3',
          background: '#1A1A1A',
          color: '#FFFFFF',
          timer: 1500
        });
        
        this.router.navigateByUrl('/home', { replaceUrl: true });
      } else {
        this.errorMessage = result.message || 'Credenciales incorrectas';
        this.isLoading = false;
      }
    } catch (error: any) {
      await loading.dismiss();
      console.error(' Error en login:', error);
      this.errorMessage = error?.message || 'Error de conexión';
      this.isLoading = false;
    }
  }

  goToRegister() {
    this.router.navigateByUrl('/register', { replaceUrl: true });
  }
}