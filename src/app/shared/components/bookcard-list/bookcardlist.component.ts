import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, OnInit, ViewChild, input } from '@angular/core';
import { BookcardComponent } from '../bookcard/bookcard.component';
import { BookModel } from '../../models/book.model';
import { CardListService } from '../../../core/services/card-list/card-list.service';
import { catchError, EMPTY, Observable } from 'rxjs';

@Component({
  selector: 'app-bookcardlist',
  standalone: true,
  imports: [BookcardComponent],
  templateUrl: './bookcardlist.component.html',
  styleUrl: './bookcardlist.component.css',
})
export class BookcardlistComponent implements OnInit, AfterViewInit {
  @ViewChild('viewport') viewport!: ElementRef<HTMLElement>;

  listName = input.required<string>();
  bookId = input<number>();           // ← for similar books
  cartBookIds = input<number[]>([]);  // ← for cart recommendations

  displayBooks: BookModel[] = [];

  readonly limit = 7;
  animate = true;
  width = 310;
  gap = 16;
  readonly cardWidth = this.width + this.gap;
  offset = 0;

  private cdr = inject(ChangeDetectorRef);
  private cardListService = inject(CardListService);

  ngOnInit(): void {
    this.loadBooks();
  }

  private loadBooks(): void {
    const name = this.listName().toLowerCase();

    let books$: Observable<BookModel[]>;

    if (name.includes('similar') || name.includes('also like')) {
      const id = this.bookId();
      if (!id) return;
      books$ = this.cardListService.getSimilarBooks(id);
    } else if (name.includes('recommend')) {
      books$ = this.cardListService.getRecommendedBooks(this.cartBookIds());
    } else if (name.includes('trend') || name.includes('popular')) {
      books$ = this.cardListService.getTrendingBooks();
    } else if (name.includes('recent') || name.includes('new')) {
      books$ = this.cardListService.getRecentBooks();
    } else {
      books$ = this.cardListService.getTrendingBooks();
    }

    books$.pipe(
      catchError(err => {
        console.warn('Failed to load books:', err.status);
        return EMPTY;
      })
    ).subscribe(books => {
      if (!books?.length) return;
      const limited = books.slice(0, this.limit);
      const repeat = 20;
      this.displayBooks = Array.from({ length: repeat }, () => limited).flat();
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
    return this.displayBooks.length - this.visibleCount;
  }

  get midOffset(): number {
    return Math.floor(this.limit / 2);
  }

  prev(): void {
    this.offset -= this.midOffset;
    if (this.offset < this.limit) {
      this.animate = false;
      this.offset += this.limit;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.animate = true;
        this.offset -= this.midOffset;
        this.cdr.detectChanges();
      }, 50);
    }
  }

  next(): void {
    this.offset += this.midOffset;
    if (this.offset >= this.maxOffset - this.limit) {
      this.animate = false;
      this.offset -= this.limit;
      this.cdr.detectChanges();
      setTimeout(() => {
        this.animate = true;
        this.offset += this.midOffset;
        this.cdr.detectChanges();
      }, 50);
    }
  }
}