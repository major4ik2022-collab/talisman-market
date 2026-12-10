'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

const categoryIcons: Record<string, string> = {
  meat: '🥩', jams: '🍯', fish: '🐟', snacks: '🍿', dairy: '🥛', 'tea-coffee': '☕',
  alcohol: '🍷', cakes: '🍰', sausages: '🌭', grocery: '🛒', sweets: '🍬',
  drinks: '🥤', 'canned-food': '🥫', frozen: '🧊'
}

export default function Home() {
  const [categories, setCategories] = useState<any[]>([])
  const [showAuth, setShowAuth] = useState(false)
  const [isLogin, setIsLogin] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase.from('categories').select('*').order('id')
      if (data) setCategories(data)
    }
    loadCategories()

    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUser(session.user)
        // Проверяем, есть ли email в таблице admins
        const { data: adminData } = await supabase
          .from('admins')
          .select('email')
          .eq('email', session.user.email)
          .single()
        setIsAdmin(!!adminData)
      }
    }
    checkUser()

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user || null)
      if (session) {
        const { data: adminData } = await supabase
          .from('admins')
          .select('email')
          .eq('email', session.user.email)
          .single()
        setIsAdmin(!!adminData)
      } else {
        setIsAdmin(false)
      }
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    if (isLogin) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setErrorMsg(error.message)
        setLoading(false)
      } else if (data.session) {
        setShowAuth(false)
        setLoading(false)
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setErrorMsg(error.message)
        setLoading(false)
      } else {
        setErrorMsg('Реєстрація успішна! Тепер увійдіть.')
        setIsLogin(true)
        setLoading(false)
      }
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setIsAdmin(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-2xl font-bold text-blue-900 tracking-wide">TALISMAN MARKET</h1>
          <div className="flex flex-wrap gap-2">
            {user ? (
              <>
                <Link href="/" className="text-sm bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg font-semibold text-gray-700 transition">Головна</Link>
                <Link href="/my-orders" className="text-sm bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg font-semibold text-gray-700 transition">Мої замовлення</Link>
                
                {/* Кнопка Адмінка только для админов */}
                {isAdmin && (
                  <Link href="/admin" className="text-sm bg-blue-900 hover:bg-blue-800 px-4 py-2 rounded-lg font-semibold text-white transition">Адмінка</Link>
                )}
                
                <button onClick={handleLogout} className="text-sm bg-red-100 hover:bg-red-200 px-4 py-2 rounded-lg font-semibold text-red-700 transition">Вихід</button>
              </>
            ) : (
              <button onClick={() => { setShowAuth(true); setIsLogin(true); }} className="text-sm bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg font-semibold text-gray-700 transition shadow-sm">
                Вхід / Реєстрація
              </button>
            )}
          </div>
        </header>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 to-blue-700 text-white p-8 sm:p-12 mb-8 shadow-xl">
          <div className="relative z-10 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 leading-tight">Смак дитинства<br/>з доставкою додому</h2>
            <p className="text-blue-100 mb-6 text-sm sm:text-base">Найкращі українські та східноєвропейські продукти.</p>
          </div>
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white opacity-10 blur-2xl"></div>
        </div>

        <form onSubmit={handleSearch} className="mb-10 flex gap-2">
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Пошук товарів..." className="flex-1 border border-gray-300 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm" />
          <button type="submit" className="bg-blue-900 text-white px-6 rounded-xl font-bold hover:bg-blue-800 transition shadow-sm">Знайти</button>
        </form>

        <div className="mb-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Категорії</h2>
            <Link href="/products" className="text-sm font-semibold text-blue-600 hover:underline">Всі товари →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map((category: any) => (
              <Link key={category.id} href={`/category/${category.slug}`} className="group flex flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <span className="text-4xl mb-3 group-hover:scale-110 transition-transform">{categoryIcons[category.slug] || '📦'}</span>
                <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-900 transition-colors">{category.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {showAuth && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md relative shadow-2xl">
              <button onClick={() => { setShowAuth(false); setErrorMsg(''); setLoading(false); }} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">{isLogin ? 'Вхід' : 'Реєстрація'}</h2>
              <form onSubmit={handleAuth} className="space-y-4">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errorMsg && <p className={`text-sm font-semibold ${errorMsg.includes('успішна') ? 'text-green-600' : 'text-red-500'}`}>{errorMsg}</p>}
                <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white font-bold py-3 rounded-xl disabled:bg-gray-400 hover:bg-blue-800 transition">{loading ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Зареєструватися'}</button>
              </form>
              <div className="mt-4 text-center">
                <button onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }} className="text-sm text-blue-600 hover:underline font-semibold">{isLogin ? 'Немає акаунту? Зареєструватися' : 'Вже є акаунт? Увійти'}</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
