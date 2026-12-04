import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'tostack/styles.css'
import '../styles.css'
import { Docs } from './Docs.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Docs />
  </StrictMode>,
)
