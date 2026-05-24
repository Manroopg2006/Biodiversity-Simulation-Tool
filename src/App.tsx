import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import HomePage from '@/pages/HomePage'
import PlanInputPage from '@/pages/PlanInputPage'
import Visualize from '@/pages/Visualize'
import DisclaimerPage from '@/pages/DisclaimerPage'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/plan" element={<PlanInputPage />} />
        <Route path="/visualize" element={<Visualize />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
