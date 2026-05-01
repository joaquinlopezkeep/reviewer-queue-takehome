import { Routes, Route } from 'react-router-dom'
import QueueView from './views/QueueView'
import DetailView from './views/DetailView'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<QueueView />} />
      <Route path="/items/:id" element={<DetailView />} />
    </Routes>
  )
}
