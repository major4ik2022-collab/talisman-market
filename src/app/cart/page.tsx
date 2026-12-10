'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase'
import Link from 'next/link'

export default function CartPage() {
  const [cart, setCart] = useState<any[]>([])
  const [isCheckout, setIsCheckout] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', address: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart')
      if (savedCart) setCart(JSON.parse(savedCart))
    } catch (e) {
      console.error(e)
    }
  }, [])

  const removeFromCart = (id: number) => {
    const newCart = cart.filter((item) => item.id !== id)
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
  }

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')

    try {
      const { error } = await supabase.from('orders').insert({
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_address: formData.address,
        total_price: cartTotal,
        items: cart,
      })

      if (error) {
        setErrorMsg(error.message)
        setIsSubmitting(false)
      } else {
        const botToken = process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN
        const chatId = process.env.NEXT_PUBLIC_TELEGRAM_CHAT_ID

        if (botToken && chatId) {
          const message = `🚀 *Нове замовлення!*\n\n👤 *Ім'я:* ${formData.name}\n📞 *Телефон:* ${formData.phone}\n📍 *Адреса:* ${formData.address}\n💰 *Сума:* ${cartTotal} €\n\n📦 *Товари:*\n${cart.map((item: any) => `- ${item.name} x${item.quantity}`).join('\n')}`

          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'Markdown' })
          }).catch(err => console.error('Помилка Telegram:', err))
        }

        localStorage.removeItem('cart')
        setCart([])
        setIsSuccess(true)
        setIsSubmitting(false)
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Помилка з\'єднання')
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-xl text-center max-w-md w-full">
          <div className="text-6xl mb-6">🎉</div>
          <h2 className="text-3xl font-extrabold text-gray-800 mb-4">Замовлення прийнято!</h2>
          <p className="text-gray-600 mb-8">Дякуємо за покупку. Ми зв'яжемося з вами найближчим часом для підтвердження.</p>
          <Link href="/" className="block w-full rounded-xl bg-blue-900 py-4 text-white font-bold hover:bg-blue-800 transition">
            Повернутися до покупок
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          {isCheckout ? (
            <button onClick={() => setIsCheckout(false)} className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</button>
          ) : (
            <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          )}
          <h1 className="text-2xl font-bold text-gray-800">{isCheckout ? 'Оформлення замовлення' : 'Кошик'}</h1>
        </header>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Список товаров или форма */}
          <div className="flex-1">
            {cart.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
                <div className="text-5xl mb-4">🛒</div>
                <p className="text-xl text-gray-600 mb-6">Ваш кошик порожній</p>
                <Link href="/" className="inline-block rounded-xl bg-blue-900 px-6 py-3 text-white font-bold hover:bg-blue-800 transition">
                  Перейти до покупок
                </Link>
              </div>
            ) : isCheckout ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Контактні дані</h2>
                <form onSubmit={handleSubmitOrder} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Ваше ім'я</label>
                    <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Іван Іванов" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Телефон</label>
                    <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="+380..." />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Адреса доставки</label>
                    <textarea required rows={3} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Місто, вулиця, будинок, квартира" />
                  </div>
                  {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
                </form>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row gap-4 rounded-3xl bg-white p-4 shadow-sm border border-gray-100 items-center">
                    <div className="h-24 w-24 shrink-0 rounded-2xl bg-gray-100 overflow-hidden">
                      <img src={item.image_url || 'https://via.placeholder.com/150'} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{item.price} € × {item.quantity}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-50 transition">
                      Видалити
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Блок с итогом */}
          {cart.length > 0 && (
            <div className="lg:w-96 shrink-0">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-100 sticky top-24">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Разом</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Товари ({cart.length})</span>
                    <span>{cartTotal} €</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Доставка</span>
                    <span className="text-green-600 font-semibold">Безкоштовно</span>
                  </div>
                  <div className="border-t border-gray-100 pt-4 flex justify-between text-xl font-extrabold text-blue-900">
                    <span>До сплати:</span>
                    <span>{cartTotal} €</span>
                  </div>
                </div>
                
                {isCheckout ? (
                  <button onClick={handleSubmitOrder} disabled={isSubmitting} className="w-full rounded-xl bg-green-600 py-4 text-white font-bold text-lg disabled:bg-gray-400 hover:bg-green-700 transition shadow-md">
                    {isSubmitting ? 'Відправка...' : 'Підтвердити замовлення'}
                  </button>
                ) : (
                  <button onClick={() => setIsCheckout(true)} className="w-full rounded-xl bg-blue-900 py-4 text-white font-bold text-lg hover:bg-blue-800 transition shadow-md">
                    Оформити замовлення
                  </button>
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
