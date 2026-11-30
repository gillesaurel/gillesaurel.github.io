import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { translations } from '../i18n/translations.js'
import { useTheme } from '../ThemeContext.jsx'
import { projects } from '../data/projects.js'
import Game from './Game.jsx'

function EditorBarIcons() {
  return (
    <div className="editor-bar-icons" aria-hidden="true">
      <span className="editor-icon-btn">
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="8" cy="8" r="2" />
          <path d="M8 1.6v1.5M8 12.9v1.5M14.4 8h-1.5M3.1 8H1.6M12.4 3.6l-1.05 1.05M4.65 11.35l-1.05 1.05M12.4 12.4l-1.05-1.05M4.65 4.65 3.6 3.6" />
        </svg>
      </span>
      <span className="editor-icon-btn">
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="8" cy="8" r="6" />
          <path d="M8 7.2v3.6" />
          <circle cx="8" cy="5.1" r="0.15" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="editor-icon-btn">
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2.3" y="4.6" width="7.3" height="7.3" rx="1" />
          <path d="M6 4.6V2.9a1 1 0 0 1 1-1h5.1a1 1 0 0 1 1 1V8a1 1 0 0 1-1 1h-1.5" />
        </svg>
      </span>
    </div>
  )
}

function formatClock(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function EditorStatusBar() {
  const [clock, setClock] = useState(() => formatClock(new Date()))

  useEffect(() => {
    const id = setInterval(() => {
      setClock(formatClock(new Date()))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="editor-status">
      <span className="editor-status-group">
        <svg className="editor-status-icon" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
          <path d="M1.8 4.3c0-.66.54-1.2 1.2-1.2h2.9l1.15 1.4h5.95c.66 0 1.2.54 1.2 1.2v6c0 .66-.54 1.2-1.2 1.2H3c-.66 0-1.2-.54-1.2-1.2V4.3Z" />
        </svg>
        <span className="editor-status-path">~/portfolio</span>
      </span>
      <span className="editor-status-group">
        <svg className="editor-status-icon git" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <circle cx="4.2" cy="3.4" r="1.5" />
          <circle cx="4.2" cy="12.6" r="1.5" />
          <circle cx="11.6" cy="7.6" r="1.5" />
          <path d="M4.2 4.9v6.2M4.2 7.6c0-1.5 1.25-2.7 2.75-2.7h3.05" />
        </svg>
        <span className="editor-status-branch">main</span>
      </span>
      <span className="editor-status-group editor-status-right">
        <svg className="editor-status-check" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.8 8.4 5.6 11.2 13.2 3.6" />
        </svg>
        <span className="editor-status-clock">{clock}</span>
      </span>
    </div>
  )
}

function CodeSnippet({ code }) {
  return (
    <div className="terminal-code">
      <div className="terminal-code-tab">{code.tab}</div>
      <div className="terminal-code-body">
        <span className="k">data class</span> <span className="t">{code.className}</span>({'\n'}
        {'    '}<span className="k">val</span> {code.fields.nom}: <span className="t">String</span> = <span className="s">"{code.name}"</span>,{'\n'}
        {'    '}<span className="k">val</span> {code.fields.programme}: <span className="t">String</span> = <span className="s">"{code.program}"</span>,{'\n'}
        {'    '}<span className="k">val</span> {code.fields.cegep}: <span className="t">String</span> = <span className="s">"{code.school}"</span>,{'\n'}
        {'    '}<span className="k">val</span> {code.fields.stack}: <span className="t">List</span>&lt;<span className="t">String</span>&gt; = <span className="t">listOf</span>({'\n'}
        {'        '}<span className="s">"Kotlin"</span>, <span className="s">"Unity"</span>, <span className="s">"PHP"</span>,{'\n'}
        {'        '}<span className="s">"Angular"</span>, <span className="s">"Spring Boot"</span>{'\n'}
        {'    '}),{'\n'}
        {'    '}<span className="k">val</span> {code.fields.disponible}: <span className="t">Boolean</span> = <span className="k">true</span> <span className="c">{code.comment}</span>{'\n'}
        )
      </div>
    </div>
  )
}

function Line({ line }) {
  if (line.type === 'input') {
    return (
      <div className="terminal-line is-input">
        <span className="prompt">{line.prompt}</span> {line.text}
      </div>
    )
  }
  if (line.type === 'node') {
    return <div className="terminal-line">{line.node}</div>
  }
  if (line.href) {
    return (
      <div className="terminal-line">
        <a className="terminal-output-link" href={line.href} target="_blank" rel="noopener noreferrer">{line.text}</a>
      </div>
    )
  }
  return <div className="terminal-line">{line.text}</div>
}

export default function Terminal() {
  const { lang, t, toggleLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const term = t.hero.terminal

  const [lines, setLines] = useState(() => term.intro.map((text) => ({ type: 'output', text })))
  const [value, setValue] = useState('')
  const [cmdHistory, setCmdHistory] = useState([])
  const [historyPos, setHistoryPos] = useState(null)
  const [mode, setMode] = useState('terminal')
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const didMountRef = useRef(false)

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [lines])

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }
    if (mode === 'terminal') inputRef.current?.focus()
  }, [mode])

  function exitGame(score) {
    setMode('terminal')
    print(term.game.exitMessage(Math.max(0, Math.floor(score))))
  }

  function print(text, href) {
    setLines((prev) => [...prev, { type: 'output', text, href }])
  }

  function printNode(node) {
    setLines((prev) => [...prev, { type: 'node', node }])
  }

  function runCommand(raw) {
    const cmd = raw.trim()
    setLines((prev) => [...prev, { type: 'input', text: cmd, prompt: term.prompt }])
    if (!cmd) return

    setCmdHistory((prev) => [...prev, cmd])
    setHistoryPos(null)

    const name = cmd.toLowerCase().split(/\s+/)[0]

    switch (name) {
      case 'help':
        term.help.forEach((l) => print(l))
        break
      case 'whoami':
        print(term.whoami)
        break
      case 'skills':
        Object.values(t.skills.groups).forEach((group) => {
          print(`${group.title}: ${group.chips.join(', ')}`)
        })
        break
      case 'projects':
      case 'ls':
        projects.forEach((p) => print(`${p.title} — ${p.kind[lang]}`))
        print(term.projectsHint)
        break
      case 'contact':
        print('gillesaurel17@gmail.com', 'mailto:gillesaurel17@gmail.com')
        print('github.com/gillesaurel', 'https://github.com/gillesaurel')
        break
      case 'github':
        window.open('https://github.com/gillesaurel', '_blank', 'noopener')
        print(term.openingGithub)
        break
      case 'theme': {
        const wasDark = theme === 'dark'
        toggleTheme()
        print(wasDark ? term.themeLight : term.themeDark)
        break
      }
      case 'lang': {
        const newLang = lang === 'fr' ? 'en' : 'fr'
        toggleLang()
        print(translations[newLang].hero.terminal.langSwitched)
        break
      }
      case 'clear':
        setLines([])
        return
      case 'date':
        print(new Date().toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA'))
        break
      case 'pwd':
        print('/home/gilles/portfolio')
        break
      case 'sudo':
        print(term.sudo)
        break
      case 'play':
      case 'jouer':
        term.game.intro.forEach((l) => print(l))
        setMode('game')
        break
      case 'code':
      case 'old':
        printNode(<CodeSnippet code={term.code} />)
        break
      case 'cat': {
        const target = cmd.split(/\s+/).slice(1).join(' ').trim().toLowerCase()
        if (target === 'stagiaire.kt' || target === 'intern.kt') {
          printNode(<CodeSnippet code={term.code} />)
        } else if (target) {
          print(term.catNotFound(target))
        } else {
          print(term.catUsage)
        }
        break
      }
      default:
        print(term.unknown(cmd))
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      runCommand(value)
      setValue('')
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (cmdHistory.length === 0) return
      setHistoryPos((prev) => {
        const next = prev === null ? cmdHistory.length - 1 : Math.max(0, prev - 1)
        setValue(cmdHistory[next])
        return next
      })
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHistoryPos((prev) => {
        if (prev === null) return null
        const next = prev + 1
        if (next >= cmdHistory.length) {
          setValue('')
          return null
        }
        setValue(cmdHistory[next])
        return next
      })
    }
  }

  return (
    <div className="editor" onClick={() => { if (mode === 'terminal') inputRef.current?.focus() }}>
      <div className="editor-bar">
        <span className="dot r"></span><span className="dot y"></span><span className="dot g"></span>
        <span className="editor-tab">{term.tabName}</span>
        <EditorBarIcons />
      </div>
      {mode === 'game' ? (
        <Game onExit={exitGame} t={term.game} />
      ) : (
        <div className="editor-body terminal-body" ref={bodyRef}>
          {lines.map((line, i) => (
            <Line line={line} key={i} />
          ))}
          <div className="terminal-input-row">
            <span className="prompt">{term.prompt}</span>
            <input
              ref={inputRef}
              className="terminal-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Terminal interactif"
            />
          </div>
        </div>
      )}
      <EditorStatusBar />
    </div>
  )
}
