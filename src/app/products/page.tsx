'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase'
import Link from 'next/link'

export default function AllProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false })
      if (data) setProducts(data)
      setLoading(false)
    }
    loadProducts()
  }, [])

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">Всі товари</h1>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="h-48 bg-gray-100">
                <img src={product.image_url || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">{product.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description}</p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xl font-extrabold text-blue-900">{product.price} €</span>
                  <button className="rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 transition">У кошик</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
