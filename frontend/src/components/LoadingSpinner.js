import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = () => {
  return (
    <div className="spinner-container">
      <Spinner animation="border" variant="primary" />
    </div>
  );
};

export default LoadingSpinner;