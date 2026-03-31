import { useState, useRef, useCallback } from 'react'
import type { TerminalKeyEvent } from './core/types'
import TerminalKeyboard from './components/TerminalKeyboard'
import './App.css'

interface TermLine {
  id: number
  content: string
}

function formatEvent(e: TerminalKeyEvent): string {
  const mods: string[] = []
  if (e.ctrl) mods.push('Ctrl')
  if (e.alt) mods.push('Alt')
  if (e.shift) mods.push('Shift')
  if (e.meta) mods.push('Meta')
  const modStr = mods.length > 0 ? mods.join('+') + '+' : ''
  if (e.type === 'char') {
    const display = e.value === ' ' ? '␣' : e.value
    return modStr + display
  }
  return modStr + e.value
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [lines, setLines] = useState<TermLine[]>([{ id: 0, content: '$ ' }])
  const nextId = useRef(1)
  const termRef = useRef<HTMLDivElement>(null)

  const scrollBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (termRef.current) {
        termRef.current.scrollTop = termRef.current.scrollHeight
      }
    })
  }, [])

  const handleKeyEvent = useCallback((e: TerminalKeyEvent) => {
    setLines(prev => {
      const copy = [...prev]
      const last = { ...copy[copy.length - 1] }

      if (e.type === 'key' && e.value === 'Enter') {
        const newLine = { id: nextId.current++, content: '$ ' }
        return [...copy, newLine]
      }

      if (e.type === 'key' && e.value === 'Backspace') {
        if (last.content.length > 2) {
          last.content = last.content.slice(0, -1)
        }
        copy[copy.length - 1] = last
        return copy
      }

      if (e.type === 'key') {
        last.content += `[${formatEvent(e)}]`
        copy[copy.length - 1] = last
        scrollBottom()
        return copy
      }

      last.content += formatEvent(e)
      copy[copy.length - 1] = last
      scrollBottom()
      return copy
    })
    scrollBottom()
  }, [scrollBottom])

  return (
    <div className="app" data-theme={theme}>
      <div className="app-header">
        <span className="app-title">Terminal Keyboard Demo</span>
        <button
          className="theme-toggle"
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
      <div className="terminal" ref={termRef}>
        {lines.map(line => (
          <div key={line.id} className="terminal-line">{line.content}<span className="cursor">▊</span></div>
        ))}
      </div>
      <div className="keyboard-container">
        <TerminalKeyboard onKeyEvent={handleKeyEvent} theme={theme} />
      </div>
    </div>
  )
}
