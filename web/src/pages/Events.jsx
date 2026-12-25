import {
  ArrowUp,
  GitPullRequest,
  CircleAlert,
  Star,
  GitFork,
  Plus,
  Trash2,
  Tag,
  MessageSquare,
  CheckCheck,
  UserPlus,
  Zap,
} from 'lucide-react'
import '../Styles/Pages.css'

export default function Events({ data }) {
  const events = data.allEvents || []

  const getEventStyle = (type) => {
    switch (type) {
      case 'Push': return { Icon: ArrowUp, color: '#10b981' }
      case 'PRs': return { Icon: GitPullRequest, color: '#6366f1' }
      case 'Issues': return { Icon: CircleAlert, color: '#f59e0b' }
      case 'Stars': return { Icon: Star, color: '#eab308' }
      case 'Forks': return { Icon: GitFork, color: '#14b8a6' }
      case 'Created': return { Icon: Plus, color: '#8b5cf6' }
      case 'Deleted': return { Icon: Trash2, color: '#ef4444' }
      case 'Releases': return { Icon: Tag, color: '#f97316' }
      case 'Issue Comments': return { Icon: MessageSquare, color: '#3b82f6' }
      case 'PR Reviews': return { Icon: CheckCheck, color: '#06b6d4' }
      case 'Members': return { Icon: UserPlus, color: '#8b5cf6' }
      default: return { Icon: Zap, color: '#a855f7' }
    }
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Recent Activity Events</h2>
      <div className="card list-card">
        {events.map((e, i) => {
          const style = getEventStyle(e.name)
          return (
            <div key={i} className="list-item">
              <div className="event-icon" style={{ background: style.color + '20', color: style.color }}>
                <style.Icon size={16} style={{ color: style.color }} />
              </div>
              <div className="list-content">
                <h4>{e.name}</h4>
                <p>Total {e.value.toLocaleString()} events recorded in this category.</p>
              </div>
              <div className="list-time">Recent</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}