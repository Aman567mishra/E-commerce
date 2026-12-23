// src/components/WhatsAppFloat.jsx
import React, { useState, useEffect } from 'react';

const WhatsAppFloat = () => {
  const [animate, setAnimate] = useState(false);
  const whatsappNumber = "919440051099"; // Replace with your number
  const message = "Hello! I'd like to order some delicious treats.";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(true);
      setTimeout(() => setAnimate(false), 500);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        .whats_app_wiggle {
          animation: whatsappWiggle 0.5s ease-in-out;
        }
        @keyframes whatsappWiggle {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(5deg); }
          75% { transform: rotate(-5deg); }
          100% { transform: rotate(0deg); }
        }
      `}</style>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={animate ? 'whats_app_wiggle' : ''}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 50,
          backgroundColor: '#25D366',
          borderRadius: '50%',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textDecoration: 'none',
          width: '56px',
          height: '56px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.backgroundColor = '#128C7E';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.backgroundColor = '#25D366';
        }}
        aria-label="Chat on WhatsApp"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="28"
          height="28"
          fill="#ffffff"
        >
          <path d="M12.031 1.982c-5.52 0-10 4.48-10 10 0 1.767.458 3.456 1.34 4.95L1.5 22.5l5.892-1.842a9.958 9.958 0 0 0 4.639 1.166c5.52 0 10-4.48 10-10s-4.48-10-10-10zm0 18.08c-1.76 0-3.408-.478-4.837-1.36l-.352-.212-3.502 1.094 1.085-3.479-.23-.368a8.082 8.082 0 0 1-1.284-4.48c0-4.46 3.628-8.09 8.09-8.09s8.09 3.63 8.09 8.09-3.63 8.09-8.09 8.09zm4.41-6.12c-.242-.12-1.43-.706-1.65-.786-.22-.08-.38-.12-.54.12-.16.24-.62.786-.76.948-.14.16-.28.18-.52.06-.24-.12-1.01-.372-1.92-1.18-.71-.63-1.19-1.41-1.33-1.65-.14-.24-.015-.37.105-.49.11-.11.24-.29.36-.44.12-.15.16-.26.24-.44.08-.18.04-.34-.02-.48-.06-.14-.54-1.3-.74-1.78-.2-.48-.4-.41-.54-.42-.14-.01-.3-.01-.46-.01s-.42.06-.64.3c-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.15 1.52.09.46-.06 1.43-.584 1.63-1.15.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.26z"/>
        </svg>
      </a>
    </>
  );
};

export default WhatsAppFloat;