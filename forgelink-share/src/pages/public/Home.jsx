
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <header className="home-navbar">
        <Link to="/" className="home-logo">
          Forge<span>Link</span>
        </Link>

        <nav className="home-nav-links">
          <a href="#about">About</a>
          <a href="#workflow">How It Works</a>
          <a href="#buyers">For Buyers</a>
          <a href="#manufacturers">For Manufacturers</a>
        </nav>

        <div className="home-nav-actions">
          <Link to="/login" className="home-login">Log in</Link>
          <Link to="/register" className="home-register">
            Get started
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="home-hero">
          <div className="home-hero-content">
            <div className="home-eyebrow">
              <span className="home-eyebrow-line"></span>
              B2B MANUFACTURING & PROCUREMENT
            </div>

            <h1>
              Manufacturing connections.
              <span> Built around business.</span>
            </h1>

            <p className="home-hero-description">
              ForgeLink brings buyers and manufacturers onto one platform
              to manage product discovery, quotation requests, orders and
              production progress.
            </p>

            <div className="home-hero-actions">
              <Link to="/register" className="home-primary-btn">
                Create your account <span>→</span>
              </Link>

              <a href="#workflow" className="home-secondary-btn">
                Explore how it works
              </a>
            </div>

            <div className="home-hero-note">
              <span className="home-note-dot"></span>
              One platform for buyers and manufacturers
            </div>
          </div>

          {/* Workflow visual */}
          <div className="home-hero-visual">
            <div className="workflow-panel">
              <div className="workflow-panel-header">
                <div>
                  <span className="workflow-overline">THE FORGELINK WORKFLOW</span>
                  <h2>From requirement to delivery</h2>
                </div>
                <span className="workflow-status">CONNECTED PROCESS</span>
              </div>

              <div className="workflow-track">
                <div className="workflow-step">
                  <div className="workflow-step-icon">01</div>
                  <div>
                    <h3>Discover</h3>
                    <p>Explore products and manufacturing capabilities.</p>
                  </div>
                </div>

                <div className="workflow-connector"></div>

                <div className="workflow-step">
                  <div className="workflow-step-icon">02</div>
                  <div>
                    <h3>Request & quote</h3>
                    <p>Share requirements and receive quotations.</p>
                  </div>
                </div>

                <div className="workflow-connector"></div>

                <div className="workflow-step">
                  <div className="workflow-step-icon">03</div>
                  <div>
                    <h3>Manage orders</h3>
                    <p>Confirm orders and manage production progress.</p>
                  </div>
                </div>

                <div className="workflow-connector"></div>

                <div className="workflow-step">
                  <div className="workflow-step-icon">04</div>
                  <div>
                    <h3>Track delivery</h3>
                    <p>Follow quality checks and shipment updates.</p>
                  </div>
                </div>
              </div>

              <div className="workflow-panel-footer">
                <span>BUYER</span>
                <span className="workflow-footer-line"></span>
                <span>FORGELINK</span>
                <span className="workflow-footer-line"></span>
                <span>MANUFACTURER</span>
              </div>
            </div>

            <div className="home-visual-caption">
              A connected workflow for industrial business operations.
            </div>
          </div>
        </section>

        {/* About */}
        <section className="home-about" id="about">
          <div className="home-section-heading">
            <span className="home-section-label">ABOUT FORGELINK</span>
            <h2>
              Simplifying the way
              <span> businesses work together.</span>
            </h2>
          </div>

          <div className="home-about-content">
            <p>
              Sourcing, quotations and production coordination can involve
              disconnected processes. ForgeLink brings these activities
              together in a structured digital environment.
            </p>
            <p>
              Buyers can communicate their requirements, evaluate
              quotations and follow orders. Manufacturers can present
              their capabilities, respond to opportunities and manage
              production-related updates.
            </p>
          </div>
        </section>

        {/* Platform capabilities */}
        <section className="home-capabilities" id="workflow">
          <div className="home-section-heading centered">
            <span className="home-section-label">PLATFORM CAPABILITIES</span>
            <h2>Manage the procurement lifecycle.</h2>
            <p>
              Essential tools for managing the process from supplier
              discovery to order completion.
            </p>
          </div>

          <div className="home-capability-grid">
            <article className="home-capability">
              <span className="capability-number">01</span>
              <div className="capability-icon">⌕</div>
              <h3>Product & manufacturer discovery</h3>
              <p>
                Explore manufacturing capabilities and product
                specifications to identify suitable suppliers.
              </p>
            </article>

            <article className="home-capability">
              <span className="capability-number">02</span>
              <div className="capability-icon">↗</div>
              <h3>RFQ & quotation management</h3>
              <p>
                Submit detailed requirements, receive quotations
                and evaluate manufacturing proposals.
              </p>
            </article>

            <article className="home-capability">
              <span className="capability-number">03</span>
              <div className="capability-icon">▤</div>
              <h3>Order & contract management</h3>
              <p>
                Manage order confirmations, digital contract
                acceptance and transaction milestones.
              </p>
            </article>

            <article className="home-capability">
              <span className="capability-number">04</span>
              <div className="capability-icon">⇢</div>
              <h3>Production & quality tracking</h3>
              <p>
                Follow production stages, review quality updates
                and monitor shipment progress.
              </p>
            </article>
          </div>
        </section>

        {/* Buyer and Manufacturer */}
        <section className="home-roles">
          <div className="home-role-card" id="buyers">
            <span className="home-section-label">FOR BUYERS</span>
            <h2>Find manufacturing partners for your requirements.</h2>
            <p>
              Discover products, publish requests for quotations,
              compare proposals and monitor order progress.
            </p>
            <Link to="/register" className="home-role-link">
              Register as a buyer <span>→</span>
            </Link>
            <div className="home-role-index">01 / BUYER</div>
          </div>

          <div className="home-role-card manufacturer-role" id="manufacturers">
            <span className="home-section-label">FOR MANUFACTURERS</span>
            <h2>Bring your manufacturing capabilities to market.</h2>
            <p>
              Showcase products, respond to buyer requirements,
              submit quotations and coordinate production.
            </p>
            <Link to="/register" className="home-role-link">
              Register as a manufacturer <span>→</span>
            </Link>
            <div className="home-role-index">02 / MANUFACTURER</div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="home-cta">
          <div>
            <span className="home-section-label">GET STARTED WITH FORGELINK</span>
            <h2>Build stronger manufacturing connections.</h2>
            <p>
              Create an account to explore the platform and its
              procurement workflows.
            </p>
          </div>

          <Link to="/register" className="home-cta-btn">
            Get started <span>→</span>
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-footer-main">
          <div>
            <Link to="/" className="home-logo footer-logo">
              Forge<span>Link</span>
            </Link>
            <p>
              A digital platform for manufacturing and
              procurement collaboration.
            </p>
          </div>

          <div className="home-footer-links">
            <Link to="/login">Log in</Link>
            <Link to="/register">Create account</Link>
            <a href="#about">About ForgeLink</a>
          </div>
        </div>

        <div className="home-footer-bottom">
          <span>© 2026 ForgeLink. All rights reserved.</span>
          <span>Manufacturing & procurement collaboration</span>
        </div>
      </footer>

    </div>
  );
}

export default Home;
