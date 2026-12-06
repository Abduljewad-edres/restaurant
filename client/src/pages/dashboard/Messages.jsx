import { useEffect, useState } from 'react';
import { contactAPI } from '../../services/api';
import { formatDateTime } from '../../utils/helpers';
import { useSocket } from '../../context/SocketContext';
import {
  Mail, MailOpen, Trash2, Reply, CheckCheck,
  X, User, Clock, MessageSquare, Send,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Messages() {
  const [messages, setMessages]       = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading]         = useState(true);
  const [selected, setSelected]       = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [filterRead, setFilterRead]   = useState('');   // '' | 'true' | 'false'
  const [replyText, setReplyText]     = useState('');
  const [replying, setReplying]       = useState(false);
  const [deleting, setDeleting]       = useState(null);
  const { socket }                    = useSocket();

  const load = () => {
    setLoading(true);
    const params = filterRead !== '' ? { isRead: filterRead } : {};
    contactAPI.getAll(params)
      .then((r) => {
        setMessages(r.data.data);
        setUnreadCount(r.data.unreadCount);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterRead]);

  // Real-time new message notification
  useEffect(() => {
    if (!socket) return;
    socket.on('newContactMessage', (msg) => {
      setMessages((p) => [msg, ...p]);
      setUnreadCount((c) => c + 1);
      toast.success(`📬 New message from ${msg.name}`, { duration: 4000 });
    });
    return () => socket.off('newContactMessage');
  }, [socket]);

  const openMessage = async (msg) => {
    setSelected(msg);
    setReplyText('');
    setDetailLoading(true);
    try {
      const { data } = await contactAPI.get(msg._id);
      setSelected(data.data);
      // Update list to show as read
      setMessages((p) => p.map((m) => m._id === msg._id ? { ...m, isRead: true } : m));
      setUnreadCount((c) => (!msg.isRead ? Math.max(0, c - 1) : c));
    } catch { /* use cached data */ }
    finally { setDetailLoading(false); }
  };

  const handleMarkRead = async (id, isRead) => {
    try {
      await contactAPI.markRead(id, isRead);
      setMessages((p) => p.map((m) => m._id === id ? { ...m, isRead } : m));
      if (selected?._id === id) setSelected((m) => m ? { ...m, isRead } : m);
      setUnreadCount((c) => isRead ? Math.max(0, c - 1) : c + 1);
    } catch { toast.error('Failed'); }
  };

  const handleMarkAllRead = async () => {
    try {
      await contactAPI.markAllRead();
      setMessages((p) => p.map((m) => ({ ...m, isRead: true })));
      setUnreadCount(0);
      toast.success('All messages marked as read');
    } catch { toast.error('Failed'); }
  };

  const handleReply = async (id) => {
    if (!replyText.trim()) { toast.error('Please enter a reply'); return; }
    setReplying(true);
    try {
      const { data } = await contactAPI.reply(id, replyText);
      setSelected(data.data);
      setMessages((p) => p.map((m) => m._id === id ? { ...m, isReplied: true, isRead: true } : m));
      setReplyText('');
      toast.success('Reply saved successfully');
    } catch { toast.error('Failed to save reply'); }
    finally { setReplying(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message permanently?')) return;
    setDeleting(id);
    try {
      await contactAPI.delete(id);
      setMessages((p) => p.filter((m) => m._id !== id));
      if (selected?._id === id) setSelected(null);
      toast.success('Message deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(null); }
  };

  return (
    <div className="space-y-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-blue-50 rounded-2xl flex items-center justify-center">
            <MessageSquare size={22} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900">
              Messages
              {unreadCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-sm font-black px-2.5 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">{messages.length} total messages</p>
          </div>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors">
              <CheckCheck size={15} /> Mark All Read
            </button>
          )}
          <button onClick={load}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl transition-colors">
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { value: '',      label: 'All' },
          { value: 'false', label: `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}` },
          { value: 'true',  label: 'Read' },
        ].map((f) => (
          <button key={f.value} onClick={() => setFilterRead(f.value)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              filterRead === f.value
                ? 'bg-amber-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Main layout: list + detail */}
      <div className="flex gap-5" style={{ minHeight: '520px' }}>

        {/* ── Message list ── */}
        <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col ${selected ? 'hidden lg:flex lg:w-2/5' : 'flex-1'}`}>
          {loading ? (
            <div className="flex-1 flex items-center justify-center p-10">
              <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={28} className="text-gray-300" />
              </div>
              <p className="text-gray-500 font-semibold">No messages yet</p>
              <p className="text-gray-400 text-sm mt-1">Messages from visitors will appear here</p>
            </div>
          ) : (
            <div className="overflow-y-auto flex-1 divide-y divide-gray-50">
              {messages.map((msg) => (
                <button key={msg._id} onClick={() => openMessage(msg)}
                  className={`w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors ${
                    selected?._id === msg._id ? 'bg-amber-50 border-r-2 border-amber-500' : ''
                  } ${!msg.isRead ? 'bg-blue-50/40' : ''}`}>
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      !msg.isRead ? 'bg-amber-100' : 'bg-gray-100'
                    }`}>
                      <span className={`text-sm font-black ${!msg.isRead ? 'text-amber-700' : 'text-gray-500'}`}>
                        {msg.name?.[0]?.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm truncate ${!msg.isRead ? 'font-black text-gray-900' : 'font-semibold text-gray-700'}`}>
                          {msg.name}
                        </span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {!msg.isRead && (
                            <span className="w-2 h-2 bg-amber-500 rounded-full" />
                          )}
                          {msg.isReplied && (
                            <Reply size={11} className="text-green-500" />
                          )}
                        </div>
                      </div>
                      <p className={`text-xs truncate mt-0.5 ${!msg.isRead ? 'text-gray-700 font-semibold' : 'text-gray-500'}`}>
                        {msg.subject}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Clock size={10} />
                        {formatDateTime(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Message detail ── */}
        {selected ? (
          <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
            {detailLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {/* Detail header */}
                <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
                  <div className="flex-1 min-w-0 mr-4">
                    <h2 className="text-lg font-black text-gray-900 truncate">{selected.subject}</h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <User size={13} />
                        <span className="font-semibold text-gray-700">{selected.name}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Mail size={13} />
                        <a href={`mailto:${selected.email}`}
                          className="text-amber-600 hover:text-amber-700 font-semibold transition-colors">
                          {selected.email}
                        </a>
                      </span>
                      <span className="flex items-center gap-1 text-xs">
                        <Clock size={11} />
                        {formatDateTime(selected.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {selected.isRead ? (
                      <button onClick={() => handleMarkRead(selected._id, false)}
                        title="Mark as unread"
                        className="p-2 hover:bg-blue-50 hover:text-blue-600 text-gray-400 rounded-xl transition-colors">
                        <MailOpen size={17} />
                      </button>
                    ) : (
                      <button onClick={() => handleMarkRead(selected._id, true)}
                        title="Mark as read"
                        className="p-2 hover:bg-green-50 hover:text-green-600 text-gray-400 rounded-xl transition-colors">
                        <Mail size={17} />
                      </button>
                    )}
                    <button onClick={() => handleDelete(selected._id)}
                      disabled={deleting === selected._id}
                      title="Delete message"
                      className="p-2 hover:bg-red-50 hover:text-red-500 text-gray-400 rounded-xl transition-colors disabled:opacity-50">
                      {deleting === selected._id
                        ? <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin block" />
                        : <Trash2 size={17} />
                      }
                    </button>
                    <button onClick={() => setSelected(null)}
                      className="lg:hidden p-2 hover:bg-gray-100 text-gray-400 rounded-xl transition-colors">
                      <X size={17} />
                    </button>
                  </div>
                </div>

                {/* Status badges */}
                <div className="flex gap-2 px-6 py-3 border-b border-gray-50 flex-shrink-0">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                    selected.isRead ? 'bg-gray-100 text-gray-500' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {selected.isRead ? '✓ Read' : '● Unread'}
                  </span>
                  {selected.isReplied && (
                    <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-green-100 text-green-700">
                      ✓ Replied {selected.repliedAt ? `· ${formatDateTime(selected.repliedAt)}` : ''}
                    </span>
                  )}
                  {selected.user && (
                    <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-100 text-blue-700">
                      Registered User
                    </span>
                  )}
                </div>

                {/* Message body */}
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  {/* Original message */}
                  <div className="bg-gray-50 rounded-2xl p-5 mb-5">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3">Message</p>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">{selected.message}</p>
                  </div>

                  {/* Previous reply if exists */}
                  {selected.isReplied && selected.reply && (
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-5">
                      <div className="flex items-center gap-2 mb-3">
                        <Reply size={15} className="text-green-600" />
                        <p className="text-xs font-black text-green-700 uppercase tracking-wider">Your Reply</p>
                        {selected.repliedBy && (
                          <span className="text-xs text-green-600">— by {selected.repliedBy.name}</span>
                        )}
                      </div>
                      <p className="text-green-800 leading-relaxed whitespace-pre-wrap text-sm">{selected.reply}</p>
                    </div>
                  )}

                  {/* Reply box */}
                  <div className="border-t border-gray-100 pt-5">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-3">
                      {selected.isReplied ? 'Update Reply' : 'Write a Reply'}
                    </p>
                    <div className="flex flex-col gap-3">
                      <div className="relative">
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to ${selected.name}...`}
                          rows={4}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 hover:border-gray-300 transition-colors resize-none"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-400">
                          Reply will be saved and visible to your team
                        </p>
                        <button
                          onClick={() => handleReply(selected._id)}
                          disabled={replying || !replyText.trim()}
                          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                          {replying
                            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            : <Send size={14} />
                          }
                          {replying ? 'Saving...' : 'Save Reply'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* Empty state when no message selected */
          <div className="hidden lg:flex flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MailOpen size={28} className="text-gray-300" />
              </div>
              <p className="text-gray-500 font-semibold">Select a message to read</p>
              <p className="text-gray-400 text-sm mt-1">Click any message from the list</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
