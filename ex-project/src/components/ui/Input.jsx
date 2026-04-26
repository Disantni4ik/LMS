import React from 'react';

export const Input = ({ label, error, id, ...props }) => {
  return (
    <div className="mb-3">
      {label && (
        <label htmlFor={id} className="form-label fw-bold">
          {label}
        </label>
      )}
      <input 
        id={id}
        className={`form-control ${error ? 'is-invalid' : ''}`} 
        {...props} 
      />
      {error && (
        <div className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  );
};