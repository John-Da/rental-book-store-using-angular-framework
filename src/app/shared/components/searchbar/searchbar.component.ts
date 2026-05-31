import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from '../../../core/services/search/search.service';

@Component({
  selector: 'app-searchbar',
  imports: [FormsModule],
  templateUrl: './searchbar.component.html',
  styleUrl: './searchbar.component.css',
})
export class SearchbarComponent {
  searchQuery = signal('');

  private searchService = inject(SearchService);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    // Sync input with current URL on load
    this.route.queryParams.subscribe(params => {
      this.searchQuery.set(params['q'] ?? '');
    });
  }

  onSearch(): void {
    this.searchService.search(this.searchQuery());
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.onSearch();
  }

  onClear(): void {
    this.searchQuery.set('');
    this.searchService.clear();
  }
}
