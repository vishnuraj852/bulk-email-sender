import React, { useState } from 'react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { OTPForm } from '../features/auth/components/OTPForm';
import api from '../api/axiosInstance';
import { Link } from 'react-router-dom';

const Signup = () => {
  const { signup } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signup(formData);
      setStep(2);
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Check your inputs');
    }
  };

  const verifyOtp = async (otp: string) => {
    try {
      await api.post('verify-otp/', { email: formData.email, otp });
      alert("Clearance Verified! Proceed to Login.");
      window.location.href = '/login';
    } catch (err) {
      alert("ACCESS DENIED: Invalid OTP code.");
    }
  };

  return (
    <div className="bg-dark min-vh-100 d-flex align-items-center justify-content-center">
      <div className="container" style={{ maxWidth: '450px' }}>
        <div className="card bg-dark border-secondary shadow-lg text-light">
          
          <div className="card-header border-secondary text-center py-4">
            <h2 className="h4 mb-0 fw-bold tracking-widest text-uppercase">
              <span className="text-primary">New User</span> Registration
            </h2>
            <small className="text-secondary">ENROLLMENT PORTAL</small>
          </div>

          <div className="card-body p-4">
            {step === 1 ? (
              <>
                {error && (
                  <div className="alert alert-danger border-0 bg-danger bg-opacity-10 text-danger text-center small mb-4">
                    <strong>REGISTRATION ERROR:</strong> {error}
                  </div>
                )}

                <form onSubmit={handleSignup}>
                  <div className="mb-3">
                    <label className="form-label small text-secondary fw-bold">USER EMAIL</label>
                    <input 
                      type="email" 
                      className="form-control bg-dark text-white border-secondary" 
                      placeholder="identifier@agency.gov"
                      onChange={e => setFormData({...formData, email: e.target.value})} 
                      required 
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small text-secondary fw-bold">PASSWORD</label>
                    <input 
                      type="password" 
                      className="form-control bg-dark text-white border-secondary" 
                      placeholder="••••••••"
                      onChange={e => setFormData({...formData, password: e.target.value})} 
                      required 
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label small text-secondary fw-bold">CONFIRM PASSWORD</label>
                    <input 
                      type="password" 
                      className="form-control bg-dark text-white border-secondary" 
                      placeholder="••••••••"
                      onChange={e => setFormData({...formData, confirm_password: e.target.value})} 
                      required 
                    />
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold">
                    SIGN UP
                  </button>
                </form>
              </>
            ) : (
              // Step 2: OTP Form styled to match the card
              <div className="text-center">
                <OTPForm email={formData.email} onVerify={verifyOtp} onResend={() => {}} />
              </div>
            )}
          </div>

          <div className="card-footer border-secondary bg-transparent text-center py-3">
            <Link to="/login" className="text-secondary text-decoration-none small">
              [ALREADY REGISTERED? RETURN TO LOGIN]
            </Link>
          </div>
        </div>
        
        {/* <p className="text-center text-secondary mt-4" style={{ fontSize: '0.65rem', letterSpacing: '1px' }}>
          DATA ENCRYPTION: AES-256 | PROTOCOL: SECURE-ENROLL-V4
        </p> */}
      </div>
    </div>
  );
};

export default Signup;