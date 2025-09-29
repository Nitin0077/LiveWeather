import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private baseUrl = 'https://api.openweathermap.org/data/2.5';
  http = inject(HttpClient);;
  
  apiKey= "ae6817879f3a17a2dc9b6698ad2f1eaa";
  getWeather(cityName:string):Observable<any>{
    return this.http.get(`https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${this.apiKey}&units=metric`)
  }

  getForecast(cityName:string):Observable<any>{
    return this.http.get(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${this.apiKey}&units=metric`)
  }

  getWeatherByCoords(lat: number, lon: number) {
  return this.http.get(`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${this.apiKey}`);
}

}
