import React from 'react';

export const Button = ({ children, isLoading, disabled, variant = 'primary', className = '', ...props }) => {
  return (
    <button 
      disabled={isLoading || disabled}
      className={`btn btn-${variant} w-100 ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Завантаження...
        </>
      ) : (
        children
      )}
    </button>
  );
};