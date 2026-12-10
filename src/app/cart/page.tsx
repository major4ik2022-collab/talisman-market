import Link from 'next/link'

export default function CartPage() {
  return (
    <div className="flex min-h-screen justify-center bg-gray-200">
      <main className="relative flex min-h-screen w-full max-w-md flex-col bg-gray-50 shadow-xl">
        <header className="bg-blue-900 p-4 text-white flex items-center gap-3">
          <Link href="/" className="text-2xl font-bold">←</Link>
          <h1 className="text-xl font-bold">Кошик</h1>
        </header>
        <div className="flex-1 p-4 text-center mt-10">
          <p className="text-gray-500">Кошик поки що порожній (тестова версія)</p>
        </div>
      </main>
    </div>
  )
}