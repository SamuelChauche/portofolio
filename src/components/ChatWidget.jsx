import { useEffect, useRef, useState } from 'react'
import avatar from '../assets/avatar.png'
import './ChatWidget.css'

// Public URL of the Cloudflare Worker proxy (see /worker). The worker holds the
// Groq key; this endpoint is safe to ship in the bundle. Override at build time
// with VITE_CHAT_ENDPOINT in a .env file.
const ENDPOINT =
  import.meta.env.VITE_CHAT_ENDPOINT || 'https://sofia-portfolio-bot.passive-portofolio.workers.dev'

const GREETING = {
  role: 'assistant',
  content: "Hey, I'm Sam. Ask me anything about Sofia, my projects, or what I'm building.",
}

function ChatWidget({ open, onClose }) {
  const [messages, setMessages] = useState([GREETING])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(false)
  const logRef = useRef(null)
  const inputRef = useRef(null)
  const lastBotRef = useRef(null)

  // When Sam replies, snap to the TOP of his new message (next to his avatar)
  // so the visitor reads from the start and scrolls down. For the visitor's own
  // message or the typing dots, keep the newest line in view.
  useEffect(() => {
    const log = logRef.current
    if (!log) return
    const last = messages[messages.length - 1]
    if (last?.role === 'assistant' && lastBotRef.current) {
      log.scrollTop = lastBotRef.current.offsetTop - 12
    } else {
      log.scrollTop = log.scrollHeight
    }
  }, [messages, sending, open])

  // Focus on open; close on Escape.
  useEffect(() => {
    if (!open) return undefined
    inputRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const send = async () => {
    const text = input.trim()
    if (!text || sending) return
    setError(false)
    const next = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setSending(true)
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Drop the local greeting; the worker only wants real turns.
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING) }),
      })
      const data = await res.json()
      if (!res.ok || !data.reply) throw new Error(data.error || 'No reply')
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }])
    } catch {
      setError(true)
    } finally {
      setSending(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  if (!open) return null

  // stopPropagation keeps chat clicks from triggering the page-wide font swap.
  return (
    <div className="chat" onClick={(e) => e.stopPropagation()}>
      <div className="chat__panel" role="dialog" aria-label="Chat with Sam">
        <header className="chat__head">
          <div>
            <p className="chat__title">Chat with me</p>
          </div>
          <button className="chat__close" onClick={onClose} aria-label="Close chat">
            ✕
          </button>
        </header>

        <div className="chat__log" ref={logRef}>
          {messages.map((m, i) =>
            m.role === 'assistant' ? (
              <div key={i} className="chat__row" ref={i === messages.length - 1 ? lastBotRef : null}>
                <img className="chat__avatar" src={avatar} alt="Sam" />
                <div className="chat__msg chat__msg--assistant">{m.content}</div>
              </div>
            ) : (
              <div key={i} className="chat__msg chat__msg--user">
                {m.content}
              </div>
            )
          )}
          {sending && (
            <div className="chat__row">
              <img className="chat__avatar" src={avatar} alt="Sam" />
              <div className="chat__msg chat__msg--assistant chat__typing" aria-label="Typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          {error && (
            <div className="chat__row">
              <img className="chat__avatar" src={avatar} alt="Sam" />
              <div className="chat__msg chat__msg--assistant chat__err" role="alert">
                Something broke on my end. Try again, or reach me at samydavidjames@gmail.com.
              </div>
            </div>
          )}
        </div>

        <div className="chat__inputrow">
          <textarea
            ref={inputRef}
            className="chat__input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a message..."
            rows={1}
          />
          <button className="chat__send" onClick={send} disabled={sending || !input.trim()}>
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatWidget
