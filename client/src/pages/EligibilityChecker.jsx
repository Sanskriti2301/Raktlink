import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/axios";
import toast from "react-hot-toast";

function EligibilityChecker() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi! 👋 I'm RaktLink's AI assistant. Ask me anything about blood donation eligibility!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    // User message add karo
    const userMsg = { role: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);

    try {
      const { data } = await API.post("/ai/eligibility-check", { question });
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.answer },
      ]);
    } catch (err) {
      // AI service abhi nahi bani — placeholder response
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "🔧 AI service coming soon! For now: Generally you can donate if you're 18-65 years old, weigh 50kg+, and haven't donated in 90 days.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Sample questions
  const sampleQuestions = [
    "Can I donate after taking paracetamol?",
    "I had dengue 3 months ago, can I donate?",
    "Is it safe to donate during periods?",
    "Can diabetics donate blood?",
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-red-500">🩸 RaktLink</h1>
        <button
          onClick={() => navigate("/")}
          className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm"
        >
          ← Back
        </button>
      </nav>

      {/* Header */}
      <div className="text-center py-6 bg-gray-900 border-b border-gray-800">
        <div className="text-4xl mb-2">🧠</div>
        <h2 className="text-2xl font-bold text-green-400">AI Eligibility Checker</h2>
        <p className="text-gray-400 text-sm mt-1">
          Powered by RAG — BioMedBERT + LangChain
        </p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-2xl mx-auto w-full">

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm ${
                msg.role === "user"
                  ? "bg-red-600 text-white rounded-br-none"
                  : "bg-gray-800 text-gray-100 rounded-bl-none"
              }`}
            >
              {msg.role === "ai" && (
                <span className="text-green-400 font-bold block mb-1">
                  🤖 RaktLink AI
                </span>
              )}
              {msg.text}
            </div>
          </div>
        ))}

        {/* Loading */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-none">
              <span className="text-green-400 font-bold block mb-1">🤖 RaktLink AI</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sample Questions */}
      <div className="px-6 pb-2 max-w-2xl mx-auto w-full">
        <p className="text-gray-500 text-xs mb-2">Try asking:</p>
        <div className="flex gap-2 flex-wrap">
          {sampleQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => setQuestion(q)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-3 py-1 rounded-full border border-gray-700"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-6 bg-gray-900 border-t border-gray-800">
        <form onSubmit={handleAsk} className="flex gap-3 max-w-2xl mx-auto">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about blood donation eligibility..."
            className="flex-1 bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-700 focus:border-green-500 focus:outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold disabled:opacity-50"
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}

export default EligibilityChecker;