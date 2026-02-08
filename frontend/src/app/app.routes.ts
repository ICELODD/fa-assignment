import { Routes } from '@angular/router';
import { Product } from './product/product';
import { Category } from './category/category';

export const routes: Routes = [
    {
        path:'category',
        component: Category
    },
    {
        path:'product',
        component: Product
    }
];
