// src/app/pages/reports/reports.page.ts

import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { barChartOutline, trendingUpOutline, pieChartOutline, downloadOutline, calendarOutline, cashOutline, peopleOutline, cubeOutline, cartOutline, statsChartOutline, trophyOutline, refreshOutline } from 'ionicons/icons';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss']
})
export class ReportsPage implements OnInit {
  @ViewChild('salesChart') salesChartCanvas!: ElementRef;
  @ViewChild('productsChart') productsChartCanvas!: ElementRef;

  isLoading: boolean = false;
  reportType: string = 'sales';
  dateRange = {
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    end: new Date()
  };

  salesData: any[] = [];
  totalSales: number = 0;
  totalRevenue: number = 0;
  averageSale: number = 0;
  topProducts: any[] = [];
  salesByDay: any[] = [];
  
  chart1: Chart | null = null;
  chart2: Chart | null = null;

  constructor(private router: Router) {
    addIcons({
      barChartOutline, trendingUpOutline, pieChartOutline,
      downloadOutline, calendarOutline, cashOutline,
      peopleOutline, cubeOutline, cartOutline,
      statsChartOutline, trophyOutline, refreshOutline
    });
    console.log(' ReportsPage CONSTRUCTOR');
  }

  ngOnInit() {
    console.log(' ReportsPage INIT');
    this.loadReportData();
  }

  loadReportData() {
    this.isLoading = true;
    setTimeout(() => {
      this.generateMockData();
      this.isLoading = false;
      setTimeout(() => this.renderCharts(), 100);
    }, 500);
  }

  generateMockData() {
    this.totalSales = 156;
    this.totalRevenue = 12580.50;
    this.averageSale = 80.64;

    this.topProducts = [
      { name: 'Camisa Polo', quantity: 45, revenue: 2250.00 },
      { name: 'Pantalón Jeans', quantity: 32, revenue: 3200.00 },
      { name: 'Zapatos Deportivos', quantity: 28, revenue: 3360.00 },
      { name: 'Chaqueta Cuero', quantity: 20, revenue: 2400.00 },
      { name: 'Vestido Floral', quantity: 18, revenue: 1080.00 }
    ];

    this.salesByDay = [
      { day: 'Lun', sales: 12, revenue: 980 },
      { day: 'Mar', sales: 15, revenue: 1200 },
      { day: 'Mié', sales: 18, revenue: 1440 },
      { day: 'Jue', sales: 14, revenue: 1120 },
      { day: 'Vie', sales: 22, revenue: 1760 },
      { day: 'Sáb', sales: 20, revenue: 1600 },
      { day: 'Dom', sales: 8, revenue: 640 }
    ];

    this.salesData = [
      { month: 'Ene', total: 1200 },
      { month: 'Feb', total: 1350 },
      { month: 'Mar', total: 980 },
      { month: 'Abr', total: 1500 },
      { month: 'May', total: 1800 },
      { month: 'Jun', total: 2200 },
      { month: 'Jul', total: 1950 },
      { month: 'Ago', total: 2100 },
      { month: 'Sep', total: 1250 },
      { month: 'Oct', total: 1400 },
      { month: 'Nov', total: 1600 },
      { month: 'Dic', total: 1850 }
    ];
  }

  renderCharts() {
    this.renderSalesChart();
    this.renderProductsChart();
  }

  renderSalesChart() {
    if (this.chart1) {
      this.chart1.destroy();
    }

    const ctx = this.salesChartCanvas?.nativeElement?.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels: this.salesData.map(d => d.month),
        datasets: [{
          label: 'Ventas Mensuales (S/)',
          data: this.salesData.map(d => d.total),
          borderColor: '#2196F3',
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#2196F3',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#B0BEC5' }
          }
        },
        scales: {
          y: {
            ticks: { color: '#B0BEC5' },
            grid: { color: 'rgba(255, 255, 255, 0.05)' }
          },
          x: {
            ticks: { color: '#B0BEC5' },
            grid: { display: false }
          }
        }
      }
    };

    this.chart1 = new Chart(ctx, config);
  }

  renderProductsChart() {
    if (this.chart2) {
      this.chart2.destroy();
    }

    const ctx = this.productsChartCanvas?.nativeElement?.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: this.topProducts.map(p => p.name),
        datasets: [{
          data: this.topProducts.map(p => p.revenue),
          backgroundColor: ['#2196F3', '#4CAF50', '#FFC107', '#f44336', '#9C27B0'],
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#B0BEC5',
              padding: 12
            }
          }
        }
      }
    };

    this.chart2 = new Chart(ctx, config);
  }

  changeReportType(type: string) {
    this.reportType = type;
    this.loadReportData();
  }

  filterByDate() {
    this.loadReportData();
  }

  resetDateFilter() {
    this.dateRange.start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    this.dateRange.end = new Date();
    this.filterByDate();
  }

  getStockForCategory(category: string): number {
    const stocks: {[key: string]: number} = {
      'Camisas': 35,
      'Pantalones': 28,
      'Vestidos': 15,
      'Zapatos': 22,
      'Accesorios': 42
    };
    return stocks[category] || Math.floor(Math.random() * 50) + 10;
  }

  goToHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}