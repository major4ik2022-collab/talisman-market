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
        // --- ОТПРАВКА В TELEGRAM ---
        const botToken = process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN
        const chatId = process.env.NEXT_PUBLIC_TELEGRAM_CHAT_ID

        if (botToken && chatId) {
          const message = `🚀 *Нове замовлення!*\n\n👤 *Ім'я:* ${formData.name}\n📞 *Телефон:* ${formData.phone}\n📍 *Адреса:* ${formData.address}\n💰 *Сума:* ${cartTotal} €\n\n📦 *Товари:*\n${cart.map((item: any) => `- ${item.name} x${item.quantity}`).join('\n')}`

          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: message,
              parse_mode: 'Markdown'
            })
          }).catch(err => console.error('Помилка Telegram:', err))
        }
        // ---------------------------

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
      <div className="flex min-h-screen items-center justify-center bg-gray-200 p-4">
        <div className="p-8 text-center bg-white rounded-2xl shadow-xl max-w-md w-full">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Замовлення прийнято!</h2>
          <p className="text-gray-600 mb-6">Ми зв'яжемося з вами найближчим часом.</p>
          <Link href="/" className="block w-full rounded-xl bg-blue-900 py-3 text-white font-bold">
            Повернутися до покупок
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-4 text-white flex items-center gap-3">
          {isCheckout ? (
            <button onClick={() => setIsCheckout(false)} className="text-2xl font-bold">←</button>
          ) : (
            <Link href="/" className="text-2xl font-bold">←</Link>
          )}
          <h1 className="text-xl font-bold">{isCheckout ? 'Оформлення' : 'Кошик'}</h1>
        </header>

        <div className="flex-1 p-4 pb-24 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="text-center mt-10">
              <p className="text-gray-500 mb-4">Ваш кошик порожній</p>
              <Link href="/" className="text-blue-600 underline">Перейти до покупок</Link>
            </div>
          ) : isCheckout ? (
            <form onSubmit={handleSubmitOrder} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Ваше ім'я</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full rounded-lg border p-3 focus:outline-blue-500" placeholder="Іван Іванов" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Телефон</label>
                <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full rounded-lg border p-3 focus:outline-blue-500" placeholder="+380..." />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Адреса доставки</label>
                <textarea required rows={3} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full rounded-lg border p-3 focus:outline-blue-500" placeholder="Місто, вулиця, будинок, квартира" />
              </div>
              {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
            </form>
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
            {isCheckout ? (
              <button onClick={handleSubmitOrder} disabled={isSubmitting} className="w-full rounded-xl bg-green-600 py-3 text-white font-bold disabled:bg-gray-400">
                {isSubmitting ? 'Відправка...' : 'Підтвердити замовлення'}
              </button>
            ) : (
              <button onClick={() => setIsCheckout(true)} className="w-full rounded-xl bg-blue-900 py-3 text-white font-bold">
                Оформити замовлення
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
