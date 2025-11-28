import React, { useEffect, useState } from 'react';
import API from '../api/api';
import { useParams } from 'react-router-dom';
import { Container, Table, Alert } from 'react-bootstrap';

export default function SalarySlip() {
  const { employee_id, month, year } = useParams();
  const [slip, setSlip] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get(`/salary-slip/${employee_id}/${month}/${year}`)
      .then(res => setSlip(res.data))
      .catch(() => setError('Salary slip not found.'));
  }, [employee_id, month, year]);

  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!slip) return <div>Loading...</div>;

  return (
    <Container style={{ maxWidth: 600, marginTop: 40 }}>
      <h3>Salary Slip</h3>
      <Table bordered>
        <tbody>
          <tr><td>Employee ID</td><td>{slip.employee_id}</td></tr>
          <tr><td>Month/Year</td><td>{slip.month}/{slip.year}</td></tr>
          <tr><td>Basic Salary</td><td>{slip.basic_salary}</td></tr>
          <tr><td>HRA</td><td>{slip.hra}</td></tr>
          <tr><td>DA</td><td>{slip.da}</td></tr>
          <tr><td>Other Allowances</td><td>{slip.other_allowances}</td></tr>
          <tr><td>Gross Salary</td><td>{slip.gross_salary}</td></tr>
          <tr><td>PF</td><td>{slip.pf}</td></tr>
          <tr><td>Tax</td><td>{slip.tax}</td></tr>
          <tr><td>Deductions</td><td>{slip.deductions}</td></tr>
          <tr><td>Net Salary</td><td><strong>{slip.net_salary}</strong></td></tr>
        </tbody>
      </Table>
    </Container>
  );
}
