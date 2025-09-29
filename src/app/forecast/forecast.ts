import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as Highcharts from 'highcharts';
import { ChartConstructorType, HighchartsChartComponent,  } from 'highcharts-angular';



@Component({
  selector: 'app-forecast',
  standalone: true,
  imports: [CommonModule, HighchartsChartComponent],
  templateUrl: './forecast.html',
  styleUrls: ['./forecast.css']
})
export class Forecast implements OnChanges {
  /** City name coming from parent */
  @Input() city = '';

  /** Array of daily forecast data from parent */
  @Input() dailyForecast: any[] = [];

  /**
   * Highcharts constructor reference.
   * The wrapper accepts `typeof Highcharts` directly,
   * but if you need a constructor type you can use `ChartConstructor`.
   */
  Highcharts: typeof Highcharts = Highcharts;
  // OR (optional explicit type)
  // Highcharts: ChartConstructor = Highcharts as ChartConstructor;

  /** Highcharts configuration */
  chartOptions: Highcharts.Options = {};
  chartConstructor:ChartConstructorType='chart'
  ngOnChanges(changes: SimpleChanges) {
    if (changes['dailyForecast'] && this.dailyForecast?.length) {
      this.buildChart();
    }
  }

  /** Build the Highcharts options object */
  private buildChart() {
    const categories = this.dailyForecast.map(d =>
      new Date(d.dt_txt).toLocaleDateString(undefined, { weekday: 'short' })
    );
    const temps = this.dailyForecast.map(d => d.main.temp);

    this.chartOptions = {
      chart: {
        type: 'line',
        backgroundColor: '#f9fafb'
      },
      title: { text: `5-Day Forecast for ${this.city}` },
      xAxis: {
        categories,
        title: { text: 'Day' }
      },
      yAxis: {
        title: { text: 'Temperature (°C)' }
      },
      tooltip: { valueSuffix: '°C' },
      series: [{
        type: 'line',
        name: 'Temp',
        data: temps,
        color: '#1e90ff'
      }]
    };
  }
}
