import { Routes } from '@angular/router';
import { authGuard } from './guards/auth/auth.guard';
import { guestGuard } from './guards/guest/guest.guard';

export const routes: Routes = [
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./components/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./components/common/default-layout/default-layout.component')
                .then(m => m.DefaultLayoutComponent),

        children: [
            {
                path: '',
                redirectTo: 'overview',
                pathMatch: 'full'
            },
            {
                path: 'overview',
                loadComponent: () =>
                    import('./components/dashboard/dashboard.component')
                        .then(m => m.DashboardComponent),
                data: {
                    name: 'Overview',
                    icon: 'pi-home'
                }
            },
            {
                path: 'crowd-entries',
                loadComponent: () =>
                    import('./components/crowd-entries/crowd-entries.component')
                        .then(m => m.CrowdEntriesComponent),
                data: {
                    name: 'Crowd Entries',
                    icon: 'pi-arrow-up-right-and-arrow-down-left-from-center'
                }
            }
        ]
    }
];
