import { inject, Injectable } from '@angular/core';
import { HttpManagerService } from '../../http-manager/http-manager.service';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CONSTANT } from '../../config/constant';

interface LoginPayload {
  email: string,
  password: string
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  httpManager = inject(HttpManagerService)
  constructor() { }

  public login<T>(body: LoginPayload): Observable<T> {
    let url = environment['apiUrl'] + CONSTANT.APIS.LOGIN;

    return this.httpManager.post(url, body);
  }
}
