import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookcardlistComponent } from './bookcardlist.component';

describe('BookcardlistComponent', () => {
  let component: BookcardlistComponent;
  let fixture: ComponentFixture<BookcardlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookcardlistComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookcardlistComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
