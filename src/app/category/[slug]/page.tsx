'use client'

import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useParams } from 'next/navigation'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

function CategoryContent() {
  const params = useParams()
  const slug = params.slug as string

  const [category, setCategory] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [addedItems, setAddedItems] = useState<number[]>([])
  const [cartCount, setCartCount] = useState(0)
  const [selectedImages, setSelectedImages] = useState<Record<number, string>>({})
  const [favorites, setFavorites] = useState<number[]>([])
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      if (!slug) return
      const { data: catData } = await supabase.from('categories').select('*').eq('slug', slug).single()
      if (catData) {
        setCategory(catData)
        const { data: prodData } = await supabase.from('products').select('*').eq('category_id', catData.id)
        if (prodData) {
          setProducts(prodData)
          const initialImages: Record<number, string> = {}
          prodData.forEach(p => {
            initialImages[p.id] = p.image_urls?.[0] || p.image_url || 'https://via.placeholder.com/300'
          })
          setSelectedImages(initialImages)
        }
      }
      
      // Получаем пользователя и его избранное
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUserId(session.user.id)
        const { data: favs } = await supabase.from('favorites').select('product_id').eq('user_id', session.user.id)
        if (favs) setFavorites(favs.map(f => f.product_id))
      }
      
      setLoading(false)
    }
    fetchData()

    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      const cartItems = JSON.parse(savedCart)
      const count = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0)
      setCartCount(count)
    }
  }, [slug])

  const handleAddToCart = (product: any) => {
    const savedCart = localStorage.getItem('cart')
    let cart = savedCart ? JSON.parse(savedCart) : []
    const existingItem = cart.find((item: any) => item.id === product.id)
    if (existingItem) existingItem.quantity += 1
    else cart.push({ ...product, quantity: 1 })
    localStorage.setItem('cart', JSON.stringify(cart))
    setCartCount((prev) => prev + 1)
    setAddedItems((prev) => [...prev, product.id])
    setTimeout(() => setAddedItems((prev) => prev.filter((id) => id !== product.id)), 2000)
  }

  const toggleFavorite = async (productId: number) => {
    if (!userId) {
      alert('Будь ласка, увійдіть, щоб додати в обране')
      return
    }

    if (favorites.includes(productId)) {
      await supabase.from('favorites').delete().eq('user_id', userId).eq('product_id', productId)
      setFavorites(favorites.filter(id => id !== productId))
    } else {
      await supabase.from('favorites').insert({ user_id: userId, product_id: productId })
      setFavorites([...favorites, productId])
    }
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-100">Завантаження...</div>
  if (!category) return <div className="p-10 text-center">Категорію не знайдено</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">{category.name}</h1>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const isAdded = addedItems.includes(product.id)
            const images = product.image_urls?.length > 0 ? product.image_urls : [product.image_url || 'https://via.placeholder.com/300']
            const currentImage = selectedImages[product.id] || images[0]
            const isFavorite = favorites.includes(product.id)

            return (
              <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col relative">
                <button onClick={() => toggleFavorite(product.id)} className="absolute top-2 right-2 z-10 bg-white/80 rounded-full h-10 w-10 flex items-center justify-center text-xl shadow-sm hover:bg-white transition">
                  {isFavorite ? '❤️' : '🤍'}
                </button>
                <div className="relative">
                  <div className="h-56 bg-gray-100">
                    <img src={currentImage} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  {images.length > 1 && (
                    <div className="absolute bottom-2 left-2 right-2 flex gap-1 overflow-x-auto p-1 bg-black/20 rounded-lg backdrop-blur-sm">
                      {images.map((img: string, idx: number) => (
                        <button key={idx} onClick={() => setSelectedImages(prev => ({...prev, [product.id]: img}))} className={`h-10 w-10 shrink-0 rounded-md overflow-hidden border-2 ${currentImage === img ? 'border-white' : 'border-transparent'}`}>
                          <img src={img} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xl font-extrabold text-blue-900">{product.price} €</span>
                    <button onClick={() => handleAddToCart(product)} className={`rounded-xl px-4 py-2 text-sm font-bold text-white transition ${isAdded ? 'bg-green-600' : 'bg-blue-900 hover:bg-blue-800'}`}>{isAdded ? 'Додано!' : 'У кошик'}</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button className="flex-1 rounded-xl bg-white border border-gray-200 px-4 py-4 text-base font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition">Доставка</button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-4 py-4 text-base font-bold text-white flex items-center justify-center gap-2 shadow-sm hover:bg-blue-800 transition">Кошик <span className="bg-yellow-400 text-blue-900 rounded-full h-6 w-6 flex items-center justify-center text-sm font-bold">{cartCount}</span></Link>
        </div>
      </main>
    </div>
  )
}

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-gray-100">Завантаження...</div>}>
      <CategoryContent />
    </Suspense>
  )
}
