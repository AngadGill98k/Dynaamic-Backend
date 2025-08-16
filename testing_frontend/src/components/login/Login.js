import React, { useEffect, useState } from 'react';
import './login.css';
import { useNavigate } from 'react-router-dom';

import { useDispatch } from 'react-redux';
import { jwtToken } from '../../redux/slices/token';


const Login = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({
    username: '',
    mail: '',
    password: ''
  });
  const [errorMsg, setErrorMsg] = useState('');
  let dispatch = useDispatch();

  let navigate = useNavigate()


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMsg('');
  };



  const handleSubmit = () => {
  const url = 'http://localhost:3001/graphql'; // GraphQL endpoint is same for both

  const { username, mail, password } = form;

  // 1. Validation
  if (!username.trim() || !mail.trim() || !password.trim()) {
    setErrorMsg('All fields are required.');
    return;
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(mail)) {
    setErrorMsg('Please enter a valid email address.');
    return;
  }

  // 2. Decide mutation based on isSignup
  const mutation = isSignup
    ? `
      mutation Signup($name: String!, $mail: String!, $pass: String!) {
        signup(name: $name, mail: $mail, pass: $pass) {
          id
          name
          mail
        }
      }
    `
    : `
      mutation Signin($name: String!, $mail: String!, $pass: String!) {
        signin(name: $name, mail: $mail, pass: $pass) {
          id
          name
          mail,
          token,
          message
        }
      }
    `;

  // 3. Send request
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      query: mutation,
      variables: {
        name: username,
        mail: mail,
        pass: password
      }
    })
  })
    .then(res => res.json())
    .then(data => {
      console.log(data); 

      if(data.data.signin.message === 'Login successful') {
        console.log("jwt toekn",data.data.signin.token);
        dispatch(jwtToken(data.data.token))
        localStorage.setItem("token", data.data.signin.token);
        navigate('/home') 
      } 
        
      
    })
    .catch(err => {
      console.error(err);
      setErrorMsg('Request failed');
    });
};


  return (
    <div className="login-background">
      <div className="login-card">
        <h2>{isSignup ? 'Sign Up' : 'Sign In'}</h2>

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={form.username}
          required
          onChange={handleChange}
        />

        <input
          type="email"
          name="mail"
          placeholder="Email"
          value={form.mail}
          required
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          required
          onChange={handleChange}
        />

        <button onClick={handleSubmit}>
          {isSignup ? 'Create Account' : 'Log In'}
        </button>

        {errorMsg && <p className="error-message">{errorMsg}</p>}

        <p>
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <span onClick={() => {
            setIsSignup(!isSignup);
            setErrorMsg('');
          }}>
            {isSignup ? ' Sign In' : ' Sign Up'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;