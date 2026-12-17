import { inject, Injectable } from '@angular/core';
import { HttpManagerService } from '../../http-manager/http-manager.service';
import { CONSTANT } from '../../config/constant';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { DEMOGRAPHICSPAYLOAD, DWELLPAYLOAD, ENTRYEXITPAYLOAD, FOOTFALLPAYLOAD, OCCUPANCYPAYLOAD } from '../../config/types';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {

  private httpManager = inject(HttpManagerService);
  constructor() { }

  getFootfall<T>(payload: FOOTFALLPAYLOAD): Observable<T> {
    return this.httpManager.post<T>(
      environment['apiUrl'] + CONSTANT.APIS.ANALYTICS.FOOTFALL,
      payload
    );
  };

  getDwell<T>(payload: DWELLPAYLOAD): Observable<T> {
    return this.httpManager.post<T>(
      environment['apiUrl'] + CONSTANT.APIS.ANALYTICS.DWELL,
      payload
    );
  };

  getOccupancy<T>(payload: OCCUPANCYPAYLOAD): Observable<T> {
    return this.httpManager.post<T>(
      environment['apiUrl'] + CONSTANT.APIS.ANALYTICS.OCCUPANCY,
      payload
    );
  };
  
  getDemographics<T>(payload: DEMOGRAPHICSPAYLOAD): Observable<T> {
    return this.httpManager.post<T>(
      environment['apiUrl'] + CONSTANT.APIS.ANALYTICS.DEMOGRAPHICS,
      payload
    );
  };
  
  getEntryExit<T>(payload: ENTRYEXITPAYLOAD): Observable<T> {
    return this.httpManager.post<T>(
      environment['apiUrl'] + CONSTANT.APIS.ANALYTICS.ENTRYEXIT,
      payload
    );
  };
}
