import { supabase } from '../../../supabase'
import Link from 'next/link'

export const instant = false

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { data: category } = await supabase.from('categories').select('*').eq('slug', slug).single()
  if (!category) return <div className="p-10 text-center">Категорію не знайдено</div>
  const { data: products } = await supabase.from('products').select('*').eq('category_id', category.id)

  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-4 text-white flex items-center gap-3">
          <Link href="/" className="text-2xl font-bold">←</Link>
          <h1 className="text-xl font-bold">{category.name}</h1>
        </header>
        <div className="flex-1 p-4 pb-24">
          {products?.map((product: any) => (
            <div key={product.id} className="flex gap-4 rounded-xl bg-white p-3 shadow-sm mb-3">
              <img src={product.image_url} alt={product.name} className="h-20 w-20 rounded-lg object-cover" />
              <div className="flex flex-col justify-between flex-1">
                <div><h3 className="font-bold text-gray-800">{product.name}</h3></div>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-blue-900">{product.price} €</span>
                  <button className="rounded-lg bg-blue-900 px-3 py-1 text-xs text-white font-semibold">В кошик</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}