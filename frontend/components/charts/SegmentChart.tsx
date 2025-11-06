'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface Segment {
  name: string;
  size: number;
  percentage: number;
}

interface SegmentChartProps {
  segments: Segment[];
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function SegmentChart({ segments }: SegmentChartProps) {
  if (!segments || segments.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-muted/20 rounded-lg">
        <p className="text-muted-foreground">No segmentation data available</p>
      </div>
    );
  }

  const chartData = segments.map(segment => ({
    name: segment.name,
    value: segment.percentage
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend 
            wrapperStyle={{ color: '#9ca3af' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

