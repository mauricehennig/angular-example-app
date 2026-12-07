import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('should scroll to the top when the native button is activated', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(FooterComponent);
    await fixture.whenStable();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.type).toBe('button');
    button?.click();

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0 });
  });

  it('should tolerate a document without a browser window', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: null } }],
    });
    const component = TestBed.runInInjectionContext(() => new FooterComponent());

    expect(() => {
      component.backToTop();
    }).not.toThrow();
  });
});
