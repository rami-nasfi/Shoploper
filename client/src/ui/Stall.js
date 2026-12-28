import React from "react";

// The market stall of the home page and the login
const Stall = () => (
  <svg viewBox="0 0 520 420" aria-hidden="true">
    <defs>
      <pattern id="wax" width="52" height="52" patternUnits="userSpaceOnUse">
        <rect width="52" height="52" fill="#ffb01f" />
        <circle cx="26" cy="26" r="19" fill="#d8432b" />
        <circle cx="26" cy="26" r="12" fill="#fff4dc" />
        <circle cx="26" cy="26" r="6" fill="#1d2a6d" />
        <path d="M0 0l8 8M52 0l-8 8M0 52l8-8M52 52l-8-8" stroke="#1d2a6d" strokeWidth="5" />
      </pattern>
    </defs>
    <path d="M60 130h14v260H60zM446 130h14v260h-14z" fill="#8b98e8" />
    <path d="M70 40h380l50 100H20z" fill="url(#wax)" />
    {[20, 80, 140, 200, 260, 320, 380, 440].map((x, index) => (
      <path key={x} d={`M${x} 140h60v14a30 26 0 0 1-60 0z`} fill={index % 2 ? "#fff4dc" : "#d8432b"} />
    ))}
    <path d="M40 285h440v105H40z" fill="#2f3f9c" />
    <path d="M30 270h460v20H30z" fill="#fff4dc" />
    <rect x="95" y="205" width="62" height="65" rx="6" fill="#ffb01f" />
    <rect x="112" y="192" width="28" height="13" fill="#fff4dc" />
    <path d="M190 270v-40a26 26 0 0 1 52 0v40z" fill="#2fa36b" />
    <circle cx="310" cy="238" r="32" fill="#d8432b" />
    <circle cx="310" cy="238" r="14" fill="#2f3f9c" />
    <rect x="375" y="196" width="46" height="74" rx="9" fill="#fff4dc" />
    <rect x="381" y="205" width="34" height="50" rx="3" fill="#1d2a6d" />
    <path d="M70 320h110v40H70zM205 320h110v40H205zM340 320h110v40H340z" fill="#3c4db3" />
  </svg>
);

export default Stall;
