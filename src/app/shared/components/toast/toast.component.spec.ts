import { ComponentFixture, TestBed } from '@angular/core/testing';

<<<<<<<< HEAD:FolioLeaflet/src/app/screens/modals/cancel-order-dialog/cancel-order-dialog.spec.ts
import { CancelOrderDialog } from './cancel-order-dialog';

describe('CancelOrderDialog', () => {
  let component: CancelOrderDialog;
  let fixture: ComponentFixture<CancelOrderDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CancelOrderDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(CancelOrderDialog);
========
import { ToastComponent } from './toast.component';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
>>>>>>>> origin/dev:FolioLeaflet/src/app/shared/components/toast/toast.component/toast.component.spec.ts
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
