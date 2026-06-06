import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  constructor(private http: HttpClient) {}

  uploadProfilePhoto(photo: File): Observable<any> {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.post<any>(
      `${environment.apiUrl}/Profile/photo`,
      formData,
      { withCredentials: true }
    );
  }

  deleteProfilePhoto(): Observable<any> {
    return this.http.delete<any>(
      `${environment.apiUrl}/Profile/photo`,
      { withCredentials: true }
    );
  }
}
