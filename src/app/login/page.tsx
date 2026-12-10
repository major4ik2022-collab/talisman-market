'use client'

import { useState } from 'react'
import { supabase } from '../../supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setErrorMsg(error.message)
      else router.push('/admin')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setErrorMsg(error.message)
      else {
        setErrorMsg('Реєстрація успішна! Тепер увійдіть.')
        setIsLogin(true)
      }
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-200 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-xl font-bold text-center mb-4 text-gray-800">
          {isLogin ? 'Вхід' : 'Реєстрація'}
        </h1>
        <form onSubmit={handleAuth} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="w-full border rounded-lg p-3" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" required className="w-full border rounded-lg p-3" />
          {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg">
            {loading ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Зареєструватися'}
          </button>
        </form>
        
        <button onClick={() => setIsLogin(!isLogin)} className="w-full text-center text-sm text-blue-600 mt-4 underline">
          {isLogin ? 'Немає акаунту? Зареєструватися' : 'Вже є акаунт? Увійти'}
        </button>

        <Link href="/" className="block text-center text-sm text-gray-500 underline mt-4">На головну</Link>
      </div>
    </div>
  )
}
