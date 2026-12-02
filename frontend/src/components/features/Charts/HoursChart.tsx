import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ChartData } from '../../../types';

interface HoursChartProps {
  data: ChartData[];
  title: string;
  dataKey?: 'date' | 'week';
}

const HoursChart: React.FC<HoursChartProps> = ({ data, title, dataKey = 'date' }) => {
  return (
    <div style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>{title}</h3>
      
      {data.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          color: '#999' 
        }}>
          Aucune donnée disponible
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={dataKey} 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              label={{ value: 'Heures', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value) => {
                const numValue = typeof value === 'number' ? value : 0;
                return [`${numValue.toFixed(2)}h`, 'Heures'];
              }}
              labelStyle={{ color: '#333' }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="hours"
              stroke="#667eea"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Heures travaillées"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default HoursChart;
