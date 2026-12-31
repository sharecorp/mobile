import { Routes } from '@angular/router';
import { CategoriesPage } from './pages/categories';
import { ImagePage } from './pages/image';
import { PdfPage } from './pages/pdf';
import { ProductLinesPage } from './pages/product-lines';
import { ProductPage } from './pages/product';
import { ProductsPage } from './pages/products';
import { TabsPage } from './pages/tabs';

// Each tab keeps its own history, so these pages exist under every tab.
const detailPages: Routes = [
  { path: 'product/:id', component: ProductPage },
  { path: 'product/:id/image', component: ImagePage },
  { path: 'pdf', component: PdfPage },
];

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'categories', children: [{ path: '', component: CategoriesPage }, ...detailPages] },
      { path: 'products', children: [{ path: '', component: ProductsPage }, ...detailPages] },
      { path: 'lines', children: [{ path: '', component: ProductLinesPage }, ...detailPages] },
      { path: '', redirectTo: 'categories', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tabs/categories' },
];
