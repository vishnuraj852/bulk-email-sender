import React, { useState } from 'react';

interface OTPFormProps {
  email: string;
  onVerify: (otp: string) => void;
  onResend: () => void;
}

export const OTPForm: React.FC<OTPFormProps> = ({ email, onVerify, onResend }) => {
  const [otp, setOtp] = useState('');

  return (
    <div className="text-center">
      {/* Icon/Header for the challenge */}
      <div className="mb-4">
        <div className="display-6 text-primary mb-2">
          <i className="bi bi-shield-lock"></i>
        </div>
        <h2 className="h4 fw-bold text-uppercase tracking-widest">Identify Verification</h2>
        <p className="small text-secondary">
          A secure code has been dispatched to: <br />
          <span className="text-info font-monospace">{email}</span>
        </p>
      </div>

      <div className="mb-4">
        <label className="form-label small text-secondary fw-bold text-uppercase">
          Enter 6-Digit Authorization Code
        </label>
        <input
          type="text"
          maxLength={6}
          placeholder="000000"
          className="form-control form-control-lg bg-dark text-white border-secondary text-center tracking-widest font-monospace"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Only allow numbers
        />
      </div>

      <div className="d-grid gap-3">
        <button 
          onClick={() => onVerify(otp)}
          className="btn btn-primary btn-lg fw-bold"
          disabled={otp.length !== 6}
        >
          VERIFY OTP
        </button>
        
        <button 
          onClick={onResend} 
          className="btn btn-link btn-sm text-secondary text-decoration-none"
        >
          [REQUEST NEW OTP]
        </button>
      </div>

      <div className="mt-4 pt-3 border-top border-secondary">
        <small className="text-muted" style={{ fontSize: '0.6rem' }}>
          SESSION TIMEOUT IN EFFECT. DO NOT REFRESH THIS TERMINAL.
        </small>
      </div>
    </div>
  );
};