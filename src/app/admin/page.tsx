'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  
  const [categories, setCategories] = useState<any[]>([])
  const [formData, setFormData] = useState({ name: '', description: '', price: '', image_url: '', category_id: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/')
        setLoading(false)
        return
      }
      
      setUser(session.user)

      const { data: adminData } = await supabase
        .from('admins')
        .select('email')
        .eq('email', session.user.email)
        .single()

      if (adminData) {
        setIsAdmin(true)
        loadCategories()
      } else {
        setIsAdmin(false)
      }
      
      setLoading(false)
    }
    checkAuth()
  }, [router])

  async function loadCategories() {
    const { data } = await supabase.from('categories').select('*')
    if (data) setCategories(data)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setMessage('')

    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, file)

    if (uploadError) {
      setMessage('Помилка завантаження фото: ' + uploadError.message)
      setUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName)

    setFormData({ ...formData, image_url: publicUrl })
    setUploading(false)
    setMessage('Фото успішно завантажено!')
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

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>

  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 sm:p-12 rounded-3xl shadow-xl max-w-md w-full">
          <div className="text-5xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Доступ заборонено</h2>
          <p className="text-gray-600 mb-6">Ваш email ({user.email}) не має прав адміністратора.</p>
          <button onClick={handleLogout} className="w-full bg-blue-900 text-white px-4 py-3 rounded-xl font-bold hover:bg-blue-800 transition">Вийти</button>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      
      <aside className="w-full lg:w-64 bg-blue-900 text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-2xl font-bold tracking-wide">TALISMAN</h1>
          <p className="text-xs text-blue-300 mt-1">Адмін-панель</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-800 text-white font-semibold">
            🏠 На сайт
          </Link>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-blue-800 text-blue-200 cursor-pointer">
            📦 Товари
          </div>
        </nav>
        <div className="p-4 border-t border-blue-800">
          <div className="text-sm text-blue-300 mb-2 px-4">{user.email}</div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-600 text-red-200 hover:text-white transition font-semibold">
            🚪 Вийти
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 lg:p-12">
        <div className="max-w-3xl mx-auto">
          <header className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-800">Додати новий товар</h2>
            <p className="text-gray-500 mt-2">Заповніть форму, щоб товар з'явився на сайті.</p>
          </header>

          {message && (
            <div className={`p-4 mb-6 rounded-xl font-semibold ${message.includes('Помилка') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Назва товару</label>
              <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Наприклад: Ковбаса Краківська" />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Опис</label>
              <textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Короткий опис товару..." />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Ціна (€)</label>
                <input required type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Категорія</label>
                <select required value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">Оберіть категорію...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Фото товару</label>
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  disabled={uploading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-900 hover:file:bg-blue-100 transition" 
                />
                {uploading && <span className="text-blue-600 font-semibold text-sm">Завантаження...</span>}
              </div>
              
              {formData.image_url && (
                <div className="mt-4 relative w-32 h-32 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                  <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, image_url: ''})}
                    className="absolute top-1 right-1 bg-white/80 rounded-full h-6 w-6 flex items-center justify-center text-red-500 font-bold hover:bg-white"
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>

            <button type="submit" disabled={isSubmitting || uploading} className="w-full bg-blue-900 text-white font-bold py-4 rounded-xl hover:bg-blue-800 disabled:bg-gray-400 transition text-lg shadow-md">
              {isSubmitting ? 'Додавання...' : 'Додати товар'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
