import React, { useState } from 'react';
import API from '../api/api';
import { Container, Form, Button, Alert } from 'react-bootstrap';

export default function AdminDashboard() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleAddManager = async (e) => {
    e.preventDefault();
    try {
      await API.post('/add-manager', { username, password });
      setMsg('Manager added successfully!');
      setUsername('');
      setPassword('');
    } catch {
      setMsg('Error adding manager.');
    }
  };

  return (
    <Container className="mt-5">
      <h2>Admin Dashboard</h2>
      <h4 className="mt-4">Add Manager</h4>
      <Form onSubmit={handleAddManager} style={{maxWidth:400}}>
        <Form.Group className="mb-3">
          <Form.Label>Manager Username</Form.Label>
          <Form.Control value={username} onChange={e => setUsername(e.target.value)} required />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </Form.Group>
        <Button type="submit" variant="success">Add Manager</Button>
      </Form>
      {msg && <Alert className="mt-3">{msg}</Alert>}
    </Container>
  );
}
