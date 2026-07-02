// src/app/pages/clientes/clientes.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { addIcons } from 'ionicons';
import { peopleOutline, personOutline, mailOutline, callOutline, cartOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss']
})
export class ClientesPage implements OnInit {
  clientes: any[] = [];
  isLoading: boolean = false;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    addIcons({ peopleOutline, personOutline, mailOutline, callOutline, cartOutline });
    console.log(' ClientesPage CONSTRUCTOR');
  }

  ngOnInit() {
    console.log(' ClientesPage INIT');
    this.loadClientes();
  }

  async loadClientes() {
    this.isLoading = true;
    try {
      // Obtener ventas con clientes
      const result: any = await this.apiService.getSales().toPromise();
      console.log(' Ventas:', result);

      if (result && result.success) {
        const clientesMap = new Map();
        
        result.data.forEach((sale: any) => {
          const key = sale.customer_phone || sale.customer_email || sale.customer_name;
          if (key && sale.customer_name) {
            if (!clientesMap.has(key)) {
              clientesMap.set(key, {
                name: sale.customer_name,
                phone: sale.customer_phone || '',
                email: sale.customer_email || '',
                purchases: 0,
                totalSpent: 0,
                lastPurchase: sale.created_at,
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(sale.customer_name)}&background=2196F3&color=fff&size=64`
              });
            }
            const cliente = clientesMap.get(key);
            cliente.purchases += 1;
            cliente.totalSpent += sale.total;
            if (new Date(sale.created_at) > new Date(cliente.lastPurchase)) {
              cliente.lastPurchase = sale.created_at;
            }
          }
        });

        this.clientes = Array.from(clientesMap.values())
          .sort((a, b) => b.totalSpent - a.totalSpent);
        
        console.log(' Clientes cargados:', this.clientes.length);
      }
    } catch (error) {
      console.error(' Error cargando clientes:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los clientes.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
    } finally {
      this.isLoading = false;
    }
  }

  goToHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}