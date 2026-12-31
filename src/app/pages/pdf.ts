import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, ToastController,
} from '@ionic/angular';
import { Clipboard } from '@capacitor/clipboard';
import { addIcons } from 'ionicons';
import { link } from 'ionicons/icons';
import { Catalog } from '../catalog';

@Component({
  selector: 'app-pdf',
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button [defaultHref]="tab" /></ion-buttons>
        <ion-title>{{ title() || 'PDF' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Copy PDF link" (click)="copyLink()"><ion-icon slot="icon-only" name="link" /></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content [scrollY]="false">
      @if (viewer(); as url) {
        <iframe [src]="url" title="PDF viewer"></iframe>
      }
    </ion-content>
  `,
  styles: `iframe { display: block; width: 100%; height: 100%; border: 0; }`,
})
export class PdfPage {
  private readonly catalog = inject(Catalog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly toasts = inject(ToastController);
  protected readonly tab = '/tabs/' + inject(ActivatedRoute).snapshot.pathFromRoot
    .flatMap((r) => r.url).map((s) => s.path)[1];

  readonly file = input<string>();
  readonly web = input<string>();
  readonly title = input<string>();

  // Safe to trust: always our own bundled viewer, with the file name URL-encoded.
  protected readonly viewer = computed(() => {
    const file = this.file();
    return file ? this.sanitizer.bypassSecurityTrustResourceUrl(this.catalog.pdfViewerUrl(file)) : null;
  });

  constructor() {
    addIcons({ link });
  }

  protected async copyLink(): Promise<void> {
    await Clipboard.write({ string: this.catalog.webUrl(this.web() ?? this.file() ?? '') });
    const toast = await this.toasts.create({ message: 'Link copied', duration: 1500 });
    await toast.present();
  }
}
