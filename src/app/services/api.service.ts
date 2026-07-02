// src/app/services/api.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {
    console.log(' ApiService iniciado, URL:', this.apiUrl);
  }

  // ===== CORREGIDO: Obtener token correctamente =====
  private getToken(): string | null {
    const token = localStorage.getItem('token');
    console.log(' Token obtenido:', token ? ' ' + token.substring(0, 30) + '...' : ' No hay token');
    return token;
  }

  private getHeaders(): HttpHeaders {
    const token = this.getToken();
    
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    if (token && token !== 'null' && token !== 'undefined') {
      headers = headers.set('Authorization', `Bearer ${token}`);
      console.log(' Headers con token');
    } else {
      console.log(' Headers sin token');
    }
    
    return headers;
  }

  // ============================================
  // AUTENTICACIÓN
  // ============================================

  login(email: string, password: string): Observable<any> {
    console.log(' POST /auth/login');
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password });
  }

  register(data: any): Observable<any> {
    console.log('POST /auth/register');
    return this.http.post(`${this.apiUrl}/auth/register`, data);
  }

  getCurrentUser(): Observable<any> {
    console.log(' GET /auth/me');
    return this.http.get(`${this.apiUrl}/auth/me`, { headers: this.getHeaders() });
  }

  updateUser(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/auth/me`, data, { headers: this.getHeaders() });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {}, { headers: this.getHeaders() });
  }

  // ============================================
  // PRODUCTOS
  // ============================================

// frontend/src/app/services/api.service.ts

getProducts(): Observable<any> {
  console.log(' API Service: GET /products');
  console.log(' Token:', localStorage.getItem('token'));
  return this.http.get(`${this.apiUrl}/products`, { headers: this.getHeaders() });
}
  getProduct(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/products/${id}`, { headers: this.getHeaders() });
  }

  createProduct(product: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/products`, product, { headers: this.getHeaders() });
  }

  updateProduct(id: string, product: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/products/${id}`, product, { headers: this.getHeaders() });
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${id}`, { headers: this.getHeaders() });
  }

  updateStock(id: string, stock: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/products/${id}/stock`, { stock }, { headers: this.getHeaders() });
  }

  // ============================================
  // VENTAS
  // ============================================

  getSales(): Observable<any> {
    console.log(' GET /sales');
    return this.http.get(`${this.apiUrl}/sales`, { headers: this.getHeaders() });
  }

  getSale(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/sales/${id}`, { headers: this.getHeaders() });
  }

  createSale(sale: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/sales`, sale, { headers: this.getHeaders() });
  }

  updateSaleStatus(id: string, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/sales/${id}/status`, { status }, { headers: this.getHeaders() });
  }

  getSalesStats(): Observable<any> {
    console.log(' GET /sales/stats');
    return this.http.get(`${this.apiUrl}/sales/stats`, { headers: this.getHeaders() });
  }

  getSalesByDate(startDate: string, endDate: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/sales/date?startDate=${startDate}&endDate=${endDate}`, { headers: this.getHeaders() });
  }

  // ============================================
  // REPORTES
  // ============================================

  getSalesReport(startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.apiUrl}/reports/sales`;
    if (startDate && endDate) {
      url += `?startDate=${startDate}&endDate=${endDate}`;
    }
    return this.http.get(url, { headers: this.getHeaders() });
  }

  getProductsReport(): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports/products`, { headers: this.getHeaders() });
  }

  getCustomersReport(): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports/customers`, { headers: this.getHeaders() });
  }
}