import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-category',
  imports: [FormsModule],
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category implements OnInit {
  http = inject(HttpClient);

  categoryList: any[] = []
  newCategory = {
    name: ''
  };

  ngOnInit(): void {
    this.getAllCategory()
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

  createCategory() {
    if (!this.newCategory.name.trim()) return;

    this.http
      .post("https://localhost:7080/api/category/create-category", this.newCategory)
      .subscribe({
        next: () => {
          console.log("Category added");
          this.newCategory.name = '';
          this.getAllCategory();
        },
        error: (err) => {
          console.log(err);
        }
      });
  }

  onDelete(category: any) {
    if (!category?.id) return;
  
    const isConfirm = confirm(`Delete category "${category.name}" ?`);
    if (!isConfirm) return;
  
    this.http
      .delete(`https://localhost:7080/api/category/delete-category/${category.id}`)
      .subscribe({
        next: () => {
          console.log("Category deleted");
          this.categoryList = this.categoryList.filter(
            c => c.id !== category.id
          );
        },
        error: (err) => {
          console.log("Delete failed", err);
        }
      });
  }
}
