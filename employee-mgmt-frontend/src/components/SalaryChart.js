import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { Line } from 'react-chartjs-2';

export default function SalaryChart() {
  const [salarySlips, setSalarySlips] = useState([]);
  useEffect(() => {
    API.get('/employee/salary-slips').then(res => setSalarySlips(res.data));
  }, []);
  return (
    <Line
      data={{
        labels: salarySlips.map(s => `${s.month}/${s.year}`),
        datasets: [{ label: 'Net Salary', data: salarySlips.map(s => s.net_salary), borderColor: 'blue' }]
      }}
    />
  );
}
