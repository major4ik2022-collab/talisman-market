'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase'
import Link from 'next/link'

const ADMIN_PASSWORD = 'talisman2024' // <- Здесь можете поменять пароль на свой

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [categories, setCategories] = useState<any[]>([])
  const [formData, setFormData] = useState({ name: '', description: '', price: '', image_url: '', category_id: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Проверяем, не сохранял ли пользователь пароль в этой сессии
    const saved = sessionStorage.getItem('admin_auth')
    if (saved === 'true') setIsAuthorized(true)
  }, [])

  useEffect(() => {
    if (!isAuthorized) return
    async function loadCategories() {
      const { data } = await supabase.from('categories').select('*')
      if (data) setCategories(data)
    }
    loadCategories()
  }, [isAuthorized])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setIsAuthorized(true)
      sessionStorage.setItem('admin_auth', 'true')
      setAuthError('')
    } else {
      setAuthError('Невірний пароль')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage('')

    const { error } = await supabase.from('products').insert({
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      image_url: formData.image_url,
      category_id: parseInt(formData.category_id),
      in_stock: true
    })

    if (error) {
      setMessage('Помилка: ' + error.message)
    } else {
      setMessage('Товар успішно додано!')
      setFormData({ name: '', description: '', price: '', image_url: '', category_id: '' })
    }
    setIsSubmitting(false)
  }

  // Экран входа
  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-200 p-4">
        <div className="w-full max-w-sm bg-white rounded-xl shadow-lg p-6">
          <h1 className="text-xl font-bold text-center mb-4 text-gray-800">Вхід в адмінку</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="Введіть пароль" 
              className="w-full border rounded-lg p-3"
            />
            {authError && <p className="text-red-500 text-sm">{authError}</p>}
            <button type="submit" className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg">
              Увійти
            </button>
            <Link href="/" className="block text-center text-sm text-gray-500 underline mt-2">На головну</Link>
          </form>
        </div>
      </div>
    )
  }

  // Экран админки (если пароль верный)
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Адмін-панель</h1>
          <div className="flex gap-4">
            <button onClick={() => { sessionStorage.removeItem('admin_auth'); setIsAuthorized(false); }} className="text-red-500 text-sm underline">Вийти</button>
            <Link href="/" className="text-blue-600 underline">На сайт</Link>
          </div>
        </div>

        {message && (
          <div className={`p-3 mb-4 rounded ${message.includes('Помилка') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Назва товару</label>
            <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Опис</label>
            <textarea rows={2} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full border rounded-lg p-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Ціна (€)</label>
              <input required type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Категорія</label>
              <select required value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} className="w-full border rounded-lg p-2">
                <option value="">Оберіть...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">URL фото (посилання)</label>
            <input type="text" value={formData.image_url} onChange={(e) => setFormData({...formData, image_url: e.target.value})} className="w-full border rounded-lg p-2" placeholder="https://..." />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-400">
            {isSubmitting ? 'Додавання...' : 'Додати товар'}
          </button>
        </form>
      </div>
    </div>
  )
}
