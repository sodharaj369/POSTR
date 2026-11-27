import React from 'react';

export const LogoTextComponent = () => {
  return (
    <div className="inline-flex items-center rounded-[10px] bg-white px-[12px] py-[6px] shadow-sm w-fit">
      <img
        src="/postr-logo.png"
        alt="POSTR"
        className="h-[34px] w-auto object-contain"
      />
    </div>
  );
};
