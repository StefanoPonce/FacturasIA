import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-950 text-white">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-indigo-400">
          FacturaApp
        </h1>

        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-5 py-2 rounded-lg border border-indigo-400 hover:bg-indigo-500 transition"
          >
            Iniciar Sesión
          </Link>

          <Link
            href="/register"
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition"
          >
            Registrarse
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-20">
        <span className="bg-indigo-500/20 text-indigo-300 px-4 py-2 rounded-full text-sm mb-6">
          Gestión inteligente de facturas
        </span>

        <h2 className="text-6xl font-extrabold leading-tight max-w-4xl">
          Organiza tus facturas de forma
          <span className="text-indigo-400"> rápida y segura</span>
        </h2>

        <p className="text-gray-300 text-xl max-w-2xl mt-6">
          Guarda, clasifica y comparte tus facturas con tu contadora desde cualquier lugar.
          Simplifica tu proceso contable y ahorra tiempo.
        </p>

        <div className="flex flex-wrap gap-4 mt-10">
          <Link
            href="/register"
            className="bg-indigo-600 hover:bg-indigo-700 px-8 py-4 rounded-xl font-semibold shadow-lg transition"
          >
            Comenzar Gratis
          </Link>

          <Link
            href="/login"
            className="bg-white/10 hover:bg-white/20 px-8 py-4 rounded-xl font-semibold border border-white/20 transition"
          >
            Ya tengo cuenta
          </Link>
        </div>
      </section>

      {/* Características */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          
          <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/10">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-xl font-bold mb-2">
              Registro de Facturas
            </h3>
            <p className="text-gray-300">
              Guarda todas tus facturas en un solo lugar y accede a ellas cuando las necesites.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/10">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-2">
              Clasificación Automática
            </h3>
            <p className="text-gray-300">
              Organiza tus documentos por categoría para una gestión más eficiente.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/10">
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-xl font-bold mb-2">
              Compartir con Contadores
            </h3>
            <p className="text-gray-300">
              Envía tus facturas de forma segura a tu contadora con un solo clic.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-gray-400 py-6 border-t border-white/10">
        © 2026 FacturaApp. Todos los derechos reservados.
      </footer>
    </main>
  );
}
