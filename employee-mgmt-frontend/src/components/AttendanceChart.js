import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { Bar } from 'react-chartjs-2';

export default function AttendanceChart() {
  const [attendance, setAttendance] = useState([]);
  useEffect(() => {
    API.get('/attendance').then(res => setAttendance(res.data));
  }, []);
  const present = attendance.filter(a => a.status === 'present').length;
  const absent = attendance.filter(a => a.status === 'absent').length;
  return (
    <Bar
      data={{
        labels: ['Present', 'Absent'],
        datasets: [{ label: 'Attendance', data: [present, absent], backgroundColor: ['green', 'red'] }]
      }}
    />
  );
}
