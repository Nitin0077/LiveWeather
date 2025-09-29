import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WeatherService } from './weather-service';
import { Forecast } from '../forecast/forecast';

interface StoredCity {
  name: string;
  expires: number; 
}

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Forecast],
  templateUrl: './weather.html',
  styleUrls: ['./weather.css']
})
export class Weather {
  cityName = '';
  weatherData: any = {};
  dailyForecast: any[] = [];
  localTemp: number | null = null;
  loading = false;
  error = '';

  private weatherService = inject(WeatherService);
  private readonly STORAGE_KEY = 'lastLocationCity';

  constructor() {
    
    this.loadCityFromStorage();
  }

  
  fetchWeather(): void {
    if (!this.cityName.trim()) return;
    this.loading = true;
    this.error = '';

    this.weatherService.getWeather(this.cityName).subscribe({
      next: (data) => {
        this.weatherData = data;
        this.loading = false;
        
        this.saveCityToStorage(this.cityName);
      },
      error: () => {
        this.error = 'City not found. Please try again!';
        this.loading = false;
      }
    });

    this.weatherService.getForecast(this.cityName).subscribe({
      next: (res) => {
        const groups: Record<string, any[]> = {};
        res.list.forEach((item: any) => {
          const dateKey = item.dt_txt.split(' ')[0];
          (groups[dateKey] ||= []).push(item);
        });
        this.dailyForecast = Object.keys(groups).map(date =>
          groups[date].find(x => x.dt_txt.includes('12:00:00')) || groups[date][0]
        );
      }
    });
  }

 
  fetchWeatherByLocation(): void {
    if (!navigator.geolocation) {
      this.error = 'Geolocation not supported by your browser.';
      return;
    }

    this.loading = true;
    this.error = '';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        this.weatherService.getWeatherByCoords(latitude, longitude).subscribe({
          next: (data: any) => {
            this.localTemp = data.main?.temp ?? null;
            this.loading = false;

            
            if (data.name) {
              this.saveCityToStorage(data.name);
            }
          },
          error: () => {
            this.error = 'Unable to fetch temperature for your location.';
            this.loading = false;
          }
        });
      },
      () => {
        this.error = 'Location access denied or unavailable.';
        this.loading = false;
      }
    );
  }

  
  private saveCityToStorage(city: string): void {
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const payload: StoredCity = {
      name: city,
      expires: Date.now() + sevenDaysMs
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
  }

  private loadCityFromStorage(): void {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return;
    try {
      const cached: StoredCity = JSON.parse(raw);
      if (cached.expires > Date.now()) {
        this.cityName = cached.name;
        
        this.fetchWeather();
      } else {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    } catch {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }
}
