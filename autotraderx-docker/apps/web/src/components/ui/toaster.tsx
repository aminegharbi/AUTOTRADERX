'use client';
import { Toaster as HotToaster } from 'react-hot-toast';

export function ToasterProvider() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: '#13131f',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '12px',
          padding: '10px 14px',
          fontSize: 13,
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#13131f' } },
        error:   { iconTheme: { primary: '#ef4444', secondary: '#13131f' } },
      }}
    />
  );
}
