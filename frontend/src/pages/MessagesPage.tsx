import { Client } from '@stomp/stompjs';
import { Paperclip, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api, webSocketUrl } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { StatusState } from '../components/StatusState';
import type { ChatMessage, ConversationSummary, DirectoryUser } from '../types';

export function MessagesPage() {
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [directory, setDirectory] = useState<DirectoryUser[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const [recipientId, setRecipientId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  const selected = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedId) ?? null,
    [conversations, selectedId],
  );

  const loadConversations = useCallback(async () => {
    if (!token) return;
    const [items, users] = await Promise.all([api.conversations(token), api.messageDirectory(token)]);
    setConversations(items);
    setDirectory(users);
    setSelectedId((current) => current && items.some((item) => item.id === current) ? current : items[0]?.id ?? '');
  }, [token]);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!token || !conversationId) return;
    const result = await api.conversationMessages(token, conversationId);
    setMessages(result);
    const unread = result.filter((message) => message.senderId !== user?.id && !message.readAt);
    await Promise.all(unread.map((message) => api.markMessageRead(token, message.id)));
  }, [token, user?.id]);

  useEffect(() => {
    setLoading(true);
    setError('');
    loadConversations()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Conversations could not be loaded'))
      .finally(() => setLoading(false));
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    loadMessages(selectedId).catch((cause: unknown) =>
      setError(cause instanceof Error ? cause.message : 'Messages could not be loaded'));
  }, [loadMessages, selectedId]);

  useEffect(() => {
    if (!token) return;
    const client = new Client({
      brokerURL: webSocketUrl,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        setSocketConnected(true);
        client.subscribe('/user/queue/messages', (frame) => {
          const incoming = JSON.parse(frame.body) as ChatMessage;
          void loadConversations().catch((cause: unknown) =>
            setError(cause instanceof Error ? cause.message : 'Conversation updates could not be loaded'));
          if (incoming.conversationId === selectedIdRef.current) {
            void loadMessages(selectedIdRef.current).catch((cause: unknown) =>
              setError(cause instanceof Error ? cause.message : 'Message updates could not be loaded'));
          }
        });
        client.subscribe('/user/queue/notifications', () => {
          void loadConversations().catch((cause: unknown) =>
            setError(cause instanceof Error ? cause.message : 'Unread counts could not be loaded'));
        });
      },
      onWebSocketClose: () => setSocketConnected(false),
      onStompError: () => setError('Live messaging is unavailable. Reconnecting…'),
    });
    client.activate();
    return () => {
      void client.deactivate();
      setSocketConnected(false);
    };
  }, [token, loadConversations, loadMessages]);

  async function startPrivateConversation() {
    if (!token || !recipientId) return;
    setError('');
    try {
      const conversation = await api.openConversation(token, recipientId);
      await loadConversations();
      setSelectedId(conversation.id);
      setRecipientId('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Conversation could not be opened');
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!token || !selectedId || (!body.trim() && !attachment)) return;
    setError('');
    try {
      const sent = await api.sendMessage(token, selectedId, body, attachment ?? undefined);
      setMessages((items) => [...items, sent]);
      setBody('');
      setAttachment(null);
      if (attachmentInput.current) attachmentInput.current.value = '';
      await loadConversations();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Message could not be sent');
    }
  }

  async function downloadAttachment(message: ChatMessage) {
    if (!token || !message.attachmentId || !message.attachmentName) return;
    try {
      const blob = await api.messageAttachment(token, message.attachmentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = message.attachmentName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Attachment could not be downloaded');
    }
  }

  if (loading) return <StatusState loading />;
  if (error && !conversations.length) return <StatusState message={error} onRetry={() => void loadConversations()} />;

  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">Private and team conversations</p>
          <h1>Messages</h1>
          <p className="muted">{socketConnected ? 'Live updates connected' : 'Reconnecting to live updates…'}</p>
        </div>
        <div className="message-new">
          <select aria-label="Start a private conversation" value={recipientId} onChange={(event) => setRecipientId(event.target.value)}>
            <option value="">Choose a colleague</option>
            {directory.map((person) => <option key={person.id} value={person.id}>{person.displayName}</option>)}
          </select>
          <button type="button" className="button button-secondary" disabled={!recipientId} onClick={() => void startPrivateConversation()}>
            Start private chat
          </button>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="messages-layout">
        <aside className="messages-list panel" aria-label="Conversations">
          <h2>Conversations</h2>
          {conversations.map((conversation) => (
            <button
              type="button"
              key={conversation.id}
              className={`conversation-item${selectedId === conversation.id ? ' conversation-selected' : ''}`}
              onClick={() => setSelectedId(conversation.id)}
            >
              <strong>{conversation.kind === 'GENERAL' ? conversation.name : conversation.otherUserName}</strong>
              <span>{conversation.lastMessage ?? 'No messages yet'}</span>
              {conversation.unreadCount > 0 && <b>{conversation.unreadCount}</b>}
            </button>
          ))}
        </aside>
        <section className="message-thread panel">
          <h2>{selected?.kind === 'GENERAL' ? selected.name : selected?.otherUserName ?? 'Select a conversation'}</h2>
          <div className="message-history" aria-live="polite">
            {messages.map((message, index) => {
              const previous = messages[index - 1];
              const day = new Date(message.sentAt).toLocaleDateString();
              const previousDay = previous ? new Date(previous.sentAt).toLocaleDateString() : '';
              return (
                <div key={message.id}>
                  {day !== previousDay && <p className="message-day">{day}</p>}
                  <article className={`chat-message${message.senderId === user?.id ? ' chat-message-own' : ''}`}>
                    <strong>{message.senderId === user?.id ? 'You' : message.senderName}</strong>
                    <p>{message.body}</p>
                    {message.attachmentId && <button type="button" className="attachment-link" onClick={() => void downloadAttachment(message)}><Paperclip size={13} /> {message.attachmentName}</button>}
                    <small>{new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {message.senderId === user?.id && (message.readAt ? ' · Read' : message.deliveredAt ? ' · Delivered' : ' · Sent')}
                    </small>
                  </article>
                </div>
              );
            })}
          </div>
          <form className="message-compose" onSubmit={(event) => void send(event)}>
            <input aria-label="Message" value={body} maxLength={4000} onChange={(event) => setBody(event.target.value)} placeholder="Write a message…" disabled={!selectedId} />
            <label className="attachment-picker" title="Attach an image or PDF/Office file">
              <Paperclip size={16} />
              <input ref={attachmentInput} type="file" accept="image/png,image/jpeg,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} disabled={!selectedId} />
            </label>
            <button type="submit" className="button button-primary" disabled={!selectedId || (!body.trim() && !attachment)}><Send size={15} /> Send</button>
          </form>
          {attachment && <small className="muted">Attached: {attachment.name}</small>}
        </section>
      </section>
    </div>
  );
}
