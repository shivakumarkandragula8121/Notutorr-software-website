import React from 'react';

interface NotutorrWatermarkFooterProps {
  text?: string;
  className?: string;
}

export const NotutorrWatermarkFooter: React.FC<NotutorrWatermarkFooterProps> = ({
  text = 'Notutorr IAS Academy · CSE 2027 Aspirants Workspace',
  className = '',
}) => {
  return (
    <footer
      className={`w-full shrink-0 py-3 text-center text-[11px] text-[#778397] font-medium select-none tracking-wide ${className}`}
    >
      {text}
    </footer>
  );
};

