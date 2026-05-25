import { useState } from 'react';

const PanicButton = () => {
  const [isActive, setIsActive] = useState(false);

  // Defining the polygon shape once for reuse
  const wedgePath = "polygon(50% 20%, 100% 100%, 0% 100%)";

  const containerStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: '#000',
    padding: '2rem'
  };

  const buttonStyles: React.CSSProperties = {
    position: 'relative',
    width: '180px',
    height: '100px',
    cursor: 'pointer',
    border: 'none',
    clipPath: wedgePath,
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: '12px',
    background: isActive
      ? 'radial-gradient(circle at bottom, #ff3b3b 0%, #7a0f0f 100%)'
      : 'radial-gradient(circle at bottom, #00ff88 0%, #004d26 100%)',
    animation: isActive ? 'pulse-red 2s infinite' : 'none',
  };

  const textStyles = {
    fontFamily: '"Share Tech Mono", monospace',
    fontSize: '0.875rem',
    fontWeight: 'bold',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    zIndex: 10,
    color: isActive ? '#fff' : '#000',
  };

  return (
    <div style={containerStyles}>
      {/* Injecting Keyframes directly via a style tag for the red pulse */}
      <style>
        {`
          @keyframes pulse-red {
            0% { filter: drop-shadow(0 0 0px rgba(255, 59, 59, 0.7)); transform: scale(1); }
            50% { filter: drop-shadow(0 0 20px rgba(255, 59, 59, 0.9)); transform: scale(1.02); }
            100% { filter: drop-shadow(0 0 0px rgba(255, 59, 59, 0.7)); transform: scale(1); }
          }
        `}
      </style>

      <button 
        onClick={() => setIsActive(!isActive)} 
        style={buttonStyles}
      >
        {/* Internal Glow for the active state */}
        {isActive && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(255, 255, 255, 0.2)',
            mixBlendMode: 'overlay',
            clipPath: wedgePath
          }} />
        )}

        <span style={textStyles}>
          {isActive ? 'Active' : 'Panic'}
        </span>
      </button>

      <span style={{
        fontFamily: '"Share Tech Mono", monospace',
        fontSize: '10px',
        color: isActive ? '#ff3b3b' : '#00ff88',
        textTransform: 'uppercase',
        letterSpacing: '0.15em'
      }}>
        {/* {isActive ? '!! THREAT DETECTED !!' : 'STATUS: SECURE'} */}
      </span>
    </div>
  );
};

export default PanicButton;