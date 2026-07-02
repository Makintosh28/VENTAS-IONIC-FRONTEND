// src/app/pages/products/products.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { addIcons } from 'ionicons';
import { addCircleOutline, trashOutline, cubeOutline, imageOutline, addOutline, closeOutline } from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss']
})
export class ProductsPage implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = ['Todos', 'Camisas', 'Pantalones', 'Vestidos', 'Zapatos', 'Accesorios'];
  selectedCategory: string = 'Todos';
  searchQuery: string = '';
  isLoading: boolean = false;

  constructor(
    private productService: ProductService,
    private router: Router,
    private loadingController: LoadingController
  ) {
    addIcons({ 
      addCircleOutline, 
      trashOutline, 
      cubeOutline, 
      imageOutline,
      addOutline,
      closeOutline
    });
    console.log(' ProductsPage CONSTRUCTOR');
  }

  ngOnInit() {
    console.log(' ProductsPage INIT');
    this.loadProducts();
  }

  async loadProducts() {
    this.isLoading = true;
    try {
      const products = await this.productService.getProducts();
      console.log(' Productos recibidos en ProductsPage:', products?.length || 0);
      this.products = products || [];
      this.filteredProducts = products || [];
      
      if (this.products.length === 0) {
        console.warn(' No hay productos disponibles');
      } else {
        console.log(' Productos cargados:', this.products.length);
      }
    } catch (error) {
      console.error(' Error cargando productos:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los productos.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
    } finally {
      this.isLoading = false;
    }
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  searchProducts() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.products;

    if (this.selectedCategory !== 'Todos') {
      filtered = filtered.filter(p => p.category === this.selectedCategory);
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    this.filteredProducts = filtered;
  }

  async addProduct() {
    const result = await Swal.fire({
      title: 'Nuevo Producto',
      html: `
        <input id="swal-name" class="swal2-input" placeholder="Nombre" type="text">
        <input id="swal-price" class="swal2-input" placeholder="Precio" type="number">
        <input id="swal-stock" class="swal2-input" placeholder="Stock" type="number">
        <input id="swal-category" class="swal2-input" placeholder="Categoría" type="text">
      `,
      confirmButtonColor: '#2196F3',
      confirmButtonText: 'Agregar',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      background: '#1A1A1A',
      color: '#FFFFFF',
      preConfirm: () => {
        const name = (document.getElementById('swal-name') as HTMLInputElement)?.value;
        const price = (document.getElementById('swal-price') as HTMLInputElement)?.value;
        const stock = (document.getElementById('swal-stock') as HTMLInputElement)?.value;
        const category = (document.getElementById('swal-category') as HTMLInputElement)?.value;
        
        if (!name || !price || !stock) {
          Swal.showValidationMessage('Nombre, precio y stock son obligatorios');
          return null;
        }
        
        return { 
          name, 
          price: parseFloat(price), 
          stock: parseInt(stock), 
          category: category || 'General' 
        };
      }
    });

    if (result.isConfirmed && result.value) {
      const loading = await this.loadingController.create({
        message: 'Creando producto...',
        spinner: 'crescent'
      });
      await loading.present();

      try {
        const product: Product = {
          name: result.value.name,
          description: '',
          price: result.value.price,
          cost_price: 0,
          stock: result.value.stock,
          category: result.value.category,
          sku: `SKU-${Date.now()}`,
          image_url: '',
          is_active: true
        };

        const response = await this.productService.createProduct(product);
        
        await loading.dismiss();
        
        if (response && response.success) {
          Swal.fire({
            icon: 'success',
            title: '¡Creado!',
            text: 'Producto agregado exitosamente.',
            confirmButtonColor: '#2196F3',
            background: '#1A1A1A',
            color: '#FFFFFF',
            timer: 1500
          });
          this.loadProducts();
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: response?.message || 'No se pudo crear el producto.',
            confirmButtonColor: '#2196F3',
            background: '#1A1A1A',
            color: '#FFFFFF'
          });
        }
      } catch (error) {
        await loading.dismiss();
        console.error('❌ Error al crear producto:', error);
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo crear el producto.',
          confirmButtonColor: '#2196F3',
          background: '#1A1A1A',
          color: '#FFFFFF'
        });
      }
    }
  }

  async deleteProduct(product: Product) {
    const result = await Swal.fire({
      title: '¿Eliminar?',
      text: `¿Eliminar "${product.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#2196F3',
      confirmButtonText: 'Sí',
      cancelButtonText: 'Cancelar',
      background: '#1A1A1A',
      color: '#FFFFFF'
    });

    if (result.isConfirmed) {
      const loading = await this.loadingController.create({
        message: 'Eliminando...',
        spinner: 'crescent'
      });
      await loading.present();

      try {
        await this.productService.deleteProduct(product.id!);
        await loading.dismiss();
        this.loadProducts();
      } catch (error) {
        await loading.dismiss();
        console.error('❌ Error al eliminar producto:', error);
      }
    }
  }

  getStockColor(stock: number): string {
    if (stock > 20) return '#4CAF50';
    if (stock > 5) return '#FFC107';
    return '#f44336';
  }

  getStockLabel(stock: number): string {
    if (stock > 20) return 'Disponible';
    if (stock > 5) return 'Poco stock';
    return 'Sin stock';
  }

  goToHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}