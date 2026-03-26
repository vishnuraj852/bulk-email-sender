import React, { useState } from 'react';
import api from '../api/axiosInstance';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [formData, setFormData] = useState({ otp: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');

  const requestOtp = async () => {
    try {
      setError('');
      await api.post('forgot-password/', { email });
      setOtpSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send recovery code.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      await api.post('reset-password/', { 
        email, 
        otp: formData.otp, 
        new_password: formData.password, 
        confirm_password: formData.confirm_password 
      });
      alert("ACCESS RESTORED: Password updated successfully.");
      window.location.href = '/login';
    } catch (err: any) {
      setError(err.response?.data?.error || 'Reset failed. Check OTP or passwords.');
    }
  };

  return (
    <div className="bg-dark min-vh-100 d-flex align-items-center justify-content-center">
      <div className="container" style={{ maxWidth: '450px' }}>
        <div className="card bg-dark border-secondary shadow-lg text-light">
          
          <div className="card-header border-secondary text-center py-4">
            <h2 className="h4 mb-0 fw-bold tracking-widest text-uppercase">
              <span className="text-warning">Credential</span> Recovery
            </h2>
            <small className="text-secondary">SECURE PROTOCOL: PWD-RST-99</small>
          </div>

          <div className="card-body p-4">
            {error && (
              <div className="alert alert-danger border-0 bg-danger bg-opacity-10 text-danger text-center small mb-4">
                <strong>SYSTEM ERROR:</strong> {error}
              </div>
            )}

            {!otpSent ? (
              <div className="space-y-4 text-center">
                <p className="text-secondary small mb-4">
                  Enter your registered  email to receive a secure recovery code.
                </p>
                <div className="mb-3 text-start">
                  <label className="form-label small text-secondary fw-bold">USER EMAIL</label>
                  <input 
                    type="email" 
                    className="form-control bg-dark text-white border-secondary" 
                    placeholder="identifier@agency.gov"
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required
                  />
                </div>
                <button onClick={requestOtp} className="btn btn-warning btn-lg w-100 fw-bold text-dark">
                  GENERATE OTP CODE
                </button>
              </div>
            ) : (
              <form onSubmit={handleReset}>
                <div className="mb-3">
                  <label className="form-label small text-secondary fw-bold">RECOVERY CODE (OTP)</label>
                  <input 
                    type="text" 
                    className="form-control bg-dark text-white border-secondary text-center tracking-widest" 
                    placeholder="000000"
                    onChange={e => setFormData({...formData, otp: e.target.value})} 
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small text-secondary fw-bold">NEW PASSWORD</label>
                  <input 
                    type="password" 
                    className="form-control bg-dark text-white border-secondary" 
                    placeholder="••••••••"
                    onChange={e => setFormData({...formData, password: e.target.value})} 
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label small text-secondary fw-bold">CONFIRM NEW PASSWORD</label>
                  <input 
                    type="password" 
                    className="form-control bg-dark text-white border-secondary" 
                    placeholder="••••••••"
                    onChange={e => setFormData({...formData, confirm_password: e.target.value})} 
                    required
                  />
                </div>
                <button type="submit" className="btn btn-success btn-lg w-100 fw-bold shadow-sm">
                 RESET PASSWORD
                </button>
              </form>
            )}
          </div>

          <div className="card-footer border-secondary bg-transparent text-center py-3">
            <Link to="/login" className="text-secondary text-decoration-none small">
              [ABORT PASSWORD RESET ]
            </Link>
          </div>
        </div>
        
        {/* <p className="text-center text-secondary mt-4" style={{ fontSize: '0.65rem' }}>
          MULTI-FACTOR AUTHENTICATION IS MANDATORY FOR ALL AGENTS.
        </p> */}
      </div>
    </div>
  );
};

export default ForgotPassword;