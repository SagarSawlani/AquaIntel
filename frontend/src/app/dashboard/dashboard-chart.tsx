"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  TooltipProps
} from 'recharts';
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';


import { useEffect, useState } from 'react';
import Papa from 'papaparse';
import path from 'path';

// Helper to get month name from MM string
const monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

// Path to the 2024 Arabian Sea SST CSV in the frontend public folder
const CSV_PATH = '/arabian_monthly_2024_surface_indiaEEZ.csv';

const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background/80 backdrop-blur-sm p-2 shadow-soft-sm">
          <p className="label font-bold text-lg">{`${label}`}</p>
            <p className="intro text-primary font-medium">{`Anomaly: ${Number(payload[0].value).toFixed(3)}°C`}</p>
        </div>
      );
    }
  
    return null;
  };


export default function DashboardChart() {
  // label can be month or year
  const [chartData, setChartData] = useState<{ label: string; sst: number }[]>([]);

  useEffect(() => {
    fetch(CSV_PATH)
      .then((res) => res.text())
      .then((csvText) => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            // Parse all valid rows
            const parsed: { year: string, month: string, sst: number }[] = [];
            results.data.forEach((row: any) => {
              if (!row.time || typeof row.time !== 'string' || !row.thetao) return;
              const timeParts = row.time.split('-');
              if (timeParts.length !== 3) return;
              const [day, month, year] = timeParts;
              const sst = parseFloat(row.thetao);
              if (!isNaN(sst)) {
                parsed.push({ year, month, sst });
              }
            });
            const years = Array.from(new Set(parsed.map(d => d.year)));
            let data: { label: string, sst: number }[] = [];
            if (years.length === 1) {
              // Only one year: show monthly trend
              const monthMap: { [month: string]: number[] } = {};
              parsed.forEach(({ month, sst }) => {
                if (!monthMap[month]) monthMap[month] = [];
                monthMap[month].push(sst);
              });
              data = Object.entries(monthMap).map(([month, arr]) => ({
                label: monthNames[parseInt(month, 10) - 1],
                sst: arr.reduce((a, b) => a + b, 0) / arr.length
              })).sort((a, b) => monthNames.indexOf(a.label) - monthNames.indexOf(b.label));
            } else {
              // Multiple years: show yearly trend
              const yearMap: { [year: string]: number[] } = {};
              parsed.forEach(({ year, sst }) => {
                if (!yearMap[year]) yearMap[year] = [];
                yearMap[year].push(sst);
              });
              data = Object.entries(yearMap).map(([year, arr]) => ({
                label: year,
                sst: arr.reduce((a, b) => a + b, 0) / arr.length
              })).sort((a, b) => parseInt(a.label) - parseInt(b.label));
            }
            setChartData(data);
          }
        });
      });
  }, []);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <defs>
          <linearGradient id="colorAnomaly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.6}/>
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
        <XAxis
          dataKey="label"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          unit="°C"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}`}
        />
        <Tooltip
          cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3' }}
          content={<CustomTooltip />}
        />
        <Area
          type="monotone"
          dataKey="sst"
          stroke="hsl(var(--primary))"
          strokeWidth={2.5}
          fillOpacity={1}
          fill="url(#colorAnomaly)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
