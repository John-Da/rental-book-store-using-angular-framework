import { Component } from '@angular/core';
import { BookcardlistComponent } from '../../shared/components/bookcard-list/bookcardlist.component';
import { CategorylistComponent } from '../../shared/components/category-list/categorylist.component';

@Component({
  selector: 'app-homepage',
  imports: [BookcardlistComponent, CategorylistComponent],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css',
})
export class Homepage { }
