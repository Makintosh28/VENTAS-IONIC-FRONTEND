// src/app/services/report.service.ts

import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, query, where, orderBy } from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { SaleService, Sale } from './sale.service';

export interface SalesReport {
  totalSales: number;
  totalRevenue: number;
  averageSale: number;
  topProducts: Array<{
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }>;
  paymentMethodDistribution: Array<{
    method: string;
    count: number;
    total: number;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private firestore = inject(Firestore);
  private saleService = inject(SaleService);

  generateSalesReport(startDate: Date, endDate: Date): Observable<SalesReport> {
    return this.saleService.getSalesByDate(startDate, endDate).pipe(
      map(sales => {
        const report: SalesReport = {
          totalSales: sales.length,
          totalRevenue: 0,
          averageSale: 0,
          topProducts: [],
          paymentMethodDistribution: []
        };

        if (sales.length === 0) return report;

        report.totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
        report.averageSale = report.totalRevenue / sales.length;

        const productMap = new Map<string, { productId: string; productName: string; quantity: number; revenue: number }>();
        sales.forEach(sale => {
          sale.items.forEach(item => {
            const existing = productMap.get(item.productId);
            if (existing) {
              existing.quantity += item.quantity;
              existing.revenue += item.total;
            } else {
              productMap.set(item.productId, {
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantity,
                revenue: item.total
              });
            }
          });
        });
        report.topProducts = Array.from(productMap.values())
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, 10);

        const paymentMap = new Map<string, { method: string; count: number; total: number }>();
        sales.forEach(sale => {
          const existing = paymentMap.get(sale.paymentMethod);
          if (existing) {
            existing.count += 1;
            existing.total += sale.total;
          } else {
            paymentMap.set(sale.paymentMethod, {
              method: sale.paymentMethod,
              count: 1,
              total: sale.total
            });
          }
        });
        report.paymentMethodDistribution = Array.from(paymentMap.values());

        return report;
      })
    );
  }
}