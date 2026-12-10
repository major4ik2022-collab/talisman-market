'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    async function loadFavorites() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/'); setLoading(false); return }
      setUser(session.user)
      
      const { data } = await supabase
        .from('favorites')
        .select('*, products(*)')
        .eq('user_id', session.user.id)
      
      if (data) setFavorites(data)
      setLoading(false)
    }
    loadFavorites()
  }, [router])

  const removeFromFavorites = async (favoriteId: number) => {
    await supabase.from('favorites').delete().eq('id', favoriteId)
    setFavorites(favorites.filter(f => f.id !== favoriteId))
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">Обране</h1>
        </header>

        <div className="mb-6 text-sm text-gray-500">Ви увійшли як: <span className="font-semibold text-gray-800">{user?.email}</span></div>

        {favorites.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
            <div className="text-5xl mb-4">❤️</div>
            <p className="text-xl text-gray-600 mb-6">У вас поки немає обраних товарів</p>
            <Link href="/" className="inline-block rounded-xl bg-blue-900 px-6 py-3 text-white font-bold hover:bg-blue-800 transition">Перейти до покупок</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {favorites.map((fav) => {
              const product = fav.products
              if (!product) return null
              return (
                <div key={fav.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                  <div className="h-48 bg-gray-100">
                    <img src={product.image_urls?.[0] || product.image_url || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xl font-extrabold text-blue-900">{product.price} €</span>
                      <button onClick={() => removeFromFavorites(fav.id)} className="text-red-500 text-sm font-semibold hover:underline">Видалити</button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
