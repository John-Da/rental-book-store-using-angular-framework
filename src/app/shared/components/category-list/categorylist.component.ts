import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CategorycardComponent } from '../categorycard/categorycard.component';
import { CategoryModel } from '../../models/book.model';
import { BookService } from '../../../core/services/book/book.service';
import { catchError, EMPTY } from 'rxjs';

@Component({
  selector: 'app-categorylist',
  imports: [CategorycardComponent],
  templateUrl: './categorylist.component.html',
  styleUrl: './categorylist.component.css',
})
export class CategorylistComponent implements OnInit, AfterViewInit {
  @ViewChild('viewport') viewport!: ElementRef<HTMLElement>;

  listName = input.required<string>();

  bookCategory: CategoryModel[] = [];
  displayBookCategory: CategoryModel[] = [];

  readonly limit = 7;
  animate = true;
  width = 260;
  gap = 16;
  // readonly cardWidth = this.width + this.gap;
  offset = 0;

  private bookCategoryService = inject(BookService);
  private cdr = inject(ChangeDetectorRef);

  private router = inject(Router);

  goToCategory(category: CategoryModel): void {
    this.router.navigate(['/books'], {
      queryParams: { category: category.name }
    });
  }

  ngOnInit(): void {
    this.bookCategoryService.getBookCategories().pipe(
      catchError(err => {
        console.warn('Failed to load books:', err.status);
        return EMPTY; // silently stop, no crash
      })
    ).subscribe(books => {
      if (!books) return;
      const limited = books.slice(0, this.limit);
      const repeat = 20;
      this.displayBookCategory = Array.from({ length: repeat }, () => limited).flat();
      // start in the middle so prev() has room
      this.offset = this.limit * Math.floor(repeat / 2);
      this.cdr.detectChanges();
    });
  }

  ngAfterViewInit(): void { }

  get visibleCount(): number {
    if (!this.viewport?.nativeElement) return 0;
    return Math.floor(this.viewport.nativeElement.offsetWidth / this.cardWidth);
  }

  get maxOffset(): number {
    return this.displayBookCategory.length - this.visibleCount;
  }

  get cardWidth(): number {
    return this.width + this.gap;
  }

  // halfway point
  get midOffset(): number {
    return Math.floor(this.limit / 2);
  }

  next(): void {
    this.animate = true;
    this.offset++;

    // When we reach 2nd-to-last cycle, silently reset to 2nd cycle (same visual position)
    if (this.offset >= this.limit * (this.displayBookCategory.length / this.limit - 2)) {
      setTimeout(() => {
        this.animate = false;
        this.offset = this.limit; // jump back to start of 2nd cycle
        this.cdr.detectChanges();
      }, 300); // after animation completes
    }
  }

  prev(): void {
    this.animate = true;
    this.offset--;

    if (this.offset <= 0) {
      setTimeout(() => {
        this.animate = false;
        this.offset = this.limit * (this.displayBookCategory.length / this.limit - 2);
        this.cdr.detectChanges();
      }, 300);
    }
  }
}
