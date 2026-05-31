import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeoutModalComponent } from './timeout-modal';

describe('TimeoutModalComponent', () => {
  let component: TimeoutModalComponent;
  let fixture: ComponentFixture<TimeoutModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeoutModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeoutModalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
