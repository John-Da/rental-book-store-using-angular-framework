import { TestBed } from '@angular/core/testing';

import { ToastModalService } from './toast-modal.service';

describe('ToastModalService', () => {
  let service: ToastModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
