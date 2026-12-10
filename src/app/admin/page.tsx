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
  
  const [activeTab, setActiveTab] = useState<'add' | 'list' | 'orders'>('add')
  const [categories, setCategories] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  
  const [formData, setFormData] = useState({ id: null, name: '', description: '', price: '', image_url: '', category_id: '' })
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
        loadData()
      } else {
        setIsAdmin(false)
      }
      
      setLoading(false)
    }
    checkAuth()
  }, [router])

  async function loadData() {
    const { data: cats } = await supabase.from('categories').select('*')
    if (cats) setCategories(cats)
    const { data: prods } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (prods) setProducts(prods)
    const { data: ords } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    if (ords) setOrders(ords)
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

    const productData = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      image_url: formData.image_url,
      category_id: parseInt(formData.category_id),
      in_stock: true
    }

    if (formData.id) {
      const { error } = await supabase.from('products').update(productData).eq('id', formData.id)
      if (error) setMessage('Помилка: ' + error.message)
      else {
        setMessage('Товар успішно оновлено!')
        resetForm()
        loadData()
      }
    } else {
      const { error } = await supabase.from('products').insert(productData)
      if (error) setMessage('Помилка: ' + error.message)
      else {
        setMessage('Товар успішно додано!')
        resetForm()
        loadData()
      }
    }
    setIsSubmitting(false)
  }

  const handleEdit = (product: any) => {
    setFormData({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      image_url: product.image_url || '',
      category_id: product.category_id?.toString() || ''
    })
    setActiveTab('add')
    window.scrollTo(0, 0)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Ви впевнені, що хочете видалити цей товар?')) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) alert('Помилка: ' + error.message)
    else {
      loadData()
      if (formData.id === id) resetForm()
    }
  }

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
    if (error) alert('Помилка: ' + error.message)
    else loadData()
  }

  const resetForm = () => {
    setFormData({ id: null, name: '', description: '', price: '', image_url: '', category_id: '' })
    setMessage('')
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
          <button 
            onClick={() => { setActiveTab('add'); resetForm(); }} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${activeTab === 'add' ? 'bg-white text-blue-900' : 'hover:bg-blue-800 text-blue-200'}`}
          >
            ➕ {formData.id ? 'Редагувати товар' : 'Додати товар'}
          </button>
          <button 
            onClick={() => setActiveTab('list')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${activeTab === 'list' ? 'bg-white text-blue-900' : 'hover:bg-blue-800 text-blue-200'}`}
          >
            📦 Список товарів
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition ${activeTab === 'orders' ? 'bg-white text-blue-900' : 'hover:bg-blue-800 text-blue-200'}`}
          >
            📊 Замовлення
          </button>
        </nav>
        <div className="p-4 border-t border-blue-800">
          <div className="text-sm text-blue-300 mb-2 px-4">{user.email}</div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-600 text-red-200 hover:text-white transition font-semibold">
            🚪 Вийти
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 lg:p-12">
        <div className="max-w-4xl mx-auto">
          
          {message && (
            <div className={`p-4 mb-6 rounded-xl font-semibold ${message.includes('Помилка') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              {message}
            </div>
          )}

          {activeTab === 'add' && (
            <>
              <header className="mb-8">
                <h2 className="text-3xl font-extrabold text-gray-800">{formData.id ? 'Редагувати товар' : 'Додати новий товар'}</h2>
              </header>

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
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-900 hover:file:bg-blue-100 transition" />
                    {uploading && <span className="text-blue-600 font-semibold text-sm">Завантаження...</span>}
                  </div>
                  
                  {formData.image_url && (
                    <div className="mt-4 relative w-32 h-32 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                      <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setFormData({...formData, image_url: ''})} className="absolute top-1 right-1 bg-white/80 rounded-full h-6 w-6 flex items-center justify-center text-red-500 font-bold hover:bg-white">&times;</button>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  {formData.id && (
                    <button type="button" onClick={resetForm} className="w-1/3 bg-gray-200 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-300 transition">
                      Скасувати
                    </button>
                  )}
                  <button type="submit" disabled={isSubmitting || uploading} className="flex-1 bg-blue-900 text-white font-bold py-4 rounded-xl hover:bg-blue-800 disabled:bg-gray-400 transition text-lg shadow-md">
                    {isSubmitting ? 'Збереження...' : formData.id ? 'Зберегти зміни' : 'Додати товар'}
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'list' && (
            <>
              <header className="mb-8">
                <h2 className="text-3xl font-extrabold text-gray-800">Список товарів</h2>
                <p className="text-gray-500 mt-2">Всього товарів: {products.length}</p>
              </header>

              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-4">
                    <div className="h-20 w-20 shrink-0 rounded-xl bg-gray-100 overflow-hidden">
                      <img src={product.image_url || 'https://via.placeholder.com/150'} alt={product.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <h3 className="font-bold text-gray-800 text-lg">{product.name}</h3>
                      <p className="text-sm text-gray-500">{product.price} €</p>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => handleEdit(product)} className="flex-1 sm:flex-none bg-blue-50 text-blue-900 px-4 py-2 rounded-xl font-bold hover:bg-blue-100 transition">
                        Редагувати
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="flex-1 sm:flex-none bg-red-50 text-red-600 px-4 py-2 rounded-xl font-bold hover:bg-red-100 transition">
                        Видалити
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <header className="mb-8">
                <h2 className="text-3xl font-extrabold text-gray-800">Замовлення</h2>
                <p className="text-gray-500 mt-2">Всього замовлень: {orders.length}</p>
              </header>

              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                      <div>
                        <span className="font-bold text-gray-800 text-lg">Замовлення #{order.id}</span>
                        <span className="text-sm text-gray-500 ml-2">{new Date(order.created_at).toLocaleString('uk-UA')}</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        order.status === 'new' ? 'bg-blue-100 text-blue-800' : 
                        order.status === 'done' ? 'bg-green-100 text-green-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {order.status === 'new' ? 'Нове' : order.status === 'done' ? 'Виконано' : 'Скасовано'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-sm">
                      <div><span className="text-gray-500">Ім'я:</span> <span className="font-semibold text-gray-800">{order.customer_name}</span></div>
                      <div><span className="text-gray-500">Телефон:</span> <span className="font-semibold text-gray-800">{order.customer_phone}</span></div>
                      <div className="sm:col-span-2"><span className="text-gray-500">Адреса:</span> <span className="font-semibold text-gray-800">{order.customer_address}</span></div>
                    </div>

                    <div className="border-t border-gray-100 pt-4 mb-4">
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

                    <div className="flex gap-2">
                      {order.status === 'new' && (
                        <>
                          <button onClick={() => updateOrderStatus(order.id, 'done')} className="flex-1 bg-green-50 text-green-700 px-4 py-2 rounded-xl font-bold hover:bg-green-100 transition">Позначити виконаним</button>
                          <button onClick={() => updateOrderStatus(order.id, 'cancelled')} className="flex-1 bg-red-50 text-red-600 px-4 py-2 rounded-xl font-bold hover:bg-red-100 transition">Скасувати</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  )
}
