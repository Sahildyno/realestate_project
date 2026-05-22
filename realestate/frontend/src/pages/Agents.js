import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAgents } from '../utils/api';
import './Agents.css';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAgents().then(res => setAgents(res.data.agents)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="agents-page">
      <div className="container">
        <div className="agents-header">
          <span className="gold-line"></span>
          <h1 className="section-title">Our <em style={{fontStyle:'italic',color:'var(--gold)'}}>Expert Agents</em></h1>
          <p className="section-subtitle">Meet our team of certified real estate professionals. Each agent brings years of local market expertise and a commitment to excellence.</p>
        </div>

        {loading ? (
          <div className="flex-center" style={{ height: 300 }}><div className="spinner"></div></div>
        ) : (
          <div className="agents-grid">
            {agents.map(agent => (
              <div key={agent._id} className="agent-card-full">
                <div className="agent-card-top">
                  <div className="agent-avatar-lg">
                    {agent.avatar
                      ? <img src={agent.avatar} alt={agent.name} />
                      : <span>{agent.name?.charAt(0)}</span>}
                  </div>
                  <span className={`badge ${agent.role === 'admin' ? 'badge-red' : 'badge-gold'}`}>{agent.role}</span>
                </div>
                <h3 className="agent-full-name">{agent.name}</h3>
                {agent.bio && <p className="agent-full-bio">{agent.bio}</p>}
                <div className="agent-contact">
                  {agent.phone && (
                    <a href={`tel:${agent.phone}`} className="agent-contact-item">
                      <span>📞</span> {agent.phone}
                    </a>
                  )}
                  <a href={`mailto:${agent.email}`} className="agent-contact-item">
                    <span>✉</span> {agent.email}
                  </a>
                </div>
                <div className="agent-since">Member since {new Date(agent.createdAt).getFullYear()}</div>
              </div>
            ))}
          </div>
        )}

        <div className="agents-cta">
          <div className="agents-cta-inner">
            <h2>Want to Join Our Team?</h2>
            <p>Register as an agent and start listing premium properties on LuxEstate.</p>
            <Link to="/register" className="btn btn-gold btn-lg">Become an Agent</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
