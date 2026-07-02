// src/app/services/product.service.ts

import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject } from 'rxjs';

export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  cost_price?: number;
  stock: number;
  category: string;
  sku: string;
  image_url?: string;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  products$ = this.productsSubject.asObservable();
  private isLoading = false;
  private isLoaded = false;

  constructor(private apiService: ApiService) {
    console.log(' ProductService iniciado');
    this.loadProducts();
  }

  async loadProducts() {
    // Si ya está cargado, no hacer nada
    if (this.isLoaded && this.productsSubject.value.length > 0) {
      console.log(' Productos ya cargados:', this.productsSubject.value.length);
      return;
    }

    // Evitar múltiples cargas simultáneas
    if (this.isLoading) {
      console.log(' Ya está cargando productos...');
      return;
    }

    this.isLoading = true;
    console.log(' Cargando productos...');

    try {
      // Intentar cargar desde localStorage primero (para rapidez)
      this.loadFromCache();

      // Luego cargar desde el backend
      const result: any = await this.apiService.getProducts().toPromise();
      console.log(' Respuesta del backend:', result);
      
      if (result && result.success) {
        const products = result.data || [];
        this.productsSubject.next(products);
        this.isLoaded = true;
        console.log(' Productos cargados desde backend:', products.length);
        
        // Guardar en localStorage para futuras recargas
        localStorage.setItem('cachedProducts', JSON.stringify(products));
        localStorage.setItem('cachedProductsTimestamp', Date.now().toString());
      } else {
        console.warn(' No se pudieron cargar productos desde backend');
        // Si no se pudo cargar desde backend, mantener lo que haya en caché
        if (this.productsSubject.value.length === 0) {
          this.loadFromCache();
        }
      }
    } catch (error) {
      console.error('❌ Error al cargar productos:', error);
      // Si hay error, intentar usar caché
      if (this.productsSubject.value.length === 0) {
        this.loadFromCache();
      }
    } finally {
      this.isLoading = false;
    }
  }

  private loadFromCache() {
    try {
      const cached = localStorage.getItem('cachedProducts');
      if (cached) {
        const products = JSON.parse(cached);
        if (products && products.length > 0) {
          this.productsSubject.next(products);
          this.isLoaded = true;
          console.log(' Productos cargados desde caché:', products.length);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error al cargar caché:', error);
      return false;
    }
  }

  async getProducts(): Promise<Product[]> {
    console.log(' Obteniendo productos...');
    
    // Si no hay productos o no está cargado, intentar cargar
    if (this.productsSubject.value.length === 0) {
      console.log(' No hay productos, cargando...');
      // Intentar cargar desde caché primero
      const hasCache = this.loadFromCache();
      
      if (!hasCache) {
        // Si no hay caché, cargar desde backend
        await this.loadProducts();
      }
    }
    
    return this.productsSubject.value;
  }

  async refreshProducts(): Promise<void> {
    this.isLoaded = false;
    await this.loadProducts();
  }

  async createProduct(product: Product): Promise<any> {
    try {
      console.log('Creando producto:', product);
      const result: any = await this.apiService.createProduct(product).toPromise();
      console.log(' Respuesta create:', result);
      
      if (result && result.success) {
        // Refrescar productos después de crear
        await this.refreshProducts();
        return { success: true, data: result.data };
      }
      return { success: false, message: result?.error || 'Error al crear producto' };
    } catch (error: any) {
      console.error(' Error en createProduct:', error);
      return { 
        success: false, 
        message: error.error?.error || error.message || 'Error al crear producto' 
      };
    }
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<any> {
    try {
      const result: any = await this.apiService.updateProduct(id, product).toPromise();
      if (result && result.success) {
        await this.refreshProducts();
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al actualizar producto' };
    } catch (error: any) {
      console.error(' Error en updateProduct:', error);
      return { success: false, message: error.error?.error || 'Error al actualizar producto' };
    }
  }

  async deleteProduct(id: string): Promise<any> {
    try {
      const result: any = await this.apiService.deleteProduct(id).toPromise();
      if (result && result.success) {
        await this.refreshProducts();
        return { success: true };
      }
      return { success: false, message: 'Error al eliminar producto' };
    } catch (error: any) {
      console.error(' Error en deleteProduct:', error);
      return { success: false, message: error.error?.error || 'Error al eliminar producto' };
    }
  }

  async updateStock(id: string, stock: number): Promise<any> {
    try {
      const result: any = await this.apiService.updateStock(id, stock).toPromise();
      if (result && result.success) {
        await this.refreshProducts();
        return { success: true, data: result.data };
      }
      return { success: false, message: 'Error al actualizar stock' };
    } catch (error: any) {
      console.error(' Error en updateStock:', error);
      return { success: false, message: error.error?.error || 'Error al actualizar stock' };
    }
  }
}