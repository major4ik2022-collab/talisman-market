'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    async function loadOrders() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/'); setLoading(false); return }
      setUser(session.user)
      const { data } = await supabase.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
      if (data) setOrders(data)
      setLoading(false)
    }
    loadOrders()
  }, [router])

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">Мої замовлення</h1>
        </header>

        <div className="mb-6 text-sm text-gray-500">Ви увійшли як: <span className="font-semibold text-gray-800">{user?.email}</span></div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
            <div className="text-5xl mb-4">📦</div>
            <p className="text-xl text-gray-600 mb-6">У вас поки немає замовлень</p>
            <Link href="/" className="inline-block rounded-xl bg-blue-900 px-6 py-3 text-white font-bold hover:bg-blue-800 transition">Перейти до покупок</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                  <div>
                    <span className="font-bold text-gray-800 text-lg">Замовлення #{order.id}</span>
                    <span className="text-sm text-gray-500 ml-2">{new Date(order.created_at).toLocaleString('uk-UA')}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'new' ? 'bg-blue-100 text-blue-800' : order.status === 'done' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {order.status === 'new' ? 'В обробці' : order.status === 'done' ? 'Виконано' : 'Скасовано'}
                  </span>
                </div>
                <div className="border-t border-gray-100 pt-4 mb-2">
                  <p className="text-sm font-bold text-gray-700 mb-2">Товари:</p>
                  <ul className="space-y-1">
                    {order.items.map((item: any, idx: number) => (
                      <li key={idx} className="text-sm text-gray-600 flex justify-between">
                        <span>{item.name} x{item.quantity}</span>
                        <span className="font-semibold">{item.price * item.quantity} €</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-right font-extrabold text-blue-900 text-lg mt-2">Разом: {order.total_price} €</div>
                </div>
                <div className="text-sm text-gray-500">
                  <span className="font-semibold">Адреса доставки:</span> {order.customer_address}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
