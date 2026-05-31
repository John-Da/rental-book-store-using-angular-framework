import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingWarningDialog } from './pending-warning-dialog';

describe('PendingWarningDialog', () => {
  let component: PendingWarningDialog;
  let fixture: ComponentFixture<PendingWarningDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingWarningDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(PendingWarningDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
