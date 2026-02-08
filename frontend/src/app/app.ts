import { Component} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Product } from './product/product';
import { Header } from './header/header';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Header,
    Product
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

}
