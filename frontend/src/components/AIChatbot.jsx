import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleHelp, CircleX, MessageCircle, Minus, Send, Sparkles, X } from 'lucide-react';
import { sendAIChatMessage } from '../utils/aiChatService';

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hi! Welcome to OXRO. How can I help you today?',
};

const SUGGESTED_QUESTIONS = [
  'Find restaurants near me',
  'Where is my order?',
  'What offers are available?',
  'How can I contact support?',
];

const NOT_CONFIGURED_MESSAGE =
  "This assistant isn't connected to an AI service yet. Please use the OXRO website's contact details for help. Once connected, I can help with restaurants, menus, orders, delivery, payments and offers.";

function createMessage(role, content) {
  return { id: `${Date.now()}-${Math.random()}`, role, content };
}

export default function AIChatbot({ openRequest = 0 }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [isLauncherDismissed, setIsLauncherDismissed] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const controllerRef = useRef(null);
  const messageEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isTyping, isOpen, isMinimized]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const openChat = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setHasOpened(true);
    window.setTimeout(() => inputRef.current?.focus(), 100);
  };

  useEffect(() => {
    if (openRequest > 0) openChat();
  }, [openRequest]);

  const clearChat = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    setIsTyping(false);
    setErrorMessage('');
  };

  const sendMessage = async (value = input) => {
    const content = value.trim();
    if (!content || isTyping) return;

    const userMessage = createMessage('user', content);
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput('');
    setIsTyping(true);
    setErrorMessage('');

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const result = await sendAIChatMessage(
        conversation.map(({ role, content: messageContent }) => ({
          role,
          content: messageContent,
        })),
        { signal: controller.signal },
      );

      if (controller.signal.aborted) return;
      setMessages((current) => [
        ...current,
        createMessage('assistant', result.configured ? result.reply : NOT_CONFIGURED_MESSAGE),
      ]);
    } catch (error) {
      if (controller.signal.aborted) return;
      setErrorMessage(error instanceof Error ? error.message : 'Unable to reach the assistant. Please try again.');
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setIsTyping(false);
      }
    }
  };

  const content = (
    <div className="font-sans">
      <style>{`
        @keyframes oxro-chat-enter {
          from { opacity: 0; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
      {isOpen && (
        <section
          aria-label="OXRO AI assistant"
          style={{ animation: 'oxro-chat-enter 220ms cubic-bezier(0.2, 0.8, 0.2, 1) both' }}
          className={`fixed z-[80] flex flex-col overflow-hidden border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.24)] transition-all duration-200 ${
            isMinimized
              ? 'bottom-[calc(6.75rem_+_env(safe-area-inset-bottom))] right-4 h-[68px] w-[min(360px,calc(100vw-2rem))] rounded-2xl sm:bottom-24 sm:right-6'
              : 'inset-x-3 bottom-[calc(6.75rem_+_env(safe-area-inset-bottom))] h-[min(620px,calc(100dvh_-_8.25rem_-_env(safe-area-inset-bottom)))] rounded-[24px] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100dvh_-_8rem))] sm:w-[min(390px,calc(100vw-2rem))]'
          }`}
        >
          <header className="flex min-h-[68px] items-center justify-between gap-3 bg-[#12346b] px-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-100 shadow-md shadow-blue-950/20">
                <img src="/oxro-ai-robot.svg" alt="" className="h-9 w-9" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-extrabold tracking-tight">OXRO AI Assistant</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                  Here to help with your food orders
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {!isMinimized && (
                <button
                  type="button"
                  onClick={clearChat}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  aria-label="Clear chat"
                  title="Clear chat"
                >
                  <CircleX className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMinimized((value) => !value)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
                title={isMinimized ? 'Expand chat' : 'Minimize chat'}
              >
                {isMinimized ? <MessageCircle className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsMinimized(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                aria-label="Close chat"
                title="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {!isMinimized && (
            <>
              <div
                className="flex-1 space-y-4 overflow-y-auto bg-[#f7f8fb] px-4 py-5 sm:px-5"
                aria-live="polite"
                aria-relevant="additions text"
              >
                <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  <Sparkles className="h-3 w-3 text-blue-800" />
                  OXRO customer care
                </div>

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-end gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100">
                        <img src="/oxro-ai-robot.svg" alt="" className="h-7 w-7" />
                      </div>
                    )}
                    <p
                      className={`max-w-[84%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                        message.role === 'user'
                          ? 'rounded-br-md bg-[#2563eb] text-white'
                          : 'rounded-bl-md border border-slate-100 bg-white text-slate-700'
                      }`}
                    >
                      {message.content}
                    </p>
                  </div>
                ))}

                {messages.length === 1 && (
                  <div className="pt-1">
                    <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                      <CircleHelp className="h-3.5 w-3.5 text-blue-900" />
                      Popular questions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_QUESTIONS.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => sendMessage(question)}
                          disabled={isTyping}
                          className="rounded-full border border-blue-200 bg-white px-3 py-2 text-left text-[11px] font-semibold leading-snug text-blue-800 transition hover:border-blue-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isTyping && (
                  <div className="flex items-end gap-2" role="status" aria-label="Assistant is typing">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100">
                      <img src="/oxro-ai-robot.svg" alt="" className="h-7 w-7" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-100 bg-white px-4 py-3 shadow-sm">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <p role="alert" className="ml-9 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700">
                    {errorMessage}
                  </p>
                )}
                <div ref={messageEndRef} />
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage();
                }}
                className="border-t border-slate-100 bg-white p-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] sm:p-4"
              >
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 pl-3 transition focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Ask us anything..."
                    aria-label="Message the OXRO assistant"
                    maxLength={1000}
                    className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-sm transition hover:bg-[#1d4ed8] active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[10px] font-medium text-slate-400">OXRO AI · Customer support</p>
              </form>
            </>
          )}
        </section>
      )}

    </div>
  );

  // Floating launcher: fixed to the viewport (bottom-right) on every page and
  // while scrolling. Portaled to <body> so it never depends on the current
  // route's layout (e.g. pages without a <footer>).
  const launcher = !isOpen && !isLauncherDismissed && createPortal(
    <div
      style={{ animation: 'oxro-chat-enter 220ms cubic-bezier(0.2, 0.8, 0.2, 1) both' }}
      className="fixed bottom-[calc(1.5rem_+_env(safe-area-inset-bottom))] right-6 z-[80] h-16 w-16"
    >
      <button
        type="button"
        onClick={openChat}
        className="flex h-full w-full items-center justify-center rounded-full bg-[#f97316] text-white shadow-[0_10px_28px_rgba(249,115,22,0.38)] transition duration-200 hover:-translate-y-1 hover:bg-[#ea580c] hover:shadow-[0_14px_34px_rgba(249,115,22,0.45)] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
        aria-label="Open OXRO AI assistant"
      >
        <img src="/oxro-ai-robot.svg" alt="" className="h-12 w-12 sm:h-14 sm:w-14" />
        {!hasOpened && (
          <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#12346b]" aria-label="New assistant" />
        )}
      </button>
      <span className="absolute -left-2 -top-2 flex items-center gap-0.5 rounded-full bg-[#f97316] py-1 pl-2 pr-1 text-[9px] font-extrabold tracking-wide text-white shadow-md">
        OXRO AI
        <button
          type="button"
          onClick={() => setIsLauncherDismissed(true)}
          className="flex h-4 w-4 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          aria-label="Dismiss OXRO AI assistant"
          title="Dismiss OXRO AI assistant"
        >
          <X className="h-3 w-3" />
        </button>
      </span>
    </div>,
    document.body,
  );

  return (
    <>
      {createPortal(content, document.body)}
      {launcher}
    </>
  );
}
