import { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';
import {Link} from 'react-router-dom';

function Login() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState('');

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors = 'Email in Invalid';
    }
    if (!password) {
      newErrors = 'Password is required';
    } else if (password.length < 6) {
      newErrors = 'Password must be more than 6 words';
    } else {
      return newErrors;
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const.post('http://localhost:3000/api/auth/login'),{email,password}
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
    } else {
      setErrors({});
      console.log('login attempted with :'{ email, password });
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-form-container">
        <h2 className="login-title">Login</h2>
        <Form onSubmit={handleSubmit} className="login-form">
          <Form.Group className="mb-3" controlId="formBasicEmail">
            <Form.Label>Email address</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                isInvalid={!!errors.email}
              />
              <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>


              <Form.Group className="mb-3" controlId="formBasicPassword">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
              </Form.Group>


              <Button variant="primary" type="submit" className="login-button">
                Login
              </Button>
            </Form>
          </div>
        </div>
  )
}

export default Login
