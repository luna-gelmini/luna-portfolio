

import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';

import { AppComponent } from './src/app.component';
import { StoreComponent } from './src/store.component';
import { VpmComponent } from './src/vpm.component';

// /store and /vpm are their own pages; everything else is the portfolio desktop.
const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
const root = path === '/store' ? StoreComponent : path === '/vpm' ? VpmComponent : AppComponent;

bootstrapApplication(root, {
  providers: [
    provideZonelessChangeDetection(),
  ],
}).catch(err => console.error(err));