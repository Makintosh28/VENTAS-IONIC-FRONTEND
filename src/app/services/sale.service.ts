// frontend/src/app/services/sale.service.ts

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject } from 'rxjs';

export interface SaleItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Sale {
  id?: string;
  sale_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  payment_method: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  seller_id: string;
  seller_name: string;
  status: string;
  notes: string;
  created_at?: Date;
  items?: SaleItem[];
}

@Injectable({
  providedIn: 'root'
})
export class SaleService {
  private salesSubject = new BehaviorSubject<Sale[]>([]);
  sales$ = this.salesSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadSales();
  }

  async loadSales() {
    try {
      const result: any = await this.apiService.getSales().toPromise();
      if (result && result.success) {
        this.salesSubject.next(result.data || []);
      }
    } catch (error) {
      console.error('Error al cargar ventas:', error);
    }
  }

  async getSales(): Promise<Sale[]> {
    return this.salesSubject.value;
  }

  async createSale(sale: any, items: SaleItem[]): Promise<any> {
    try {
      const saleData = {
        ...sale,
        items: items
      };
      const result: any = await this.apiService.createSale(saleData).toPromise();
      if (result && result.success) {
        await this.loadSales();
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al crear venta' };
    } catch (error: any) {
      console.error('Error en createSale:', error);
      return { success: false, message: error.error?.error || 'Error al crear venta' };
    }
  }

  // ===== CORREGIDO: updateSaleStatus =====
  async updateSaleStatus(id: string, status: string): Promise<any> {
    try {
      const result: any = await this.apiService.updateSaleStatus(id, status).toPromise();
      if (result && result.success) {
        await this.loadSales();
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al actualizar estado' };
    } catch (error: any) {
      console.error('Error en updateSaleStatus:', error);
      return { success: false, message: error.error?.error || 'Error al actualizar estado' };
    }
  }

  async getSaleWithItems(id: string): Promise<any> {
    try {
      const result: any = await this.apiService.getSale(id).toPromise();
      if (result && result.success) {
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al obtener venta' };
    } catch (error: any) {
      console.error('Error en getSaleWithItems:', error);
      return { success: false, message: error.error?.error || 'Error al obtener venta' };
    }
  }

  async getSalesStats(): Promise<any> {
    try {
      const result: any = await this.apiService.getSalesStats().toPromise();
      if (result && result.success) {
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al obtener estadísticas' };
    } catch (error: any) {
      console.error('Error en getSalesStats:', error);
      return { success: false, message: error.error?.error || 'Error al obtener estadísticas' };
    }
  }

  generateSaleNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return `V${year}${month}${day}-${random}`;
  }
}