// src/app/pages/profile/profile.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController, ActionSheetController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService, UserData } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { personCircleOutline, mailOutline, callOutline, saveOutline, logOutOutline, cameraOutline, personOutline, imageOutline, closeOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss']
})
export class ProfilePage implements OnInit {
  user: UserData | null = null;
  displayName: string = '';
  phone: string = '';
  isLoading: boolean = false;
  avatarUrl: string = '';
  selectedFile: File | null = null;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private loadingController: LoadingController,
    private actionSheetController: ActionSheetController
  ) {
    addIcons({ 
      personCircleOutline, mailOutline, callOutline, 
      saveOutline, logOutOutline, cameraOutline, personOutline,
      imageOutline, closeOutline
    });
    console.log(' ProfilePage CONSTRUCTOR');
  }

  ngOnInit() {
    console.log(' ProfilePage INIT');
    this.loadUserData();
  }

  loadUserData() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.user = user;
        this.displayName = user.display_name || '';
        this.phone = user.phone || '';
      }
    });
    
    // ===== CARGAR AVATAR DEL LOCALSTORAGE =====
    this.loadAvatarFromStorage();
  }

  // ===== CARGAR AVATAR DESDE LOCALSTORAGE =====
  loadAvatarFromStorage() {
    const savedAvatar = localStorage.getItem('userAvatar');
    if (savedAvatar && savedAvatar !== 'null' && savedAvatar !== 'undefined') {
      this.avatarUrl = savedAvatar;
      console.log(' Avatar cargado de localStorage:', this.avatarUrl.substring(0, 50) + '...');
    } else {
      // Si no hay avatar guardado, generar uno por defecto
      const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.displayName || 'User')}&background=2196F3&color=fff&size=128`;
      this.avatarUrl = defaultAvatar;
      localStorage.setItem('userAvatar', defaultAvatar);
      console.log(' Avatar por defecto generado');
    }
  }

  // ===== CAMBIAR FOTO DE PERFIL =====
  async changeProfilePhoto() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Cambiar foto de perfil',
      buttons: [
        {
          text: 'Seleccionar imagen',
          icon: 'image-outline',
          handler: () => {
            this.openFileSelector();
          }
        },
        {
          text: 'Cancelar',
          icon: 'close-outline',
          role: 'cancel'
        }
      ],
      cssClass: 'action-sheet-dark',
      backdropDismiss: true
    });

    await actionSheet.present();
  }

  // ===== ABRIR SELECTOR DE ARCHIVOS =====
  openFileSelector() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.handleFile(file);
      }
    };
    fileInput.click();
  }

  // ===== MANEJAR EL ARCHIVO SELECCIONADO =====
  handleFile(file: File) {
    console.log(' Archivo seleccionado:', file.name, file.type, file.size);
    
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      Swal.fire({
        icon: 'error',
        title: 'Archivo inválido',
        text: 'Por favor, selecciona una imagen (JPG, PNG, GIF, etc.).',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
      return;
    }

    // Validar tamaño (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire({
        icon: 'error',
        title: 'Archivo muy grande',
        text: 'La imagen debe ser menor a 10MB.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
      return;
    }

    this.selectedFile = file;
    
    // Convertir a URL para mostrar
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const imageData = e.target.result;
      this.avatarUrl = imageData;
      
      // ===== GUARDAR EN LOCALSTORAGE PERMANENTEMENTE =====
      localStorage.setItem('userAvatar', imageData);
      console.log(' Avatar guardado en localStorage (tamaño: ' + imageData.length + ' caracteres)');
      
      // ===== ACTUALIZAR TAMBIÉN EN EL USUARIO =====
      if (this.user) {
        this.user.avatar_url = imageData;
        // Actualizar el subject del AuthService
        this.authService.updateUserAvatar(imageData);
      }
      
      Swal.fire({
        icon: 'success',
        title: '¡Imagen seleccionada!',
        text: 'La imagen se ha cargado correctamente.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF',
        timer: 1500
      });
    };
    reader.readAsDataURL(file);
  }

  async updateProfile() {
    if (!this.displayName || this.displayName.length < 3) {
      await Swal.fire({
        icon: 'warning',
        title: 'Nombre inválido',
        text: 'El nombre debe tener al menos 3 caracteres.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
      return;
    }

    this.isLoading = true;
    const loading = await this.loadingController.create({
      message: 'Actualizando perfil...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Si no hay avatar personalizado, generar uno con el nombre
      if (!this.avatarUrl || this.avatarUrl.startsWith('https://ui-avatars.com')) {
        this.avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.displayName)}&background=2196F3&color=fff&size=128`;
        localStorage.setItem('userAvatar', this.avatarUrl);
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await loading.dismiss();
      
      await Swal.fire({
        icon: 'success',
        title: 'Perfil actualizado',
        text: 'Tu perfil se ha actualizado exitosamente.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF',
        timer: 1500
      });
    } catch (error) {
      await loading.dismiss();
      console.error(error);
    } finally {
      this.isLoading = false;
    }
  }

 // src/app/pages/profile/profile.page.ts

async logout() {
  const result = await Swal.fire({
    title: '¿Cerrar sesión?',
    text: '¿Estás seguro que deseas cerrar sesión?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#2196F3',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí',
    cancelButtonText: 'Cancelar',
    background: '#1A1A1A',
    color: '#FFFFFF'
  });

  if (result.isConfirmed) {
    try {
      const loading = await this.loadingController.create({
        message: 'Cerrando sesión...',
        spinner: 'crescent'
      });
      await loading.present();

      await this.authService.logout();
      
      await loading.dismiss();
      
      // Redirigir al login
      this.router.navigateByUrl('/login', { replaceUrl: true });
    } catch (error) {
      console.error('Error en logout:', error);
      this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }
}

  goToHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}