// src/app/pages/register/register.page.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { personOutline, mailOutline, callOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss']
})
export class RegisterPage {
  displayName = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  errorMessage = '';
  termsAccepted = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController
  ) {
    addIcons({ personOutline, mailOutline, callOutline, lockClosedOutline, eyeOutline, eyeOffOutline });
    console.log(' RegisterPage CONSTRUCTOR');
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  async onRegister() {
    if (this.isLoading) return;
    
    if (!this.displayName || !this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Completa todos los campos';
      return;
    }

    if (this.displayName.length < 3) {
      this.errorMessage = 'El nombre debe tener al menos 3 caracteres';
      return;
    }

    if (!this.email.includes('@')) {
      this.errorMessage = 'Correo inválido';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    if (!this.termsAccepted) {
      this.errorMessage = 'Debes aceptar los términos y condiciones';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loading = await this.loadingController.create({
      message: 'Creando cuenta...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const registerData = {
        email: this.email,
        password: this.password,
        displayName: this.displayName,
        phone: this.phone || ''
      };

      console.log(' Enviando registro:', registerData);

      // El AuthService ya tiene el método register
      const result = await this.authService.register(registerData);
      
      await loading.dismiss();

      if (result.success) {
        console.log(' Registro exitoso');
        
        await Swal.fire({
          icon: 'success',
          title: '¡Registro exitoso!',
          text: 'Bienvenido a Tienda Virtual.',
          confirmButtonColor: '#2196F3',
          background: '#1A1A1A',
          color: '#FFFFFF',
          timer: 1500
        });
        
        this.router.navigateByUrl('/login', { replaceUrl: true });
      } else {
        this.errorMessage = result.message || 'Error al registrar usuario';
        this.isLoading = false;
      }
    } catch (error: any) {
      await loading.dismiss();
      console.error(' Error en registro:', error);
      this.errorMessage = error?.message || 'Error de conexión';
      this.isLoading = false;
    }
  }

  goToLogin() {
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}