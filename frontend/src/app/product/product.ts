import { NgClass, NgStyle } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product',
  imports: [FormsModule, NgStyle, NgClass],
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product implements OnInit {
  http = inject(HttpClient);

  productList: any[] = [];
  categoryList: any[] = [];

  searchKeyword = '';
  selectedCategoryId = 0;

  totalQuantity = 0;
  totalValue = 0;

  showSellPopup = false;
  selectedProduct: any = null;
  sellQuantity = 1;

  newProduct = {
    name: '',
    sku: '',
    price: 0,
    stock: 0,
    categoryId: 0
  };

  ngOnInit(): void {
    this.getAllProduct();
    this.getAllCategory();
  }

  calculateSummary() {
    this.totalQuantity = 0;
    this.totalValue = 0;

    for (let p of this.productList) {
      this.totalQuantity += p.stock;
      this.totalValue += p.price * p.stock;
    }
  }

  getAllProduct() {
    let url = "https://localhost:7080/api/product/get-all-product";

    if (this.selectedCategoryId != 0) {
      url += `?categoryId=${this.selectedCategoryId}`;
    }

    this.http
      .get(url)
      .subscribe({
      next: (result: any) => {
        this.productList = result;
        this.calculateSummary();
      },
      error: (error) => {
        console.log(error);
      }
    });
  }

  createProduct() {
    if (!this.newProduct.name.trim()) return;

    this.http
      .post("https://localhost:7080/api/product/create-product", this.newProduct)
      .subscribe({
        next: () => {
          console.log("Product added");
          this.newProduct = {
            name: '',
            sku: '',
            price: 0,
            stock: 0,
            categoryId: 0
          };
          this.getAllProduct();
        },
        error: (err) => {
          console.log(err);
        }
      });
  }

  getAllCategory() {
    this.http
      .get("https://localhost:7080/api/category/get-all-category")
      .subscribe({
        next:(result:any)=>{
          console.log(result);
          this.categoryList = result;
        },
        error:(error)=>{
          console.log(error);
        }
      })
  }

  onDelete(product: any) {
    if (!product?.id) return;

    const isConfirm = confirm(`Delete product "${product.name}" ?`);
    if (!isConfirm) return;

    this.http
      .delete(`https://localhost:7080/api/product/delete-product/${product.id}`)
      .subscribe({
        next: () => {
          console.log("Product deleted");
          this.productList = this.productList.filter(
            p => p.id !== product.id
          );
        },
        error: (err) => {
          console.log("Delete failed", err);
        }
      });
  }

  onSearchChange() {
    let url = "https://localhost:7080/api/product/search";

    const params = [];

    if (this.searchKeyword && this.searchKeyword.trim().length > 0) {
      params.push(`keyword=${this.searchKeyword}`);
    }

    if (params.length > 0) {
      url += "?" + params.join("&");
    }

    this.http
      .get(url)
      .subscribe({
        next: (result: any) => {
          this.productList = result;
          this.calculateSummary();
        },
        error: (error) => {
          console.log(error);
        }
      });
  }

  openSellPopup(product: any) {
    this.selectedProduct = product;
    this.sellQuantity = 1;
    this.showSellPopup = true;
  }

  closeSellPopup() {
    this.showSellPopup = false;
    this.selectedProduct = null;
  }

  confirmSell() {
    if (!this.selectedProduct) return;
    if (this.sellQuantity <= 0) return;

    const body = {
      quantity: this.sellQuantity,
      productId: this.selectedProduct.id
    };

    this.http
      .post("https://localhost:7080/api/product/sell", body)
      .subscribe({
        next: () => {
          this.closeSellPopup();
          this.getAllProduct();
        },
        error: (err) => {
          console.log("Failed", err);
        }
      });
  }

  updatePrices() {
    const payload = this.productList
      .filter(p => p.newPrice && p.newPrice > 0)
      .map(p => ({
        productId: p.id,
        newPrice: p.newPrice
      }));

    if (payload.length === 0) {
      alert('No prices to update');
      return;
    }

    this.http
      .put('https://localhost:7080/api/product/bulk-price-update', payload)
      .subscribe({
        next: (res: any) => {
          alert(`Updated: ${res.updated} items`);
          this.getAllProduct();
        },
        error: err => {
          console.error(err);
          alert('Update failed');
        }
      });
  }
}
