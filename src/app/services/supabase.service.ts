// src/app/services/supabase.service.ts

import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabase.url,
      environment.supabase.key
    );
  }

  // ============================================
  // AUTENTICACIÓN
  // ============================================

  async login(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en login:', error);
      return { success: false, message: error.message };
    }
  }

  async register(email: string, password: string, userData: any) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: userData.displayName || '',
            phone: userData.phone || '',
            role: userData.role || 'user'
          }
        }
      });
      
      if (error) throw error;

      if (data.user) {
        await this.supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: data.user.email,
            display_name: userData.displayName || '',
            phone: userData.phone || '',
            role: userData.role || 'user'
          });
      }

      return { success: true, data };
    } catch (error: any) {
      console.error('Error en registro:', error);
      return { success: false, message: error.message };
    }
  }

  async logout() {
    try {
      const { error } = await this.supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Error en logout:', error);
      return { success: false, message: error.message };
    }
  }

  getCurrentUser() {
    return this.supabase.auth.getUser();
  }

  getSession() {
    return this.supabase.auth.getSession();
  }

  // ============================================
  // PRODUCTOS
  // ============================================

  async getProducts() {
    try {
      const { data, error } = await this.supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en getProducts:', error);
      return { success: false, message: error.message, data: [] };
    }
  }

  async createProduct(product: any) {
    try {
      const { data, error } = await this.supabase
        .from('products')
        .insert(product)
        .select();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en createProduct:', error);
      return { success: false, message: error.message };
    }
  }

  async updateProduct(id: string, product: any) {
    try {
      const { data, error } = await this.supabase
        .from('products')
        .update(product)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en updateProduct:', error);
      return { success: false, message: error.message };
    }
  }

  async deleteProduct(id: string) {
    try {
      const { error } = await this.supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', id);
      
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Error en deleteProduct:', error);
      return { success: false, message: error.message };
    }
  }

  // ============================================
  // VENTAS
  // ============================================

  async createSale(sale: any, items: any[]) {
    try {
      const { data: saleData, error: saleError } = await this.supabase
        .from('sales')
        .insert(sale)
        .select();
      
      if (saleError) throw saleError;

      const itemsWithSaleId = items.map(item => ({
        ...item,
        sale_id: saleData[0].id
      }));

      const { error: itemsError } = await this.supabase
        .from('sale_items')
        .insert(itemsWithSaleId);
      
      if (itemsError) throw itemsError;

      return { success: true, data: saleData };
    } catch (error: any) {
      console.error('Error en createSale:', error);
      return { success: false, message: error.message };
    }
  }

  async getSales() {
    try {
      const { data, error } = await this.supabase
        .from('sales')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en getSales:', error);
      return { success: false, message: error.message, data: [] };
    }
  }

  async updateSale(id: string, sale: any) {
    try {
      const { data, error } = await this.supabase
        .from('sales')
        .update(sale)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en updateSale:', error);
      return { success: false, message: error.message };
    }
  }

  async getSaleWithItems(saleId: string) {
    try {
      const { data: sale, error: saleError } = await this.supabase
        .from('sales')
        .select('*')
        .eq('id', saleId)
        .single();
      
      if (saleError) throw saleError;

      const { data: items, error: itemsError } = await this.supabase
        .from('sale_items')
        .select('*')
        .eq('sale_id', saleId);
      
      if (itemsError) throw itemsError;

      return { success: true, data: { ...sale, items } };
    } catch (error: any) {
      console.error('Error en getSaleWithItems:', error);
      return { success: false, message: error.message };
    }
  }

  // ============================================
  // USUARIOS
  // ============================================

  async getUserData(userId: string) {
    try {
      const { data, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en getUserData:', error);
      return { success: false, message: error.message };
    }
  }

  async updateUser(userId: string, userData: any) {
    try {
      const { data, error } = await this.supabase
        .from('users')
        .update(userData)
        .eq('id', userId)
        .select();
      
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Error en updateUser:', error);
      return { success: false, message: error.message };
    }
  }
}