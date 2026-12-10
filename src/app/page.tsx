import { supabase } from '../supabase'
import Link from 'next/link'

async function getCategories() {
  'use cache'
  const { data } = await supabase.from('categories').select('*').order('id')
  return data || []
}

export default async function Home() {
  const categories = await getCategories()

  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-6 text-white">
          <h1 className="text-2xl font-bold uppercase tracking-wide">Talisman Market</h1>
          <p className="mt-1 text-xs text-blue-200">Українські та східноєвропейські продукти</p>
        </header>
        <div className="flex-1 p-4 pb-24">
          <h2 className="mb-4 text-xl font-bold text-gray-800">Категорії</h2>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category: any) => (
              <Link key={category.id} href={`/category/${category.slug}`} className="flex items-center justify-center rounded-xl bg-white p-4 text-center text-sm font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50">
                {category.name}
              </Link>
            ))}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 flex gap-2 border-t bg-white p-3">
          <button className="flex-1 rounded-xl bg-gray-100 px-2 py-3 text-sm font-semibold text-gray-700">Доставка та інформація</button>
          <Link href="/cart" className="flex-1 rounded-xl bg-blue-900 px-2 py-3 text-sm font-semibold text-white flex items-center justify-center">Кошик</Link>
        </div>
      </main>
    </div>
  )
}