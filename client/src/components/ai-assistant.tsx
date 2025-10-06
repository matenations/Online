import { useState } from "react";
import { Button } from "@/components/ui/button";
import { puterChat } from "@/lib/puter-ai";

export function AIAssistant({ onCommand }: { onCommand: (cmd: string) => void }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userInput = input;
    setMessages((msgs) => [...msgs, { role: "user", content: userInput }]);
    setInput("");
    setLoading(true);
    
    try {
      const systemPrompt = "You are a world-class AI assistant for a music app. You answer ANY question about the music industry, including artist news, biographies, music history, genres, songs, albums, record labels, lyrics, and more. If the user asks about anything outside the music world, politely refuse and say you only answer music-related questions. If the user asks for music, search, play, or playlist actions, suggest an action in JSON format.";
      
      const reply = await puterChat([
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput }
      ], {
        model: "gpt-5-nano",
        max_tokens: 400,
        temperature: 0.7
      });
      
      setMessages((msgs) => [...msgs, { role: "assistant", content: reply }]);
      
      try {
        const jsonMatch = reply.match(/\{[^}]*"action"[^}]*\}/);
        if (jsonMatch) {
          const actionData = JSON.parse(jsonMatch[0]);
          if (actionData.action) onCommand(actionData.action);
        }
      } catch (e) {
      }
    } catch (e) {
      console.error('AI Assistant error:', e);
      setMessages((msgs) => [...msgs, { role: "assistant", content: "Sorry, something went wrong with the AI service." }]);
    }
    setLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 max-w-full bg-white/90 rounded-xl shadow-lg p-4 z-50">
      <div className="h-48 overflow-y-auto mb-2 text-sm">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role === "user" ? "text-right" : "text-left text-blue-700"}>
            <span className="block mb-1">{msg.content}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded px-2 py-1"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask AI to control the app..."
          disabled={loading}
        />
        <Button onClick={send} disabled={loading || !input.trim()}>Send</Button>
      </div>
    </div>
  );
}
