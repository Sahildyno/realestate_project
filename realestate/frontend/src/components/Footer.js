import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="logo-icon">⬡</span>
              <div className="logo-text">
                <span className="logo-lux">Dream</span>
                <span className="logo-estate">Home</span>
              </div>
            </Link>
            <p>India's premier luxury real estate platform. Discover exceptional properties curated for discerning buyers and investors.</p>
            <div className="social-links">
              {['𝕏','in','f','◎'].map((s,i) => (
                <a key={i} href="#" className="social-link">{s}</a>
              ))}
            </div>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/properties">All Properties</Link>
            <Link to="/properties?listingType=Sale">For Sale</Link>
            <Link to="/properties?listingType=Rent">For Rent</Link>
            <Link to="/agents">Our Agents</Link>
          </div>
          <div className="footer-col">
            <h4>Property Types</h4>
            <Link to="/properties?type=Villa">Villas</Link>
            <Link to="/properties?type=Apartment">Apartments</Link>
            <Link to="/properties?type=House">Houses</Link>
            <Link to="/properties?type=Commercial">Commercial</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Register</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/add-property">List Property</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2024 LuxEstate. All rights reserved.</p>
          <p className="footer-credit">Built with React, Node.js & MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
