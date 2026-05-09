export const theme = {
  colors: {
    primary: '#f8fafc',
    secondary: '#94a3b8',
    ghost: '#64748b',
    accent: '#6366f1',
    surface: '#0f172a',
    surface2: '#1e293b',
    surface3: '#334155',
    border: 'rgba(255, 255, 255, 0.1)',
    borderSubtle: 'rgba(255, 255, 255, 0.05)',
    deltaUp: '#10b981',
    deltaDown: '#f43f5e',
    inverse: '#000000',
    whiteFull: '#ffffff',
    graphLine: '#6366f1',
    graphFill: 'rgba(99, 102, 241, 0.15)',
    graphGrid: 'rgba(255, 255, 255, 0.05)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    pill: 100,
    card: 24,
  },
  fonts: {
    mono: {
      fontFamily: 'System', // Fallback for now, Android doesn't have a default mono font easily accessible without assets
      letterSpacing: 0.8,
    },
    body: {
      fontFamily: 'System',
      lineHeight: 1.55,
    },
    heading: {
      fontFamily: 'System',
      fontWeight: '700' as const,
    }
  }
};
