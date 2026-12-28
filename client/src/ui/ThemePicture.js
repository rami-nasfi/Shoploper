import React from "react";

const PICTURES = {
  marche: (
    <>
      <path fill="#fff" d="M0 0h240v150H0z" />
      <path fill="#ffd21f" d="M0 0h240v12H0zM118 26h62v26h-62z" />
      <path fill="#eceae2" d="M12 24h94v94H12z" />
      <circle cx="59" cy="71" r="26" fill="#d8301f" />
      <path fill="#16130c" d="M124 34h44v10h-44zM118 60h108v5H118zM118 70h80v5h-80z" />
      <path fill="none" stroke="#16130c" strokeWidth="2" d="M119 84h50v22h-50zM176 84h50v22h-50z" />
      <path fill="#d8301f" d="M118 114h108v18H118z" />
      <path fill="#16130c" d="M0 138h240v12H0z" />
    </>
  ),
  eclat: (
    <>
      <path fill="#f6e9ea" d="M0 0h240v150H0z" />
      <path fill="#e6bcc2" d="M120 0h120v96H120z" />
      <circle cx="180" cy="50" r="28" fill="#7a1f3d" />
      <path fill="#7a1f3d" d="M14 30h82v9H14zM14 45h60v9H14z" />
      <path fill="#b98792" d="M14 64h74v4H14zM14 73h62v4H14z" />
      <rect x="14" y="84" width="54" height="14" rx="7" fill="#7a1f3d" />
      <path fill="#fff" d="M40 106h160v44H40z" />
      <path fill="#e6bcc2" d="M52 116h60v5H52zM52 126h136v5H52z" />
    </>
  ),
  volt: (
    <>
      <path fill="#0c1216" d="M0 0h240v150H0z" />
      <ellipse cx="120" cy="66" rx="70" ry="38" fill="#12343b" />
      <rect x="100" y="34" width="40" height="62" rx="10" fill="#35e0c2" />
      <path fill="#eaf5f4" d="M62 12h116v11H62z" />
      <path fill="none" stroke="#2a3a42" d="M14 112h66v28H14zM87 112h66v28H87zM160 112h66v28h-66z" />
      <path fill="#35e0c2" d="M20 118h20v5H20zM93 118h20v5H93zM166 118h20v5h-20z" />
    </>
  ),
};

const ThemePicture = ({ name }) => (
  <svg viewBox="0 0 240 150" aria-hidden="true">
    {PICTURES[name]}
  </svg>
);

export default ThemePicture;
