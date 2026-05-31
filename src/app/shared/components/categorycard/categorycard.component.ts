import { Component, computed, input, output } from '@angular/core';
import { CategoryModel } from '../../models/book.model';

const ICON_MAP: Record<string, string> = {
  'comic-graphic-novels': 'book-open',
  'science-fiction': 'rocket',
  'mystery-thriller': 'magnifying-glass',
  'classic-literature': 'book',
};
const DEFAULT_ICON = 'book';

@Component({
  selector: 'app-categorycard',
  imports: [],
  templateUrl: './categorycard.component.html',
  styleUrl: './categorycard.component.css',
})
export class CategorycardComponent {
  bookCate = input.required<CategoryModel>();
  selected = output<CategoryModel>(); // emit on click

  icon = computed(() =>
    this.bookCate().icon ?? ICON_MAP[this.bookCate().slug] ?? DEFAULT_ICON
  );
}
