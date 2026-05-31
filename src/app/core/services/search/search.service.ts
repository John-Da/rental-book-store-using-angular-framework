import { inject, Injectable } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  search(query: string): void {
    const trimmed = query.trim();
    if (!trimmed) return;

    this.router.navigate(['/books'], {
      queryParams: { q: trimmed, page: null, category: null, categoryId: null },
    });
  }

  clear(): void {
    this.router.navigate(['/books'], {
      queryParams: { q: null, page: null },
    });
  }
}