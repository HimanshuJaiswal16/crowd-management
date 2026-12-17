import { inject, Injectable } from '@angular/core';
import { HttpManagerService } from '../../http-manager/http-manager.service';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CONSTANT } from '../../config/constant';

@Injectable({
  providedIn: 'root'
})
export class SiteService {
  httpManager = inject(HttpManagerService);

  constructor() { }

  getAllSites<T>(): Observable<T> {
    return this.httpManager.get(
      environment['apiUrl'] + CONSTANT.APIS.SITE.GET
    );
  };

  getSiteById<T>(payload: {siteId: string}): Observable<T> {
    return this.httpManager.get(
      environment['apiUrl'] + CONSTANT.APIS.SITE.GET + `/${payload.siteId}`
    )
  }
}
