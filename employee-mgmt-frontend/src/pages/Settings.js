import React, { useState, useEffect } from 'react';
import API from '../api/api';
import { Container, Form, Button, Alert } from 'react-bootstrap';

export default function Settings() {
  const [username, setUsername] = useState('');
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Optionally, fetch current username from backend
  useEffect(() => {
    API.get('/profile')
      .then(res => setUsername(res.data.username || ''))
      .catch(() => {});
  }, []);

  const handleChange = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      if (username) {
        await API.put('/change-username', { username });
      }
      if (current && newPass) {
        await API.put('/change-password', { current, password: newPass });
      }
      setMsg('Settings updated!');
      setCurrent('');
      setNewPass('');
    } catch (err) {
      setError('Failed to update settings.');
    }
  };

  return (
    <Container style={{ maxWidth: 400, marginTop: 40 }}>
      <h3>Account Settings</h3>
      <Form onSubmit={handleChange}>
        <Form.Group className="mb-3">
          <Form.Label>Change Username</Form.Label>
          <Form.Control
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="New Username"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Current Password</Form.Label>
          <Form.Control
            type="password"
            value={current}
            onChange={e => setCurrent(e.target.value)}
            placeholder="Current Password"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>New Password</Form.Label>
          <Form.Control
            type="password"
            value={newPass}
            onChange={e => setNewPass(e.target.value)}
            placeholder="New Password"
          />
        </Form.Group>
        <Button type="submit" variant="primary">Update</Button>
      </Form>
      {msg && <Alert className="mt-3" variant="success">{msg}</Alert>}
      {error && <Alert className="mt-3" variant="danger">{error}</Alert>}
    </Container>
  );
}
