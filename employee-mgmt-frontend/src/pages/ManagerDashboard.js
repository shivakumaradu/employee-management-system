import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { Container, Row, Col, Table, Button, Form, Alert } from 'react-bootstrap';
import AttendanceChart from '../components/AttendanceChart';
import SalaryChart from '../components/SalaryChart';
import LeaveChart from '../components/LeaveChart';

export default function ManagerDashboard() {
  // Employee management
  const [employees, setEmployees] = useState([]);
  const [empForm, setEmpForm] = useState({ name: '', basic_salary: '', hra: '', da: '', other_allowances: '', pf: '', tax: '', username: '', password: '' });
  const [empMsg, setEmpMsg] = useState('');

  // Attendance
  const [attendance, setAttendance] = useState([]);
  const [attForm, setAttForm] = useState({ employee_id: '', date: '', status: 'present' });
  const [attMsg, setAttMsg] = useState('');

  // Leaves
  const [leaves, setLeaves] = useState([]);
  const [leaveMsg, setLeaveMsg] = useState('');

  // Salary
  const [salaryForm, setSalaryForm] = useState({ employee_id: '', month: '', year: '' });
  const [salaryRes, setSalaryRes] = useState(null);

  useEffect(() => {
    fetchEmployees();
    fetchLeaves();
  }, []);

  const fetchEmployees = async () => {
    const res = await API.get('/employees');
    setEmployees(res.data);
  };

  const fetchLeaves = async () => {
    const res = await API.get('/manager/leaves');
    setLeaves(res.data);
  };

  // Add employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      await API.post('/add-employee', empForm);
      setEmpMsg('Employee added!');
      setEmpForm({ name: '', basic_salary: '', hra: '', da: '', other_allowances: '', pf: '', tax: '', username: '', password: '' });
      fetchEmployees();
    } catch {
      setEmpMsg('Error adding employee.');
    }
  };

  // Mark attendance
  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    try {
      await API.post('/attendance', attForm);
      setAttMsg('Attendance marked!');
      setAttForm({ employee_id: '', date: '', status: 'present' });
    } catch {
      setAttMsg('Error marking attendance.');
    }
  };

  // Approve/reject leave
  const handleLeaveAction = async (leave_id, status) => {
    await API.put(`/leave/${leave_id}`, { status });
    fetchLeaves();
    setLeaveMsg(`Leave ${status}`);
  };

  // Calculate salary
  const handleCalcSalary = async (e) => {
    e.preventDefault();
    const res = await API.post('/calculate-salary', salaryForm);
    setSalaryRes(res.data);
  };

  return (
    <Container className="mt-4">
      <h2>Manager Dashboard</h2>
      <Row>
        <Col md={6}>
          <h4>Add Employee</h4>
          <Form onSubmit={handleAddEmployee}>
            <Form.Group className="mb-2"><Form.Control placeholder="Name" value={empForm.name} onChange={e => setEmpForm({ ...empForm, name: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="Basic Salary" type="number" value={empForm.basic_salary} onChange={e => setEmpForm({ ...empForm, basic_salary: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="HRA" type="number" value={empForm.hra} onChange={e => setEmpForm({ ...empForm, hra: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="DA" type="number" value={empForm.da} onChange={e => setEmpForm({ ...empForm, da: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="Other Allowances" type="number" value={empForm.other_allowances} onChange={e => setEmpForm({ ...empForm, other_allowances: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="PF" type="number" value={empForm.pf} onChange={e => setEmpForm({ ...empForm, pf: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="Tax" type="number" value={empForm.tax} onChange={e => setEmpForm({ ...empForm, tax: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="Username" value={empForm.username} onChange={e => setEmpForm({ ...empForm, username: e.target.value })} required /></Form.Group>
            <Form.Group className="mb-2"><Form.Control placeholder="Password" type="password" value={empForm.password} onChange={e => setEmpForm({ ...empForm, password: e.target.value })} required /></Form.Group>
            <Button type="submit" variant="success">Add Employee</Button>
          </Form>
          {empMsg && <Alert className="mt-2">{empMsg}</Alert>}
        </Col>
        <Col md={6}>
          <h4>Employees</h4>
          <Table bordered size="sm">
            <thead><tr><th>Name</th><th>Salary</th></tr></thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id}><td>{emp.name}</td><td>{emp.basic_salary}</td></tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={6}>
          <h4>Mark Attendance</h4>
          <Form onSubmit={handleMarkAttendance}>
            <Form.Group className="mb-2">
              <Form.Label>Employee</Form.Label>
              <Form.Select value={attForm.employee_id} onChange={e => setAttForm({ ...attForm, employee_id: e.target.value })} required>
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Date</Form.Label>
              <Form.Control type="date" value={attForm.date} onChange={e => setAttForm({ ...attForm, date: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Status</Form.Label>
              <Form.Select value={attForm.status} onChange={e => setAttForm({ ...attForm, status: e.target.value })}>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </Form.Select>
            </Form.Group>
            <Button type="submit" variant="primary">Mark Attendance</Button>
          </Form>
          {attMsg && <Alert className="mt-2">{attMsg}</Alert>}
        </Col>
        <Col md={6}>
          <h4>Leaves</h4>
          <Table bordered size="sm">
            <thead><tr><th>Employee</th><th>From</th><th>To</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {leaves.map(leave => (
                <tr key={leave.id}>
                  <td>{leave.employee_id}</td>
                  <td>{leave.start_date}</td>
                  <td>{leave.end_date}</td>
                  <td>{leave.status}</td>
                  <td>
                    {leave.status === 'pending' && (
                      <>
                        <Button size="sm" variant="success" onClick={() => handleLeaveAction(leave.id, 'approved')}>Approve</Button>{' '}
                        <Button size="sm" variant="danger" onClick={() => handleLeaveAction(leave.id, 'rejected')}>Reject</Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {leaveMsg && <Alert className="mt-2">{leaveMsg}</Alert>}
        </Col>
      </Row>

      <Row className="mt-4">
        <Col md={6}>
          <h4>Calculate Salary</h4>
          <Form onSubmit={handleCalcSalary}>
            <Form.Group className="mb-2">
              <Form.Label>Employee</Form.Label>
              <Form.Select value={salaryForm.employee_id} onChange={e => setSalaryForm({ ...salaryForm, employee_id: e.target.value })} required>
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Month (1-12)</Form.Label>
              <Form.Control value={salaryForm.month} onChange={e => setSalaryForm({ ...salaryForm, month: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Year</Form.Label>
              <Form.Control value={salaryForm.year} onChange={e => setSalaryForm({ ...salaryForm, year: e.target.value })} required />
            </Form.Group>
            <Button type="submit" variant="warning">Calculate Salary</Button>
          </Form>
          {salaryRes && <Alert className="mt-2">Net Salary: {salaryRes.net_salary}</Alert>}
        </Col>
        <Col md={6}>
          <h4>Reports</h4>
          <AttendanceChart />
          <SalaryChart />
          <LeaveChart />
        </Col>
      </Row>
    </Container>
  );
}
