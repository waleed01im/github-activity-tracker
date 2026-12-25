import { useState, useEffect, useRef } from 'react'
import {
  Star,
  GitFork,
  GitCommitHorizontal,
  GitPullRequest,
  Users,
  ChartColumn,
  ChartLine,
  ChartScatter,
  CalendarCheck,
  CalendarDays,
  Clock,
  Zap,
  Timer,
  Code,
  Layers,
} from 'lucide-react'
import useTheme from './hooks/usetheme'
import loadVideo from './assets/loading.webm'

// Components
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Footer from './components/footer'
import KpiCard from './components/KpiCard'
import DonutCard from './components/DonutCard'
import TrendCard from './components/TrendCard'
import BarCard from './components/BarCard'
import ContributorsCard from './components/ContributorsCard'
import ContributionHeatmap from './components/ComponenetHeatMap'
import MultiLineCard from './components/MultiLineCard'
import ScatterCard from './components/ScatterCard'
import HorizontalBarCard from './components/HorizontalBarCard'

// Pages
import Repositories from './pages/Repositories.jsx'
import Contributors from './pages/Contributors.jsx'
import PullRequests from './pages/PullRequests.jsx'
import Commits from './pages/Commits.jsx'
import Events from './pages/Events.jsx'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const KPI_ICONS = {
  'Total Commits': GitCommitHorizontal,
  'Total PRs': GitPullRequest,
  'Total Stars': Star,
  'Total Forks': GitFork,
  Contributors: Users,
}

// ---- Cache Helpers ----
function readCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full ya unavailable ho to ignore karein
  }
}

