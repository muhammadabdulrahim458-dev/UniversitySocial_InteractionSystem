import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-4">
          University Social Interaction
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Connect, share study materials, and collaborate with your university
          community – all in one private, academic‑focused platform.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/register"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full shadow-lg transition"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="bg-white hover:bg-gray-100 text-blue-600 font-semibold py-3 px-8 rounded-full shadow transition border border-blue-200"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-3 gap-8">
        <FeatureCard
          title="Academic Posts"
          description="Share study notes, announcements, events – organised by type."
          icon="📚"
        />
        <FeatureCard
          title="Real Engagement"
          description="Like, comment, save, and follow. Never miss important updates."
          icon="💬"
        />
        <FeatureCard
          title="Smart Search"
          description="Full‑text search with filters – find any post from years ago."
          icon="🔍"
        />
        <FeatureCard
          title="Private & Safe"
          description="Restricted to university email. Reporting and moderation keep the community clean."
          icon="🛡️"
        />
        <FeatureCard
          title="Personal Feed"
          description="See posts from people you follow, plus relevant public content."
          icon="📰"
        />
        <FeatureCard
          title="Admin Tools"
          description="Department heads and IT staff can manage reports and users."
          icon="⚙️"
        />
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 border-t">
        © {new Date().getFullYear()} University Social Interaction System
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
