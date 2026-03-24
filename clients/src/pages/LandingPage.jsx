
import "./landing.css";

const LandingPage = () => {
  return (
    <div className="landing">

      {/* Navbar */}
      <nav className="navbar">
        <h2>ChatBuddy</h2>
        <div>
          <button className="btn">Login</button>
          <button className="btn primary">Sign Up</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Connect Instantly with Anyone 🚀</h1>
        <p>Real-time chat application with modern features like typing, reactions, and group chats.</p>
        <button className="cta-btn">Start Chatting</button>
      </section>

      {/* Features */}
      <section className="features">
        <h2>✨ Features</h2>

        <div className="feature-grid">
          <div className="card">💬 Real-time Messaging</div>
          <div className="card">👥 Group Chats</div>
          <div className="card">😊 Emoji Reactions</div>
          <div className="card">🔒 Secure Authentication</div>
          <div className="card">⚡ Fast & Responsive</div>
          <div className="card">📱 Mobile Friendly</div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how">
        <h2>⚙️ How It Works</h2>
        <p>1. Sign up → 2. Find users → 3. Start chatting instantly!</p>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Ready to Chat?</h2>
        <button className="cta-btn">Join Now</button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 ChatBuddy | Built by Maulik 💻</p>
      </footer>

    </div>
  );
};

export default LandingPage;