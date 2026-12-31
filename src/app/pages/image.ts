import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { Catalog } from '../catalog';

@Component({
  selector: 'app-image',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button [defaultHref]="back" /></ion-buttons>
        <ion-title>Product Image</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content [scrollY]="false">
      <div class="zoom" [class.in]="zoomed()" (click)="zoomed.set(!zoomed())">
        <img [src]="src()" alt="Product image, tap to zoom" />
      </div>
    </ion-content>
  `,
  styles: `
    .zoom { height: 100%; overflow: auto; }
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .in img { width: 250%; height: 250%; max-width: none; }
  `,
})
export class ImagePage {
  private readonly catalog = inject(Catalog);
  protected readonly back = inject(ActivatedRoute).snapshot.pathFromRoot
    .flatMap((r) => r.url).map((s) => '/' + s.path).slice(0, -1).join('');
  protected readonly zoomed = signal(false);
  readonly id = input.required<string>();
  protected readonly src = computed(() => this.catalog.imageUrl(this.catalog.product(this.id())?.image ?? null));
}
