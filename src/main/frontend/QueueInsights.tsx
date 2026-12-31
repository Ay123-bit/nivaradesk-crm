import { useEffect, useState } from 'react';

type Ticket = {
  id: number;
  subject: string;
  priority: string;
  status: string;
};

declare global {
  interface Window {
    supportDeskApiFetch?: (input: string, init?: RequestInit) => Promise<Response>;
  }
}

export function QueueInsights() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [message, setMessage] = useState('Loading today’s queue…');

  useEffect(() => {
    const api = window.supportDeskApiFetch ?? fetch;
    void api('/api/tickets')
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load issue queue.');
        const rows = (await response.json()) as Ticket[];
        setTickets(rows);
        setMessage('Queue loaded from the CRM.');
      })
      .catch(() => setMessage('Sign in to load queue insights.'));
  }, []);

  const active = tickets.filter((ticket) => ticket.status !== 'Resolved');
  const urgent = active.filter((ticket) => ['High', 'Critical'].includes(ticket.priority));

  return (
    <section className="panel react-queue-panel" aria-labelledby="queue-insights-title">
      <div className="panel-heading">
        <div>
          <h2 id="queue-insights-title">Agent queue pulse</h2>
          <p>React view of open work that may need attention.</p>
        </div>
        <span className="framework-badge">React</span>
      </div>
      <div className="queue-pulse-metrics">
        <div><strong>{active.length}</strong><span>Active issues</span></div>
        <div className={urgent.length ? 'queue-urgent' : ''}><strong>{urgent.length}</strong><span>High priority</span></div>
      </div>
      <p className="framework-status" aria-live="polite">{message}</p>
      {urgent.slice(0, 3).map((ticket) => (
        <div className="queue-issue" key={ticket.id}>
          <span className="priority-dot" aria-hidden="true" />
          <span>{ticket.subject}</span>
          <small>{ticket.status}</small>
        </div>
      ))}
    </section>
  );
}
