'use client'

import { useState, useEffect, Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

function ProductContent() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const [product, setProduct] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [userId, setUserId] = useState<string | null>(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    async function fetchData() {
      if (!id) return
      const { data: prodData } = await supabase.from('products').select('*, categories(name)').eq('id', id).single()
      if (prodData) {
        setProduct(prodData)
        setSelectedImage(prodData.image_urls?.[0] || prodData.image_url || 'https://via.placeholder.com/600')
      }

      const { data: revs } = await supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false })
      if (revs) setReviews(revs)

      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUserId(session.user.id)
        const { data: fav } = await supabase.from('favorites').select('*').eq('user_id', session.user.id).eq('product_id', id).single()
        setIsFavorite(!!fav)
      }

      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        const cartItems = JSON.parse(savedCart)
        const count = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0)
        setCartCount(count)
      }

      setLoading(false)
    }
    fetchData()
  }, [id])

  const handleAddToCart = () => {
    if (!product) return
    const savedCart = localStorage.getItem('cart')
    let cart = savedCart ? JSON.parse(savedCart) : []
    const existingItem = cart.find((item: any) => item.id === product.id)
    if (existingItem) existingItem.quantity += quantity
    else cart.push({ ...product, quantity })
    localStorage.setItem('cart', JSON.stringify(cart))
    setCartCount((prev) => prev + quantity)
    alert('Товар додано в кошик!')
  }

  const toggleFavorite = async () => {
    if (!userId) { alert('Увійдіть, щоб додати в обране'); return }
    if (isFavorite) {
      await supabase.from('favorites').delete().eq('user_id', userId).eq('product_id', id)
      setIsFavorite(false)
    } else {
      await supabase.from('favorites').insert({ user_id: userId, product_id: id })
      setIsFavorite(true)
    }
  }

  const submitReview = async () => {
    if (!userId) { setReviewError('Увійдіть, щоб залишити відгук'); return }
    const { error } = await supabase.from('reviews').insert({ product_id: id, user_id: userId, rating: reviewRating, comment: reviewComment })
    if (error) setReviewError(error.message)
    else {
      setReviewError('')
      setReviewComment('')
      setReviewRating(5)
      const { data: revs } = await supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false })
      if (revs) setReviews(revs)
    }
  }

  const getAverageRating = () => {
    if (reviews.length === 0) return '0.0'
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    return (sum / reviews.length).toFixed(1)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>
  if (!product) return <div className="p-10 text-center">Товар не знайдено</div>

  const images = product.image_urls?.length > 0 ? product.image_urls : [product.image_url || 'https://via.placeholder.com/600']

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-sm flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href={`/category/${product.categories?.slug || ''}`} className="text-2xl font-bold text-blue-900 hover:text-blue-700">←</Link>
            <h1 className="text-xl font-bold text-gray-800 line-clamp-1">{product.name}</h1>
          </div>
          <Link href="/cart" className="bg-blue-900 text-white px-4 py-2 rounded-xl text-sm font-bold">Кошик ({cartCount})</Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Галерея */}
          <div>
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-4">
              <img src={selectedImage} alt={product.name} className="w-full h-96 object-contain bg-gray-100" />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img: string, idx: number) => (
                  <button key={idx} onClick={() => setSelectedImage(img)} className={`h-20 w-20 shrink-0 rounded-xl overflow-hidden border-2 ${selectedImage === img ? 'border-blue-900' : 'border-transparent'}`}>
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Информация */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-yellow-400 text-xl">★</span>
              <span className="font-bold text-gray-800">{getAverageRating()}</span>
              <span className="text-sm text-gray-500">({reviews.length} відгуків)</span>
            </div>
            <h2 className="text-3xl font-extrabold text-gray-800 mb-4">{product.name}</h2>
            <p className="text-gray-600 mb-6 flex-1">{product.description}</p>
            
            <div className="text-4xl font-extrabold text-blue-900 mb-6">{product.price} €</div>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-xl bg-white">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 text-xl font-bold text-gray-600 hover:bg-gray-100 rounded-l-xl">-</button>
                <span className="px-4 font-bold text-gray-800">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 text-xl font-bold text-gray-600 hover:bg-gray-100 rounded-r-xl">+</button>
              </div>
              <button onClick={handleAddToCart} className="flex-1 bg-blue-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-800 transition shadow-md">Додати в кошик</button>
            </div>

            <button onClick={toggleFavorite} className={`w-full py-3 rounded-xl font-bold border transition ${isFavorite ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
              {isFavorite ? '❤️ В обраному' : '🤍 Додати в обране'}
            </button>
          </div>
        </div>

        {/* Отзывы */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Відгуки</h3>
          
          {/* Форма */}
          <div className="mb-8 bg-gray-50 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 mb-2">Залишити відгук</p>
            <div className="flex gap-1 mb-2">
              {[1,2,3,4,5].map(star => (
                <button key={star} onClick={() => setReviewRating(star)} className={`text-2xl ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
              ))}
            </div>
            <textarea rows={2} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Ваш відгук..." className="w-full border border-gray-300 rounded-xl p-3 mb-2" />
            {reviewError && <p className="text-red-500 text-sm mb-2">{reviewError}</p>}
            <button onClick={submitReview} className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold text-sm">Надіслати</button>
          </div>

          {/* Список */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-gray-500">Ще немає відгуків. Будьте першим!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-yellow-400">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                  </div>
                  <p className="text-gray-700">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-gray-50">Завантаження...</div>}>
      <ProductContent />
    </Suspense>
  )
}
