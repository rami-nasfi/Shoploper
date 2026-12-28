import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa6";
import { whatsappLink } from "../utils/format";

const NETWORKS = [
  ["facebook", "Facebook", FaFacebook, "https://www.facebook.com/"],
  ["instagram", "Instagram", FaInstagram, "https://www.instagram.com/"],
  ["tiktok", "TikTok", FaTiktok, "https://www.tiktok.com/@"],
];

// The merchant can write "@myshop" or a link. Only https links are used, never "javascript:".
const toAddress = (value, site) => (/^https:\/\//i.test(value) ? value : site + encodeURIComponent(value.replace(/^@/, "").replace(/^.*\//, "")));

function Footer({ shop, base }) {
  const { footer } = shop.design;
  const networks = NETWORKS.filter(([key]) => footer[key]);
  const hasContact = shop.whatsapp || footer.email || footer.phone || footer.address;

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="footcols">
          <div>
            <strong className="footname">{shop.name}</strong>
            {shop.policy && <Link to={`${base}/policy`}>Returns and legal</Link>}
          </div>
          {hasContact && (
            <div>
              <strong>Contact us</strong>
              <ul>
                {shop.whatsapp && (
                  <li>
                    <a href={whatsappLink(shop.whatsapp, `Hello ${shop.name}`)} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </li>
                )}
                {footer.phone && (
                  <li>
                    <a href={`tel:${footer.phone}`}>{footer.phone}</a>
                  </li>
                )}
                {footer.email && (
                  <li>
                    <a href={`mailto:${footer.email}`}>{footer.email}</a>
                  </li>
                )}
              </ul>
              {footer.address && <address>{footer.address}</address>}
            </div>
          )}
          {networks.length > 0 && (
            <div>
              <strong>Follow us</strong>
              <ul>
                {networks.map(([key, label, Icon, site]) => (
                  <li key={key}>
                    <a href={toAddress(footer[key], site)} target="_blank" rel="noreferrer">
                      <Icon aria-hidden="true" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <small>Store made with Shoploper</small>
      </div>
    </footer>
  );
}

export default Footer;
