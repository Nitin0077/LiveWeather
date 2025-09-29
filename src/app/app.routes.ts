import { Routes } from '@angular/router';
import { Weather } from './weather/weather';


export const routes: Routes = [
    {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
    },
    {
       path: 'home',
       component: Weather
    },
    
];
