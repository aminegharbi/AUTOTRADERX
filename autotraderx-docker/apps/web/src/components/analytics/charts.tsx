'use client';
import * as React from 'react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, CartesianGrid,
} from 'recharts';
import type { SalesPoint, InventoryByMakePoint } from '@/types';
import { formatAED } from '@/lib/format';

const tooltipStyle = {
  background: '#13131f',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12,
  fontSize: 12,
  color: '#fff',
};

export function SalesAreaChart({ data }: { data: SalesPoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5588ff" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#5588ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="#8a8a99"
            fontSize={11}
            tickFormatter={d => d.slice(5)}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#8a8a99"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => `${(v / 1_000_000).toFixed(1)}M`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value: number, name: string) =>
              name === 'revenue'
                ? [formatAED(value), 'Revenue']
                : [value, 'Sold']
            }
            labelStyle={{ color: '#8a8a99' }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#5588ff"
            strokeWidth={2}
            fill="url(#rev)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function InventoryByMakeChart({ data }: { data: InventoryByMakePoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="make" stroke="#8a8a99" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#8a8a99" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={{ color: '#8a8a99' }}
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          />
          <Bar dataKey="count" fill="#f7c948" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
