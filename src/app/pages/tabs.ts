import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { apps, link, list } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="categories"><ion-icon name="apps" /><ion-label>Categories</ion-label></ion-tab-button>
        <ion-tab-button tab="products"><ion-icon name="list" /><ion-label>Products</ion-label></ion-tab-button>
        <ion-tab-button tab="lines"><ion-icon name="link" /><ion-label>Product Lines</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ apps, link, list });
  }
}
