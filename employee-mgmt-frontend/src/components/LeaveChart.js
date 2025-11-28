import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { Pie } from 'react-chartjs-2';

export default function LeaveChart() {
  const [leaves, setLeaves] = useState([]);
  useEffect(() => {
    API.get('/leaves').then(res => setLeaves(res.data));
  }, []);
  const approved = leaves.filter(l => l.status === 'approved').length;
  const pending = leaves.filter(l => l.status === 'pending').length;
  const rejected = leaves.filter(l => l.status === 'rejected').length;
  return (
    <Pie
      data={{
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [{ data: [approved, pending, rejected], backgroundColor: ['green', 'orange', 'red'] }]
      }}
    />
  );
}
