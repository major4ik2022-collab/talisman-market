'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [categories, setCategories] = useState<any[]>([])
  const [showLogin, setShowLogin] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase.from('categories').select('*').order('id')
      if (data) setCategories(data)
    }
    loadCategories()

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setUser(session.user)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    setShowLogin(false)

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      
      if (error) {
        setErrorMsg(error.message)
        setLoading(false)
      } else if (data.session) {
        setShowLogin(false)
        setLoading(false)
      }
    } catch (err: any) {
      setErrorMsg('Помилка: ' + err.message)
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="bg-blue-900 rounded-2xl p-6 sm:p-8 text-white mb-8 shadow-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-wide">Talisman Market</h1>
              <p className="mt-2 text-sm sm:text-base text-blue-200">Українські та східноєвропейські продукти</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user ? (
              <>
                <Link href="/" className="text-sm bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded-lg font-bold transition">
                  Головна
                </Link>
                <Link href="/admin" className="text-sm bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-bold transition">
                  Адмінка
                </Link>
                <button onClick={handleLogout} className="text-sm bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-bold transition">
                  Вихід
                </button>
              </>
            ) : (
              <button onClick={() => setShowLogin(true)} className="text-sm bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded-lg border border-blue-700 transition">
                Вхід
              </button>
            )}
          </div>
        </header>

        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">Категорії</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((category: any) => (
              <Link 
                key={category.id} 
                href={`/category/${category.slug}`} 
                className="flex items-center justify-center rounded-2xl bg-white p-6 text-center text-base font-semibold text-blue-600 shadow-sm border border-gray-100 transition hover:shadow-md hover:-translate-y-1"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button className="flex-1 rounded-xl bg-white border border-gray-200 px-4 py-4 text-base font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition">
            Доставка та інформація
          </button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-4 py-4 text-base font-bold text-white flex items-center justify-center gap-2 shadow-sm hover:bg-blue-800 transition">
            Кошик
          </Link>
        </div>

        {showLogin && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md relative shadow-2xl">
              <button onClick={() => { setShowLogin(false); setErrorMsg(''); setLoading(false); }} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Вхід для адміна</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
                <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white font-bold py-3 rounded-xl disabled:bg-gray-400 hover:bg-blue-800 transition">
                  {loading ? 'Вхід...' : 'Увійти'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
