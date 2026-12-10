'use client'

import { useState, useEffect, Suspense } from 'react'
import { supabase } from '../../../supabase'
import Link from 'next/link'
import { useParams } from 'next/navigation'

function CategoryContent() {
  const params = useParams()
  const slug = params.slug as string

  const [category, setCategory] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [addedItems, setAddedItems] = useState<number[]>([])
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    async function fetchData() {
      if (!slug) return
      const { data: catData } = await supabase.from('categories').select('*').eq('slug', slug).single()
      if (catData) {
        setCategory(catData)
        const { data: prodData } = await supabase.from('products').select('*').eq('category_id', catData.id)
        if (prodData) setProducts(prodData)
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
    if (existingItem) {
      existingItem.quantity += 1
    } else {
      cart.push({ ...product, quantity: 1 })
    }
    
    localStorage.setItem('cart', JSON.stringify(cart))
    
    setCartCount((prev) => prev + 1)
    setAddedItems((prev) => [...prev, product.id])
    setTimeout(() => {
      setAddedItems((prev) => prev.filter((id) => id !== product.id))
    }, 2000)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-100">Завантаження...</div>
  if (!category) return <div className="p-10 text-center">Категорію не знайдено</div>

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">{category.name}</h1>
        </header>

        <div className="space-y-4">
          {products.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">Товарів поки немає</p>
          ) : (
            products.map((product) => {
              const isAdded = addedItems.includes(product.id)
              return (
                <div key={product.id} className="flex flex-col sm:flex-row gap-4 rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                  <div className="h-48 sm:h-32 w-full sm:w-32 shrink-0 rounded-xl bg-gray-200 overflow-hidden">
                    <img src={product.image_url || 'https://via.placeholder.com/150'} alt={product.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-col justify-between flex-1 py-1">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 leading-tight">{product.name}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mt-1">{product.description}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xl font-extrabold text-blue-900">{product.price} €</span>
                      <button 
                        onClick={() => handleAddToCart(product)}
                        className={`rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-all shadow-sm ${isAdded ? 'bg-green-600' : 'bg-blue-900 hover:bg-blue-800'}`}
                      >
                        {isAdded ? 'Додано!' : 'У кошик'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button className="flex-1 rounded-xl bg-white border border-gray-200 px-4 py-4 text-base font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition">Доставка</button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-4 py-4 text-base font-bold text-white flex items-center justify-center gap-2 shadow-sm hover:bg-blue-800 transition">
            Кошик 
            <span className="bg-yellow-400 text-blue-900 rounded-full h-6 w-6 flex items-center justify-center text-sm font-bold">{cartCount}</span>
          </Link>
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
