// AuthPage.tsx - Authentication page for TeamTasker
// This component handles user login and registration with a beautiful,
// animated interface. It integrates with the AppContext for authentication
// and provides theme switching capabilities with social login options.

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const AuthPage: React.FC = () => {
  // Extract authentication functions and theme settings from AppContext
  // These handle login, registration, and UI theming throughout the app
  const { login, register, theme, setTheme, darkMode, setDarkMode, themeConfigs, currentThemeConfig } = useApp();

  // Local state for form management and UI controls
  // Tracks whether user is on login or register mode, form inputs, and UI toggles
  const [isLogin, setIsLogin] = useState(true); // Toggle between login and registration
  const [name, setName] = useState(''); // Full name for registration
  const [email, setEmail] = useState(''); // Email for both login and registration
  const [password, setPassword] = useState(''); // Password for both login and registration
  const [showThemeMenu, setShowThemeMenu] = useState(false); // Controls theme selector dropdown
  const [rememberMe, setRememberMe] = useState(false); // Remember me checkbox for login

  // Handle form submission for both login and registration
  // Prevents default form behavior and calls appropriate auth function
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login(email, password);
    } else {
      register(name, email, password);
    }
  };

  // Main component render - Full-screen authentication interface
  // Features animated background, responsive design, and theme-aware styling
  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${
      darkMode ? 'bg-gray-950' : 'bg-gradient-to-br from-slate-50 via-white to-slate-100'
    }`}>
      {/* Animated Background - Creates a dynamic, theme-aware visual backdrop */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Grid Pattern - Subtle grid overlay that adapts to current theme colors */}
        <div className={`absolute inset-0 ${darkMode ? 'opacity-5' : 'opacity-[0.03]'}`}
          style={{
            backgroundImage: `linear-gradient(${currentThemeConfig.primary}40 1px, transparent 1px), linear-gradient(90deg, ${currentThemeConfig.primary}40 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />

        {/* Gradient Orbs - Large blurred circles with theme colors that pulse slowly */}
        <div
          className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full blur-3xl animate-pulse"
          style={{
            background: `radial-gradient(circle, ${currentThemeConfig.primary}15 0%, transparent 70%)`,
            animationDuration: '8s'
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse"
          style={{
            background: `radial-gradient(circle, ${currentThemeConfig.secondary}15 0%, transparent 70%)`,
            animationDuration: '10s',
            animationDelay: '2s'
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl animate-pulse"
          style={{
            background: `radial-gradient(circle, ${currentThemeConfig.primary}10 0%, transparent 70%)`,
            animationDuration: '12s',
            animationDelay: '4s'
          }}
        />

        {/* Floating Elements - Randomly positioned small dots that float and rotate */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-float"
            style={{
              width: Math.random() * 8 + 4 + 'px',
              height: Math.random() * 8 + 4 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              background: i % 2 === 0 ? currentThemeConfig.primary : currentThemeConfig.secondary,
              opacity: darkMode ? 0.3 : 0.4,
              animationDuration: Math.random() * 10 + 10 + 's',
              animationDelay: Math.random() * 5 + 's',
            }}
          />
        ))}

        {/* Geometric Shapes - Decorative elements that rotate and bounce */}
        <div
          className="absolute top-20 left-20 w-20 h-20 border-2 rounded-2xl animate-spin-slow"
          style={{ borderColor: `${currentThemeConfig.primary}30`, animationDuration: '25s' }}
        />
        <div
          className="absolute bottom-32 right-32 w-16 h-16 border-2 rounded-full animate-spin-slow"
          style={{ borderColor: `${currentThemeConfig.secondary}30`, animationDuration: '20s', animationDirection: 'reverse' }}
        />
        <div
          className="absolute top-1/3 right-20 w-12 h-12 border-2 rotate-45 animate-bounce-slow"
          style={{ borderColor: `${currentThemeConfig.primary}25` }}
        />
      </div>

      {/* Header - Contains logo/branding and theme controls */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 lg:px-12">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg"
            style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
          >
            T
          </div>
          <span className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            TeamTasker
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Selector */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                darkMode 
                  ? 'bg-white/10 hover:bg-white/15 text-white' 
                  : 'bg-white/80 hover:bg-white text-gray-700 shadow-sm'
              }`}
            >
              <div 
                className="w-4 h-4 rounded-full"
                style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
              />
              <span className="text-sm font-medium hidden sm:inline">{currentThemeConfig.label}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showThemeMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowThemeMenu(false)} />
                <div className={`absolute right-0 top-12 z-50 w-56 rounded-2xl shadow-2xl border overflow-hidden ${
                  darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                }`}>
                  <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
                    <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Color Theme
                    </p>
                  </div>
                  <div className="p-3 grid grid-cols-4 gap-2">
                    {themeConfigs.map((t) => (
                      <button
                        key={t.name}
                        onClick={() => { setTheme(t.name); setShowThemeMenu(false); }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform hover:scale-110 ${
                          theme === t.name ? 'ring-2 ring-offset-2 ring-offset-transparent' : ''
                        }`}
                        style={{ 
                          background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`
                        }}
                        title={t.label}
                      >
                        {theme === t.name && (
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-xl transition-all ${
              darkMode 
                ? 'bg-white/10 hover:bg-white/15 text-yellow-400' 
                : 'bg-white/80 hover:bg-white text-gray-700 shadow-sm'
            }`}
          >
            {darkMode ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Content - Centered authentication form with responsive layout */}
      <main className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md">
          {/* Auth Card - Main authentication form container with glass morphism effect */}
          <div className={`rounded-3xl p-8 shadow-2xl backdrop-blur-xl border ${
            darkMode
              ? 'bg-gray-900/80 border-gray-800'
              : 'bg-white/90 border-white'
          }`}>
            {/* Tabs - Toggle between login and registration modes */}
            <div className={`flex rounded-2xl p-1.5 mb-8 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                  isLogin
                    ? 'text-white shadow-lg'
                    : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                }`}
                style={isLogin ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                  !isLogin
                    ? 'text-white shadow-lg'
                    : darkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                }`}
                style={!isLogin ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
              >
                Sign Up
              </button>
            </div>

            {/* Welcome Text - Dynamic header and subtitle based on auth mode */}
            <div className="text-center mb-8">
              <h1 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {isLogin ? 'Welcome back!' : 'Create your account'}
              </h1>
              <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                {isLogin ? 'Enter your credentials to access your workspace' : 'Start managing your team in minutes'}
              </p>
            </div>

            {/* Social Login - Alternative authentication methods */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { name: 'Google', icon: (
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
                    <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/>
                    <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
                    <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
                  </svg>
                )},
                { name: 'Apple', icon: (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                )},
                { name: 'GitHub', icon: (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                  </svg>
                )},
              ].map((provider) => (
                <button
                  key={provider.name}
                  className={`flex items-center justify-center p-3 rounded-xl border transition-all ${
                    darkMode 
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-750 text-white' 
                      : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  {provider.icon}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 mb-6">
              <div className={`flex-1 h-px ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
              <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>or continue with email</span>
              <div className={`flex-1 h-px ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
            </div>

            {/* Form - Email/password authentication form with conditional fields */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <svg className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all focus:ring-2 focus:outline-none ${
                        darkMode 
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-transparent' 
                          : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-transparent focus:bg-white'
                      }`}
                      style={{ '--tw-ring-color': currentThemeConfig.primary } as React.CSSProperties}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all focus:ring-2 focus:outline-none ${
                      darkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-transparent' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-transparent focus:bg-white'
                    }`}
                    style={{ '--tw-ring-color': currentThemeConfig.primary } as React.CSSProperties}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all focus:ring-2 focus:outline-none ${
                      darkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-transparent' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-transparent focus:bg-white'
                    }`}
                    style={{ '--tw-ring-color': currentThemeConfig.primary } as React.CSSProperties}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {isLogin && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only"
                      />
                      <div 
                        className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                          rememberMe 
                            ? 'border-transparent' 
                            : darkMode ? 'border-gray-600' : 'border-gray-300'
                        }`}
                        style={rememberMe ? { background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` } : {}}
                      >
                        {rememberMe && (
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Remember me</span>
                  </label>
                  <button type="button" className="text-sm font-medium hover:underline" style={{ color: currentThemeConfig.primary }}>
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: `linear-gradient(135deg, ${currentThemeConfig.primary}, ${currentThemeConfig.secondary})` }}
              >
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Terms */}
            {!isLogin && (
              <p className={`text-xs text-center mt-6 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                By creating an account, you agree to our{' '}
                <button className="hover:underline" style={{ color: currentThemeConfig.primary }}>Terms of Service</button>
                {' '}and{' '}
                <button className="hover:underline" style={{ color: currentThemeConfig.primary }}>Privacy Policy</button>
              </p>
            )}
          </div>

          {/* Trust Badges - Security and reliability indicators */}
          <div className="flex items-center justify-center gap-6 mt-8">
            {[
              { icon: '🔒', text: 'SSL Secured' },
              { icon: '🛡️', text: 'GDPR Compliant' },
              { icon: '⚡', text: '99.9% Uptime' },
            ].map((badge, i) => (
              <div key={i} className={`flex items-center gap-2 text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                <span>{badge.icon}</span>
                <span>{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* CSS Animations - Custom keyframe definitions for floating and rotating elements */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: rotate(45deg) translateY(0); }
          50% { transform: rotate(45deg) translateY(-10px); }
        }
        .animate-float { animation: float linear infinite; }
        .animate-spin-slow { animation: spin-slow linear infinite; }
        .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default AuthPage;
