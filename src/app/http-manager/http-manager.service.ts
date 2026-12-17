import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
};

@Injectable({
  providedIn: 'root'
})
export class HttpManagerService {
  private http = inject(HttpClient);
  constructor() { }

  get<T>(url:string):Observable<T> {
    return this.http.get<T>(url, httpOptions).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  };

  post<T>(
    url: string,
    body: unknown,
    customHeader?: HttpHeaders
  ): Observable<T> {
    return this.http.post<T>( url, body, { headers: customHeader ?? httpOptions.headers }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  };

  put<T>( 
    url:string, 
    body:unknown, 
    customHeader?: HttpHeaders
  ){
    return this.http.put<T>( url, body, { headers: customHeader ?? httpOptions.headers }).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
      );
  };

  delete<T>(url:string):Observable<T> {
    return this.http.delete<T>(url, httpOptions).pipe(
      catchError((error: HttpErrorResponse) => this.handleError(error))
    );
  };

  private handleError(error: any) {
     console.error('API Error:', error);
    return throwError(() => new Error(error.message || 'Server Error'));
  }
}
