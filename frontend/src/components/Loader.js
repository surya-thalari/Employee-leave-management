import React from 'react';

const Loader = ({ fullPage = true, size = 40 }) => {
  if (fullPage) {
    return (
      <div className="loader-overlay">
        <div className="spinner" style={{ width: size, height: size }}></div>
      </div>
    );
  }
  return <div className="spinner" style={{ width: size, height: size }}></div>;
};

export default Loader;
