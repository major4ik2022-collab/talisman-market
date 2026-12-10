'use client'

import { useState, useEffect, Suspense } from 'react'
import { supabase } from '../../../supabase'
import Link from 'next/link'
import { useParams } from 'next/navigation'

// Выносим логику в отдельный компонент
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

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-200">Завантаження...</div>
  if (!category) return <div className="p-10 text-center">Категорію не знайдено</div>

  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-4 text-white flex items-center gap-3">
          <Link href="/" className="text-2xl font-bold">←</Link>
          <h1 className="text-xl font-bold">{category.name}</h1>
        </header>
        <div className="flex-1 p-4 pb-24">
          {products.map((product) => {
            const isAdded = addedItems.includes(product.id)
            return (
              <div key={product.id} className="flex gap-4 rounded-xl bg-white p-3 shadow-sm mb-3">
                <img src={product.image_url || 'https://via.placeholder.com/150'} alt={product.name} className="h-20 w-20 rounded-lg object-cover" />
                <div className="flex flex-col justify-between flex-1">
                  <div><h3 className="font-bold text-gray-800">{product.name}</h3></div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-blue-900">{product.price} €</span>
                    <button 
                      onClick={() => handleAddToCart(product)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold text-white transition ${isAdded ? 'bg-green-600' : 'bg-blue-900 hover:bg-blue-800'}`}
                    >
                      {isAdded ? 'Додано!' : 'В кошик'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="absolute bottom-0 left-0 right-0 flex gap-2 border-t bg-white p-3">
          <button className="flex-1 rounded-xl bg-gray-100 px-2 py-3 text-sm font-semibold text-gray-700">Доставка та інформація</button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-2 py-3 text-sm font-semibold text-white flex items-center justify-center gap-2">
            Кошик 
            <span className="bg-yellow-400 text-blue-900 rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">{cartCount}</span>
          </Link>
        </div>
      </main>
    </div>
  )
}

// Оборачиваем в Suspense (это фикс для Next.js 16)
export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-gray-200">Завантаження...</div>}>
      <CategoryContent />
    </Suspense>
  )
}
