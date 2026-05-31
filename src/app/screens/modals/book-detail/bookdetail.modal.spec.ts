import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookdetailModal } from './bookdetail.modal';

describe('BookdetailModal', () => {
  let component: BookdetailModal;
  let fixture: ComponentFixture<BookdetailModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookdetailModal],
    }).compileComponents();

    fixture = TestBed.createComponent(BookdetailModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
