'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function CartPage() {
  const [cart, setCart] = useState<any[]>([])

  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) setCart(JSON.parse(savedCart))
  }, [])

  const removeFromCart = (id: number) => {
    const newCart = cart.filter((item) => item.id !== id)
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
  }

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-4 text-white flex items-center gap-3">
          <Link href="/" className="text-2xl font-bold">←</Link>
          <h1 className="text-xl font-bold">Кошик</h1>
        </header>

        <div className="flex-1 p-4 pb-24">
          {cart.length === 0 ? (
            <div className="text-center mt-10">
              <p className="text-gray-500 mb-4">Ваш кошик порожній</p>
              <Link href="/" className="text-blue-600 underline">Перейти до покупок</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-xl bg-white p-3 shadow-sm items-center">
                  <img src={item.image_url || 'https://via.placeholder.com/150'} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.price} € x {item.quantity}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm font-semibold px-2">Видалити</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 border-t bg-white p-4">
            <div className="flex justify-between mb-4 text-lg font-bold">
              <span>Разом:</span>
              <span className="text-blue-900">{cartTotal} €</span>
            </div>
            <button className="w-full rounded-xl bg-blue-900 py-3 text-white font-bold">Оформити замовлення</button>
          </div>
        )}
      </main>
    </div>
  )
}