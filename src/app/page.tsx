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

    // Проверяем, вошел ли пользователь
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setUser(session.user)
    })

    // Слушаем изменения авторизации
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
    <div className="flex min-h-screen justify-center bg-gray-200 relative">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-6 text-white">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wide">Talisman Market</h1>
              <p className="mt-1 text-xs text-blue-200">Українські та східноєвропейські продукти</p>
            </div>
          </div>

          {/* Навигация */}
          <div className="flex gap-2">
            {user ? (
              <>
                <Link href="/" className="text-xs bg-blue-800 hover:bg-blue-700 px-3 py-2 rounded font-bold flex-1 text-center">
                  Головна
                </Link>
                <Link href="/admin" className="text-xs bg-green-600 hover:bg-green-700 px-3 py-2 rounded font-bold flex-1 text-center">
                  Адмінка
                </Link>
                <button onClick={handleLogout} className="text-xs bg-red-600 hover:bg-red-700 px-3 py-2 rounded font-bold flex-1">
                  Вихід
                </button>
              </>
            ) : (
              <button onClick={() => setShowLogin(true)} className="text-xs bg-blue-800 hover:bg-blue-700 px-3 py-2 rounded border border-blue-700 w-full">
                Вхід
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 p-4 pb-24">
          <h2 className="mb-4 text-xl font-bold text-gray-800">Категорії</h2>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category: any) => (
              <Link key={category.id} href={`/category/${category.slug}`} className="flex items-center justify-center rounded-xl bg-white p-4 text-center text-sm font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50">
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 flex gap-2 border-t bg-white p-3">
          <button className="flex-1 rounded-xl bg-gray-100 px-2 py-3 text-sm font-semibold text-gray-700">Доставка та інформація</button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-2 py-3 text-sm font-semibold text-white flex items-center justify-center">Кошик</Link>
        </div>

        {showLogin && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm relative">
              <button onClick={() => { setShowLogin(false); setErrorMsg(''); setLoading(false); }} className="absolute top-2 right-3 text-gray-500 text-xl font-bold">&times;</button>
              <h2 className="text-xl font-bold text-center mb-4">Вхід для адміна</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full border rounded-lg p-3" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required className="w-full border rounded-lg p-3" />
                {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
                <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg disabled:bg-gray-400">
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
