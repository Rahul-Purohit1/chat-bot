import { Component, input, OnChanges } from '@angular/core';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);

@Component({
  selector: 'app-echarts-widget',
  standalone: true,
  imports: [NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  template: `
    <div class="echarts-widget">
      <div echarts [options]="chartOptions()" class="echarts-container"></div>
    </div>
  `,
  styles: [`
    .echarts-widget {
      margin: 8px 0;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      overflow: hidden;
      background: white;
    }
    .echarts-container {
      width: 100%;
      height: 200px;
    }
  `],
})
export class EchartsWidgetComponent {
  readonly chartOptions = input<Record<string, any>>({});
}
