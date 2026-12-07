import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  private readonly document = inject(DOCUMENT);

  backToTop() {
    this.document.defaultView?.scrollTo({ top: 0 });
  }
}