export default function App() {
  const [theme, setTheme] = useTheme()
  const [tab, setTab] = useState('Dashboard')

  const [selectedRepo, setSelectedRepo] = useState('All')
  const [selectedDays, setSelectedDays] = useState('all')
  const [allRepos, setAllRepos] = useState([])

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const [initialLoad, setInitialLoad] = useState(true)
  const initialLoadRef = useRef(true)

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      const cacheKey = `dash_cache_${selectedRepo}_${selectedDays}`
      const cached = readCache(cacheKey)
      const isDefaultView = selectedRepo === 'All' && selectedDays === 'all'

      if (cached) {
        setData(cached.data)
        if (selectedRepo === 'All' && cached.data?.allRepositories) {
          setAllRepos(cached.data.allRepositories)
        }
        if (!initialLoadRef.current) setLoading(false)
      } else {
        setLoading(true)
      }

      try {
        const versionRes = await fetch(`${API}/api/version`)
        if (!versionRes.ok) throw new Error('Version API Error')
        const { updated_at } = await versionRes.json()
        if (cancelled) return

        if (cached && updated_at && cached.version === updated_at) return

        setLoading(true)

        let url = `${API}/api/dashboard?repo=${selectedRepo}&days=${selectedDays}`
        if (isDefaultView) url += `&client_version=${updated_at}`

        const response = await fetch(url)
        if (!response.ok) throw new Error('API Error')
        const result = await response.json()
        if (cancelled) return

        writeCache(cacheKey, { version: updated_at, data: result })
        setData(result)
        if (isDefaultView && result.allRepositories) setAllRepos(result.allRepositories)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setInitialLoad(false)
          initialLoadRef.current = false
        }
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData()
    return () => {
      cancelled = true
    }
  }, [selectedRepo, selectedDays])

  function toggleTheme() {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  if (loading && initialLoad) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: 'var(--bg)',
        }}
      >
        <video src={loadVideo} width={150} height={150} autoPlay loop muted playsInline />
      </div>
    )
  }

  if (!data && !loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: 'var(--bg)',
        }}
      >
        <h2>Failed to load data. Please check FastAPI server.</h2>
      </div>
    )
  }

  return (
    <div className="layout">
      <Sidebar tab={tab} setTab={setTab} />

      <div className="main">
        <Header
          theme={theme}
          toggleTheme={toggleTheme}
          repos={allRepos}
          selectedRepo={selectedRepo}
          setSelectedRepo={setSelectedRepo}
          selectedDays={selectedDays}
          setSelectedDays={setSelectedDays}
        />

        <main className="content" style={{ position: 'relative' }}>
          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                paddingTop: '25vh',
                zIndex: 50,
                backdropFilter: 'blur(3px)',
                backgroundColor: 'rgba(128, 128, 128, 0.15)',
              }}
            >
              <video src={loadVideo} width={120} height={120} autoPlay loop muted playsInline />
            </div>
          )}

          {data && (
            <>
              {tab === 'Dashboard' && (
                <>
                  <div className="kpi-row">
                    {data.kpis.map((k) => {
                      const IconComponent = KPI_ICONS[k.label] || ChartColumn
                      return (
                        <KpiCard
                          key={k.label}
                          {...k}
                          icon={<IconComponent size={22} />}
                        />
                      )
                    })}
                  </div>

                  <div className="row row-full">
                    <ContributionHeatmap
                      title="Contribution Activity"
                      data={data.heatmap || {}}
                      icon={<CalendarCheck size={18} style={{ color: '#10b981' }} />}
                    />
                  </div>

                  <div className="row row01">
                    <MultiLineCard
                      title="Weekly Activity"
                      labels={data.weeklyActivity?.labels || []}
                      datasets={data.weeklyActivity?.datasets || []}
                      icon={<ChartLine size={18} style={{ color: '#6366f1' }} />}
                    />
                    <DonutCard
                      title="PR Status Distribution"
                      centerLabel="Total PRs"
                      items={data.prStatus || []}
                      icon={<GitPullRequest size={18} style={{ color: '#14b8a6' }} />}
                    />
                  </div>

                  <div className="row row02">
                    <DonutCard
                      title="Activity by Category"
                      centerLabel="Commits"
                      items={data.categories || []}
                      icon={<Layers size={18} style={{ color: '#10b981' }} />}
                    />
                    <ScatterCard
                      title="Repository Engagement Matrix"
                      data={data.repoEngagement || []}
                      icon={<ChartScatter size={18} style={{ color: '#f59e0b' }} />}
                    />
                  </div>

                  <div className="row row03">
                    <BarCard
                      title="Weekday Pattern"
                      labels={data.weekday?.labels || []}
                      values={data.weekday?.values || []}
                      color="#3b3ef5"
                      rotate={30}
                      icon={<CalendarDays size={18} style={{ color: '#6366f1' }} />}
                    />
                    <TrendCard
                      title="Hour Pattern (PKT)"
                      labels={data.hours?.labels || []}
                      values={data.hours?.values || []}
                      showline={false}
                      color="#14b8a6"
                      icon={<Clock size={18} style={{ color: '#3b82f6' }} />}
                    />
                    <ContributorsCard items={data.contributors || []} />
                    <DonutCard
                      title="Event Types"
                      centerLabel="Events"
                      items={data.events || []}
                      height={130}
                      width={130}
                      compact
                      icon={<Zap size={18} style={{ color: '#a855f7' }} />}
                    />
                  </div>

                  <div className="row row04">
                    <BarCard
                      title="PR Merge Time"
                      big={data.mergeTime?.median || '0h'}
                      bigLabel="Median Time"
                      labels={data.mergeTime?.labels || []}
                      values={data.mergeTime?.values || []}
                      color="#30dfca"
                      icon={<Timer size={18} style={{ color: '#6366f1' }} />}
                    />
                    <HorizontalBarCard
                      title="Top Languages by Repositories"
                      color="#3b3ef5"
                      labels={data.topLanguages?.map((l) => l.name) || []}
                      values={data.topLanguages?.map((l) => l.value) || []}
                      icon={<Code size={18} style={{ color: '#6366f1' }} />}
                    />
                  </div>
                </>
              )}

              {tab === 'Repositories' && <Repositories data={data} />}
              {tab === 'Contributors' && <Contributors data={data} />}
              {tab === 'Pull Requests' && <PullRequests data={data} />}
              {tab === 'Commits' && <Commits data={data} />}
              {tab === 'Events' && <Events data={data} />}
            </>
          )}
        </main>

        <Footer />
      </div>
    </div>
  )
}