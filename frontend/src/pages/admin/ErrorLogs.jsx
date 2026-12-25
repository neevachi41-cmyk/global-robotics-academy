import React, { useEffect, useState } from 'react';
import { errorsAPI } from '../../services/api';
import { useToast } from '../../components/ToastProvider.jsx';
import './shared.css';

const ErrorLogs = () => {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await errorsAPI.getAll();
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error('Failed to load error logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleResolve = async (id) => {
    try {
      const res = await errorsAPI.resolve(id);
      setLogs((prev) => prev.map((l) => (l._id === id ? res.data : l)));
      toast.success('Error marked as resolved.');
    } catch {
      toast.error('Could not resolve error.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await errorsAPI.delete(id);
      setLogs((prev) => prev.filter((l) => l._id !== id));
      toast.info('Error log removed.');
    } catch {
      toast.error('Could not delete error log.');
    }
  };

  const handleClearResolved = async () => {
    try {
      await errorsAPI.clearResolved();
      setLogs((prev) => prev.filter((l) => l.status !== 'resolved'));
      toast.success('Cleared all resolved errors.');
    } catch {
      toast.error('Failed to clear resolved errors.');
    }
  };

  const openCount = logs.filter((l) => l.status === 'open').length;

  if (loading) return <div className="admin-loading">Loading error tracking logs...</div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2>Error Tracking &amp; Monitoring</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
            Frontend crashes and backend 500 errors are captured automatically before users report them. Open issues:{' '}
            <strong style={{ color: openCount > 0 ? '#dc2626' : '#16a34a' }}>{openCount}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={loadLogs}>
            🔄 Refresh
          </button>
          <button type="button" className="btn-delete" onClick={handleClearResolved}>
            🧹 Clear Resolved
          </button>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Source</th>
              <th>Error Message</th>
              <th>Count</th>
              <th>Last Seen</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <React.Fragment key={log._id}>
                <tr>
                  <td>
                    <span
                      className={`status-badge ${log.source === 'backend' ? 'inactive' : 'active'}`}
                      style={{ textTransform: 'uppercase', fontSize: '0.72rem' }}
                    >
                      {log.source}
                    </span>
                  </td>
                  <td>
                    <strong style={{ display: 'block', color: '#0f172a' }}>{log.message}</strong>
                    {log.url && (
                      <small style={{ color: '#64748b', wordBreak: 'break-all' }}>{log.url}</small>
                    )}
                  </td>
                  <td><strong>{log.count}x</strong></td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                    {new Date(log.lastOccurredAt || log.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <span className={`status-badge ${log.status === 'resolved' ? 'active' : 'inactive'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {log.stack && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setExpandedId(expandedId === log._id ? null : log._id)}
                        style={{ padding: '5px 10px', marginRight: '6px', fontSize: '0.8rem' }}
                      >
                        {expandedId === log._id ? 'Hide Stack' : 'Stack'}
                      </button>
                    )}
                    {log.status !== 'resolved' && (
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => handleResolve(log._id)}
                      >
                        ✓ Resolve
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDelete(log._id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
                {expandedId === log._id && log.stack && (
                  <tr>
                    <td colSpan="6" style={{ background: '#0f172a', color: '#e2e8f0', padding: '14px' }}>
                      <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.78rem', overflowX: 'auto' }}>
                        {log.stack}
                      </pre>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#16a34a', fontWeight: 600 }}>
                  ✓ No errors recorded. Everything is running cleanly!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ErrorLogs;
