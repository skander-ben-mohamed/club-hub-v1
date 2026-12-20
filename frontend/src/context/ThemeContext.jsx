import { createContext, useContext, useEffect, useState } from 'react'

// Étape 1 : le contexte, déclaré hors de tout composant
const ThemeContext = createContext(null)

// Étape 2 : le Provider, qui détient l'état et le partage avec tous ses enfants
export function ThemeProvider({ children }) {
  // Initialisation paresseuse : la fonction ne s'exécute qu'au premier rendu
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

  useEffect(() => {
    // Les tokens CSS lisent cet attribut (voir tokens.css)
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

// Étape 4 : un hook gardé, qui échoue clairement s'il est utilisé hors du Provider
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme doit être utilisé dans un ThemeProvider')
  }
  return context
}
