// src/app/pages/sales/sales.page.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { SaleService, Sale, SaleItem } from '../../services/sale.service';
import { AuthService } from '../../services/auth.service';
import { addIcons } from 'ionicons';
import { 
  addCircleOutline, 
  trashOutline, 
  cubeOutline, 
  personOutline, 
  callOutline, 
  mailOutline, 
  cardOutline, 
  pricetagOutline, 
  documentTextOutline, 
  closeOutline, 
  receiptOutline, 
  timeOutline,
  imageOutline,
  addOutline,
  removeOutline,
  bagHandleOutline,
  checkmarkCircleOutline,
  closeCircleOutline
} from 'ionicons/icons';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './sales.page.html',
  styleUrls: ['./sales.page.scss']
})
export class SalesPage implements OnInit {
  sales: Sale[] = [];
  filteredSales: Sale[] = [];
  products: Product[] = [];
  
  selectedStatus: string = '';
  filterDate: string = '';
  isLoading: boolean = false;
  
  isCreating: boolean = false;
  viewMode: 'list' | 'create' = 'list';
  saleItems: any[] = [];
  showProductModal: boolean = false;
  searchQuery: string = '';
  filteredProducts: Product[] = [];
  
  customerName: string = '';
  customerPhone: string = '';
  customerEmail: string = '';
  paymentMethod: string = 'cash';
  discount: number = 0;
  notes: string = '';
  
  totalSalesCount: number = 0;
  totalRevenue: number = 0;
  
  paymentMethods = [
    { value: 'cash', label: 'Efectivo' },
    { value: 'card', label: 'Tarjeta' },
    { value: 'yape', label: 'Yape' },
    { value: 'plin', label: 'Plin' },
    { value: 'transfer', label: 'Transferencia' }
  ];

  constructor(
    private productService: ProductService,
    private saleService: SaleService,
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController
  ) {
    addIcons({ 
      addCircleOutline, 
      trashOutline, 
      cubeOutline, 
      personOutline, 
      callOutline, 
      mailOutline, 
      cardOutline, 
      pricetagOutline, 
      documentTextOutline, 
      closeOutline, 
      receiptOutline, 
      timeOutline,
      imageOutline,
      addOutline,
      removeOutline,
      bagHandleOutline,
      checkmarkCircleOutline,
      closeCircleOutline
    });
    console.log(' SalesPage CONSTRUCTOR');
  }

  async ngOnInit() {
    console.log(' SalesPage INIT');
    await this.loadSales();
    await this.loadProducts();
  }

  async loadSales() {
    this.isLoading = true;
    const sales = await this.saleService.getSales();
    this.sales = sales;
    this.filteredSales = sales;
    this.calculateSummary();
    this.isLoading = false;
  }

  async loadProducts() {
    try {
      console.log(" Cargando productos...");
      const products = await this.productService.getProducts();
      console.log(" Productos cargados:", products);
      this.products = products || [];
      this.filteredProducts = products || [];

      if (this.products.length === 0) {
        console.warn(" No hay productos disponibles");
      } else {
        console.log(" Productos disponibles:", this.products.length);
      }
    } catch (error) {
      console.error(" Error al cargar productos:", error);
      this.products = [];
      this.filteredProducts = [];
    }
  }

 // src/app/pages/sales/sales.page.ts

openModal() {
  console.log(' Abriendo modal de productos...');
  console.log(' Productos disponibles (this.products):', this.products);
  console.log(' Productos disponibles (length):', this.products.length);
  console.log(' filteredProducts ANTES:', this.filteredProducts);
  
  // Si no hay productos, recargar
  if (this.products.length === 0) {
    console.warn(' No hay productos, recargando...');
    this.loadProducts().then(() => {
      this.filteredProducts = [...this.products];
      console.log('Productos recargados y asignados:', this.filteredProducts.length);
      this.showProductModal = true;
      this.searchQuery = '';
    });
    return;
  }
  
  this.filteredProducts = [...this.products];
  console.log(' filteredProducts ASIGNADO:', this.filteredProducts);
  console.log(' filteredProducts length:', this.filteredProducts.length);
  
  this.showProductModal = true;
  this.searchQuery = '';
}

