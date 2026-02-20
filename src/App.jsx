import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Landing from './screens/Landing'
import Login from './screens/Login'
import CityMap from './screens/CityMap'
import CivicQuests from './screens/CivicQuests'
import NarrativeFeed from './screens/NarrativeFeed'
import AttentionTracker from './screens/AttentionTracker'
import EthicsPanel from './screens/EthicsPanel'
import MissionBrief from './screens/MissionBrief'
import WarningBubble from './components/WarningBubble'
import PromotionModal from './components/PromotionModal'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { CityStateProvider } from './state/cityState'

const CITY_ROUTES = ['/city', '/missions', '/feed', '/attention', '/ethics']

function WarningBubbleGate() {
  const location = useLocation()
  if (!CITY_ROUTES.includes(location.pathname)) return null
  return <WarningBubble />
}

function App() {
  return (
    <AuthProvider>
      <CityStateProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/brief" element={<ProtectedRoute><MissionBrief /></ProtectedRoute>} />
            <Route path="/city" element={<ProtectedRoute><CityMap /></ProtectedRoute>} />
            <Route path="/missions" element={<ProtectedRoute><CivicQuests /></ProtectedRoute>} />
            <Route path="/feed" element={<ProtectedRoute><NarrativeFeed /></ProtectedRoute>} />
            <Route path="/attention" element={<ProtectedRoute><AttentionTracker /></ProtectedRoute>} />
            <Route path="/ethics" element={<ProtectedRoute><EthicsPanel /></ProtectedRoute>} />
          </Routes>
          <WarningBubbleGate />
          <PromotionModal />
        </BrowserRouter>
      </CityStateProvider>
    </AuthProvider>
  )
}

export default App
