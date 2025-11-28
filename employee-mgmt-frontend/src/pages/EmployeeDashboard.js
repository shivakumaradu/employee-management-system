import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { Container, Row, Col, Table, Button, Alert } from 'react-bootstrap';
import AttendanceChart from '../components/AttendanceChart';
import SalaryChart from '../components/SalaryChart';
import LeaveChart from '../components/LeaveChart';

export default function EmployeeDashboard() {
  const [profile, setProfile] = useState({});
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [leaveForm, setLeaveForm] = useState({ start_date: '', end_date: '', reason: '' });
  const [leaveMsg, setLeaveMsg] = useState('');
  const [salarySlips, setSalarySlips] = useState([]);

  useEffect(() => {
    API.get('/profile').then(res => setProfile(res.data));
    API.get('/attendance').then(res => setAttendance(res.data));
    API.get('/leaves').then(res => setLeaves(res.data));
    API.get('/employee/salary-slips').then(res => setSalarySlips(res.data));
  }, []);

  // Apply for leave
  const handleLeaveApply = async (e) => {
    e.preventDefault();
    await API.post('/apply-leave', leaveForm);
    setLeaveMsg('Leave applied!');
    setLeaveForm({ start_date: '', end_date: '', reason: '' });
    API.get('/leaves').then(res => setLeaves(res.data));
  };

  return (
    <Container className="mt-4">
      <h2>Employee Dashboard</h2>
      <Row>
        <Col md={6}>
          <h4>Profile</h4>
          <Table bordered>
            <tbody>
              <tr><td>Name</td><td>{profile.name}</td></tr>
              <tr><td>Salary</td><td>{profile.basic_salary}</td></tr>
              <tr><td>Leave Balance</td><td>{profile.leave_balance}</td></tr>
            </tbody>
          </Table>
        </Col>
        <Col md={6}>
          <h4>Attendance Chart</h4>
          <AttendanceChart />
        </Col>
      </Row>
      <Row className="mt-4">
        <Col md={6}>
          <h4>Apply for Leave</h4>
          <form onSubmit={handleLeaveApply}>
            <input type="date" className="form-control mb-2" value={leaveForm.start_date} onChange={e => setLeaveForm({ ...leaveForm, start_date: e.target.value })} required />
            <input type="date" className="form-control mb-2" value={leaveForm.end_date} onChange={e => setLeaveForm({ ...leaveForm, end_date: e.target.value })} required />
            <input className="form-control mb-2" placeholder="Reason" value={leaveForm.reason} onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })} required />
            <Button type="submit" variant="primary">Apply</Button>
          </form>
          {leaveMsg && <Alert className="mt-2">{leaveMsg}</Alert>}
        </Col>
        <Col md={6}>
          <h4>Leaves</h4>
          <Table bordered size="sm">
            <thead><tr><th>From</th><th>To</th><th>Status</th></tr></thead>
            <tbody>
              {leaves.map(leave => (
                <tr key={leave.id}>
                  <td>{leave.start_date}</td>
                  <td>{leave.end_date}</td>
                  <td>{leave.status}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
      <Row className="mt-4">
        <Col md={6}>
          <h4>Salary Slips</h4>
          <Table bordered size="sm">
            <thead><tr><th>Month</th><th>Year</th><th>Net Salary</th></tr></thead>
            <tbody>
              {salarySlips.map(slip => (
                <tr key={slip.id}>
                  <td>{slip.month}</td>
                  <td>{slip.year}</td>
                  <td>{slip.net_salary}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
        <Col md={6}>
          <h4>Salary Chart</h4>
          <SalaryChart />
        </Col>
      </Row>
    </Container>
  );
}
