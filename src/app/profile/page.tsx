'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({ full_name: '', phone: '', address: '' })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/'); setLoading(false); return }
      setUser(session.user)

      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (data) {
        setFormData({ full_name: data.full_name || '', phone: data.phone || '', address: data.address || '' })
      }
      setLoading(false)
    }
    loadProfile()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage('')

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: formData.full_name,
      phone: formData.phone,
      address: formData.address,
      updated_at: new Date().toISOString()
    })

    if (error) {
      setMessage('Помилка: ' + error.message)
    } else {
      setMessage('Профіль успішно оновлено!')
    }
    setIsSubmitting(false)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center gap-4 mb-8">
          <Link href="/" className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
          <h1 className="text-2xl font-bold text-gray-800">Мій профіль</h1>
        </header>

        <div className="mb-6 text-sm text-gray-500">Email: <span className="font-semibold text-gray-800">{user?.email}</span></div>

        {message && (
          <div className={`p-4 mb-6 rounded-xl font-semibold ${message.includes('Помилка') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Повне ім'я</label>
            <input type="text" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Іван Іванов" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Телефон</label>
            <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="+380..." />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Адреса доставки за замовчуванням</label>
            <textarea rows={3} value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Місто, вулиця, будинок, квартира" />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl hover:bg-blue-800 disabled:bg-gray-400 transition text-lg shadow-md">
            {isSubmitting ? 'Збереження...' : 'Зберегти зміни'}
          </button>
        </form>
      </main>
    </div>
  )
}
