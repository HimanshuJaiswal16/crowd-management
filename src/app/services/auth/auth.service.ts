import { inject, Injectable } from '@angular/core';
import { HttpManagerService } from '../../http-manager/http-manager.service';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CONSTANT } from '../../config/constant';
import { NotificationService } from '../notification-service/notification.service';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { Logout } from '../../store/actions/auth.action';

interface LoginPayload {
  email: string,
  password: string
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  private httpManager = inject(HttpManagerService);
  private store = inject(Store);

  constructor() { }

  public login<T>(body: LoginPayload): Observable<T> {
    let url = environment['apiUrl'] + CONSTANT.APIS.LOGIN;

    return this.httpManager.post(url, body);
  }

  public async logout(): Promise<void> {
    this.notificationService.stop();
    this.store.dispatch(new Logout());
    localStorage.clear();

    await this.router.navigate(['/login'], { replaceUrl: true });
  }
}
