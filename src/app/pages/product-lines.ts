import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonHeader, IonItem, IonLabel, IonList, IonRouterLink, IonThumbnail, IonTitle, IonToolbar,
} from '@ionic/angular';
import { Catalog } from '../catalog';

@Component({
  selector: 'app-product-lines',
  imports: [
    IonContent, IonHeader, IonItem, IonLabel, IonList, IonRouterLink, IonThumbnail, IonTitle, IonToolbar, RouterLink,
  ],
  template: `
    <ion-header>
      <ion-toolbar><ion-title class="branded"><img src="assets/imgs/sharecorp.png" alt="" /> ShareCorp Product Lines</ion-title></ion-toolbar>
      <div class="gold-bar"></div>
    </ion-header>
    <ion-content>
      <ion-list>
        @for (line of catalog.lines; track line.id) {
          @if (line.pdf) {
            <ion-item [detail]="true" routerLink="/tabs/lines/pdf" [queryParams]="{ file: line.pdf, title: line.title }">
              <ion-thumbnail slot="start"><img [src]="catalog.imageUrl(line.image)" alt="" /></ion-thumbnail>
              <ion-label>{{ line.title }}</ion-label>
            </ion-item>
          } @else {
            <ion-item>
              <ion-thumbnail slot="start"><img [src]="catalog.imageUrl(line.image)" alt="" /></ion-thumbnail>
              <ion-label>{{ line.title }}<p>No offline catalog</p></ion-label>
            </ion-item>
          }
        }
      </ion-list>
    </ion-content>
  `,
  styles: `img { object-fit: contain; }`,
})
export class ProductLinesPage {
  protected readonly catalog = inject(Catalog);
}