  calculateSummary() {
    this.totalSalesCount = this.filteredSales.length;
    this.totalRevenue = this.filteredSales.reduce((sum, s) => sum + s.total, 0);
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  filterByDate(date: string) {
    this.filterDate = date;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.sales;

    if (this.selectedStatus) {
      filtered = filtered.filter(s => s.status === this.selectedStatus);
    }

    if (this.filterDate) {
      const dateObj = new Date(this.filterDate);
      const startDate = new Date(dateObj);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(dateObj);
      endDate.setHours(23, 59, 59, 999);
      
      filtered = filtered.filter(s => {
        const saleDate = new Date(s.created_at!);
        return saleDate >= startDate && saleDate <= endDate;
      });
    }

    this.filteredSales = filtered;
    this.calculateSummary();
  }

  switchToCreate() {
    this.viewMode = 'create';
    this.saleItems = [];
    this.customerName = '';
    this.customerPhone = '';
    this.customerEmail = '';
    this.paymentMethod = 'cash';
    this.discount = 0;
    this.notes = '';
  }

  switchToList() {
    this.viewMode = 'list';
    this.loadSales();
  }

  searchProducts() {
    console.log(' Buscando productos con query:', this.searchQuery);
    
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      this.filteredProducts = [...this.products];
      console.log(' Mostrando todos los productos:', this.filteredProducts.length);
      return;
    }
    
    const query = this.searchQuery.toLowerCase().trim();
    this.filteredProducts = this.products.filter(p =>
      p.name.toLowerCase().includes(query) ||
      (p.sku && p.sku.toLowerCase().includes(query))
    );
    console.log(' Productos filtrados:', this.filteredProducts.length);
  }

  addProductToSale(product: Product) {
    const existingItem = this.saleItems.find(item => item.product_id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
      existingItem.total = existingItem.quantity * existingItem.unit_price;
    } else {
      this.saleItems.push({
        product_id: product.id!,
        product_name: product.name,
        quantity: 1,
        unit_price: product.price,
        total: product.price
      });
    }

    this.showProductModal = false;
    this.searchQuery = '';
  }

  removeItem(index: number) {
    this.saleItems.splice(index, 1);
  }

  updateQuantity(index: number, quantity: number) {
    if (quantity < 1) {
      this.removeItem(index);
      return;
    }
    const item = this.saleItems[index];
    item.quantity = quantity;
    item.total = quantity * item.unit_price;
  }

  getSubtotal(): number {
    return this.saleItems.reduce((sum, item) => sum + item.total, 0);
  }

  getTax(): number {
    return (this.getSubtotal() - this.discount) * 0.18;
  }

  getTotal(): number {
    return this.getSubtotal() - this.discount + this.getTax();
  }

  async createSale() {
    if (this.saleItems.length === 0) {
      await Swal.fire({
        icon: 'warning',
        title: 'Venta vacía',
        text: 'Debe agregar al menos un producto.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
      return;
    }

    this.isCreating = true;
    const loading = await this.loadingController.create({
      message: 'Registrando venta...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const user = this.authService.getCurrentUser();
      
      const saleData: Omit<Sale, 'id' | 'items' | 'created_at'> = {
        sale_number: this.saleService.generateSaleNumber(),
        customer_name: this.customerName,
        customer_phone: this.customerPhone,
        customer_email: this.customerEmail,
        payment_method: this.paymentMethod,
        subtotal: this.getSubtotal(),
        tax: this.getTax(),
        discount: this.discount,
        total: this.getTotal(),
        seller_id: user?.id || '',
        seller_name: user?.display_name || 'Usuario',
        status: 'completed',
        notes: this.notes
      };

      const itemsData: SaleItem[] = this.saleItems.map((item: any) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total
      }));

      await this.saleService.createSale(saleData, itemsData);
      
      await loading.dismiss();
      
      await Swal.fire({
        icon: 'success',
        title: '¡Venta creada!',
        text: 'La venta se ha registrado exitosamente.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF',
        timer: 1500
      });

      this.switchToList();
    } catch (error) {
      await loading.dismiss();
      console.error('Error al crear venta:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo crear la venta.',
        confirmButtonColor: '#2196F3',
        background: '#1A1A1A',
        color: '#FFFFFF'
      });
    } finally {
      this.isCreating = false;
    }
  }

