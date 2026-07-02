// src/app/pages/home/home.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, LoadingController } from '@ionic/angular'; // 👈 AGREGAR LoadingController
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { storefront, logOutOutline, cashOutline, trendingUpOutline, receiptOutline, peopleOutline, addCircleOutline, cubeOutline, listOutline, barChartOutline, personOutline, calendarOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss']
})
export class HomePage implements OnInit {
  user: any = null;
  today = new Date();
  avatarUrl: string = '';
  
  todaySales: number = 0;
  weeklySales: number = 0;
  totalSales: number = 0;
  totalCustomers: number = 0;
  recentSales: any[] = [];
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private loadingController: LoadingController //  AGREGAR loadingController
  ) {
    addIcons({
      storefront, logOutOutline,
      cashOutline, trendingUpOutline, receiptOutline,
      peopleOutline, addCircleOutline, cubeOutline,
      listOutline, barChartOutline, personOutline,
      calendarOutline
    });
    console.log(' HomePage CONSTRUCTOR');
  }

  ngOnInit() {
    console.log('HomePage INIT');
    this.loadUserData();
    this.loadDashboardData();
    this.loadAvatar();
  }

  loadUserData() {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
  }

  loadAvatar() {
    const savedAvatar = localStorage.getItem('userAvatar');
    if (savedAvatar && savedAvatar !== 'null' && savedAvatar !== 'undefined') {
      this.avatarUrl = savedAvatar;
      console.log(' Avatar cargado de localStorage');
    }
  }

  async loadDashboardData() {
    this.isLoading = true;
    
    try {
      const statsResult: any = await this.apiService.getSalesStats().toPromise();
      console.log(' Estadísticas del backend:', statsResult);
      
      if (statsResult && statsResult.success) {
        const data = statsResult.data;
        this.totalSales = data.totalSales || 0;
        this.totalCustomers = data.totalCustomers || 0;
        if (data.sales && data.sales.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const weekStart = new Date(today);
          weekStart.setDate(weekStart.getDate() - weekStart.getDay());
          
          const todaySalesData = data.sales.filter((s: any) => {
            const saleDate = new Date(s.created_at);
            saleDate.setHours(0, 0, 0, 0);
            return saleDate.getTime() === today.getTime();
          });
          this.todaySales = todaySalesData.reduce((sum: number, s: any) => sum + s.total, 0);
          
          const weekSalesData = data.sales.filter((s: any) => {
            const saleDate = new Date(s.created_at);
            return saleDate >= weekStart;
          });
          this.weeklySales = weekSalesData.reduce((sum: number, s: any) => sum + s.total, 0);
          
          const customers = new Set();
          data.sales.forEach((s: any) => {
            if (s.customer_phone) {
              customers.add(s.customer_phone);
            }
          });
          this.totalCustomers = customers.size || 0;
        }
      }

      const salesResult: any = await this.apiService.getSales().toPromise();
      console.log('🛒 Ventas recientes:', salesResult);
      
      if (salesResult && salesResult.success) {
        this.recentSales = (salesResult.data || []).slice(0, 5);
      }
      
    } catch (error) {
      console.error(' Error cargando dashboard:', error);
      
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los datos del dashboard.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
    } finally {
      this.isLoading = false;
    }
  }

  goToNewSale() {
    this.router.navigateByUrl('/sales', { replaceUrl: true });
  }

  goToProducts() {
    this.router.navigateByUrl('/products', { replaceUrl: true });
  }

  goToSales() {
    this.router.navigateByUrl('/sales', { replaceUrl: true });
  }

  goToReports() {
    this.router.navigateByUrl('/reports', { replaceUrl: true });
  }

  goToProfile() {
    this.router.navigateByUrl('/profile', { replaceUrl: true });
  }

  goToClientes() {
    console.log(' Navegando a Clientes...');
    this.router.navigateByUrl('/clientes', { replaceUrl: true });
  }

  async logout() {
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro?',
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
        
        this.router.navigateByUrl('/login', { replaceUrl: true });
      } catch (error) {
        console.error('Error en logout:', error);
        this.router.navigateByUrl('/login', { replaceUrl: true });
      }
    }
  }
}