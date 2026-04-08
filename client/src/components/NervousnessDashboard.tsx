import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

interface SessionData {
  id: string;
  date: string;
  nervousnessScore: number;
  truthConfidence: number;
  clientName: string;
  caseType: string;
}

interface ClientStats {
  id: string;
  name: string;
  totalSessions: number;
  avgNervousness: number;
  improvement: number;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function NervousnessDashboard() {
  const { token, user } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [clientStats, setClientStats] = useState<ClientStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTimeRange, setSelectedTimeRange] = useState('30');
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalClients: 0,
    avgNervousness: 0,
    avgConfidence: 0,
    improvement: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, [selectedTimeRange]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Fetch interviews
      const response = await fetch(`${API_URL}/api/interviews`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        const processedSessions: SessionData[] = result.data
          .filter((interview: any) => interview.nervousnessScore)
          .map((interview: any) => ({
            id: interview.id,
            date: interview.completedAt || interview.createdAt,
            nervousnessScore: Math.round((interview.nervousnessScore?.overallScore || 0) * 100),
            truthConfidence: Math.round((1 - (interview.nervousnessScore?.overallScore || 0.5)) * 100),
            clientName: `${interview.client?.firstName || ''} ${interview.client?.lastName || ''}`,
            caseType: interview.client?.caseType || 'Unknown',
          }))
          .sort((a: SessionData, b: SessionData) => 
            new Date(a.date).getTime() - new Date(b.date).getTime()
          );

        setSessions(processedSessions);

        // Calculate stats
        const totalSessions = processedSessions.length;
        const uniqueClients = new Set(result.data.map((i: any) => i.clientId)).size;
        const avgNervousness = totalSessions > 0 
          ? Math.round(processedSessions.reduce((acc, s) => acc + s.nervousnessScore, 0) / totalSessions)
          : 0;
        const avgConfidence = totalSessions > 0
          ? Math.round(processedSessions.reduce((acc, s) => acc + s.truthConfidence, 0) / totalSessions)
          : 0;

        // Calculate improvement (compare first half vs second half)
        let improvement = 0;
        if (totalSessions >= 4) {
          const mid = Math.floor(totalSessions / 2);
          const firstHalf = processedSessions.slice(0, mid);
          const secondHalf = processedSessions.slice(mid);
          const firstNervousness = firstHalf.reduce((acc, s) => acc + s.nervousnessScore, 0) / firstHalf.length;
          const secondNervousness = secondHalf.reduce((acc, s) => acc + s.nervousnessScore, 0) / secondHalf.length;
          improvement = Math.round((firstNervousness - secondNervousness));
        }

        setStats({
          totalSessions,
          totalClients: uniqueClients,
          avgNervousness,
          avgConfidence,
          improvement,
        });

        // Calculate client stats
        const clientMap = new Map<string, ClientStats>();
        processedSessions.forEach((session: SessionData) => {
          const existing = clientMap.get(session.clientName);
          if (existing) {
            existing.totalSessions++;
            existing.avgNervousness = Math.round(
              (existing.avgNervousness * (existing.totalSessions - 1) + session.nervousnessScore) / existing.totalSessions
            );
          } else {
            clientMap.set(session.clientName, {
              id: session.clientName,
              name: session.clientName,
              totalSessions: 1,
              avgNervousness: session.nervousnessScore,
              improvement: 0,
            });
          }
        });

        setClientStats(Array.from(clientMap.values()));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number, invert = false) => {
    if (invert) {
      if (score >= 70) return 'text-red-600';
      if (score >= 40) return 'text-yellow-600';
      return 'text-green-600';
    }
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 70) return 'bg-green-100 text-green-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  // Prepare chart data
  const trendData = sessions.map((s, index) => ({
    session: index + 1,
    date: new Date(s.date).toLocaleDateString(),
    nervousness: s.nervousnessScore,
    confidence: s.truthConfidence,
  }));

  const caseTypeData = sessions.reduce((acc: any[], session) => {
    const existing = acc.find(item => item.name === session.caseType);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: session.caseType, value: 1 });
    }
    return acc;
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h2 className="text-2xl font-bold mb-4 md:mb-0">📊 Interview Analytics</h2>
        
        <select
          value={selectedTimeRange}
          onChange={(e) => setSelectedTimeRange(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm"
        >
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
          <option value="365">Last Year</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Total Sessions</p>
          <p className="text-3xl font-bold text-primary-600">{stats.totalSessions}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Active Clients</p>
          <p className="text-3xl font-bold text-blue-600">{stats.totalClients}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Avg Nervousness</p>
          <p className={`text-3xl font-bold ${getScoreColor(stats.avgNervousness, true)}`}>
            {stats.avgNervousness}%
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Avg Confidence</p>
          <p className={`text-3xl font-bold ${getScoreColor(stats.avgConfidence)}`}>
            {stats.avgConfidence}%
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Improvement</p>
          <p className={`text-3xl font-bold ${stats.improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {stats.improvement >= 0 ? '+' : ''}{stats.improvement}%
          </p>
          <p className="text-xs text-gray-400">since first session</p>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">No Data Yet</h3>
          <p className="text-gray-600 mb-4">
            Start recording practice interviews to see analytics here.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Record Your First Interview
          </a>
        </div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Progress Over Time */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Progress Over Time</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="session" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="nervousness"
                      stroke="#ef4444"
                      name="Nervousness %"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="confidence"
                      stroke="#22c55e"
                      name="Confidence %"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2" />
                  <span className="text-sm text-gray-600">Nervousness</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2" />
                  <span className="text-sm text-gray-600">Confidence</span>
                </div>
              </div>
            </div>

            {/* Case Types */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Sessions by Case Type</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={caseTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {caseTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Client Performance */}
          <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
            <h3 className="text-lg font-semibold p-6 border-b">Client Performance</h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sessions</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Nervousness</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {clientStats.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {client.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {client.totalSessions}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreBg(100 - client.avgNervousness)}`}>
                          {client.avgNervousness}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="text-green-600">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Sessions Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <h3 className="text-lg font-semibold p-6 border-b">Recent Sessions</h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nervousness</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Confidence</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sessions.slice(-10).reverse().map((session) => (
                    <tr key={session.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {new Date(session.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {session.clientName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreBg(100 - session.nervousnessScore)}`}>
                          {session.nervousnessScore}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreBg(session.truthConfidence)}`}>
                          {session.truthConfidence}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="text-green-600">✓ Complete</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Tips Section */}
      <div className="mt-8 bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 Improvement Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-blue-800 mb-2">Reduce Nervousness</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Practice deep breathing before the interview</li>
              <li>• Maintain steady eye contact with the camera</li>
              <li>• Pause before answering questions</li>
              <li>• Use confident body language</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-blue-800 mb-2">Build Confidence</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Prepare answers to common questions</li>
              <li>• Speak slowly and clearly</li>
              <li>• Practice with mock interviews</li>
              <li>• Review your case documents thoroughly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