  async viewSale(sale: Sale) {
    const result = await this.saleService.getSaleWithItems(sale.id!);
    const saleWithItems = result.data;
    
    const itemsHtml = (saleWithItems?.items || []).map((item: any) => `
      <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #333;">
        <span>${item.product_name} x${item.quantity}</span>
        <span style="color: #2196F3;">S/ ${item.total.toFixed(2)}</span>
      </div>
    `).join('');

    await Swal.fire({
      title: `Venta ${sale.sale_number}`,
      html: `
        <div style="text-align: left; color: #B0BEC5; max-height: 400px; overflow-y: auto;">
          <p><strong style="color: #2196F3;">Fecha:</strong> ${new Date(sale.created_at!).toLocaleString()}</p>
          <p><strong style="color: #2196F3;">Cliente:</strong> ${sale.customer_name || 'Cliente general'}</p>
          <p><strong style="color: #2196F3;">Método de pago:</strong> ${this.getPaymentMethodLabel(sale.payment_method)}</p>
          <p><strong style="color: #2196F3;">Estado:</strong> 
            <span style="color: ${this.getStatusColor(sale.status)}">
              ${this.getStatusLabel(sale.status)}
            </span>
          </p>
          <hr style="border-color: #333; margin: 12px 0;">
          <h4 style="color: #2196F3;">Productos:</h4>
          ${itemsHtml}
          <hr style="border-color: #333; margin: 12px 0;">
          <div style="display: flex; justify-content: space-between;">
            <span><strong>Subtotal:</strong></span>
            <span>S/ ${sale.subtotal.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span><strong>IGV (18%):</strong></span>
            <span>S/ ${sale.tax.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span><strong>Descuento:</strong></span>
            <span>-S/ ${sale.discount.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: 700; margin-top: 8px; border-top: 2px solid #2196F3; padding-top: 8px;">
            <span style="color: #2196F3;">TOTAL:</span>
            <span style="color: #2196F3;">S/ ${sale.total.toFixed(2)}</span>
          </div>
          ${sale.notes ? `<p style="margin-top: 8px;"><strong style="color: #2196F3;">Notas:</strong> ${sale.notes}</p>` : ''}
        </div>
      `,
      confirmButtonColor: '#2196F3',
      confirmButtonText: 'Cerrar',
      background: '#1A1A1A',
      color: '#FFFFFF',
      width: 400
    });
  }

  async cancelSale(sale: Sale) {
    const result = await Swal.fire({
      title: '¿Cancelar venta?',
      text: `¿Estás seguro de cancelar la venta ${sale.sale_number}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#2196F3',
      confirmButtonText: 'Sí',
      cancelButtonText: 'No',
      background: '#1A1A1A',
      color: '#FFFFFF'
    });

    if (result.isConfirmed) {
      const loading = await this.loadingController.create({
        message: 'Cancelando...',
        spinner: 'crescent'
      });
      await loading.present();

      try {
        await this.saleService.updateSaleStatus(sale.id!, 'cancelled');
        await loading.dismiss();
        Swal.fire({
          icon: 'success',
          title: 'Venta cancelada',
          text: 'La venta ha sido cancelada.',
          confirmButtonColor: '#2196F3',
          background: '#1A1A1A',
          color: '#FFFFFF',
          timer: 1500
        });
        this.loadSales();
      } catch (error) {
        await loading.dismiss();
        console.error(error);
      }
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'pending': return '#FFC107';
      case 'cancelled': return '#f44336';
      default: return '#B0BEC5';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'completed': return 'Completada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  }

  getPaymentMethodLabel(method: string): string {
    const methods: {[key: string]: string} = {
      'cash': 'Efectivo',
      'card': 'Tarjeta',
      'yape': 'Yape',
      'plin': 'Plin',
      'transfer': 'Transferencia'
    };
    return methods[method] || method;
  }

  goToHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}