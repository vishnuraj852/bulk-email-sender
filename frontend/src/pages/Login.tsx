import React, { useState } from 'react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Link } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
    } catch (err: any) {
      setError(err);
    }
  };

  return (
    <div className="bg-dark min-vh-100 d-flex align-items-center justify-content-center">
      <div className="container" style={{ maxWidth: '450px' }}>
        
        {/* Main Agent Card */}
        <div className="card bg-dark border-secondary shadow-lg text-light">
          <div className="card-header border-secondary text-center py-4">
            <h2 className="h4 mb-0 fw-bold tracking-widest text-uppercase">
              <span className="text-primary">USER</span> Login
            </h2>
            {/* <small className="text-secondary">ENCRYPTED CONNECTION ACTIVE</small> */}
          </div>

          <div className="card-body p-4">
            {error && (
              <div className="alert alert-danger border-0 bg-danger bg-opacity-10 text-danger text-center small mb-4">
                <strong>ACCESS DENIED:</strong> {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small text-secondary fw-bold">EMAIL</label>
                <input 
                  type="email" 
                  className="form-control form-control-lg bg-dark text-white border-secondary" 
                  placeholder="agent@agency.gov"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>

              <div className="mb-4">
                <label className="form-label small text-secondary fw-bold">PASSWORD</label>
                <input 
                  type="password" 
                  className="form-control form-control-lg bg-dark text-white border-secondary" 
                  placeholder="••••••••"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold shadow-sm">
               LOGIN
              </button>
            </form>
          </div>

          <div className="card-footer border-secondary bg-transparent d-flex justify-content-between py-3">
            <Link to="/forgot-password" size="sm" className="text-secondary text-decoration-none small hover-link">
              [FORGOT PASSWORD]
            </Link>
            <Link to="/signup" className="text-secondary text-decoration-none small hover-link">
              [NEW USER? SIGN UP]
            </Link>
          </div>
        </div>
        
        <p className="text-center text-secondary mt-4" style={{ fontSize: '0.7rem' }}>
          WARNING: UNAUTHORIZED ACCESS IS LOGGED.
        </p>
      </div>
    </div>
  );
};

export default Login;