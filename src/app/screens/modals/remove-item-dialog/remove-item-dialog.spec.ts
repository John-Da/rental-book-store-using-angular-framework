import { ComponentFixture, TestBed } from '@angular/core/testing';

<<<<<<<< HEAD:FolioLeaflet/src/app/screens/modals/remove-item-dialog/remove-item-dialog.spec.ts
import { RemoveItemDialog } from './remove-item-dialog';

describe('RemoveItemDialog', () => {
  let component: RemoveItemDialog;
  let fixture: ComponentFixture<RemoveItemDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemoveItemDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveItemDialog);
========
import { Chatbot } from './chatbot';

describe('Chatbot', () => {
  let component: Chatbot;
  let fixture: ComponentFixture<Chatbot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chatbot],
    }).compileComponents();

    fixture = TestBed.createComponent(Chatbot);
>>>>>>>> origin/dev:FolioLeaflet/src/app/shared/components/chatbot/chatbot.spec.ts
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
